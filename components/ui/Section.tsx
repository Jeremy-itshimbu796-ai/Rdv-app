import type { ReactNode } from "react";

/** Section pleine largeur sur fond en dégradé avec motif en filigrane. Alterner les fonds. */
export function Section({
  children,
  fond = "creme",
  id,
  className = "",
  etiquette,
}: {
  children: ReactNode;
  fond?: "creme" | "dore" | "teal";
  id?: string;
  className?: string;
  /** id du titre de la section, pour aria-labelledby */
  etiquette?: string;
}) {
  return (
    <section id={id} aria-labelledby={etiquette} className={`section-fond section-fond-${fond} ${className}`.trim()}>
      <div className="section-contenu">{children}</div>
    </section>
  );
}
