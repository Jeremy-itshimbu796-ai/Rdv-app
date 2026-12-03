"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { MenuIcon, XIcon } from "@/components/Icons";
import { useT } from "@/components/i18n/LangueProvider";

export type LienNavMobile = { href: string; label: string; icone: React.ReactNode };

export function DashboardShell({
  logo,
  nav,
  footer,
  headerActions,
  navMobile,
  children,
}: {
  logo: React.ReactNode;
  nav: React.ReactNode;
  footer: React.ReactNode;
  headerActions?: React.ReactNode;
  /** Barre d'onglets fixée en bas de l'écran sur mobile (4 liens + « Menu »). */
  navMobile?: LienNavMobile[];
  children: React.ReactNode;
}) {
  const [menuOuvert, setMenuOuvert] = useState(false);
  const pathname = usePathname();
  const t = useT();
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
        {t("cadre.shell.allerContenu")}
      </a>

      <div className="dash-mobile-bar">
        <button
          ref={boutonMenuRef}
          type="button"
          className="dash-menu-toggle"
          onClick={() => setMenuOuvert(true)}
          aria-label={t("cadre.shell.ouvrirMenu")}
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
        aria-label={t("cadre.shell.navigation")}
      >
        <div className="dash-sidebar-desktop-logo">{logo}</div>
        <button
          ref={boutonFermerRef}
          type="button"
          className="dash-sidebar-close"
          onClick={() => setMenuOuvert(false)}
          aria-label={t("cadre.shell.fermerMenu")}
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
        <main id="contenu-principal" className={`dash-main ${navMobile ? "dash-main-avec-onglets" : ""}`} tabIndex={-1}>
          {children}
        </main>
      </div>

      {navMobile && (
        <nav className="dash-onglets" aria-label={t("cadre.shell.navigationRapide")}>
          {navMobile.map((lien, i) => {
            const actif = i === 0 ? pathname === lien.href : pathname.startsWith(lien.href);
            return (
              <a
                key={lien.href}
                href={lien.href}
                className={`dash-onglet ${actif ? "dash-onglet-actif" : ""}`}
                aria-current={actif ? "page" : undefined}
              >
                <span className="dash-onglet-icone">{lien.icone}</span>
                {lien.label}
              </a>
            );
          })}
          <button
            type="button"
            className="dash-onglet"
            onClick={() => setMenuOuvert(true)}
            aria-expanded={menuOuvert}
            aria-controls="dash-sidebar"
          >
            <span className="dash-onglet-icone">
              <MenuIcon size={22} />
            </span>
            {t("cadre.shell.menu")}
          </button>
        </nav>
      )}
    </div>
  );
}
