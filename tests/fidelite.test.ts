import assert from "node:assert/strict";
import test from "node:test";
import { estARelancer, etatFidelite } from "../lib/fidelite";

test("fidélité : progression et récompense à la 10e visite", () => {
  assert.deepEqual(etatFidelite(0, 10, 0), { progression: 0, restantes: 10, disponibles: 0 });
  assert.deepEqual(etatFidelite(7, 10, 0), { progression: 7, restantes: 3, disponibles: 0 });
  assert.deepEqual(etatFidelite(10, 10, 0), { progression: 0, restantes: 10, disponibles: 1 });
  assert.deepEqual(etatFidelite(23, 10, 1), { progression: 3, restantes: 7, disponibles: 1 });
});

test("fidélité : une récompense offerte n'est plus disponible, jamais négatif", () => {
  assert.equal(etatFidelite(10, 10, 1).disponibles, 0);
  assert.equal(etatFidelite(10, 10, 5).disponibles, 0);
});

test("relance : seulement les clients venus, sans rendez-vous prévu, absents depuis assez longtemps", () => {
  const maintenant = Date.parse("2026-12-04T12:00:00Z");
  assert.equal(estARelancer("2026-09-01T10:00:00Z", null, 60, maintenant), true);
  assert.equal(estARelancer("2026-11-20T10:00:00Z", null, 60, maintenant), false);
  assert.equal(estARelancer("2026-09-01T10:00:00Z", "2026-12-10T10:00:00Z", 60, maintenant), false);
  assert.equal(estARelancer(null, null, 60, maintenant), false);
});
