import { type Langue } from "../config";
import { fusionner, type Dictionnaire } from "../traduire";
import { en } from "./en";
import { fr } from "./fr";

/** Dictionnaires par langue. pt, sw et ar se remplissent aux lots suivants (repli sur le français). */
export const DICTIONNAIRES: Record<Langue, Dictionnaire> = {
  fr,
  en: en as Dictionnaire,
  pt: {},
  sw: {},
  ar: {},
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
