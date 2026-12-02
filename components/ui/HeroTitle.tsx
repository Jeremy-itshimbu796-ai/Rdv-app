import type { ElementType } from "react";

/**
 * Titre « affiche » : un mot énorme en dégradé, le reste en poids léger.
 * Lu par les lecteurs d'écran comme une seule phrase.
 */
export function HeroTitle({
  avant,
  mot,
  apres,
  as: Balise = "h1",
  chaud = false,
  centre = false,
  className = "",
}: {
  avant?: string;
  mot: string;
  apres?: string;
  as?: ElementType;
  chaud?: boolean;
  centre?: boolean;
  className?: string;
}) {
  const classes = ["hero-titre", chaud ? "hero-titre-chaud" : "", centre ? "hero-titre-centre" : "", className]
    .filter(Boolean)
    .join(" ");
  return (
    <Balise className={classes}>
      {avant && <span className="hero-titre-avant">{avant} </span>}
      <span className="hero-titre-mot">{mot}</span>
      {apres && <span className="hero-titre-apres"> {apres}</span>}
    </Balise>
  );
}
