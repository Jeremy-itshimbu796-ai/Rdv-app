"use client";

import { EtatErreur } from "@/components/EtatErreur";
import { useT } from "@/components/i18n/LangueProvider";

export default function ErreurDashboard({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useT();
  return (
    <EtatErreur
      error={error}
      reset={reset}
      titre={t("erreurs.pageIndisponible")}
      lienRetour={{ href: "/dashboard", label: t("erreurs.retourTableau") }}
    />
  );
}
