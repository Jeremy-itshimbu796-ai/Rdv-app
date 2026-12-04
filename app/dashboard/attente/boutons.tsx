"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { WhatsAppIcon } from "@/components/Icons";
import { useToast } from "@/components/Toast";
import { useT } from "@/components/i18n/LangueProvider";
import { changerStatutAttente } from "./actions";

/** Ouvre WhatsApp avec le message prêt, puis marque l'inscription « prévenue ». */
export function BoutonPrevenir({
  id,
  lienWhatsapp,
  dejaPrevenu,
}: {
  id: string;
  lienWhatsapp: string;
  dejaPrevenu: boolean;
}) {
  const t = useT();
  const router = useRouter();
  const [, startTransition] = useTransition();
  return (
    <a
      className="dash-btn attente-whatsapp"
      href={lienWhatsapp}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() =>
        startTransition(async () => {
          if (!dejaPrevenu) {
            await changerStatutAttente(id, "prevenu");
            router.refresh();
          }
        })
      }
    >
      <WhatsAppIcon size={18} />
      {dejaPrevenu ? t("attente.pro.prevenirEncore") : t("attente.pro.prevenir")}
    </a>
  );
}

export function BoutonsStatut({ id }: { id: string }) {
  const t = useT();
  const showToast = useToast();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const appliquer = (statut: "reserve" | "retire", message: string) =>
    startTransition(async () => {
      const r = await changerStatutAttente(id, statut);
      if (!r.success) {
        showToast("error", r.error);
        return;
      }
      showToast("success", message);
      router.refresh();
    });
  return (
    <>
      <button
        type="button"
        className="dash-btn-text"
        disabled={pending}
        onClick={() => appliquer("reserve", t("attente.pro.reserveOk"))}
      >
        {t("attente.pro.aReserve")}
      </button>
      <button
        type="button"
        className="dash-btn-text dash-btn-text-danger"
        disabled={pending}
        onClick={() => appliquer("retire", t("attente.pro.retireOk"))}
      >
        {t("attente.pro.retirer")}
      </button>
    </>
  );
}
