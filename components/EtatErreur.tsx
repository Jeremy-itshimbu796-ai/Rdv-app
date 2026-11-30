"use client";

import { useEffect } from "react";
import Link from "next/link";

/** Écran d'erreur partagé par les fichiers error.tsx : message clair, bouton pour réessayer. */
export function EtatErreur({
  error,
  reset,
  titre = "Une erreur est survenue.",
  lienRetour = { href: "/", label: "Retour à l'accueil" },
}: {
  error: Error & { digest?: string };
  reset: () => void;
  titre?: string;
  lienRetour?: { href: string; label: string };
}) {
  useEffect(() => {
    // En production, Next.js masque le message : seul l'identifiant (digest) permet de retrouver l'erreur dans les logs Vercel.
    console.error(error);
  }, [error]);

  return (
    <main className="not-found-shell" role="alert">
      <span className="eyebrow">Oups</span>
      <h1>{titre}</h1>
      <p>
        Ce n&apos;est pas de votre faute. Réessayez dans un instant ; si le problème continue, contactez le support
        TonApp.
      </p>
      {error.digest && <p className="etat-erreur-code mono">Référence : {error.digest}</p>}
      <div className="etat-erreur-actions">
        <button type="button" className="not-found-link" onClick={reset}>
          Réessayer
        </button>
        <Link href={lienRetour.href} className="etat-erreur-lien">
          {lienRetour.label}
        </Link>
      </div>
    </main>
  );
}
