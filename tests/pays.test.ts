import { test } from "node:test";
import assert from "node:assert/strict";
import {
  PAYS,
  drapeau,
  fuseauDuPays,
  nomPays,
  numeroInternational,
  paysDepuisFuseau,
  paysTries,
  trouverPays,
} from "../lib/pays";

test("pays : les 54 pays d'Afrique, codes et indicatifs uniques", () => {
  assert.equal(PAYS.length, 54);
  assert.equal(new Set(PAYS.map((p) => p.code)).size, 54);
  for (const p of PAYS) {
    assert.match(p.code, /^[A-Z]{2}$/);
    assert.match(p.indicatif, /^\+\d{2,3}$/);
    assert.ok(p.fuseaux.length >= 1);
  }
});

test("pays : chaque fuseau est reconnu par le moteur de dates", () => {
  for (const p of PAYS) {
    for (const f of p.fuseaux) {
      assert.doesNotThrow(() => new Intl.DateTimeFormat("fr", { timeZone: f.valeur }).format(new Date()), f.valeur);
    }
  }
});

test("pays : la RDC a deux fuseaux, Lubumbashi par défaut", () => {
  const cd = trouverPays("CD");
  assert.deepEqual(
    cd.fuseaux.map((f) => f.valeur),
    ["Africa/Lubumbashi", "Africa/Kinshasa"],
  );
  assert.equal(fuseauDuPays("CD", "Africa/Kinshasa"), "Africa/Kinshasa");
  assert.equal(fuseauDuPays("CD", "Africa/Lagos"), "Africa/Lubumbashi");
  assert.equal(fuseauDuPays("SN", null), "Africa/Dakar");
});

test("pays : code inconnu → pays par défaut", () => {
  assert.equal(trouverPays("XX").code, "CD");
  assert.equal(trouverPays(null).code, "CD");
  assert.equal(trouverPays("ci").code, "CI");
});

test("pays : noms traduits et tri", () => {
  assert.equal(nomPays("CI", "fr"), "Côte d’Ivoire");
  assert.equal(nomPays("CI", "en"), "Côte d’Ivoire");
  assert.equal(nomPays("KE", "en"), "Kenya");
  const tries = paysTries("fr");
  assert.equal(tries.length, 54);
  assert.equal(tries[0].code, "ZA"); // Afrique du Sud
});

test("pays : drapeau et détection par fuseau", () => {
  assert.equal(drapeau("CD"), "🇨🇩");
  assert.equal(paysDepuisFuseau("Africa/Abidjan"), "CI");
  assert.equal(paysDepuisFuseau("Africa/Kinshasa"), "CD");
  assert.equal(paysDepuisFuseau("Europe/Paris"), null);
});

test("pays : numéro local → international", () => {
  assert.equal(numeroInternational("081 234 5678", "+243"), "+243812345678");
  assert.equal(numeroInternational("0812345678", "+243"), "+243812345678");
  // Côte d'Ivoire : le 0 fait partie du numéro.
  assert.equal(numeroInternational("07 08 09 10 11", "+225", true), "+2250708091011");
  assert.equal(numeroInternational("07 08 09 10 11", "+225", trouverPays("CI").garderZero), "+2250708091011");
  assert.equal(numeroInternational("00225 07 08 09 10 11", "+243"), "+2250708091011");
  assert.equal(numeroInternational("+254 712 345 678", "+243"), "+254712345678");
  assert.equal(numeroInternational("243812345678", "+243"), "+243812345678");
  assert.equal(numeroInternational("812345678", "+243"), "+243812345678");
  assert.equal(numeroInternational("", "+243"), "");
});
