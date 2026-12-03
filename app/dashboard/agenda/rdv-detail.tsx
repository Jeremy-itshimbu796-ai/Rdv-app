"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Modal } from "@/components/Modal";
import { Badge } from "@/components/Badge";
import { useToast } from "@/components/Toast";
import { tonaliteStatutRdv } from "@/lib/format";
import { formaterJour, minutesEnHeure } from "@/lib/fuseau";
import { changerStatut } from "../rendez-vous/actions";
import type { RdvAgenda } from "./agenda";
import { useLangue, useT } from "@/components/i18n/LangueProvider";
import { localeIntl } from "@/lib/i18n/config";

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
  const t = useT();
  const locale = localeIntl(useLangue());
  const [pending, startTransition] = useTransition();
  const [confirmerAnnulation, setConfirmerAnnulation] = useState(false);
  const showToast = useToast();
  const whatsapp = rdv.clientTelephone.replace(/[^\d]/g, "");
  const lienPrive = `${(process.env.NEXT_PUBLIC_APP_URL ?? "").replace(/\/$/, "")}/rdv/${rdv.token}`;
  const prenom = rdv.clientNom.trim().split(/\s+/)[0];
  const messageAvis = t("agenda.detail.messageAvis", { prenom, lien: lienPrive });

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
    <Modal titre={t("agenda.detail.titre")} onFermer={onFermer}>
      <div className="rdv-detail">
        <div className="rdv-detail-entete">
          <div>
            <p className="rdv-detail-quand">
              {formaterJour(rdv.jour, { weekday: "long", day: "numeric", month: "long" }, locale)} ·{" "}
              {minutesEnHeure(rdv.debut)} – {minutesEnHeure(rdv.fin)}
            </p>
            <h3 className="rdv-detail-client">{rdv.clientNom}</h3>
            <p className="rdv-detail-service">
              {rdv.serviceNom ?? t("agenda.form.sansPrestation")} · {t("agenda.detail.duree", { n: rdv.duree })}
              {rdv.enLigne ? t("agenda.detail.reserveEnLigne") : t("agenda.detail.ajouteParVous")}
              {collaborateurNom ? t("agenda.detail.avec", { nom: collaborateurNom }) : ""}
            </p>
          </div>
          <Badge tonalite={tonaliteStatutRdv(rdv.statut)}>{t(`statuts.rdv.${rdv.statut}`)}</Badge>
        </div>

        <div className="rdv-detail-contact">
          <a
            href={`https://wa.me/${whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="dash-btn dash-btn-secondary"
          >
            {t("agenda.detail.ecrireWhatsapp")}
          </a>
          {rdv.clientId && (
            <Link href={`/dashboard/clients/${rdv.clientId}`} className="dash-btn dash-btn-secondary">
              {t("agenda.detail.ficheClient")}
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
                  onClick={() => appliquer("termine", t("agenda.detail.termine"))}
                >
                  {t("agenda.detail.venu")}
                </button>
                <button
                  type="button"
                  className="dash-btn dash-btn-secondary"
                  disabled={pending}
                  onClick={() => appliquer("no_show", t("agenda.detail.absence"))}
                >
                  {t("agenda.detail.absent")}
                </button>
              </>
            ) : (
              <button type="button" className="dash-btn" disabled={pending} onClick={onModifier}>
                {t("agenda.detail.modifierDeplacer")}
              </button>
            )}

            {confirmerAnnulation ? (
              <div className="dash-confirm-box" role="alertdialog" aria-label={t("agenda.detail.confirmerAnnulation")}>
                <p>{t("agenda.detail.annulerQuestion")}</p>
                <div className="dash-confirm-actions">
                  <button
                    type="button"
                    className="dash-btn dash-btn-danger"
                    disabled={pending}
                    onClick={() => appliquer("annule", t("agenda.detail.annule"))}
                  >
                    {pending ? t("agenda.detail.annulation") : t("agenda.detail.ouiAnnuler")}
                  </button>
                  <button
                    type="button"
                    className="dash-btn dash-btn-secondary"
                    disabled={pending}
                    onClick={() => setConfirmerAnnulation(false)}
                  >
                    {t("agenda.detail.non")}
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
                {t("agenda.detail.annulerRdv")}
              </button>
            )}
          </div>
        )}

        {rdv.statut === "termine" && (
          <div className="rdv-detail-avis">
            <p>{t("agenda.detail.satisfait")}</p>
            <a
              href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(messageAvis)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="dash-btn"
            >
              {t("agenda.detail.demanderAvis")}
            </a>
          </div>
        )}

        {rdv.statut !== "confirme" && (
          <div className="rdv-detail-actions">
            <button type="button" className="dash-btn dash-btn-secondary" disabled={pending} onClick={onModifier}>
              {t("agenda.detail.modifier")}
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
}
