/**
 * Calculs de dates dans le fuseau horaire du commerce (et non celui du serveur, UTC sur Vercel,
 * ni celui du navigateur). Les « jours » sont des chaînes AAAA-MM-JJ, les « heures » HH:MM.
 * Aucune dépendance : utilisable côté serveur, côté client et dans les tests.
 */

export const FUSEAU_DEFAUT = "Africa/Kinshasa";

const REGEX_JOUR = /^\d{4}-\d{2}-\d{2}$/;
const REGEX_HEURE = /^([01]\d|2[0-3]):[0-5]\d$/;

export function estJour(valeur: unknown): valeur is string {
  return typeof valeur === "string" && REGEX_JOUR.test(valeur) && !Number.isNaN(Date.parse(`${valeur}T00:00:00Z`));
}

export function estHeure(valeur: unknown): valeur is string {
  return typeof valeur === "string" && REGEX_HEURE.test(valeur);
}

function parties(date: Date, fuseau: string) {
  const formatteur = new Intl.DateTimeFormat("en-CA", {
    timeZone: fuseau,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  const p: Record<string, string> = {};
  for (const { type, value } of formatteur.formatToParts(date)) p[type] = value;
  return {
    annee: Number(p.year),
    mois: Number(p.month),
    jour: Number(p.day),
    heure: Number(p.hour),
    minute: Number(p.minute),
    seconde: Number(p.second),
  };
}

/** Décalage du fuseau par rapport à UTC, en minutes, à un instant donné (ex. +60 à Kinshasa). */
export function decalageMinutes(date: Date, fuseau: string): number {
  const p = parties(date, fuseau);
  const commeUtc = Date.UTC(p.annee, p.mois - 1, p.jour, p.heure, p.minute, p.seconde);
  return Math.round((commeUtc - Math.floor(date.getTime() / 1000) * 1000) / 60_000);
}

/** Instant UTC correspondant à « jour + heure » vus dans le fuseau du commerce. */
export function versUtc(jour: string, heure: string, fuseau: string): Date {
  const [a, m, j] = jour.split("-").map(Number);
  const [h, min] = heure.split(":").map(Number);
  const naif = Date.UTC(a, m - 1, j, h, min);
  // Deux passes pour tomber juste même autour d'un changement d'heure.
  let instant = naif - decalageMinutes(new Date(naif), fuseau) * 60_000;
  instant = naif - decalageMinutes(new Date(instant), fuseau) * 60_000;
  return new Date(instant);
}

/** Jour AAAA-MM-JJ d'un instant, dans le fuseau du commerce. */
export function jourLocal(date: Date, fuseau: string): string {
  const p = parties(date, fuseau);
  return `${p.annee}-${String(p.mois).padStart(2, "0")}-${String(p.jour).padStart(2, "0")}`;
}

/** Heure HH:MM d'un instant, dans le fuseau du commerce. */
export function heureLocale(date: Date, fuseau: string): string {
  const p = parties(date, fuseau);
  return `${String(p.heure).padStart(2, "0")}:${String(p.minute).padStart(2, "0")}`;
}

/** Minutes écoulées depuis minuit (heure locale du commerce). */
export function minutesDansJournee(date: Date, fuseau: string): number {
  const p = parties(date, fuseau);
  return p.heure * 60 + p.minute;
}

export function heureEnMinutes(heure: string): number {
  const [h, m] = heure.split(":").map(Number);
  return h * 60 + m;
}

export function minutesEnHeure(minutes: number): string {
  const borne = Math.max(0, Math.min(23 * 60 + 59, Math.round(minutes)));
  return `${String(Math.floor(borne / 60)).padStart(2, "0")}:${String(borne % 60).padStart(2, "0")}`;
}

/** Ajoute n jours à un jour AAAA-MM-JJ (calcul calendaire, sans fuseau). */
export function ajouterJours(jour: string, n: number): string {
  const d = new Date(`${jour}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** 0 = dimanche … 6 = samedi (comme business_hours.jour_semaine). */
export function jourDeSemaine(jour: string): number {
  return new Date(`${jour}T12:00:00Z`).getUTCDay();
}

/** Lundi de la semaine contenant ce jour. */
export function debutSemaine(jour: string): string {
  const dow = jourDeSemaine(jour);
  return ajouterJours(jour, dow === 0 ? -6 : 1 - dow);
}

export function formaterJour(jour: string, options: Intl.DateTimeFormatOptions, locale = "fr-FR"): string {
  return new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(new Date(`${jour}T12:00:00Z`));
}
