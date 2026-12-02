/**
 * Génération d'un calendrier iCalendar (RFC 5545) pour l'abonnement depuis Google Agenda,
 * Outlook ou l'iPhone. Fonctions pures, testées (tests/ical.test.ts).
 */

export type EvenementIcal = {
  uid: string;
  debut: Date;
  fin: Date;
  titre: string;
  description?: string;
  lieu?: string;
  annule?: boolean;
  modifieLe?: Date;
};

/** Échappement des valeurs texte (RFC 5545 §3.3.11). */
export function echapperTexte(valeur: string): string {
  return valeur.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

/** Date UTC au format iCalendar : 20300107T083000Z. */
export function dateIcal(date: Date): string {
  return date
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
}

/** Coupe les lignes à 75 octets (RFC 5545 §3.1), sans couper un caractère UTF-8. */
export function plierLigne(ligne: string): string {
  const morceaux: string[] = [];
  let courant = "";
  let octets = 0;
  for (const caractere of ligne) {
    const taille = new TextEncoder().encode(caractere).length;
    const limite = morceaux.length === 0 ? 75 : 74; // les suites commencent par une espace
    if (octets + taille > limite) {
      morceaux.push(courant);
      courant = "";
      octets = 0;
    }
    courant += caractere;
    octets += taille;
  }
  morceaux.push(courant);
  return morceaux.join("\r\n ");
}

export function genererIcal(nomCalendrier: string, evenements: EvenementIcal[], maintenant = new Date()): string {
  const lignes = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//TonApp//Agenda//FR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${echapperTexte(nomCalendrier)}`,
    "REFRESH-INTERVAL;VALUE=DURATION:PT15M",
    "X-PUBLISHED-TTL:PT15M",
  ];
  for (const e of evenements) {
    lignes.push(
      "BEGIN:VEVENT",
      `UID:${e.uid}`,
      `DTSTAMP:${dateIcal(maintenant)}`,
      `LAST-MODIFIED:${dateIcal(e.modifieLe ?? maintenant)}`,
      `DTSTART:${dateIcal(e.debut)}`,
      `DTEND:${dateIcal(e.fin)}`,
      `SUMMARY:${echapperTexte(e.titre)}`,
    );
    if (e.description) lignes.push(`DESCRIPTION:${echapperTexte(e.description)}`);
    if (e.lieu) lignes.push(`LOCATION:${echapperTexte(e.lieu)}`);
    lignes.push(`STATUS:${e.annule ? "CANCELLED" : "CONFIRMED"}`, "TRANSP:OPAQUE", "END:VEVENT");
  }
  lignes.push("END:VCALENDAR");
  return lignes.map(plierLigne).join("\r\n") + "\r\n";
}
