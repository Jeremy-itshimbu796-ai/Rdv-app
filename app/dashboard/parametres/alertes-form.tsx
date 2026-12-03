"use client";

import { useState, useTransition } from "react";
import { useToast } from "@/components/Toast";
import { mettreAJourAlertes } from "./actions";
import { useT } from "@/components/i18n/LangueProvider";

/** Interrupteur : recevoir un WhatsApp à chaque réservation en ligne. */
export function AlertesForm({ actif, telephone }: { actif: boolean; telephone: string }) {
  const t = useT();
  const [valeur, setValeur] = useState(actif);
  const [pending, startTransition] = useTransition();
  const showToast = useToast();

  function basculer(nouvelle: boolean) {
    setValeur(nouvelle);
    startTransition(async () => {
      const resultat = await mettreAJourAlertes(nouvelle);
      if (!resultat.success) {
        setValeur(!nouvelle);
        showToast("error", resultat.error);
        return;
      }
      showToast("success", nouvelle ? t("parametres.alertes.activees") : t("parametres.alertes.desactivees"));
    });
  }

  return (
    <div className="alertes-ligne">
      <div>
        <p className="alertes-titre">{t("parametres.alertes.titre")}</p>
        <p className="dash-card-subtitle">{t("parametres.alertes.envoyeeA", { telephone })}</p>
      </div>
      <label className="interrupteur">
        <input
          type="checkbox"
          role="switch"
          checked={valeur}
          disabled={pending}
          onChange={(e) => basculer(e.target.checked)}
          aria-label={t("parametres.alertes.titre")}
        />
        <span className="interrupteur-piste" aria-hidden="true" />
      </label>
    </div>
  );
}
