/**
 * Outils de localisation du commerce : code Plus (Open Location Code de Google),
 * liens d'itinéraire, fuseau horaire suggéré en RDC. Fonctions pures, testées.
 */

const ALPHABET = "23456789CFGHJMPQRVWX";
const BASE = ALPHABET.length; // 20
const LONGUEUR_PAIRES = 10;
const POSITION_SEPARATEUR = 8;
const LIGNES_GRILLE = 5;
const COLONNES_GRILLE = 4;
const LONGUEUR_GRILLE = 5;
const PRECISION_PAIRES = 8000; // BASE^3
const PRECISION_LAT_FINALE = PRECISION_PAIRES * LIGNES_GRILLE ** LONGUEUR_GRILLE;
const PRECISION_LNG_FINALE = PRECISION_PAIRES * COLONNES_GRILLE ** LONGUEUR_GRILLE;

/**
 * Code Plus à 10 caractères (précision ~14 m), ex. « 5H6G6GJV+X4 ».
 * Il se tape tel quel dans Google Maps et remplace une adresse là où les rues n'ont pas de nom.
 * Implémentation de la spécification Open Location Code (encodage de référence).
 */
export function codePlus(latitude: number, longitude: number): string {
  let lat = Math.min(90, Math.max(-90, latitude));
  let lng = longitude;
  while (lng < -180) lng += 360;
  while (lng >= 180) lng -= 360;
  if (lat === 90) lat -= 0.000125; // précision d'un code à 10 caractères

  let latVal = Math.floor(Math.round((lat + 90) * PRECISION_LAT_FINALE * 1e6) / 1e6);
  let lngVal = Math.floor(Math.round((lng + 180) * PRECISION_LNG_FINALE * 1e6) / 1e6);
  latVal = Math.floor(latVal / LIGNES_GRILLE ** LONGUEUR_GRILLE);
  lngVal = Math.floor(lngVal / COLONNES_GRILLE ** LONGUEUR_GRILLE);

  let code = "";
  for (let i = 0; i < LONGUEUR_PAIRES / 2; i++) {
    code = ALPHABET.charAt(lngVal % BASE) + code;
    code = ALPHABET.charAt(latVal % BASE) + code;
    latVal = Math.floor(latVal / BASE);
    lngVal = Math.floor(lngVal / BASE);
  }
  return `${code.slice(0, POSITION_SEPARATEUR)}+${code.slice(POSITION_SEPARATEUR)}`;
}

export type Position = { latitude: number; longitude: number };

export function positionValide(p: { latitude?: number | null; longitude?: number | null }): p is Position {
  return (
    typeof p.latitude === "number" &&
    typeof p.longitude === "number" &&
    Number.isFinite(p.latitude) &&
    Number.isFinite(p.longitude) &&
    Math.abs(p.latitude) <= 90 &&
    Math.abs(p.longitude) <= 180 &&
    !(p.latitude === 0 && p.longitude === 0)
  );
}

const fixe = (n: number) => n.toFixed(6);

/** Itinéraire Google Maps depuis la position du client (application ouverte sur téléphone). */
export function lienItineraireGoogle(p: Position): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${fixe(p.latitude)},${fixe(p.longitude)}`;
}

export function lienWaze(p: Position): string {
  return `https://waze.com/ul?ll=${fixe(p.latitude)},${fixe(p.longitude)}&navigate=yes`;
}

/** Lien à partager (WhatsApp, chauffeur, taxi-moto). */
export function lienPosition(p: Position): string {
  return `https://maps.google.com/?q=${fixe(p.latitude)},${fixe(p.longitude)}`;
}

/** Sans position GPS : recherche Google Maps sur l'adresse texte. */
export function lienRechercheAdresse(morceaux: (string | null | undefined)[]): string | null {
  const texte = morceaux.filter((m) => m && m.trim()).join(", ");
  return texte ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(texte)}` : null;
}

/**
 * La RDC a deux fuseaux : l'ouest (Kinshasa, Kongo-Central, Équateur…) en UTC+1,
 * l'est (Katanga, Kasaï, Kivu, Ituri…) en UTC+2. La limite suit à peu près le méridien 22,5° E.
 */
export function fuseauSuggere(longitude: number): "Africa/Kinshasa" | "Africa/Lubumbashi" {
  return longitude >= 22.5 ? "Africa/Lubumbashi" : "Africa/Kinshasa";
}

export const FUSEAUX_RDC = [
  { valeur: "Africa/Lubumbashi", libelle: "Est de la RDC — Lubumbashi, Likasi, Kolwezi, Goma, Bukavu… (UTC+2)" },
  { valeur: "Africa/Kinshasa", libelle: "Ouest de la RDC — Kinshasa, Matadi, Mbandaka… (UTC+1)" },
] as const;

export const VILLES_RDC = [
  "Lubumbashi",
  "Kinshasa",
  "Likasi",
  "Kolwezi",
  "Kipushi",
  "Kamina",
  "Goma",
  "Bukavu",
  "Kisangani",
  "Mbuji-Mayi",
  "Kananga",
  "Matadi",
  "Boma",
  "Mbandaka",
  "Bunia",
  "Uvira",
  "Kikwit",
];
