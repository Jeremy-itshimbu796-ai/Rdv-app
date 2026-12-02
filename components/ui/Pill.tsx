import type { ReactNode } from "react";

type Teinte = "marigold" | "teal" | "argile" | "blanc";

/**
 * Pastille en pilule. `cheval` la pose à cheval sur le bord supérieur de la carte parente
 * (le parent doit être en position: relative, ce qui est le cas de <Bloc>).
 */
export function Pill({
  children,
  teinte = "marigold",
  cheval,
  icone,
  className = "",
}: {
  children: ReactNode;
  teinte?: Teinte;
  cheval?: "centre" | "gauche";
  icone?: ReactNode;
  className?: string;
}) {
  const classes = [
    "pill",
    teinte !== "marigold" ? `pill-${teinte}` : "",
    cheval ? "pill-cheval" : "",
    cheval === "gauche" ? "pill-cheval-gauche" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <span className={classes}>
      {icone}
      {children}
    </span>
  );
}
