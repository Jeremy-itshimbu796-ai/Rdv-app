import { type Langue } from "../config";
import { fusionner, type Dictionnaire } from "../traduire";
import { en } from "./en";
import { fr } from "./fr";
import { pt } from "./pt";
import { sw } from "./sw";
import { ar } from "./ar";

/** Dictionnaires par langue (repli sur le français pour toute clé manquante). */
export const DICTIONNAIRES: Record<Langue, Dictionnaire> = {
  fr,
  en: en as Dictionnaire,
  pt: pt as Dictionnaire,
  sw: sw as Dictionnaire,
  ar: ar as Dictionnaire,
};

const cache = new Map<Langue, Dictionnaire>();

/** Dictionnaire complet d'une langue : ses textes, complétés par le français. */
export function messagesPour(langue: Langue): Dictionnaire {
  let dico = cache.get(langue);
  if (!dico) {
    dico = langue === "fr" ? (fr as Dictionnaire) : fusionner(fr as Dictionnaire, DICTIONNAIRES[langue]);
    cache.set(langue, dico);
  }
  return dico;
}
