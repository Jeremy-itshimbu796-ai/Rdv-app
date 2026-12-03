/**
 * Les 54 pays d'Afrique : indicatif téléphonique, fuseau(x) horaire(s), ville principale et
 * centre de carte par défaut. Le nom du pays n'est pas stocké : il vient d'Intl.DisplayNames,
 * donc il s'affiche automatiquement dans la langue de l'utilisateur (fr, en, pt, ar, sw…).
 * Fonctions pures, testées (tests/pays.test.ts).
 */

export type Fuseau = { valeur: string; libelle?: string };

export type Pays = {
  /** Code ISO 3166-1 alpha-2, ex. « CD ». */
  code: string;
  /** Indicatif international, ex. « +243 ». */
  indicatif: string;
  /** Premier fuseau = fuseau par défaut. */
  fuseaux: Fuseau[];
  /** Ville proposée en exemple (capitale ou ville principale). */
  ville: string;
  /** Centre de la carte quand le commerce n'a pas encore placé sa position. */
  centre: { latitude: number; longitude: number };
  /** Le 0 initial fait partie du numéro (ex. Côte d'Ivoire : +225 07…) : on ne le retire pas. */
  garderZero?: boolean;
};

/** Pays où le 0 initial fait partie du numéro national (pas de préfixe interurbain à retirer). */
const GARDENT_LE_ZERO = new Set(["CI", "BJ", "GA", "CG"]);

const p = (
  code: string,
  indicatif: string,
  fuseau: string | Fuseau[],
  ville: string,
  lat: number,
  lng: number,
): Pays => ({
  code,
  indicatif,
  fuseaux: typeof fuseau === "string" ? [{ valeur: fuseau }] : fuseau,
  ville,
  centre: { latitude: lat, longitude: lng },
  ...(GARDENT_LE_ZERO.has(code) ? { garderZero: true } : {}),
});

export const PAYS: Pays[] = [
  p("DZ", "+213", "Africa/Algiers", "Alger", 36.75, 3.06),
  p("AO", "+244", "Africa/Luanda", "Luanda", -8.84, 13.23),
  p("BJ", "+229", "Africa/Porto-Novo", "Cotonou", 6.37, 2.39),
  p("BW", "+267", "Africa/Gaborone", "Gaborone", -24.65, 25.91),
  p("BF", "+226", "Africa/Ouagadougou", "Ouagadougou", 12.37, -1.52),
  p("BI", "+257", "Africa/Bujumbura", "Bujumbura", -3.38, 29.36),
  p("CV", "+238", "Atlantic/Cape_Verde", "Praia", 14.93, -23.51),
  p("CM", "+237", "Africa/Douala", "Douala", 4.05, 9.7),
  p("CF", "+236", "Africa/Bangui", "Bangui", 4.39, 18.56),
  p("TD", "+235", "Africa/Ndjamena", "N'Djaména", 12.13, 15.06),
  p("KM", "+269", "Indian/Comoro", "Moroni", -11.7, 43.26),
  p("CG", "+242", "Africa/Brazzaville", "Brazzaville", -4.27, 15.28),
  p(
    "CD",
    "+243",
    [
      { valeur: "Africa/Lubumbashi", libelle: "Est — Lubumbashi, Likasi, Kolwezi, Goma, Bukavu…" },
      { valeur: "Africa/Kinshasa", libelle: "Ouest — Kinshasa, Matadi, Mbandaka…" },
    ],
    "Lubumbashi",
    -11.66,
    27.48,
  ),
  p("CI", "+225", "Africa/Abidjan", "Abidjan", 5.36, -4.01),
  p("DJ", "+253", "Africa/Djibouti", "Djibouti", 11.59, 43.15),
  p("EG", "+20", "Africa/Cairo", "Le Caire", 30.04, 31.24),
  p("GQ", "+240", "Africa/Malabo", "Malabo", 3.75, 8.78),
  p("ER", "+291", "Africa/Asmara", "Asmara", 15.32, 38.93),
  p("SZ", "+268", "Africa/Mbabane", "Mbabane", -26.31, 31.14),
  p("ET", "+251", "Africa/Addis_Ababa", "Addis-Abeba", 9.03, 38.74),
  p("GA", "+241", "Africa/Libreville", "Libreville", 0.42, 9.47),
  p("GM", "+220", "Africa/Banjul", "Banjul", 13.45, -16.58),
  p("GH", "+233", "Africa/Accra", "Accra", 5.6, -0.19),
  p("GN", "+224", "Africa/Conakry", "Conakry", 9.64, -13.58),
  p("GW", "+245", "Africa/Bissau", "Bissau", 11.86, -15.6),
  p("KE", "+254", "Africa/Nairobi", "Nairobi", -1.29, 36.82),
  p("LS", "+266", "Africa/Maseru", "Maseru", -29.31, 27.48),
  p("LR", "+231", "Africa/Monrovia", "Monrovia", 6.3, -10.8),
  p("LY", "+218", "Africa/Tripoli", "Tripoli", 32.89, 13.19),
  p("MG", "+261", "Indian/Antananarivo", "Antananarivo", -18.88, 47.51),
  p("MW", "+265", "Africa/Blantyre", "Lilongwe", -13.96, 33.79),
  p("ML", "+223", "Africa/Bamako", "Bamako", 12.64, -8.0),
  p("MR", "+222", "Africa/Nouakchott", "Nouakchott", 18.08, -15.98),
  p("MU", "+230", "Indian/Mauritius", "Port-Louis", -20.16, 57.5),
  p("MA", "+212", "Africa/Casablanca", "Casablanca", 33.57, -7.59),
  p("MZ", "+258", "Africa/Maputo", "Maputo", -25.97, 32.57),
  p("NA", "+264", "Africa/Windhoek", "Windhoek", -22.56, 17.08),
  p("NE", "+227", "Africa/Niamey", "Niamey", 13.51, 2.11),
  p("NG", "+234", "Africa/Lagos", "Lagos", 6.52, 3.38),
  p("RW", "+250", "Africa/Kigali", "Kigali", -1.95, 30.06),
  p("ST", "+239", "Africa/Sao_Tome", "São Tomé", 0.34, 6.73),
  p("SN", "+221", "Africa/Dakar", "Dakar", 14.72, -17.47),
  p("SC", "+248", "Indian/Mahe", "Victoria", -4.62, 55.45),
  p("SL", "+232", "Africa/Freetown", "Freetown", 8.48, -13.23),
  p("SO", "+252", "Africa/Mogadishu", "Mogadiscio", 2.05, 45.32),
  p("ZA", "+27", "Africa/Johannesburg", "Johannesburg", -26.2, 28.05),
  p("SS", "+211", "Africa/Juba", "Juba", 4.85, 31.58),
  p("SD", "+249", "Africa/Khartoum", "Khartoum", 15.5, 32.56),
  p("TZ", "+255", "Africa/Dar_es_Salaam", "Dar es Salaam", -6.79, 39.21),
  p("TG", "+228", "Africa/Lome", "Lomé", 6.13, 1.22),
  p("TN", "+216", "Africa/Tunis", "Tunis", 36.81, 10.18),
  p("UG", "+256", "Africa/Kampala", "Kampala", 0.35, 32.58),
  p("ZM", "+260", "Africa/Lusaka", "Lusaka", -15.39, 28.32),
  p("ZW", "+263", "Africa/Harare", "Harare", -17.83, 31.05),
];

/** Pays par défaut des comptes existants (créés avant le choix du pays). */
export const PAYS_PAR_DEFAUT = "CD";

const PAR_CODE = new Map(PAYS.map((x) => [x.code, x]));

export function trouverPays(code: string | null | undefined): Pays {
  return PAR_CODE.get((code ?? "").toUpperCase()) ?? PAR_CODE.get(PAYS_PAR_DEFAUT)!;
}

export function estCodePays(code: unknown): code is string {
  return typeof code === "string" && PAR_CODE.has(code);
}

/** Tous les fuseaux autorisés (union des pays). */
export const FUSEAUX_AUTORISES: string[] = Array.from(new Set(PAYS.flatMap((x) => x.fuseaux.map((f) => f.valeur))));

/** Le fuseau appartient-il au pays ? (Sinon on prend le fuseau par défaut du pays.) */
export function fuseauDuPays(code: string, fuseau: string | null | undefined): string {
  const pays = trouverPays(code);
  return pays.fuseaux.some((f) => f.valeur === fuseau) ? fuseau! : pays.fuseaux[0].valeur;
}

/** Nom du pays dans la langue demandée (fr par défaut), ex. « République démocratique du Congo ». */
export function nomPays(code: string, langue = "fr"): string {
  try {
    return new Intl.DisplayNames([langue], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}

/** Pays triés par nom dans la langue demandée, pour les listes déroulantes. */
export function paysTries(langue = "fr"): (Pays & { nom: string })[] {
  return PAYS.map((x) => ({ ...x, nom: nomPays(x.code, langue) })).sort((a, b) => a.nom.localeCompare(b.nom, langue));
}

/** Drapeau emoji à partir du code ISO (lettres régionales Unicode). */
export function drapeau(code: string): string {
  return String.fromCodePoint(...[...code.toUpperCase()].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}

/** Pays deviné à partir du fuseau du navigateur (ex. « Africa/Abidjan » → CI). Null si hors Afrique. */
export function paysDepuisFuseau(fuseau: string | null | undefined): string | null {
  if (!fuseau) return null;
  return PAYS.find((x) => x.fuseaux.some((f) => f.valeur === fuseau))?.code ?? null;
}

/**
 * Numéro saisi localement → format international, avec l'indicatif du pays :
 * « 081 234 5678 » (RDC) → « +243812345678 » ; « 00225… » → « +225… » ; « +… » inchangé.
 */
export function numeroInternational(valeur: string, indicatif: string, garderZero = false): string {
  const brut = valeur.replace(/[\s.\-()]/g, "");
  if (!brut) return "";
  if (brut.startsWith("+")) return brut;
  if (brut.startsWith("00")) return `+${brut.slice(2)}`;
  const chiffresIndicatif = indicatif.replace("+", "");
  if (brut.startsWith("0")) return `${indicatif}${garderZero ? brut : brut.replace(/^0/, "")}`;
  // Indicatif tapé sans « + » (ex. « 243812345678 ») : numéro assez long pour le contenir.
  if (brut.startsWith(chiffresIndicatif) && brut.length >= chiffresIndicatif.length + 8) return `+${brut}`;
  return `${indicatif}${brut}`;
}

/** Décalage horaire lisible, ex. « UTC+2 ». */
export function decalageUtc(fuseau: string, date = new Date()): string {
  try {
    const partie = new Intl.DateTimeFormat("en", { timeZone: fuseau, timeZoneName: "shortOffset" })
      .formatToParts(date)
      .find((x) => x.type === "timeZoneName")?.value;
    return (partie ?? "GMT").replace("GMT", "UTC").replace(/^UTC$/, "UTC+0");
  } catch {
    return "";
  }
}

/** Exemple de numéro pour les placeholders, ex. « +225 … ». */
export function exempleNumero(indicatif: string): string {
  return `${indicatif} …`;
}
