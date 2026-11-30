"use client";

import { EtatErreur } from "@/components/EtatErreur";

export default function ErreurDashboard({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <EtatErreur
      error={error}
      reset={reset}
      titre="Impossible d'afficher cette page."
      lienRetour={{ href: "/dashboard", label: "Retour au tableau de bord" }}
    />
  );
}
