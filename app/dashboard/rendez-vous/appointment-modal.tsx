"use client";

import { useState, useTransition } from "react";
import { Modal } from "@/components/Modal";
import { useToast } from "@/components/Toast";
import type { ActionResult } from "@/lib/action-result";
import { tonaliteStatutRdv } from "@/lib/format";
import { Badge } from "@/components/Badge";
import { useLangue, useT } from "@/components/i18n/LangueProvider";
import { localeIntl } from "@/lib/i18n/config";

type Appointment = {
  id: string;
  client_nom: string;
  client_telephone: string;
  date_heure: string;
  statut: string;
  services?: { nom: string } | null;
};

export function AppointmentDetailButton({
  appointment,
  filtre,
  fuseau,
  action,
}: {
  appointment: Appointment;
  filtre: string;
  fuseau: string;
  action: (appointmentId: string, statut: string) => Promise<ActionResult>;
}) {
  const t = useT();
  const locale = localeIntl(useLangue());
  const [ouvert, setOuvert] = useState(false);
  const [confirmationAnnulation, setConfirmationAnnulation] = useState(false);
  const [pending, startTransition] = useTransition();
  const showToast = useToast();

  function fermer() {
    setOuvert(false);
    setConfirmationAnnulation(false);
  }

  function appliquer(statut: string, messageSucces: string) {
    startTransition(async () => {
      const result = await action(appointment.id, statut);
      if (result.success) {
        showToast("success", messageSucces);
        fermer();
      } else {
        showToast("error", result.error);
        setConfirmationAnnulation(false);
      }
    });
  }

  const heureFr = new Date(appointment.date_heure).toLocaleString(locale, {
    weekday: "long",
    day: "2-digit",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: fuseau,
  });

  const numeroWhatsapp = appointment.client_telephone.replace(/[^\d+]/g, "");

  return (
    <>
      <button type="button" className="dash-btn-text" onClick={() => setOuvert(true)}>
        {t("listeRdv.gerer")}
      </button>

      {ouvert && (
        <Modal titre={t("listeRdv.details")} onFermer={fermer}>
          <div className="appt-modal-details">
            <div className="appt-modal-row">
              <span className="appt-modal-label">{t("listeRdv.client")}</span>
              <span>{appointment.client_nom}</span>
            </div>
            <div className="appt-modal-row">
              <span className="appt-modal-label">{t("listeRdv.telephone")}</span>
              <a href={`https://wa.me/${numeroWhatsapp}`} target="_blank" rel="noopener noreferrer" className="mono">
                {appointment.client_telephone}
              </a>
            </div>
            <div className="appt-modal-row">
              <span className="appt-modal-label">{t("listeRdv.service")}</span>
              <span>{appointment.services?.nom ?? "-"}</span>
            </div>
            <div className="appt-modal-row">
              <span className="appt-modal-label">{t("listeRdv.date")}</span>
              <span className="mono">{heureFr}</span>
            </div>
            <div className="appt-modal-row">
              <span className="appt-modal-label">{t("listeRdv.statut")}</span>
              <Badge tonalite={tonaliteStatutRdv(appointment.statut)}>{t(`statuts.rdv.${appointment.statut}`)}</Badge>
            </div>
          </div>

          <div className="appt-modal-actions">
            {appointment.statut === "confirme" && filtre === "passes" && (
              <>
                <button
                  type="button"
                  disabled={pending}
                  className="dash-btn-text"
                  onClick={() => appliquer("termine", t("listeRdv.termine"))}
                >
                  {t("listeRdv.marquerTermine")}
                </button>
                <button
                  type="button"
                  disabled={pending}
                  className="dash-btn-text dash-btn-text-danger"
                  onClick={() => appliquer("no_show", t("listeRdv.absent"))}
                >
                  {t("listeRdv.marquerAbsent")}
                </button>
              </>
            )}
            {appointment.statut === "confirme" && filtre === "a_venir" && (
              <button
                type="button"
                disabled={pending}
                className={`dash-btn-text dash-btn-text-danger ${confirmationAnnulation ? "dash-btn-text-confirm" : ""}`}
                onClick={() => {
                  if (!confirmationAnnulation) {
                    setConfirmationAnnulation(true);
                    return;
                  }
                  appliquer("annule", t("listeRdv.annule"));
                }}
              >
                {pending
                  ? t("listeRdv.annulation")
                  : confirmationAnnulation
                    ? t("listeRdv.confirmerAnnulation")
                    : t("listeRdv.annuler")}
              </button>
            )}
          </div>
        </Modal>
      )}
    </>
  );
}
