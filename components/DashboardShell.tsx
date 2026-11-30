"use client";

import { useEffect, useRef, useState } from "react";
import { XIcon } from "@/components/Icons";

export function DashboardShell({
  logo,
  nav,
  footer,
  headerActions,
  children,
}: {
  logo: React.ReactNode;
  nav: React.ReactNode;
  footer: React.ReactNode;
  headerActions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const [menuOuvert, setMenuOuvert] = useState(false);
  const boutonMenuRef = useRef<HTMLButtonElement>(null);
  const boutonFermerRef = useRef<HTMLButtonElement>(null);

  // Menu mobile : focus sur « Fermer » à l'ouverture, Échap pour fermer, focus rendu au bouton menu.
  useEffect(() => {
    if (!menuOuvert) return;
    const boutonMenu = boutonMenuRef.current;
    boutonFermerRef.current?.focus();
    function surEchap(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuOuvert(false);
    }
    document.addEventListener("keydown", surEchap);
    return () => {
      document.removeEventListener("keydown", surEchap);
      boutonMenu?.focus();
    };
  }, [menuOuvert]);

  return (
    <div className="dash-shell">
      <a href="#contenu-principal" className="skip-link">
        Aller au contenu
      </a>

      <div className="dash-mobile-bar">
        <button
          ref={boutonMenuRef}
          type="button"
          className="dash-menu-toggle"
          onClick={() => setMenuOuvert(true)}
          aria-label="Ouvrir le menu"
          aria-expanded={menuOuvert}
          aria-controls="dash-sidebar"
        >
          <span />
          <span />
          <span />
        </button>
        {logo}
        <div className="dash-mobile-bar-actions">{headerActions}</div>
      </div>

      <aside
        id="dash-sidebar"
        className={`dash-sidebar ${menuOuvert ? "dash-sidebar-open" : ""}`}
        aria-label="Navigation principale"
      >
        <div className="dash-sidebar-desktop-logo">{logo}</div>
        <button
          ref={boutonFermerRef}
          type="button"
          className="dash-sidebar-close"
          onClick={() => setMenuOuvert(false)}
          aria-label="Fermer le menu"
        >
          <XIcon size={18} />
        </button>
        <nav className="dash-nav" onClick={() => setMenuOuvert(false)}>
          {nav}
        </nav>
        {footer}
      </aside>

      {menuOuvert && <div className="dash-sidebar-backdrop" onClick={() => setMenuOuvert(false)} aria-hidden="true" />}

      <div className="dash-content">
        <div className="dash-topbar">
          <div className="dash-topbar-actions">{headerActions}</div>
        </div>
        <main id="contenu-principal" className="dash-main" tabIndex={-1}>
          {children}
        </main>
      </div>
    </div>
  );
}
