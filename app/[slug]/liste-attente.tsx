"use client";

import { useState, useTransition } from "react";
import { useT } from "@/components/i18n/LangueProvider";
import { exempleNumero, numeroInternational, type Pays } from "@/lib/pays";
import { rejoindreListeAttente } from "./actions";

/**
 * Jour complet : le client laisse son nom et son WhatsApp pour être prévenu si une place se libère.
 * Affiché seulement quand la journée a des créneaux, mais qu'ils sont tous pris.
 */
export function ListeAttente({
  slug,
  serviceId,
  date,
  collaborateurId,
  pays,
  nomInitial,
  telephoneInitial,
}: {
  slug: string;
  serviceId: string;
  date: string;
  collaborateurId: string | null;
  pays: Pays;
  nomInitial: string;
  telephoneInitial: string;
}) {
  const t = useT();
  const [ouvert, setOuvert] = useState(false);
  const [nom, setNom] = useState(nomInitial);
  const [telephone, setTelephone] = useState(telephoneInitial);
  const [erreur, setErreur] = useState<string | null>(null);
  const [inscrit, setInscrit] = useState(false);
  const [pending, startTransition] = useTransition();

  if (inscrit) {
    return (
      <p className="attente-succes" role="status">
        {t("attente.inscrit")}
      </p>
    );
  }

  if (!ouvert) {
    return (
      <div className="attente-invitation">
        <p>{t("attente.complet")}</p>
        <button type="button" className="btn-confirmer attente-bouton" onClick={() => setOuvert(true)}>
          {t("attente.prevenir")}
        </button>
      </div>
    );
  }

  return (
    <form
      className="attente-form"
      onSubmit={(e) => {
        e.preventDefault();
        setErreur(null);
        startTransition(async () => {
          const r = await rejoindreListeAttente({
            slug,
            serviceId,
            date,
            collaborateurId,
            clientNom: nom,
            clientTelephone: numeroInternational(telephone, pays.indicatif, pays.garderZero),
          });
          if (!r.success) {
            setErreur(r.error ?? t("attente.erreurs.generique"));
            return;
          }
          setInscrit(true);
        });
      }}
    >
      <p className="attente-explication">{t("attente.explication")}</p>
      <div className="champ">
        <label htmlFor="attente-nom">{t("reservation.nomComplet")}</label>
        <input
          id="attente-nom"
          type="text"
          autoComplete="name"
          maxLength={120}
          value={nom}
          onChange={(e) => setNom(e.target.value)}
          required
        />
      </div>
      <div className="champ">
        <label htmlFor="attente-tel">{t("reservation.numeroWhatsapp")}</label>
        <input
          id="attente-tel"
          type="tel"
          autoComplete="tel"
          placeholder={exempleNumero(pays.indicatif)}
          value={telephone}
          onChange={(e) => setTelephone(e.target.value)}
          required
        />
      </div>
      {erreur && (
        <p className="erreur-msg" role="alert">
          {erreur}
        </p>
      )}
      <button type="submit" className="btn-confirmer" disabled={pending}>
        {pending ? t("attente.envoi") : t("attente.valider")}
      </button>
    </form>
  );
}
