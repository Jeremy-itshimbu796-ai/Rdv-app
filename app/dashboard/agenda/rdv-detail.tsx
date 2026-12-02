"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Modal } from "@/components/Modal";
import { Badge } from "@/components/Badge";
import { useToast } from "@/components/Toast";
import { LIBELLES_STATUT_RDV, tonaliteStatutRdv } from "@/lib/format";
import { formaterJour, minutesEnHeure } from "@/lib/fuseau";
import { changerStatut } from "../rendez-vous/actions";
import type { RdvAgenda } from "./agenda";

export function RdvDetailModal({
  rdv,
  collaborateurNom,
  estPasse,
  onFermer,
  onModifier,
  onSucces,
}: {
  rdv: RdvAgenda;
  collaborateurNom: string | null;
  estPasse: boolean;
  onFermer: () => void;
  onModifier: () => void;
  onSucces: () => void;
}) {
  const [pending, startTransition] = useTransition();
  const [confirmerAnnulation, setConfirmerAnnulation] = useState(false);
  const showToast = useToast();
  const whatsapp = rdv.clientTelephone.replace(/[^\d]/g, "");
  const lienPrive = `${(process.env.NEXT_PUBLIC_APP_URL ?? "").replace(/\/$/, "")}/rdv/${rdv.token}`;
  const prenom = rdv.clientNom.trim().split(/\s+/)[0];
  const messageAvis = `Bonjour ${prenom}, merci pour votre visite ! Votre avis nous aide beaucoup : ${lienPrive}`;

  function appliquer(statut: "termine" | "no_show" | "annule", message: string) {
    startTransition(async () => {
      const resultat = await changerStatut(rdv.id, statut);
      if (!resultat.success) {
        showToast("error", resultat.error);
        return;
      }
      showToast("success", message);
      onSucces();
    });
  }

  return (
    <Modal titre="Rendez-vous" onFermer={onFermer}>
      <div className="rdv-detail">
        <div className="rdv-detail-entete">
          <div>
            <p className="rdv-detail-quand">
              {formaterJour(rdv.jour, { weekday: "long", day: "numeric", month: "long" })} · {minutesEnHeure(rdv.debut)}{" "}
              – {minutesEnHeure(rdv.fin)}
            </p>
            <h3 className="rdv-detail-client">{rdv.clientNom}</h3>
            <p className="rdv-detail-service">
              {rdv.serviceNom ?? "Sans prestation précise"} · {rdv.duree} min
              {rdv.enLigne ? " · réservé en ligne" : " · ajouté par vous"}
              {collaborateurNom ? ` · avec ${collaborateurNom}` : ""}
            </p>
          </div>
          <Badge tonalite={tonaliteStatutRdv(rdv.statut)}>{LIBELLES_STATUT_RDV[rdv.statut] ?? rdv.statut}</Badge>
        </div>

        <div className="rdv-detail-contact">
          <a
            href={`https://wa.me/${whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="dash-btn dash-btn-secondary"
          >
            Écrire sur WhatsApp
          </a>
          {rdv.clientId && (
            <Link href={`/dashboard/clients/${rdv.clientId}`} className="dash-btn dash-btn-secondary">
              Fiche client
            </Link>
          )}
        </div>

        {rdv.notes && <p className="rdv-detail-notes">{rdv.notes}</p>}

        {rdv.statut === "confirme" && (
          <div className="rdv-detail-actions">
            {estPasse ? (
              <>
                <button
                  type="button"
                  className="dash-btn"
                  disabled={pending}
                  onClick={() => appliquer("termine", "Rendez-vous marqué comme terminé.")}
                >
                  Client venu
                </button>
                <button
                  type="button"
                  className="dash-btn dash-btn-secondary"
                  disabled={pending}
                  onClick={() => appliquer("no_show", "Absence enregistrée.")}
                >
                  Client absent
                </button>
              </>
            ) : (
              <button type="button" className="dash-btn" disabled={pending} onClick={onModifier}>
                Modifier ou déplacer
              </button>
            )}

            {confirmerAnnulation ? (
              <div className="dash-confirm-box" role="alertdialog" aria-label="Confirmer l'annulation">
                <p>Annuler ce rendez-vous ? Le créneau redeviendra libre.</p>
                <div className="dash-confirm-actions">
                  <button
                    type="button"
                    className="dash-btn dash-btn-danger"
                    disabled={pending}
                    onClick={() => appliquer("annule", "Rendez-vous annulé.")}
                  >
                    {pending ? "Annulation…" : "Oui, annuler"}
                  </button>
                  <button
                    type="button"
                    className="dash-btn dash-btn-secondary"
                    disabled={pending}
                    onClick={() => setConfirmerAnnulation(false)}
                  >
                    Non
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                className="dash-btn-text rdv-detail-annuler"
                disabled={pending}
                onClick={() => setConfirmerAnnulation(true)}
              >
                Annuler le rendez-vous
              </button>
            )}
          </div>
        )}

        {rdv.statut === "termine" && (
          <div className="rdv-detail-avis">
            <p>Votre client est satisfait ? Demandez-lui un avis : il apparaîtra sur votre page de réservation.</p>
            <a
              href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(messageAvis)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="dash-btn"
            >
              Demander un avis sur WhatsApp
            </a>
          </div>
        )}

        {rdv.statut !== "confirme" && (
          <div className="rdv-detail-actions">
            <button type="button" className="dash-btn dash-btn-secondary" disabled={pending} onClick={onModifier}>
              Modifier
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
}
