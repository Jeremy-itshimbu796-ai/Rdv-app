/**
 * Calcul des statistiques du commerce à partir des rendez-vous d'une période.
 * Fonctions pures (testées dans tests/statistiques.test.ts).
 */
import { jourDeSemaine, jourLocal, minutesDansJournee } from "./fuseau";
import { nomJour } from "./i18n/config";

export type RdvStat = {
  date_heure: string;
  statut: string;
  source: string | null;
  client_id: string | null;
  service_nom: string | null;
  prix: number | null;
};

export type Statistiques = {
  total: number;
  termines: number;
  absences: number;
  annules: number;
  aVenir: number;
  tauxAbsence: number | null;
  tauxAnnulation: number | null;
  partEnLigne: number | null;
  chiffreAffaires: number;
  panierMoyen: number | null;
  clientsDistincts: number;
  clientsFideles: number;
  topServices: { nom: string; nombre: number; chiffre: number }[];
  parJour: { libelle: string; nombre: number }[];
  parHeure: { heure: number; nombre: number }[];
  evolution: { libelle: string; nombre: number; chiffre: number }[];
};

function pourcentage(n: number, sur: number): number | null {
  return sur > 0 ? Math.round((n / sur) * 100) : null;
}

/**
 * @param rdvs rendez-vous de la période (annulés compris)
 * @param fuseau fuseau du commerce
 * @param regroupement « semaine » (périodes courtes) ou « mois » (12 mois)
 * @param maintenant instant de référence (injectable pour les tests)
 */
export function calculerStatistiques(
  rdvs: RdvStat[],
  fuseau: string,
  regroupement: "semaine" | "mois",
  maintenant: Date = new Date(),
  locale = "fr-FR",
  /** Libellé des rendez-vous sans prestation, dans la langue affichée. */
  sansService = "Sans prestation précise",
): Statistiques {
  const nonAnnules = rdvs.filter((r) => r.statut !== "annule");
  const termines = rdvs.filter((r) => r.statut === "termine");
  const absences = rdvs.filter((r) => r.statut === "no_show").length;
  const annules = rdvs.length - nonAnnules.length;
  const aVenir = rdvs.filter((r) => r.statut === "confirme" && new Date(r.date_heure) > maintenant).length;
  const chiffreAffaires = termines.reduce((t, r) => t + Number(r.prix ?? 0), 0);

  // Clients : distincts et fidèles (au moins 2 rendez-vous non annulés sur la période).
  const parClient = new Map<string, number>();
  for (const r of nonAnnules) if (r.client_id) parClient.set(r.client_id, (parClient.get(r.client_id) ?? 0) + 1);

  // Prestations les plus demandées.
  const services = new Map<string, { nombre: number; chiffre: number }>();
  for (const r of nonAnnules) {
    const nom = r.service_nom ?? sansService;
    const s = services.get(nom) ?? { nombre: 0, chiffre: 0 };
    s.nombre++;
    if (r.statut === "termine") s.chiffre += Number(r.prix ?? 0);
    services.set(nom, s);
  }

  // Jours et heures les plus chargés (heure locale du commerce).
  // Lundi → dimanche, abrégés dans la langue affichée (« lun. », « Mon »).
  const parJour = [1, 2, 3, 4, 5, 6, 0].map((jour) => ({ libelle: nomJour(jour, locale, "short"), nombre: 0 }));
  const heures = new Map<number, number>();
  for (const r of nonAnnules) {
    const d = new Date(r.date_heure);
    const dow = jourDeSemaine(jourLocal(d, fuseau)); // 0 = dimanche
    parJour[(dow + 6) % 7].nombre++;
    const h = Math.floor(minutesDansJournee(d, fuseau) / 60);
    heures.set(h, (heures.get(h) ?? 0) + 1);
  }
  const heuresOccupees = Array.from(heures.keys());
  const hMin = heuresOccupees.length ? Math.min(...heuresOccupees, 8) : 8;
  const hMax = heuresOccupees.length ? Math.max(...heuresOccupees, 18) : 18;
  const parHeure = Array.from({ length: hMax - hMin + 1 }, (_, i) => ({
    heure: hMin + i,
    nombre: heures.get(hMin + i) ?? 0,
  }));

  // Évolution : par semaine (lundi) ou par mois, dans l'ordre chronologique.
  const evolution = new Map<string, { libelle: string; nombre: number; chiffre: number }>();
  const libelleMois = new Intl.DateTimeFormat(locale, { month: "short", year: "2-digit", timeZone: "UTC" });
  const libelleJour = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", timeZone: "UTC" });
  for (const r of [...nonAnnules].sort((a, b) => (a.date_heure < b.date_heure ? -1 : 1))) {
    const jour = jourLocal(new Date(r.date_heure), fuseau);
    let cle: string;
    let libelle: string;
    if (regroupement === "mois") {
      cle = jour.slice(0, 7);
      libelle = libelleMois.format(new Date(`${cle}-15T12:00:00Z`));
    } else {
      const d = new Date(`${jour}T12:00:00Z`);
      d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
      cle = d.toISOString().slice(0, 10);
      libelle = libelleJour.format(d);
    }
    const e = evolution.get(cle) ?? { libelle, nombre: 0, chiffre: 0 };
    e.nombre++;
    if (r.statut === "termine") e.chiffre += Number(r.prix ?? 0);
    evolution.set(cle, e);
  }

  return {
    total: nonAnnules.length,
    termines: termines.length,
    absences,
    annules,
    aVenir,
    tauxAbsence: pourcentage(absences, termines.length + absences),
    tauxAnnulation: pourcentage(annules, rdvs.length),
    partEnLigne: pourcentage(nonAnnules.filter((r) => r.source !== "manuel").length, nonAnnules.length),
    chiffreAffaires,
    panierMoyen: termines.length ? chiffreAffaires / termines.length : null,
    clientsDistincts: parClient.size,
    clientsFideles: Array.from(parClient.values()).filter((n) => n >= 2).length,
    topServices: Array.from(services.entries())
      .map(([nom, s]) => ({ nom, ...s }))
      .sort((a, b) => b.nombre - a.nombre)
      .slice(0, 6),
    parJour,
    parHeure,
    evolution: Array.from(evolution.values()),
  };
}
