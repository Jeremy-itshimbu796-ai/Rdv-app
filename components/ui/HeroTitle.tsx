import type { CSSProperties, ElementType } from "react";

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
  id,
}: {
  avant?: string;
  mot: string;
  apres?: string;
  as?: ElementType;
  chaud?: boolean;
  centre?: boolean;
  className?: string;
  id?: string;
}) {
  const classes = ["hero-titre", chaud ? "hero-titre-chaud" : "", centre ? "hero-titre-centre" : "", className]
    .filter(Boolean)
    .join(" ");
  // Longueur du mot le plus long : la taille du titre s'adapte pour qu'il tienne toujours
  // (« imethibitishwa. » en swahili est bien plus long que « confirmés. »).
  const lettres = Math.max(...mot.split(/\s+/).map((m) => m.length), 1);
  return (
    <Balise id={id} className={classes} style={{ "--lettres": lettres } as CSSProperties}>
      {avant && <span className="hero-titre-avant">{avant} </span>}
      <span className="hero-titre-mot">{mot}</span>
      {apres && <span className="hero-titre-apres"> {apres}</span>}
    </Balise>
  );
}
