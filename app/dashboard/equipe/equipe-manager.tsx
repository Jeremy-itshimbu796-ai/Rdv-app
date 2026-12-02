"use client";

import { useId, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/Modal";
import { PendingButton } from "@/components/PendingButton";
import { useToast } from "@/components/Toast";
import { enregistrerCollaborateur, supprimerCollaborateur } from "./actions";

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
const JOURS = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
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
  const [edition, setEdition] = useState<Membre | "nouveau" | null>(null);
  const router = useRouter();

  return (
    <div>
      <div className="dash-page-header">
        <div>
          <h1>Équipe</h1>
          <p className="dash-muted">
            Chaque employé a son agenda. Vos clients peuvent choisir avec qui réserver, ou laisser TonApp proposer le
            premier disponible.
          </p>
        </div>
        <button type="button" className="dash-btn" onClick={() => setEdition("nouveau")}>
          + Ajouter un employé
        </button>
      </div>

      {membres.length === 0 ? (
        <div className="dash-empty equipe-vide">
          <p>
            <strong>Vous travaillez seul ?</strong> Rien à faire : votre agenda fonctionne tel quel.
          </p>
          <p>
            Ajoutez vos employés dès que vous êtes plusieurs : chacun aura sa colonne dans l&apos;agenda et ses propres
            créneaux.
          </p>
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
                    ? "Toutes les prestations"
                    : `${m.serviceIds.length} prestation${m.serviceIds.length > 1 ? "s" : ""}`}
                  {" · "}
                  {m.horaires ? "horaires personnalisés" : "horaires du commerce"}
                  {!m.actif && " · ne prend plus de rendez-vous"}
                </span>
              </div>
              <button type="button" className="dash-btn dash-btn-secondary" onClick={() => setEdition(m)}>
                Modifier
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
      showToast("success", membre ? "Employé mis à jour." : "Employé ajouté.");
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
      showToast("success", "Employé supprimé. Ses rendez-vous restent dans l'agenda (non attribués).");
      onSucces();
    });
  }

  return (
    <Modal titre={membre ? `Modifier ${membre.nom}` : "Nouvel employé"} onFermer={onFermer}>
      <form onSubmit={enregistrer} className="rdv-form">
        {erreur && (
          <p className="form-error" role="alert">
            {erreur}
          </p>
        )}

        <div className="form-group">
          <label className="form-label" htmlFor={`${id}-nom`}>
            Prénom ou nom affiché
          </label>
          <input
            id={`${id}-nom`}
            className="form-input"
            value={nom}
            onChange={(e) => setNom(e.target.value)}
            maxLength={60}
            required
            placeholder="Ex. : Awa"
          />
          <p className="image-upload-hint">Ce nom est visible par vos clients au moment de réserver.</p>
        </div>

        <fieldset className="rdv-fieldset">
          <legend className="form-label">Couleur dans l&apos;agenda</legend>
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
          <legend className="form-label">Prestations réalisées</legend>
          {services.length === 0 ? (
            <p className="dash-muted">Ajoutez d&apos;abord vos prestations dans « Services ».</p>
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
                  {!s.actif && <span className="dash-muted"> (masqué)</span>}
                </label>
              ))}
            </div>
          )}
        </fieldset>

        <fieldset className="rdv-fieldset">
          <legend className="form-label">Horaires</legend>
          <label className="rdv-case">
            <input type="radio" checked={!horairesPerso} onChange={() => setHorairesPerso(false)} />
            Mêmes horaires que le commerce
          </label>
          <label className="rdv-case">
            <input type="radio" checked={horairesPerso} onChange={() => setHorairesPerso(true)} />
            Horaires personnalisés (temps partiel, jour de repos…)
          </label>

          {horairesPerso && (
            <div className="equipe-horaires">
              {ORDRE_JOURS.map((jour) => {
                const h = horaires[jour];
                return (
                  <div key={jour} className="equipe-horaire-ligne">
                    <span className="equipe-horaire-jour">{JOURS[jour]}</span>
                    <label className="equipe-horaire-repos">
                      <input
                        type="checkbox"
                        checked={h.ferme}
                        onChange={(e) => majHoraire(jour, "ferme", e.target.checked)}
                      />
                      Repos
                    </label>
                    {!h.ferme && (
                      <>
                        <input
                          type="time"
                          step={300}
                          className="form-input"
                          value={h.ouverture}
                          aria-label={`${JOURS[jour]} : début`}
                          onChange={(e) => majHoraire(jour, "ouverture", e.target.value)}
                        />
                        <span aria-hidden="true">→</span>
                        <input
                          type="time"
                          step={300}
                          className="form-input"
                          value={h.fermeture}
                          aria-label={`${JOURS[jour]} : fin`}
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
            Prend des rendez-vous (décochez en cas de départ ou de longue absence)
          </label>
        )}

        <div className="rdv-form-actions">
          {membre &&
            (confirmerSuppression ? (
              <span className="equipe-suppression">
                Supprimer définitivement ?
                <button type="button" className="dash-btn dash-btn-danger" onClick={supprimer} disabled={pending}>
                  Oui, supprimer
                </button>
                <button
                  type="button"
                  className="dash-btn dash-btn-secondary"
                  onClick={() => setConfirmerSuppression(false)}
                  disabled={pending}
                >
                  Non
                </button>
              </span>
            ) : (
              <button
                type="button"
                className="dash-btn-text equipe-supprimer"
                onClick={() => setConfirmerSuppression(true)}
                disabled={pending}
              >
                Supprimer
              </button>
            ))}
          <button type="button" className="dash-btn dash-btn-secondary" onClick={onFermer} disabled={pending}>
            Annuler
          </button>
          <PendingButton pending={pending} pendingLabel="Enregistrement…">
            Enregistrer
          </PendingButton>
        </div>
      </form>
    </Modal>
  );
}
