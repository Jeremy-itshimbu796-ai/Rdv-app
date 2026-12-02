"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/Toast";
import { basculerPublicationAvis } from "./actions";

export function BoutonPublication({ avisId, publie }: { avisId: string; publie: boolean }) {
  const [pending, startTransition] = useTransition();
  const showToast = useToast();
  const router = useRouter();

  return (
    <button
      type="button"
      className="dash-btn-text"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          const r = await basculerPublicationAvis(avisId, !publie);
          if (!r.success) {
            showToast("error", r.error);
            return;
          }
          showToast("success", publie ? "Avis masqué de votre page." : "Avis de nouveau visible.");
          router.refresh();
        })
      }
    >
      {pending ? "…" : publie ? "Masquer de ma page" : "Afficher sur ma page"}
    </button>
  );
}
