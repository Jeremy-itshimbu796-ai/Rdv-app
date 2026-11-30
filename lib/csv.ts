/**
 * Génère un CSV compatible Excel (séparateur « ; » comme dans Excel en français,
 * BOM UTF-8 pour que les accents s'affichent correctement à l'ouverture).
 * Les cellules commençant par = + - @ sont neutralisées (injection de formules).
 */
const SEPARATEUR = ";";

function cellule(valeur: string | number | null | undefined): string {
  let texte = valeur === null || valeur === undefined ? "" : String(valeur);
  // Un numéro de téléphone ou un montant (+243…, -5.00) reste tel quel.
  if (/^[=+\-@\t\r]/.test(texte) && !/^[+-]?\d[\d\s.]*$/.test(texte)) texte = `'${texte}`;
  if (/[";\n\r]/.test(texte)) texte = `"${texte.replace(/"/g, '""')}"`;
  return texte;
}

export function versCsv(entetes: string[], lignes: (string | number | null | undefined)[][]): string {
  const contenu = [entetes, ...lignes].map((ligne) => ligne.map(cellule).join(SEPARATEUR)).join("\r\n");
  return `﻿${contenu}\r\n`;
}
