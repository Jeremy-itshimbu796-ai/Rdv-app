import assert from "node:assert/strict";
import test from "node:test";
import {
  ajouterJours,
  debutSemaine,
  decalageMinutes,
  heureLocale,
  jourDeSemaine,
  jourLocal,
  minutesDansJournee,
  versUtc,
} from "../lib/fuseau";
import { arrondirQuartDHeure, placerBlocs, plageAffichee } from "../lib/agenda";

test("fuseau : Kinshasa est à UTC+1, Lubumbashi à UTC+2", () => {
  const instant = new Date("2030-01-07T12:00:00Z");
  assert.equal(decalageMinutes(instant, "Africa/Kinshasa"), 60);
  assert.equal(decalageMinutes(instant, "Africa/Lubumbashi"), 120);
});

test("fuseau : 09:30 à Kinshasa = 08:30 UTC, et retour", () => {
  const utc = versUtc("2030-01-07", "09:30", "Africa/Kinshasa");
  assert.equal(utc.toISOString(), "2030-01-07T08:30:00.000Z");
  assert.equal(heureLocale(utc, "Africa/Kinshasa"), "09:30");
  assert.equal(jourLocal(utc, "Africa/Kinshasa"), "2030-01-07");
  assert.equal(minutesDansJournee(utc, "Africa/Kinshasa"), 9 * 60 + 30);
});

test("fuseau : 00:30 à Lubumbashi tombe la veille en UTC", () => {
  const utc = versUtc("2030-01-07", "00:30", "Africa/Lubumbashi");
  assert.equal(utc.toISOString(), "2030-01-06T22:30:00.000Z");
  assert.equal(jourLocal(utc, "Africa/Lubumbashi"), "2030-01-07");
});

test("fuseau : changement d'heure (Paris, 31 mars 2030)", () => {
  assert.equal(versUtc("2030-03-31", "10:00", "Europe/Paris").toISOString(), "2030-03-31T08:00:00.000Z");
  assert.equal(versUtc("2030-03-30", "10:00", "Europe/Paris").toISOString(), "2030-03-30T09:00:00.000Z");
});

test("calendrier : jours, fin de mois, lundi de la semaine", () => {
  assert.equal(ajouterJours("2030-01-31", 1), "2030-02-01");
  assert.equal(ajouterJours("2030-03-01", -1), "2030-02-28");
  assert.equal(jourDeSemaine("2030-01-07"), 1); // lundi
  assert.equal(debutSemaine("2030-01-07"), "2030-01-07");
  assert.equal(debutSemaine("2030-01-13"), "2030-01-07"); // dimanche → lundi précédent
  assert.equal(debutSemaine("2030-01-10"), "2030-01-07");
});

test("agenda : les blocs qui se chevauchent sont côte à côte", () => {
  const places = placerBlocs([
    { id: "a", debut: 540, fin: 600 },
    { id: "b", debut: 570, fin: 630 },
    { id: "c", debut: 660, fin: 690 },
  ]);
  const parId = Object.fromEntries(places.map((p) => [p.id, p]));
  assert.deepEqual([parId.a.colonne, parId.a.colonnes], [0, 2]);
  assert.deepEqual([parId.b.colonne, parId.b.colonnes], [1, 2]);
  assert.deepEqual([parId.c.colonne, parId.c.colonnes], [0, 1]);
});

test("agenda : un bloc qui commence quand l'autre finit réutilise la colonne", () => {
  const places = placerBlocs([
    { id: "a", debut: 540, fin: 600 },
    { id: "b", debut: 600, fin: 660 },
  ]);
  assert.ok(places.every((p) => p.colonnes === 1 && p.colonne === 0));
});

test("agenda : plage affichée selon les horaires, élargie aux rendez-vous", () => {
  const horaires = [
    { jour_semaine: 1, ferme: false, heure_ouverture: "09:00:00", heure_fermeture: "18:30:00" },
    { jour_semaine: 0, ferme: true, heure_ouverture: "06:00:00", heure_fermeture: "23:00:00" },
  ];
  assert.deepEqual(plageAffichee(horaires, []), { debut: 540, fin: 19 * 60 });
  assert.deepEqual(plageAffichee(horaires, [{ id: "x", debut: 7 * 60 + 30, fin: 8 * 60 }]), {
    debut: 7 * 60,
    fin: 19 * 60,
  });
  assert.deepEqual(plageAffichee([], []), { debut: 8 * 60, fin: 19 * 60 });
});

test("agenda : clic arrondi au quart d'heure", () => {
  assert.equal(arrondirQuartDHeure(9 * 60 + 52), 9 * 60 + 45);
  assert.equal(arrondirQuartDHeure(-5), 0);
  assert.equal(arrondirQuartDHeure(480 + 462 / 1.1), 900); // 15 h 00 malgré l'arrondi flottant
});
