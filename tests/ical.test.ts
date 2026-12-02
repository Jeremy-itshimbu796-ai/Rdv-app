import assert from "node:assert/strict";
import test from "node:test";
import { dateIcal, echapperTexte, genererIcal, plierLigne } from "../lib/ical";

test("iCal : échappement des caractères spéciaux", () => {
  assert.equal(echapperTexte("Coupe, soin; barbe\\ligne\nsuite"), "Coupe\\, soin\\; barbe\\\\ligne\\nsuite");
});

test("iCal : dates UTC au format compact", () => {
  assert.equal(dateIcal(new Date("2030-01-07T08:30:00.000Z")), "20300107T083000Z");
});

test("iCal : lignes pliées à 75 octets sans casser les accents", () => {
  const longue = "SUMMARY:" + "é".repeat(80);
  const pliee = plierLigne(longue);
  for (const ligne of pliee.split("\r\n")) {
    assert.ok(new TextEncoder().encode(ligne).length <= 75, ligne);
  }
  assert.equal(pliee.replace(/\r\n /g, ""), longue);
});

test("iCal : calendrier complet et valide", () => {
  const ics = genererIcal(
    "TonApp — Salon Awa",
    [
      {
        uid: "rdv-1@tonapp",
        debut: new Date("2030-01-07T08:00:00Z"),
        fin: new Date("2030-01-07T08:45:00Z"),
        titre: "Awa Mbuyi — Coupe",
        description: "WhatsApp : +243812345678",
      },
    ],
    new Date("2030-01-01T00:00:00Z"),
  );
  assert.ok(ics.startsWith("BEGIN:VCALENDAR\r\n"));
  assert.ok(ics.endsWith("END:VCALENDAR\r\n"));
  assert.match(ics, /DTSTART:20300107T080000Z\r\n/);
  assert.match(ics, /DTEND:20300107T084500Z\r\n/);
  assert.match(ics, /UID:rdv-1@tonapp\r\n/);
  assert.match(ics, /STATUS:CONFIRMED/);
  assert.equal((ics.match(/BEGIN:VEVENT/g) ?? []).length, 1);
});
