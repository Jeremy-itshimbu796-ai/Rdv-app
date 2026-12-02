"use client";

import { useState } from "react";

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
  const [copie, setCopie] = useState(false);
  const messageWhatsapp = `Bonjour ! Vous pouvez désormais réserver chez ${nom} directement en ligne, 24 h/24 : ${url}`;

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
        Imprimer l&apos;affiche
      </button>
      <a
        className="dash-btn dash-btn-secondary"
        href={`https://wa.me/?text=${encodeURIComponent(messageWhatsapp)}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        Partager sur WhatsApp
      </a>
      <a className="dash-btn dash-btn-secondary" href={qrDataUrl} download={`qr-code-${slug}.svg`}>
        Télécharger le QR code
      </a>
      <button type="button" className="dash-btn dash-btn-secondary" onClick={copier}>
        {copie ? "Lien copié !" : "Copier le lien"}
      </button>
    </div>
  );
}
