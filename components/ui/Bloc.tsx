import type { ElementType, ReactNode } from "react";

/**
 * Grande carte blanche aux coins très arrondis (le nom « Carte » est pris par la carte Leaflet).
 * - decoupe : un coin beaucoup plus arrondi que les autres (forme asymétrique)
 * - flottant : ombre plus profonde, pour une carte posée par-dessus une autre
 * - interactif : léger soulèvement au survol (souris uniquement)
 */
export function Bloc({
  children,
  as: Balise = "div",
  decoupe = false,
  flottant = false,
  teinte = false,
  interactif = false,
  className = "",
  ...reste
}: {
  children: ReactNode;
  as?: ElementType;
  decoupe?: boolean;
  flottant?: boolean;
  teinte?: boolean;
  interactif?: boolean;
  className?: string;
} & Record<string, unknown>) {
  const classes = [
    "bloc",
    decoupe ? "bloc-decoupe" : "",
    flottant ? "bloc-flottant" : "",
    teinte ? "bloc-teinte" : "",
    interactif ? "bloc-interactif" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <Balise className={classes} {...reste}>
      {children}
    </Balise>
  );
}
