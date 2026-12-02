"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/Toast";
import { regenererLienCalendrier } from "./calendrier-actions";

function LigneLien({ libelle, url }: { libelle: string; url: string }) {
  const [copie, setCopie] = useState(false);
  return (
    <div className="calendrier-lien">
      <span className="calendrier-lien-libelle">{libelle}</span>
      <code className="calendrier-lien-url">{url}</code>
      <button
        type="button"
        className="dash-btn dash-btn-secondary"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            setCopie(true);
            window.setTimeout(() => setCopie(false), 2000);
          } catch {
            setCopie(false);
          }
        }}
      >
        {copie ? "Copié !" : "Copier"}
      </button>
    </div>
  );
}

export function CalendrierGoogle({ jeton, equipe }: { jeton: string | null; equipe: { id: string; nom: string }[] }) {
  const [pending, startTransition] = useTransition();
  const [confirmer, setConfirmer] = useState(false);
  const showToast = useToast();
  const router = useRouter();

  if (!jeton) {
    return <p className="dash-muted">La synchronisation sera disponible après la mise à jour de la base de données.</p>;
  }
  const base = `${(process.env.NEXT_PUBLIC_APP_URL ?? "").replace(/\/$/, "")}/api/calendrier/${jeton}.ics`;

  return (
    <div className="calendrier">
      <p className="dash-card-subtitle">
        Vos rendez-vous TonApp apparaissent automatiquement dans Google Agenda, sur votre téléphone ou votre ordinateur
        (mise à jour toutes les 15 minutes environ, parfois plus selon Google).
      </p>

      <LigneLien libelle="Tous les rendez-vous" url={base} />
      {equipe.map((m) => (
        <LigneLien key={m.id} libelle={m.nom} url={`${base}?employe=${m.id}`} />
      ))}

      <ol className="calendrier-etapes">
        <li>Copiez le lien ci-dessus.</li>
        <li>
          Sur un ordinateur, ouvrez <strong>calendar.google.com</strong>, puis à gauche « Autres agendas » →{" "}
          <strong>+</strong> → <strong>« À partir de l&apos;URL »</strong>.
        </li>
        <li>
          Collez le lien et validez. L&apos;agenda apparaît aussi dans l&apos;application Google Agenda du téléphone.
        </li>
      </ol>

      <p className="calendrier-avertissement">
        🔒 Ce lien est privé : il donne accès à vos rendez-vous et aux numéros de vos clients. Ne le partagez
        qu&apos;avec les membres de votre équipe.
      </p>

      {confirmer ? (
        <div className="dash-confirm-box">
          <p>
            L&apos;ancien lien cessera de fonctionner. Il faudra réabonner Google Agenda avec le nouveau. Continuer ?
          </p>
          <div className="dash-confirm-actions">
            <button
              type="button"
              className="dash-btn dash-btn-danger"
              disabled={pending}
              onClick={() =>
                startTransition(async () => {
                  const r = await regenererLienCalendrier();
                  setConfirmer(false);
                  if (!r.success) {
                    showToast("error", r.error);
                    return;
                  }
                  showToast("success", "Nouveau lien créé. L'ancien ne fonctionne plus.");
                  router.refresh();
                })
              }
            >
              {pending ? "…" : "Oui, régénérer"}
            </button>
            <button type="button" className="dash-btn dash-btn-secondary" onClick={() => setConfirmer(false)}>
              Annuler
            </button>
          </div>
        </div>
      ) : (
        <button type="button" className="dash-btn-text" onClick={() => setConfirmer(true)}>
          Lien partagé par erreur ? Régénérer le lien
        </button>
      )}
    </div>
  );
}
