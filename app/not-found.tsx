import Link from "next/link";
import { obtenirTraducteur } from "@/lib/i18n/serveur";

export default function NotFound() {
  const t = obtenirTraducteur();
  return (
    <main className="not-found-shell">
      <span className="eyebrow">{t("erreurs.introuvablePastille")}</span>
      <h1>{t("erreurs.introuvableTitre")}</h1>
      <p>{t("erreurs.introuvableTexte")}</p>
      <Link href="/" className="not-found-link">
        {t("erreurs.retourTonApp")}
      </Link>
    </main>
  );
}
