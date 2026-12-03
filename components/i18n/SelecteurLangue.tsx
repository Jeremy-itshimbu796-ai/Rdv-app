"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { GlobeIcon } from "@/components/Icons";
import { changerLangue } from "@/app/langue-actions";
import { LANGUES, LANGUES_ACTIVES } from "@/lib/i18n/config";
import { useLangue, useT } from "./LangueProvider";

/** Liste déroulante des langues. Masquée tant qu'une seule langue est disponible. */
export function SelecteurLangue({ className = "" }: { className?: string }) {
  const langue = useLangue();
  const t = useT();
  const router = useRouter();
  const [enCours, startTransition] = useTransition();

  if (LANGUES_ACTIVES.length < 2) return null;

  return (
    <label className={`selecteur-langue ${className}`.trim()}>
      <GlobeIcon size={18} />
      <span className="sr-only">{t("commun.choisirLangue")}</span>
      <select
        value={langue}
        disabled={enCours}
        onChange={(e) => {
          const choix = e.target.value;
          startTransition(async () => {
            const r = await changerLangue(choix);
            if (r.success) router.refresh();
          });
        }}
      >
        {LANGUES.filter((l) => LANGUES_ACTIVES.includes(l.code)).map((l) => (
          <option key={l.code} value={l.code} lang={l.code}>
            {l.nom}
          </option>
        ))}
      </select>
    </label>
  );
}
