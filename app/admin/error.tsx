"use client";

import { EtatErreur } from "@/components/EtatErreur";

export default function ErreurAdmin({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <EtatErreur
      error={error}
      reset={reset}
      titre="Les données d'administration sont indisponibles."
      lienRetour={{ href: "/admin", label: "Retour à la vue d'ensemble" }}
    />
  );
}
