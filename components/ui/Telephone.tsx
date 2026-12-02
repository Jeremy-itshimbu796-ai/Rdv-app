import type { ReactNode } from "react";

/**
 * Maquette de téléphone en CSS pur, avec une carte flottante optionnelle qui la chevauche.
 * Décorative : le contenu est masqué aux lecteurs d'écran, décrit par `description`.
 */
export function Telephone({
  children,
  description,
  flottant,
  cote = "droite",
  heure = "9:41",
  className = "",
}: {
  children: ReactNode;
  description: string;
  flottant?: ReactNode;
  cote?: "droite" | "gauche";
  heure?: string;
  className?: string;
}) {
  return (
    <figure className={`telephone-scene ${className}`.trim()} style={{ margin: 0 }}>
      <div className="telephone" aria-hidden="true">
        <div className="telephone-encoche" />
        <div className="telephone-ecran">
          <div className="telephone-barre-etat">
            <span>{heure}</span>
            <span>● ● ●</span>
          </div>
          {children}
        </div>
      </div>
      {flottant && (
        <div className={`telephone-flottant telephone-flottant-${cote}`} aria-hidden="true">
          {flottant}
        </div>
      )}
      <figcaption className="sr-only">{description}</figcaption>
    </figure>
  );
}
