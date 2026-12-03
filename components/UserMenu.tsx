"use client";

import { useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { LogOutIcon } from "@/components/Icons";
import { deconnecter } from "@/app/auth/actions";
import { useT } from "@/components/i18n/LangueProvider";

function BoutonDeconnexion() {
  const t = useT();
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      className="user-menu-item user-menu-item-danger"
      role="menuitem"
      disabled={pending}
      aria-busy={pending}
    >
      <LogOutIcon size={15} />
      {pending ? t("cadre.compte.deconnexion") : t("cadre.compte.seDeconnecter")}
    </button>
  );
}

export function UserMenu({ nom, slug }: { nom: string; slug: string }) {
  const t = useT();
  const [ouvert, setOuvert] = useState(false);
  const conteneurRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ouvert) return;

    function surClicExterieur(e: MouseEvent) {
      if (!conteneurRef.current?.contains(e.target as Node)) setOuvert(false);
    }
    function surEchap(e: KeyboardEvent) {
      if (e.key === "Escape") setOuvert(false);
    }
    document.addEventListener("mousedown", surClicExterieur);
    document.addEventListener("keydown", surEchap);
    return () => {
      document.removeEventListener("mousedown", surClicExterieur);
      document.removeEventListener("keydown", surEchap);
    };
  }, [ouvert]);

  const initiale = nom.trim().charAt(0).toUpperCase() || "?";

  return (
    <div className="user-menu-wrap" ref={conteneurRef}>
      <button
        type="button"
        className="user-menu-btn"
        aria-label={t("cadre.compte.menu")}
        aria-expanded={ouvert}
        onClick={() => setOuvert((v) => !v)}
      >
        <span className="user-avatar">{initiale}</span>
      </button>

      {ouvert && (
        <div className="user-menu-dropdown" role="menu">
          <a href="/dashboard/parametres" className="user-menu-item" role="menuitem" onClick={() => setOuvert(false)}>
            {t("cadre.compte.monEspace")}
          </a>
          <a
            href={`/${slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="user-menu-item"
            role="menuitem"
            onClick={() => setOuvert(false)}
          >
            {t("cadre.compte.voirPage")}
          </a>
          <form action={deconnecter}>
            <BoutonDeconnexion />
          </form>
        </div>
      )}
    </div>
  );
}
