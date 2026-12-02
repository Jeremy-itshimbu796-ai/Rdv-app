"use client";

import { useState, useTransition } from "react";
import { useToast } from "@/components/Toast";
import { mettreAJourAlertes } from "./actions";

/** Interrupteur : recevoir un WhatsApp à chaque réservation en ligne. */
export function AlertesForm({ actif, telephone }: { actif: boolean; telephone: string }) {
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
      showToast("success", nouvelle ? "Alertes WhatsApp activées." : "Alertes WhatsApp désactivées.");
    });
  }

  return (
    <div className="alertes-ligne">
      <div>
        <p className="alertes-titre">Alerte WhatsApp à chaque réservation en ligne</p>
        <p className="dash-card-subtitle">
          Envoyée au <span className="mono">{telephone}</span>. Les nouvelles réservations et les annulations
          apparaissent aussi dans la cloche, en haut de l&apos;écran.
        </p>
      </div>
      <label className="interrupteur">
        <input
          type="checkbox"
          role="switch"
          checked={valeur}
          disabled={pending}
          onChange={(e) => basculer(e.target.checked)}
          aria-label="Alerte WhatsApp à chaque réservation en ligne"
        />
        <span className="interrupteur-piste" aria-hidden="true" />
      </label>
    </div>
  );
}
