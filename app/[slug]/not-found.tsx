import Link from "next/link";
import { obtenirTraducteur } from "@/lib/i18n/serveur";

export default function ReservationIntrouvable() {
  const t = obtenirTraducteur();
  return (
    <main className="not-found-shell">
      <span className="eyebrow">{t("reservation.introuvable.pastille")}</span>
      <h1>{t("reservation.introuvable.titre")}</h1>
      <p>{t("reservation.introuvable.texte")}</p>
      <Link href="/" className="not-found-link">
        {t("reservation.introuvable.lien")}
      </Link>
    </main>
  );
}
