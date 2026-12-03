"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/Toast";
import { basculerPublicationAvis } from "./actions";
import { useT } from "@/components/i18n/LangueProvider";

export function BoutonPublication({ avisId, publie }: { avisId: string; publie: boolean }) {
  const t = useT();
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
          showToast("success", publie ? t("avisPro.masque") : t("avisPro.visible"));
          router.refresh();
        })
      }
    >
      {pending ? "…" : publie ? t("avisPro.masquer") : t("avisPro.afficher")}
    </button>
  );
}
