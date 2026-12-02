import assert from "node:assert/strict";
import test from "node:test";
import {
  codePlus,
  fuseauSuggere,
  lienItineraireGoogle,
  lienRechercheAdresse,
  positionValide,
} from "../lib/localisation";

test("code Plus : exemple de référence de la spécification Open Location Code", () => {
  // Exemple officiel (Zurich) de la documentation Open Location Code.
  assert.equal(codePlus(47.36559, 8.524997), "8FVC9G8F+6X");
});

test("code Plus : format à 10 caractères pour Lubumbashi", () => {
  const code = codePlus(-11.6647, 27.4794);
  assert.match(code, /^[23456789CFGHJMPQRVWX]{8}\+[23456789CFGHJMPQRVWX]{2}$/);
  // Deux points distants de quelques mètres partagent le même début de code.
  assert.equal(codePlus(-11.66471, 27.47941).slice(0, 8), code.slice(0, 8));
});

test("code Plus : bornes (pôle, antiméridien)", () => {
  assert.match(codePlus(90, 180), /^[23456789CFGHJMPQRVWX]{8}\+/);
  assert.equal(codePlus(10, 190), codePlus(10, -170));
});

test("fuseau suggéré : Lubumbashi à l'est, Kinshasa à l'ouest", () => {
  assert.equal(fuseauSuggere(27.48), "Africa/Lubumbashi"); // Lubumbashi
  assert.equal(fuseauSuggere(29.22), "Africa/Lubumbashi"); // Goma
  assert.equal(fuseauSuggere(15.31), "Africa/Kinshasa"); // Kinshasa
});

test("position : valeurs invalides refusées", () => {
  assert.ok(positionValide({ latitude: -11.66, longitude: 27.48 }));
  assert.ok(!positionValide({ latitude: null, longitude: 27.48 }));
  assert.ok(!positionValide({ latitude: 0, longitude: 0 }));
  assert.ok(!positionValide({ latitude: 95, longitude: 10 }));
});

test("liens : itinéraire et recherche par adresse", () => {
  assert.equal(
    lienItineraireGoogle({ latitude: -11.6647, longitude: 27.4794 }),
    "https://www.google.com/maps/dir/?api=1&destination=-11.664700,27.479400",
  );
  assert.equal(
    lienRechercheAdresse(["Avenue Lumumba", null, "Lubumbashi"]),
    "https://www.google.com/maps/search/?api=1&query=Avenue%20Lumumba%2C%20Lubumbashi",
  );
  assert.equal(lienRechercheAdresse([null, " "]), null);
});
