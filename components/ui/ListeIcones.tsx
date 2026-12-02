import type { ReactNode } from "react";
import { CheckIcon } from "@/components/Icons";

/** Liste à puces remplacées par des pastilles rondes avec icône. */
export function ListeIcones({
  elements,
  icone,
  marigold = false,
  className = "",
}: {
  elements: ReactNode[];
  icone?: ReactNode;
  marigold?: boolean;
  className?: string;
}) {
  return (
    <ul className={`liste-icones ${marigold ? "liste-icones-marigold" : ""} ${className}`.trim()}>
      {elements.map((el, i) => (
        <li key={i}>
          <span className="liste-icones-pastille" aria-hidden="true">
            {icone ?? <CheckIcon size={16} />}
          </span>
          <span>{el}</span>
        </li>
      ))}
    </ul>
  );
}
