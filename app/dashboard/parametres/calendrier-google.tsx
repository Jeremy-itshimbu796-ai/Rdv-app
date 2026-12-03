"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/Toast";
import { regenererLienCalendrier } from "./calendrier-actions";
import { useT } from "@/components/i18n/LangueProvider";

function LigneLien({ libelle, url }: { libelle: string; url: string }) {
  const t = useT();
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
        {copie ? t("parametres.calendrier.copie") : t("parametres.calendrier.copier")}
      </button>
    </div>
  );
}

export function CalendrierGoogle({ jeton, equipe }: { jeton: string | null; equipe: { id: string; nom: string }[] }) {
  const t = useT();
  const [pending, startTransition] = useTransition();
  const [confirmer, setConfirmer] = useState(false);
  const showToast = useToast();
  const router = useRouter();

  if (!jeton) {
    return <p className="dash-muted">{t("parametres.calendrier.indisponible")}</p>;
  }
  const base = `${(process.env.NEXT_PUBLIC_APP_URL ?? "").replace(/\/$/, "")}/api/calendrier/${jeton}.ics`;

  return (
    <div className="calendrier">
      <p className="dash-card-subtitle">{t("parametres.calendrier.intro")}</p>

      <LigneLien libelle={t("parametres.calendrier.tous")} url={base} />
      {equipe.map((m) => (
        <LigneLien key={m.id} libelle={m.nom} url={`${base}?employe=${m.id}`} />
      ))}

      <ol className="calendrier-etapes">
        <li>{t("parametres.calendrier.etape1")}</li>
        <li>{t("parametres.calendrier.etape2")}</li>
        <li>{t("parametres.calendrier.etape3")}</li>
      </ol>

      <p className="calendrier-avertissement">{t("parametres.calendrier.prive")}</p>

      {confirmer ? (
        <div className="dash-confirm-box">
          <p>{t("parametres.calendrier.ancien")}</p>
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
                  showToast("success", t("parametres.calendrier.nouveau"));
                  router.refresh();
                })
              }
            >
              {pending ? "…" : t("parametres.calendrier.ouiRegenerer")}
            </button>
            <button type="button" className="dash-btn dash-btn-secondary" onClick={() => setConfirmer(false)}>
              {t("parametres.calendrier.annuler")}
            </button>
          </div>
        </div>
      ) : (
        <button type="button" className="dash-btn-text" onClick={() => setConfirmer(true)}>
          {t("parametres.calendrier.regenerer")}
        </button>
      )}
    </div>
  );
}
