/**
 * Traduction sans bibliothèque : clés pointées (« accueil.hero.titre »), variables {nom},
 * repli sur la langue source quand une clé manque. Fonctions pures, testées.
 */

/** Arbre de textes : chaque feuille est une chaîne. */
export type Dictionnaire = { [cle: string]: string | Dictionnaire };

/** Même forme que le dictionnaire source, mais chaque texte est facultatif. */
export type DictionnairePartiel<T> = { [K in keyof T]?: T[K] extends string ? string : DictionnairePartiel<T[K]> };

export type Variables = Record<string, string | number>;

export type Traducteur = (cle: string, variables?: Variables) => string;

function lire(dico: Dictionnaire | undefined, cle: string): string | undefined {
  let noeud: string | Dictionnaire | undefined = dico;
  for (const morceau of cle.split(".")) {
    if (!noeud || typeof noeud === "string") return undefined;
    noeud = noeud[morceau];
  }
  return typeof noeud === "string" ? noeud : undefined;
}

/** Remplace {variable} par sa valeur ; une variable absente reste visible pour être repérée. */
export function interpoler(texte: string, variables?: Variables): string {
  if (!variables) return texte;
  return texte.replace(/\{(\w+)\}/g, (tout, nom: string) =>
    Object.prototype.hasOwnProperty.call(variables, nom) ? String(variables[nom]) : tout,
  );
}

/** Fusion profonde : la langue cible, complétée par la source pour les clés manquantes. */
export function fusionner(source: Dictionnaire, cible: Dictionnaire | undefined): Dictionnaire {
  if (!cible) return source;
  const resultat: Dictionnaire = {};
  for (const [cle, valeur] of Object.entries(source)) {
    const autre = cible[cle];
    if (typeof valeur === "string") resultat[cle] = typeof autre === "string" && autre ? autre : valeur;
    else resultat[cle] = fusionner(valeur, typeof autre === "object" ? autre : undefined);
  }
  return resultat;
}

/** Traducteur sur un dictionnaire déjà fusionné ; une clé inconnue s'affiche telle quelle. */
export function creerTraducteur(dico: Dictionnaire): Traducteur {
  return (cle, variables) => interpoler(lire(dico, cle) ?? cle, variables);
}

/** Liste des clés manquantes d'une traduction (pour les tests de complétude). */
export function clesManquantes(source: Dictionnaire, cible: Dictionnaire | undefined, prefixe = ""): string[] {
  const manquantes: string[] = [];
  for (const [cle, valeur] of Object.entries(source)) {
    const chemin = prefixe ? `${prefixe}.${cle}` : cle;
    const autre = cible?.[cle];
    if (typeof valeur === "string") {
      if (typeof autre !== "string" || !autre.trim()) manquantes.push(chemin);
    } else {
      manquantes.push(...clesManquantes(valeur, typeof autre === "object" ? autre : undefined, chemin));
    }
  }
  return manquantes;
}

/** Variables {x} d'un texte, pour vérifier qu'une traduction garde les mêmes. */
export function variablesDe(texte: string): string[] {
  return Array.from(texte.matchAll(/\{(\w+)\}/g), (m) => m[1]).sort();
}

/** Liste stockée comme « a|b|c » dans les dictionnaires. */
export function enListe(texte: string): string[] {
  return texte
    .split("|")
    .map((x) => x.trim())
    .filter(Boolean);
}

/** Singulier / pluriel : lit « cle.un » quand n = 1 (ou 0 en français), sinon « cle.autre ». */
export function pluriel(t: Traducteur, cle: string, n: number, variables: Variables = {}): string {
  const un = n === 1 || (n === 0 && t(`${cle}.zeroSingulier`) === "oui");
  return t(`${cle}.${un ? "un" : "autre"}`, { n, ...variables });
}
