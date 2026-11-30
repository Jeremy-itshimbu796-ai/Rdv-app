"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/**
 * Apparition douce au défilement (fondu + légère montée), sans bibliothèque.
 * - Le contenu est visible par défaut (rendu serveur, sans JavaScript, ou déjà à l'écran) :
 *   aucun « flash » ni contenu caché si le script échoue.
 * - Seuls les éléments situés sous la ligne de flottaison sont masqués puis révélés.
 * - Respecte « réduire les animations » du système.
 */
export function Reveal({
  children,
  delai = 0,
  className = "",
  as: Balise = "div",
  style,
}: {
  children: ReactNode;
  /** Délai en millisecondes, pour décaler plusieurs éléments voisins. */
  delai?: number;
  className?: string;
  as?: "div" | "section" | "li" | "article";
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return; // déjà visible

    el.dataset.reveal = "attente";
    const observateur = new IntersectionObserver(
      (entrees) => {
        for (const entree of entrees) {
          if (!entree.isIntersecting) continue;
          el.dataset.reveal = "visible";
          observateur.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.1 },
    );
    observateur.observe(el);
    return () => observateur.disconnect();
  }, []);

  return (
    <Balise
      ref={ref as never}
      className={`reveal ${className}`.trim()}
      style={{ ...style, ["--reveal-delai" as string]: `${delai}ms` }}
    >
      {children}
    </Balise>
  );
}
