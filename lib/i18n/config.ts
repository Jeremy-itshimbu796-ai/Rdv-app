/**
 * Langues de TonApp. Le français est la langue source : toute clé absente d'une autre
 * langue s'affiche en français (jamais de texte vide ni de clé brute à l'écran).
 */
export const LANGUES = [
  { code: "fr", nom: "Français", dir: "ltr", intl: "fr-FR" },
  { code: "en", nom: "English", dir: "ltr", intl: "en-GB" },
  { code: "pt", nom: "Português", dir: "ltr", intl: "pt-PT" },
  { code: "sw", nom: "Kiswahili", dir: "ltr", intl: "sw-KE" },
  // Chiffres occidentaux (latn), d'usage courant en Afrique du Nord pour les heures et les prix.
  { code: "ar", nom: "العربية", dir: "rtl", intl: "ar-u-nu-latn" },
] as const;

export type Langue = (typeof LANGUES)[number]["code"];

export const LANGUE_PAR_DEFAUT: Langue = "fr";

/**
 * Langues proposées dans le sélecteur. Une langue n'y entre qu'une fois entièrement traduite :
 * on évite ainsi une interface à moitié traduite pour les utilisateurs.
 */
export const LANGUES_ACTIVES: readonly Langue[] = ["fr", "en", "pt", "sw", "ar"];

/** Cookie qui mémorise le choix de l'utilisateur (un an). */
export const COOKIE_LANGUE = "langue";

export function estLangue(valeur: unknown): valeur is Langue {
  return typeof valeur === "string" && LANGUES.some((l) => l.code === valeur);
}

export function estLangueActive(valeur: unknown): valeur is Langue {
  return estLangue(valeur) && LANGUES_ACTIVES.includes(valeur);
}

export function infosLangue(langue: Langue) {
  return LANGUES.find((l) => l.code === langue) ?? LANGUES[0];
}

/** Sens d'écriture : « rtl » pour l'arabe. */
export function sensEcriture(langue: Langue): "ltr" | "rtl" {
  return infosLangue(langue).dir;
}

/** Locale à passer à Intl (dates, nombres) pour une langue de TonApp. */
export function localeIntl(langue: Langue): string {
  return infosLangue(langue).intl;
}

/**
 * Première langue active acceptée par le navigateur, d'après l'en-tête Accept-Language.
 * Ex. « sw-KE,sw;q=0.9,en;q=0.8 » → « en » tant que le swahili n'est pas actif.
 */
export function langueDepuisAcceptLanguage(entete: string | null | undefined): Langue | null {
  if (!entete) return null;
  const choix = entete
    .split(",")
    .map((morceau, i) => {
      const [etiquette, ...params] = morceau.trim().split(";");
      const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
      return { code: etiquette.trim().toLowerCase().split("-")[0], q: q ? Number(q.slice(2)) : 1, i };
    })
    .filter((c) => c.code && Number.isFinite(c.q) && c.q > 0)
    .sort((a, b) => b.q - a.q || a.i - b.i);
  return choix.map((c) => c.code).find(estLangueActive) ?? null;
}

/** Ordre de priorité : choix enregistré (cookie) → langue du navigateur → français. */
export function choisirLangue(cookie: string | null | undefined, acceptLanguage: string | null | undefined): Langue {
  if (estLangueActive(cookie)) return cookie;
  return langueDepuisAcceptLanguage(acceptLanguage) ?? LANGUE_PAR_DEFAUT;
}

/** Nom du jour (0 = dimanche … 6 = samedi) dans la langue affichée, avec majuscule : « Lundi », « Monday ». */
export function nomJour(jour: number, locale: string, format: "long" | "short" = "long"): string {
  // 7 janvier 2024 = dimanche.
  const texte = new Intl.DateTimeFormat(locale, { weekday: format, timeZone: "UTC" }).format(
    new Date(Date.UTC(2024, 0, 7 + jour)),
  );
  return texte.charAt(0).toLocaleUpperCase(locale) + texte.slice(1);
}
