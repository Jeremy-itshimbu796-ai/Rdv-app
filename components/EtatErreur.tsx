"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useT } from "@/components/i18n/LangueProvider";

/** Écran d'erreur partagé par les fichiers error.tsx : message clair, bouton pour réessayer. */
export function EtatErreur({
  error,
  reset,
  titre,
  lienRetour,
}: {
  error: Error & { digest?: string };
  reset: () => void;
  titre?: string;
  lienRetour?: { href: string; label: string };
}) {
  const t = useT();
  useEffect(() => {
    // En production, Next.js masque le message : seul l'identifiant (digest) permet de retrouver l'erreur dans les logs Vercel.
    console.error(error);
  }, [error]);

  return (
    <main className="not-found-shell" role="alert">
      <span className="eyebrow">{t("erreurs.oups")}</span>
      <h1>{titre ?? t("erreurs.titre")}</h1>
      <p>{t("erreurs.texte")}</p>
      {error.digest && <p className="etat-erreur-code mono">{t("erreurs.reference", { code: error.digest })}</p>}
      <div className="etat-erreur-actions">
        <button type="button" className="not-found-link" onClick={reset}>
          {t("erreurs.reessayer")}
        </button>
        <Link href={lienRetour?.href ?? "/"} className="etat-erreur-lien">
          {lienRetour?.label ?? t("erreurs.retourAccueil")}
        </Link>
      </div>
    </main>
  );
}
