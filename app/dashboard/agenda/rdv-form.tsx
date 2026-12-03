"use client";

import { useEffect, useId, useState, useTransition } from "react";
import { Modal } from "@/components/Modal";
import { PendingButton } from "@/components/PendingButton";
import { useToast } from "@/components/Toast";
import { rechercherClients, type ClientTrouve } from "../clients/actions";
import { creerRendezVous, modifierRendezVous } from "./actions";
import { exempleNumero, numeroInternational, trouverPays } from "@/lib/pays";
import { useT } from "@/components/i18n/LangueProvider";

export type ServiceOption = { id: string; nom: string; duree: number; actif: boolean };

export type ValeursRdv = {
  date: string;
  heure: string;
  duree: number;
  serviceId: string | null;
  notes: string;
  client?: ClientTrouve;
  clientNom: string;
  clientTelephone: string;
  collaborateurId: string | null;
};

export type MembreOption = { id: string; nom: string; couleur: string };

export function RdvFormModal({
  mode,
  rdvId,
  services,
  equipe,
  valeursInitiales,
  onFermer,
  onSucces,
  pays,
}: {
  mode: "creer" | "modifier";
  rdvId?: string;
  services: ServiceOption[];
  equipe: MembreOption[];
  valeursInitiales: Partial<ValeursRdv>;
  onFermer: () => void;
  onSucces: () => void;
  pays: string;
}) {
  const id = useId();
  const infosPays = trouverPays(pays);
  const t = useT();
  const showToast = useToast();
  const [pending, startTransition] = useTransition();
  const [erreur, setErreur] = useState<string | null>(null);

  const servicesProposes = services.filter((s) => s.actif || s.id === valeursInitiales.serviceId);
  const serviceDefaut = valeursInitiales.serviceId ?? (mode === "creer" ? (servicesProposes[0]?.id ?? null) : null);

  const [client, setClient] = useState<ClientTrouve | undefined>(valeursInitiales.client);
  const [clientNom, setClientNom] = useState(valeursInitiales.clientNom ?? "");
  const [clientTelephone, setClientTelephone] = useState(valeursInitiales.clientTelephone ?? "");
  const [recherche, setRecherche] = useState("");
  const [suggestions, setSuggestions] = useState<ClientTrouve[]>([]);
  const [nouveauClient, setNouveauClient] = useState(mode === "modifier" && !valeursInitiales.client);

  const [serviceId, setServiceId] = useState<string | null>(serviceDefaut);
  const [collaborateurId, setCollaborateurId] = useState<string | null>(
    // « Non attribué » (null) est un choix explicite : on ne le remplace que si rien n'est fourni.
    valeursInitiales.collaborateurId !== undefined ? valeursInitiales.collaborateurId : (equipe[0]?.id ?? null),
  );
  const [date, setDate] = useState(valeursInitiales.date ?? "");
  const [heure, setHeure] = useState(valeursInitiales.heure ?? "09:00");
  const [duree, setDuree] = useState(
    valeursInitiales.duree ?? services.find((s) => s.id === serviceDefaut)?.duree ?? 30,
  );
  const [notes, setNotes] = useState(valeursInitiales.notes ?? "");
  const [confirmation, setConfirmation] = useState(true);

  // Recherche de client (à partir de 2 caractères, après une courte pause de frappe).
  useEffect(() => {
    if (client || nouveauClient || recherche.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    let annule = false;
    const minuteur = window.setTimeout(async () => {
      const resultats = await rechercherClients(recherche);
      if (!annule) setSuggestions(resultats);
    }, 250);
    return () => {
      annule = true;
      window.clearTimeout(minuteur);
    };
  }, [recherche, client, nouveauClient]);

  function choisirService(valeur: string) {
    const nouveau = valeur || null;
    setServiceId(nouveau);
    const service = services.find((s) => s.id === nouveau);
    if (service) setDuree(service.duree);
  }

  function soumettre(e: React.FormEvent) {
    e.preventDefault();
    setErreur(null);
    const donnees = {
      clientId: client?.id,
      clientNom: client ? undefined : clientNom,
      clientTelephone: client
        ? undefined
        : numeroInternational(clientTelephone, infosPays.indicatif, infosPays.garderZero),
      serviceId,
      collaborateurId,
      date,
      heure,
      duree,
      notes,
      envoyerConfirmation: mode === "creer" ? confirmation : undefined,
    };
    startTransition(async () => {
      const resultat =
        mode === "creer" ? await creerRendezVous(donnees) : await modifierRendezVous(rdvId ?? "", donnees);
      if (!resultat.success) {
        setErreur(resultat.error);
        return;
      }
      showToast("success", mode === "creer" ? t("agenda.form.ajoute") : t("agenda.form.modifie"));
      onSucces();
    });
  }

  return (
    <Modal titre={mode === "creer" ? t("agenda.form.nouveau") : t("agenda.form.modifier")} onFermer={onFermer}>
      <form onSubmit={soumettre} className="rdv-form">
        {erreur && (
          <p className="form-error" role="alert">
            {erreur}
          </p>
        )}

        {/* ---- Client ---- */}
        <fieldset className="rdv-fieldset">
          <legend className="form-label">{t("agenda.form.client")}</legend>
          {client ? (
            <div className="rdv-client-choisi">
              <div>
                <strong>{client.nom}</strong>
                <span className="mono">{client.telephone}</span>
              </div>
              <button type="button" className="dash-btn-text" onClick={() => setClient(undefined)}>
                {t("agenda.form.changer")}
              </button>
            </div>
          ) : nouveauClient ? (
            <>
              <div className="form-group">
                <label className="form-label" htmlFor={`${id}-nom`}>
                  {t("agenda.form.nomClient")}
                </label>
                <input
                  id={`${id}-nom`}
                  className="form-input"
                  value={clientNom}
                  onChange={(e) => setClientNom(e.target.value)}
                  autoComplete="off"
                  required
                  maxLength={120}
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor={`${id}-tel`}>
                  {t("agenda.form.numeroWhatsapp")}
                </label>
                <input
                  id={`${id}-tel`}
                  className="form-input"
                  type="tel"
                  inputMode="tel"
                  placeholder={exempleNumero(infosPays.indicatif)}
                  value={clientTelephone}
                  onChange={(e) => setClientTelephone(e.target.value)}
                  required
                />
              </div>
              {mode === "creer" && (
                <button type="button" className="dash-btn-text" onClick={() => setNouveauClient(false)}>
                  {t("agenda.form.choisirExistant")}
                </button>
              )}
            </>
          ) : (
            <div className="rdv-recherche">
              <label className="sr-only" htmlFor={`${id}-recherche`}>
                {t("agenda.form.rechercher")}
              </label>
              <input
                id={`${id}-recherche`}
                className="form-input"
                placeholder={t("agenda.form.rechercherPlaceholder")}
                value={recherche}
                onChange={(e) => setRecherche(e.target.value)}
                autoComplete="off"
                role="combobox"
                aria-expanded={suggestions.length > 0}
                aria-controls={`${id}-suggestions`}
              />
              {suggestions.length > 0 && (
                <ul id={`${id}-suggestions`} className="rdv-suggestions" role="listbox">
                  {suggestions.map((s) => (
                    <li key={s.id} role="option" aria-selected="false">
                      <button type="button" onClick={() => setClient(s)}>
                        <strong>{s.nom}</strong>
                        <span className="mono">{s.telephone}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <button
                type="button"
                className="dash-btn-text"
                onClick={() => {
                  setNouveauClient(true);
                  if (recherche && !/\d/.test(recherche)) setClientNom(recherche);
                  else if (recherche) setClientTelephone(recherche);
                }}
              >
                {t("agenda.form.nouveauClient")}
              </button>
            </div>
          )}
        </fieldset>

        {/* ---- Prestation ---- */}
        <div className="form-group">
          <label className="form-label" htmlFor={`${id}-service`}>
            {t("agenda.form.prestation")}
          </label>
          <select
            id={`${id}-service`}
            className="form-input"
            value={serviceId ?? ""}
            onChange={(e) => choisirService(e.target.value)}
          >
            <option value="">{t("agenda.form.sansPrestation")}</option>
            {servicesProposes.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nom} ({s.duree} min)
              </option>
            ))}
          </select>
        </div>

        {equipe.length > 0 && (
          <div className="form-group">
            <label className="form-label" htmlFor={`${id}-membre`}>
              {t("agenda.form.avec")}
            </label>
            <select
              id={`${id}-membre`}
              className="form-input"
              value={collaborateurId ?? ""}
              onChange={(e) => setCollaborateurId(e.target.value || null)}
            >
              {equipe.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nom}
                </option>
              ))}
              <option value="">{t("agenda.form.nonAttribue")}</option>
            </select>
          </div>
        )}

        {/* ---- Date, heure, durée ---- */}
        <div className="rdv-ligne">
          <div className="form-group">
            <label className="form-label" htmlFor={`${id}-date`}>
              {t("agenda.form.date")}
            </label>
            <input
              id={`${id}-date`}
              className="form-input"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor={`${id}-heure`}>
              {t("agenda.form.heure")}
            </label>
            <input
              id={`${id}-heure`}
              className="form-input"
              type="time"
              step={300}
              value={heure}
              onChange={(e) => setHeure(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor={`${id}-duree`}>
              {t("agenda.form.duree")}
            </label>
            <input
              id={`${id}-duree`}
              className="form-input"
              type="number"
              min={5}
              max={480}
              step={5}
              value={duree}
              onChange={(e) => setDuree(Number(e.target.value))}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor={`${id}-notes`}>
            {t("agenda.form.notes")}
          </label>
          <textarea
            id={`${id}-notes`}
            className="form-input form-textarea"
            rows={2}
            maxLength={500}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={t("agenda.form.notesPlaceholder")}
          />
        </div>

        {mode === "creer" && (
          <label className="rdv-case">
            <input type="checkbox" checked={confirmation} onChange={(e) => setConfirmation(e.target.checked)} />
            Envoyer la confirmation WhatsApp au client (avec le lien d&apos;annulation)
          </label>
        )}

        <div className="rdv-form-actions">
          <button type="button" className="dash-btn dash-btn-secondary" onClick={onFermer} disabled={pending}>
            {t("agenda.form.annuler")}
          </button>
          <PendingButton pending={pending} pendingLabel={t("agenda.form.enregistrement")}>
            {mode === "creer" ? t("agenda.form.ajouter") : t("agenda.form.enregistrer")}
          </PendingButton>
        </div>
      </form>
    </Modal>
  );
}
