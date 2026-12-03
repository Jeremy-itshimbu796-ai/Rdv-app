"use client";

import { useEffect, useId, useRef } from "react";
import { XIcon } from "@/components/Icons";
import { useT } from "@/components/i18n/LangueProvider";

const FOCUSABLES =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Fenêtre modale accessible : focus piégé à l'intérieur, Échap pour fermer,
 * défilement de la page bloqué, focus rendu à l'élément d'origine à la fermeture.
 */
export function Modal({
  titre,
  onFermer,
  children,
}: {
  titre: string;
  onFermer: () => void;
  children: React.ReactNode;
}) {
  const t = useT();
  const carteRef = useRef<HTMLDivElement>(null);
  const onFermerRef = useRef(onFermer);
  const titreId = useId();

  useEffect(() => {
    onFermerRef.current = onFermer;
  }, [onFermer]);

  useEffect(() => {
    const elementPrecedent = document.activeElement as HTMLElement | null;
    const carte = carteRef.current;
    const debordementPrecedent = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Focus sur le premier champ, sinon sur la carte elle-même.
    const premier = carte?.querySelector<HTMLElement>(
      "input:not([disabled]), select:not([disabled]), textarea:not([disabled])",
    );
    (premier ?? carte)?.focus();

    function surTouche(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onFermerRef.current();
        return;
      }
      if (e.key !== "Tab" || !carte) return;
      const elements = Array.from(carte.querySelectorAll<HTMLElement>(FOCUSABLES));
      if (elements.length === 0) return;
      const debut = elements[0];
      const fin = elements[elements.length - 1];
      if (e.shiftKey && document.activeElement === debut) {
        e.preventDefault();
        fin.focus();
      } else if (!e.shiftKey && document.activeElement === fin) {
        e.preventDefault();
        debut.focus();
      }
    }

    document.addEventListener("keydown", surTouche);
    return () => {
      document.removeEventListener("keydown", surTouche);
      document.body.style.overflow = debordementPrecedent;
      elementPrecedent?.focus?.();
    };
  }, []);

  return (
    <div className="modal-overlay" onClick={onFermer}>
      <div
        ref={carteRef}
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titreId}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2 id={titreId}>{titre}</h2>
          <button type="button" className="modal-close" aria-label={t("cadre.fermer")} onClick={onFermer}>
            <XIcon size={16} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}
