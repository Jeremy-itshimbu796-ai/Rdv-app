"use client";

import { useState } from "react";
import { ServiceModal } from "./service-modal";
import { ToggleServiceButton, DeleteServiceButton } from "./service-row-actions";
import type { ActionResult } from "@/lib/action-result";
import { useLangue, useT } from "@/components/i18n/LangueProvider";
import { localeIntl } from "@/lib/i18n/config";
import { pluriel } from "@/lib/i18n/traduire";

type Service = {
  id: string;
  nom: string;
  prix: number;
  duree_minutes: number;
  description: string | null;
  date_fin: string | null;
  actif: boolean;
};

export function ServicesManager({
  services,
  ajouterService,
  modifierService,
  toggleService,
  supprimerService,
}: {
  services: Service[];
  ajouterService: (formData: FormData) => Promise<ActionResult>;
  modifierService: (serviceId: string, formData: FormData) => Promise<ActionResult>;
  toggleService: (serviceId: string, actif: boolean) => Promise<ActionResult>;
  supprimerService: (serviceId: string) => Promise<ActionResult>;
}) {
  const t = useT();
  const locale = localeIntl(useLangue());
  const [modeAjout, setModeAjout] = useState(false);
  const [serviceEnEdition, setServiceEnEdition] = useState<Service | null>(null);

  return (
    <div>
      <div className="page-heading page-heading-row">
        <div>
          <h1>{t("services.titre")}</h1>
          <p className="page-subtitle">{pluriel(t, "services.nombre", services.length)}</p>
        </div>
        <button type="button" className="dash-btn" onClick={() => setModeAjout(true)}>
          {t("services.ajouterPrestation")}
        </button>
      </div>

      {!services.length ? (
        <div className="dash-empty dash-empty-bordered">
          <svg
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="dash-empty-icon"
          >
            <circle cx="6" cy="6" r="3"></circle>
            <circle cx="6" cy="18" r="3"></circle>
            <line x1="20" y1="4" x2="8.12" y2="15.88"></line>
            <line x1="14.47" y1="14.48" x2="20" y2="20"></line>
            <line x1="8.12" y1="8.12" x2="12" y2="12"></line>
          </svg>
          <div className="dash-empty-title">{t("services.aucun")}</div>
          <div className="dash-empty-hint">{t("services.aucunDetail")}</div>
        </div>
      ) : (
        <div className="dash-table-scroll">
          <table className="dash-table">
            <thead>
              <tr>
                <th>{t("services.colService")}</th>
                <th>{t("services.colPrix")}</th>
                <th>{t("services.colDuree")}</th>
                <th>{t("services.colFin")}</th>
                <th>{t("services.colStatut")}</th>
                <th className="dash-table-actions-head">{t("services.colActions")}</th>
              </tr>
            </thead>
            <tbody>
              {services.map((s) => (
                <tr key={s.id}>
                  <td className="dash-table-strong">{s.nom}</td>
                  <td className="mono">{s.prix}$</td>
                  <td className="mono">{t("services.minutes", { n: s.duree_minutes })}</td>
                  <td className="mono">{s.date_fin ? new Date(s.date_fin).toLocaleDateString(locale) : "—"}</td>
                  <td>
                    <ToggleServiceButton serviceId={s.id} actif={s.actif} action={toggleService} />
                  </td>
                  <td className="dash-table-actions-cell">
                    <div className="rdv-row-actions">
                      <button type="button" className="dash-btn-text" onClick={() => setServiceEnEdition(s)}>
                        {t("services.modifier")}
                      </button>
                      <DeleteServiceButton serviceId={s.id} action={supprimerService} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modeAjout && (
        <ServiceModal
          titre={t("services.titreAjouter")}
          onFermer={() => setModeAjout(false)}
          onSuccess={() => setModeAjout(false)}
          submit={ajouterService}
        />
      )}

      {serviceEnEdition && (
        <ServiceModal
          titre={t("services.titreModifier")}
          initial={serviceEnEdition}
          onFermer={() => setServiceEnEdition(null)}
          onSuccess={() => setServiceEnEdition(null)}
          submit={(formData) => modifierService(serviceEnEdition.id, formData)}
        />
      )}
    </div>
  );
}
