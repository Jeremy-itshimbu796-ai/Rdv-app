"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { CheckIcon } from "@/components/Icons";
import { masquerDemarrage } from "./demarrage-actions";
import { useT } from "@/components/i18n/LangueProvider";
import { pluriel } from "@/lib/i18n/traduire";

export type EtapeDemarrage = { titre: string; detail: string; fait: boolean; href: string };

/** Liste « Bien démarrer » affichée tant que l'espace n'est pas complètement configuré. */
export function Demarrage({ etapes }: { etapes: EtapeDemarrage[] }) {
  const t = useT();
  const [visible, setVisible] = useState(true);
  const [pending, startTransition] = useTransition();
  const faites = etapes.filter((e) => e.fait).length;
  const pourcentage = Math.round((faites / etapes.length) * 100);

  if (!visible) return null;

  return (
    <section className="demarrage dash-card" aria-labelledby="demarrage-titre">
      <div className="demarrage-entete">
        <div>
          <h2 id="demarrage-titre" className="dash-card-title">
            {t("tableau.demarrage.titre")}
          </h2>
          <p className="dash-card-subtitle">
            {pluriel(t, "tableau.demarrage.progres", faites, { total: etapes.length })}
          </p>
        </div>
        <button
          type="button"
          className="dash-btn-text"
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              setVisible(false);
              await masquerDemarrage();
            })
          }
        >
          {t("tableau.demarrage.masquer")}
        </button>
      </div>

      <div
        className="demarrage-progression"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pourcentage}
        aria-label={t("tableau.demarrage.progression")}
      >
        <span style={{ inlineSize: `${pourcentage}%` }} />
      </div>

      <ol className="demarrage-liste">
        {etapes.map((e) => (
          <li key={e.titre} className={e.fait ? "demarrage-fait" : ""}>
            <span className="demarrage-coche" aria-hidden="true">
              {e.fait ? <CheckIcon size={13} /> : null}
            </span>
            <span className="demarrage-texte">
              <span className="demarrage-titre">{e.titre}</span>
              <span className="demarrage-detail">{e.detail}</span>
            </span>
            {e.fait ? (
              <span className="sr-only">{t("tableau.demarrage.termine")}</span>
            ) : (
              <Link href={e.href} className="dash-link">
                {t("tableau.demarrage.faire")}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
