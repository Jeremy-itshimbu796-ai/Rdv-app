"use client";

import { useId, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/Modal";
import { PendingButton } from "@/components/PendingButton";
import { useToast } from "@/components/Toast";
import { enregistrerCollaborateur, supprimerCollaborateur } from "./actions";
import { useLangue, useT } from "@/components/i18n/LangueProvider";
import { localeIntl, nomJour } from "@/lib/i18n/config";
import { pluriel } from "@/lib/i18n/traduire";

type Horaire = { ferme: boolean; ouverture: string; fermeture: string };

export type Membre = {
  id: string;
  nom: string;
  couleur: string;
  actif: boolean;
  serviceIds: string[];
  /** null = horaires du commerce */
  horaires: Horaire[] | null;
};

type Service = { id: string; nom: string; actif: boolean };

/** Couleurs proposées : lisibles en bordure de bloc d'agenda et distinctes entre elles. */
const COULEURS = ["#4fa89b", "#f0a93a", "#c1502e", "#5b6fb5", "#8e5aa8", "#2f8f4e", "#d1608f", "#6b7c7e"];

const ORDRE_JOURS = [1, 2, 3, 4, 5, 6, 0];

export function EquipeManager({
  membres,
  services,
  horairesCommerce,
}: {
  membres: Membre[];
  services: Service[];
  horairesCommerce: Horaire[];
}) {
  const t = useT();
  const [edition, setEdition] = useState<Membre | "nouveau" | null>(null);
  const router = useRouter();

  return (
    <div>
      <div className="dash-page-header">
        <div>
          <h1>{t("equipe.titre")}</h1>
          <p className="dash-muted">{t("equipe.intro")}</p>
        </div>
        <button type="button" className="dash-btn" onClick={() => setEdition("nouveau")}>
          {t("equipe.ajouter")}
        </button>
      </div>

      {membres.length === 0 ? (
        <div className="dash-empty equipe-vide">
          <p>
            <strong>{t("equipe.seul")}</strong> {t("equipe.seulDetail")}
          </p>
          <p>{t("equipe.plusieurs")}</p>
        </div>
      ) : (
        <ul className="equipe-liste">
          {membres.map((m) => (
            <li key={m.id} className={m.actif ? "" : "equipe-inactif"}>
              <span className="equipe-pastille" style={{ background: m.couleur }} aria-hidden="true">
                {m.nom.charAt(0).toUpperCase()}
              </span>
              <div className="equipe-infos">
                <strong>{m.nom}</strong>
                <span className="dash-muted">
                  {m.serviceIds.length === services.length
                    ? t("equipe.toutes")
                    : pluriel(t, "equipe.prestations", m.serviceIds.length)}
                  {" · "}
                  {m.horaires ? t("equipe.horairesPerso") : t("equipe.horairesCommerce")}
                  {!m.actif && t("equipe.inactif")}
                </span>
              </div>
              <button type="button" className="dash-btn dash-btn-secondary" onClick={() => setEdition(m)}>
                {t("equipe.modifier")}
              </button>
            </li>
          ))}
        </ul>
      )}

      {edition && (
        <FicheMembre
          membre={edition === "nouveau" ? null : edition}
          services={services}
          horairesCommerce={horairesCommerce}
          couleurDefaut={COULEURS[membres.length % COULEURS.length]}
          onFermer={() => setEdition(null)}
          onSucces={() => {
            setEdition(null);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}

function FicheMembre({
  membre,
  services,
  horairesCommerce,
  couleurDefaut,
  onFermer,
  onSucces,
}: {
  membre: Membre | null;
  services: Service[];
  horairesCommerce: Horaire[];
  couleurDefaut: string;
  onFermer: () => void;
  onSucces: () => void;
}) {
  const t = useT();
  const locale = localeIntl(useLangue());
  const id = useId();
  const showToast = useToast();
  const [pending, startTransition] = useTransition();
  const [erreur, setErreur] = useState<string | null>(null);
  const [confirmerSuppression, setConfirmerSuppression] = useState(false);

  const [nom, setNom] = useState(membre?.nom ?? "");
  const [couleur, setCouleur] = useState(membre?.couleur ?? couleurDefaut);
  const [actif, setActif] = useState(membre?.actif ?? true);
  const [serviceIds, setServiceIds] = useState<string[]>(membre?.serviceIds ?? services.map((s) => s.id));
  const [horairesPerso, setHorairesPerso] = useState(Boolean(membre?.horaires));
  const [horaires, setHoraires] = useState<Horaire[]>(membre?.horaires ?? horairesCommerce);

  function majHoraire(jour: number, champ: keyof Horaire, valeur: string | boolean) {
    setHoraires((h) => h.map((x, i) => (i === jour ? { ...x, [champ]: valeur } : x)));
  }

  function enregistrer(e: React.FormEvent) {
    e.preventDefault();
    setErreur(null);
    startTransition(async () => {
      const r = await enregistrerCollaborateur(membre?.id ?? null, {
        collaborateur: { nom, couleur, actif },
        serviceIds,
        horaires: horairesPerso ? horaires : null,
      });
      if (!r.success) {
        setErreur(r.error);
        return;
      }
      showToast("success", membre ? t("equipe.misAJour") : t("equipe.ajoute"));
      onSucces();
    });
  }

  function supprimer() {
    if (!membre) return;
    startTransition(async () => {
      const r = await supprimerCollaborateur(membre.id);
      if (!r.success) {
        showToast("error", r.error);
        return;
      }
      showToast("success", t("equipe.supprime"));
      onSucces();
    });
  }

  return (
    <Modal titre={membre ? t("equipe.titreModifier", { nom: membre.nom }) : t("equipe.nouvel")} onFermer={onFermer}>
      <form onSubmit={enregistrer} className="rdv-form">
        {erreur && (
          <p className="form-error" role="alert">
            {erreur}
          </p>
        )}

        <div className="form-group">
          <label className="form-label" htmlFor={`${id}-nom`}>
            {t("equipe.nom")}
          </label>
          <input
            id={`${id}-nom`}
            className="form-input"
            value={nom}
            onChange={(e) => setNom(e.target.value)}
            maxLength={60}
            required
            placeholder={t("equipe.nomPlaceholder")}
          />
          <p className="image-upload-hint">{t("equipe.nomVisible")}</p>
        </div>

        <fieldset className="rdv-fieldset">
          <legend className="form-label">{t("equipe.couleur")}</legend>
          <div className="equipe-couleurs">
            {COULEURS.map((c) => (
              <label key={c} className="equipe-couleur" style={{ background: c }}>
                <input
                  type="radio"
                  name="couleur"
                  value={c}
                  checked={couleur === c}
                  onChange={() => setCouleur(c)}
                  className="sr-only"
                />
                <span className="sr-only">{c}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="rdv-fieldset">
          <legend className="form-label">{t("equipe.prestationsRealisees")}</legend>
          {services.length === 0 ? (
            <p className="dash-muted">{t("equipe.ajouterPrestations")}</p>
          ) : (
            <div className="equipe-services">
              {services.map((s) => (
                <label key={s.id} className="rdv-case">
                  <input
                    type="checkbox"
                    checked={serviceIds.includes(s.id)}
                    onChange={(e) =>
                      setServiceIds((ids) => (e.target.checked ? [...ids, s.id] : ids.filter((x) => x !== s.id)))
                    }
                  />
                  {s.nom}
                  {!s.actif && <span className="dash-muted">{t("equipe.masque")}</span>}
                </label>
              ))}
            </div>
          )}
        </fieldset>

        <fieldset className="rdv-fieldset">
          <legend className="form-label">{t("equipe.horaires")}</legend>
          <label className="rdv-case">
            <input type="radio" checked={!horairesPerso} onChange={() => setHorairesPerso(false)} />
            {t("equipe.memesHoraires")}
          </label>
          <label className="rdv-case">
            <input type="radio" checked={horairesPerso} onChange={() => setHorairesPerso(true)} />
            {t("equipe.horairesPersonnalises")}
          </label>

          {horairesPerso && (
            <div className="equipe-horaires">
              {ORDRE_JOURS.map((jour) => {
                const h = horaires[jour];
                return (
                  <div key={jour} className="equipe-horaire-ligne">
                    <span className="equipe-horaire-jour">{nomJour(jour, locale)}</span>
                    <label className="equipe-horaire-repos">
                      <input
                        type="checkbox"
                        checked={h.ferme}
                        onChange={(e) => majHoraire(jour, "ferme", e.target.checked)}
                      />
                      {t("equipe.repos")}
                    </label>
                    {!h.ferme && (
                      <>
                        <input
                          type="time"
                          step={300}
                          className="form-input"
                          value={h.ouverture}
                          aria-label={t("equipe.debut", { jour: nomJour(jour, locale) })}
                          onChange={(e) => majHoraire(jour, "ouverture", e.target.value)}
                        />
                        <span className="icone-sens" aria-hidden="true">
                          →
                        </span>
                        <input
                          type="time"
                          step={300}
                          className="form-input"
                          value={h.fermeture}
                          aria-label={t("equipe.fin", { jour: nomJour(jour, locale) })}
                          onChange={(e) => majHoraire(jour, "fermeture", e.target.value)}
                        />
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </fieldset>

        {membre && (
          <label className="rdv-case">
            <input type="checkbox" checked={actif} onChange={(e) => setActif(e.target.checked)} />
            {t("equipe.prendRdv")}
          </label>
        )}

        <div className="rdv-form-actions">
          {membre &&
            (confirmerSuppression ? (
              <span className="equipe-suppression">
                {t("equipe.supprimerDefinitivement")}
                <button type="button" className="dash-btn dash-btn-danger" onClick={supprimer} disabled={pending}>
                  {t("equipe.ouiSupprimer")}
                </button>
                <button
                  type="button"
                  className="dash-btn dash-btn-secondary"
                  onClick={() => setConfirmerSuppression(false)}
                  disabled={pending}
                >
                  {t("equipe.non")}
                </button>
              </span>
            ) : (
              <button
                type="button"
                className="dash-btn-text equipe-supprimer"
                onClick={() => setConfirmerSuppression(true)}
                disabled={pending}
              >
                {t("equipe.supprimer")}
              </button>
            ))}
          <button type="button" className="dash-btn dash-btn-secondary" onClick={onFermer} disabled={pending}>
            {t("equipe.annuler")}
          </button>
          <PendingButton pending={pending} pendingLabel={t("equipe.enregistrement")}>
            {t("equipe.enregistrer")}
          </PendingButton>
        </div>
      </form>
    </Modal>
  );
}
