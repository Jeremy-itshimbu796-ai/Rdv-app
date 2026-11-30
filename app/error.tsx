"use client";

import { EtatErreur } from "@/components/EtatErreur";

export default function Erreur({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <EtatErreur error={error} reset={reset} />;
}
