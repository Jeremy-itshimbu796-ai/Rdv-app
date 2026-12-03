import type { Metadata } from "next";
import { obtenirTraducteur } from "@/lib/i18n/serveur";

export function generateMetadata(): Metadata {
  return { title: obtenirTraducteur()("erreurs.horsLigneTitrePage"), robots: { index: false } };
}

/** Page servie par le service worker quand une page n'est pas disponible sans réseau. */
export default function HorsLignePage() {
  const t = obtenirTraducteur();
  return (
    <main className="not-found-shell">
      <span className="eyebrow">{t("erreurs.horsLigne")}</span>
      <h1>{t("erreurs.horsLigneTitre")}</h1>
      <p>{t("erreurs.horsLigneTexte")}</p>
      <a href="" className="not-found-link">
        {t("erreurs.reessayer")}
      </a>
    </main>
  );
}
