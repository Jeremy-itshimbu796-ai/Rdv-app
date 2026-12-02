import assert from "node:assert/strict";
import test from "node:test";
import { calculerStatistiques, type RdvStat } from "../lib/statistiques";

const K = "Africa/Kinshasa";
const rdv = (date_heure: string, statut: string, extra: Partial<RdvStat> = {}): RdvStat => ({
  date_heure,
  statut,
  source: "en_ligne",
  client_id: "c1",
  service_nom: "Coupe",
  prix: 10,
  ...extra,
});

const donnees: RdvStat[] = [
  rdv("2030-01-07T08:00:00Z", "termine"), // lundi 9 h à Kinshasa
  rdv("2030-01-07T09:00:00Z", "termine", { client_id: "c2", service_nom: "Tresses", prix: 25, source: "manuel" }),
  rdv("2030-01-08T08:00:00Z", "no_show", { client_id: "c3" }),
  rdv("2030-01-09T15:00:00Z", "annule", { client_id: "c4" }),
  rdv("2030-02-10T09:00:00Z", "confirme", { client_id: "c1" }), // à venir
];

test("statistiques : totaux, taux et chiffre d'affaires", () => {
  const s = calculerStatistiques(donnees, K, "semaine", new Date("2030-01-20T00:00:00Z"));
  assert.equal(s.total, 4); // annulé exclu
  assert.equal(s.termines, 2);
  assert.equal(s.absences, 1);
  assert.equal(s.annules, 1);
  assert.equal(s.aVenir, 1);
  assert.equal(s.tauxAbsence, 33); // 1 absence sur 3 rendez-vous passés (2 venus + 1 absent)
  assert.equal(s.tauxAnnulation, 20); // 1 sur 5
  assert.equal(s.partEnLigne, 75); // 3 en ligne sur 4
  assert.equal(s.chiffreAffaires, 35);
  assert.equal(s.panierMoyen, 17.5);
});

test("statistiques : clients distincts et fidèles", () => {
  const s = calculerStatistiques(donnees, K, "semaine");
  assert.equal(s.clientsDistincts, 3); // c1, c2, c3 (c4 a annulé)
  assert.equal(s.clientsFideles, 1); // c1 : 2 rendez-vous
});

test("statistiques : prestations, jours et heures dans le fuseau du commerce", () => {
  const s = calculerStatistiques(donnees, K, "semaine");
  assert.deepEqual(s.topServices[0], { nom: "Coupe", nombre: 3, chiffre: 10 });
  assert.equal(s.parJour[0].libelle, "Lun.");
  assert.equal(s.parJour[0].nombre, 2);
  assert.equal(s.parHeure.find((h) => h.heure === 9)?.nombre, 2); // 08:00 UTC = 9 h à Kinshasa
  assert.equal(s.parHeure.find((h) => h.heure === 10)?.nombre, 2);
});

test("statistiques : évolution par mois", () => {
  const s = calculerStatistiques(donnees, K, "mois");
  assert.equal(s.evolution.length, 2);
  assert.equal(s.evolution[0].nombre, 3);
  assert.equal(s.evolution[0].chiffre, 35);
});

test("statistiques : période vide sans division par zéro", () => {
  const s = calculerStatistiques([], K, "semaine");
  assert.equal(s.total, 0);
  assert.equal(s.tauxAbsence, null);
  assert.equal(s.panierMoyen, null);
  assert.deepEqual(s.evolution, []);
});
