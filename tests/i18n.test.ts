import { test } from "node:test";
import assert from "node:assert/strict";
import { LANGUES_ACTIVES, choisirLangue, langueDepuisAcceptLanguage, sensEcriture } from "../lib/i18n/config";
import { DICTIONNAIRES, messagesPour } from "../lib/i18n/messages";
import { fr } from "../lib/i18n/messages/fr";
import {
  clesManquantes,
  creerTraducteur,
  enListe,
  fusionner,
  interpoler,
  variablesDe,
  type Dictionnaire,
} from "../lib/i18n/traduire";

test("i18n : langue du navigateur (Accept-Language)", () => {
  assert.equal(langueDepuisAcceptLanguage("en-US,en;q=0.9,fr;q=0.8"), "en");
  assert.equal(langueDepuisAcceptLanguage("fr-CD,fr;q=0.9"), "fr");
  assert.equal(langueDepuisAcceptLanguage("de-DE,fr;q=0.5"), "fr");
  assert.equal(langueDepuisAcceptLanguage("fr;q=0.4,en;q=0.9"), "en");
  assert.equal(langueDepuisAcceptLanguage("zh-CN"), null);
  assert.equal(langueDepuisAcceptLanguage(""), null);
});

test("i18n : priorité cookie > navigateur > français", () => {
  assert.equal(choisirLangue("en", "fr-FR"), "en");
  assert.equal(choisirLangue(undefined, "en-GB"), "en");
  assert.equal(choisirLangue("xx", "zh"), "fr");
  assert.equal(choisirLangue(undefined, undefined), "fr");
});

test("i18n : l'arabe s'écrit de droite à gauche", () => {
  assert.equal(sensEcriture("ar"), "rtl");
  assert.equal(sensEcriture("fr"), "ltr");
});

test("i18n : variables, repli et listes", () => {
  assert.equal(interpoler("Étape {numero}", { numero: "02" }), "Étape 02");
  assert.equal(interpoler("Bonjour {nom}", {}), "Bonjour {nom}");
  const dico = fusionner({ a: "A fr", b: { c: "C fr" } }, { a: "A en", b: { c: "" } });
  const t = creerTraducteur(dico);
  assert.equal(t("a"), "A en");
  assert.equal(t("b.c"), "C fr");
  assert.equal(t("inconnue.cle"), "inconnue.cle");
  assert.deepEqual(enListe("un| deux |trois"), ["un", "deux", "trois"]);
});

test("i18n : chaque langue active est complète et garde les mêmes variables", () => {
  for (const langue of LANGUES_ACTIVES) {
    if (langue === "fr") continue;
    assert.deepEqual(
      clesManquantes(fr as Dictionnaire, DICTIONNAIRES[langue]),
      [],
      `traductions manquantes en ${langue}`,
    );
    const source = creerTraducteur(fr as Dictionnaire);
    const cible = creerTraducteur(messagesPour(langue));
    const verifier = (noeud: Dictionnaire, prefixe: string) => {
      for (const [cle, valeur] of Object.entries(noeud)) {
        const chemin = prefixe ? `${prefixe}.${cle}` : cle;
        if (typeof valeur === "string") {
          assert.deepEqual(variablesDe(cible(chemin)), variablesDe(source(chemin)), `${langue} : ${chemin}`);
          assert.equal(enListe(cible(chemin)).length, enListe(source(chemin)).length, `${langue} : ${chemin} (liste)`);
        } else verifier(valeur, chemin);
      }
    };
    verifier(fr as Dictionnaire, "");
  }
});
