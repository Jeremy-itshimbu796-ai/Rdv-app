"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { WhatsAppIcon } from "@/components/Icons";
import { useToast } from "@/components/Toast";
import { useT } from "@/components/i18n/LangueProvider";
import { marquerRelance, offrirRecompense } from "./fidelite-actions";

/** « Récompense offerte » : décompte une récompense gagnée sur la carte du client. */
export function BoutonOffrir({ clientId }: { clientId: string }) {
  const t = useT();
  const showToast = useToast();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      className="dash-btn"
      disabled={pending}
      aria-busy={pending}
      onClick={() =>
        startTransition(async () => {
          const r = await offrirRecompense(clientId);
          if (!r.success) {
            showToast("error", r.error);
            return;
          }
          showToast("success", t("fidelite.carte.offerteOk"));
          router.refresh();
        })
      }
    >
      {t("fidelite.carte.offrir")}
    </button>
  );
}

/** Ouvre WhatsApp avec le message de relance prêt, puis note la date de relance. */
export function BoutonRelancer({
  clientId,
  lienWhatsapp,
  dejaRelance,
}: {
  clientId: string;
  lienWhatsapp: string;
  dejaRelance: boolean;
}) {
  const t = useT();
  const router = useRouter();
  const [, startTransition] = useTransition();
  return (
    <a
      className={`dash-btn relance-whatsapp ${dejaRelance ? "dash-btn-secondary" : ""}`}
      href={lienWhatsapp}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() =>
        startTransition(async () => {
          await marquerRelance(clientId);
          router.refresh();
        })
      }
    >
      <WhatsAppIcon size={18} />
      {dejaRelance ? t("fidelite.relance.relancerEncore") : t("fidelite.relance.relancer")}
    </a>
  );
}
