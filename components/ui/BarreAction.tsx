import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRightIcon } from "@/components/Icons";

/** Grande barre d'action en pilule, pleine largeur, avec une icône ronde à gauche. */
export function BarreAction({
  href,
  children,
  icone,
  sombre = false,
  externe = false,
  className = "",
}: {
  href: string;
  children: ReactNode;
  icone?: ReactNode;
  sombre?: boolean;
  externe?: boolean;
  className?: string;
}) {
  const classes = `barre-action ${sombre ? "barre-action-sombre" : ""} ${className}`.trim();
  const contenu = (
    <>
      <span className="barre-action-icone">{icone ?? <ArrowRightIcon size={22} className="icone-sens" />}</span>
      <span className="barre-action-texte">{children}</span>
    </>
  );
  if (externe) {
    return (
      <a className={classes} href={href} target="_blank" rel="noopener noreferrer">
        {contenu}
      </a>
    );
  }
  return (
    <Link className={classes} href={href}>
      {contenu}
    </Link>
  );
}
