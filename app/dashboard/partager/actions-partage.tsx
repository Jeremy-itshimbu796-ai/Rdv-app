"use client";

import { useState } from "react";
import { useT } from "@/components/i18n/LangueProvider";

export function ActionsPartage({
  url,
  nom,
  qrDataUrl,
  slug,
}: {
  url: string;
  nom: string;
  qrDataUrl: string;
  slug: string;
}) {
  const t = useT();
  const [copie, setCopie] = useState(false);
  const messageWhatsapp = t("partager.message", { nom, url });

  async function copier() {
    try {
      await navigator.clipboard.writeText(url);
      setCopie(true);
      window.setTimeout(() => setCopie(false), 2000);
    } catch {
      setCopie(false);
    }
  }

  return (
    <div className="partager-actions">
      <button type="button" className="dash-btn" onClick={() => window.print()}>
        {t("partager.imprimer")}
      </button>
      <a
        className="dash-btn dash-btn-secondary"
        href={`https://wa.me/?text=${encodeURIComponent(messageWhatsapp)}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        {t("partager.whatsapp")}
      </a>
      <a className="dash-btn dash-btn-secondary" href={qrDataUrl} download={`qr-code-${slug}.svg`}>
        {t("partager.telecharger")}
      </a>
      <button type="button" className="dash-btn dash-btn-secondary" onClick={copier}>
        {copie ? t("partager.copie") : t("partager.copier")}
      </button>
    </div>
  );
}
