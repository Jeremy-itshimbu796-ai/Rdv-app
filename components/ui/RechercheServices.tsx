"use client";

import { useEffect, useState } from "react";
import { SearchIcon } from "@/components/Icons";

/**
 * Faux champ de recherche décoratif : la ligne surlignée en jaune parcourt la liste.
 * Immobile si l'utilisateur préfère réduire les animations.
 */
export function RechercheServices({
  requete = "Je cherche…",
  services,
  description,
}: {
  requete?: string;
  services: string[];
  description: string;
}) {
  const [actif, setActif] = useState(0);

  useEffect(() => {
    if (services.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const minuterie = window.setInterval(() => setActif((i) => (i + 1) % services.length), 2200);
    return () => window.clearInterval(minuterie);
  }, [services.length]);

  return (
    <figure className="recherche-services" style={{ margin: 0 }}>
      <div aria-hidden="true">
        <div className="recherche-services-champ">
          <span>
            {requete}
            <span className="recherche-services-curseur" />
          </span>
          <SearchIcon size={22} />
        </div>
        <ul className="recherche-services-liste">
          {services.map((s, i) => (
            <li key={s} className={i === actif ? "actif" : undefined}>
              {s}
            </li>
          ))}
        </ul>
      </div>
      <figcaption className="sr-only">{description}</figcaption>
    </figure>
  );
}
