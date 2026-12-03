"use client";

import { useState } from "react";
import { useT } from "@/components/i18n/LangueProvider";

export function ShareLink({ slug }: { slug: string }) {
  const t = useT();
  const [copie, setCopie] = useState(false);
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "https://tonapp.com";
  const url = `${base}/${slug}`;

  async function copier() {
    try {
      await navigator.clipboard.writeText(url);
      setCopie(true);
      window.setTimeout(() => setCopie(false), 2000);
    } catch {
      setCopie(false);
    }
  }

  async function partager() {
    if (navigator.share) {
      try {
        await navigator.share({ title: t("cadre.partage.titre"), url });
      } catch {
        // partage annule par l'utilisateur, rien a faire
      }
    } else {
      copier();
    }
  }

  return (
    <div className="share-link">
      <div className="share-link-url mono">{url}</div>
      <div className="share-link-actions">
        <button type="button" className="dash-btn dash-btn-secondary" onClick={copier}>
          {copie ? t("cadre.partage.copie") : t("cadre.partage.copier")}
        </button>
        <a href={url} target="_blank" rel="noopener noreferrer" className="dash-btn dash-btn-secondary">
          {t("cadre.partage.ouvrir")}
        </a>
        <button type="button" className="dash-btn" onClick={partager}>
          {t("cadre.partage.partager")}
        </button>
      </div>
    </div>
  );
}
