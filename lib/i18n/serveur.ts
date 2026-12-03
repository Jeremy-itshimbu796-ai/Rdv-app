import "server-only";
import { cookies, headers } from "next/headers";
import { COOKIE_LANGUE, choisirLangue, type Langue } from "./config";
import { messagesPour } from "./messages";
import { creerTraducteur, type Traducteur } from "./traduire";

/** Langue de la requête : choix enregistré (cookie), sinon langue du navigateur, sinon français. */
export function obtenirLangue(): Langue {
  return choisirLangue(cookies().get(COOKIE_LANGUE)?.value, headers().get("accept-language"));
}

/** Traducteur pour les composants serveur : `const t = obtenirTraducteur(); t("accueil.hero.titreMot")`. */
export function obtenirTraducteur(langue: Langue = obtenirLangue()): Traducteur {
  return creerTraducteur(messagesPour(langue));
}
