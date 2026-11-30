"use client";

import { usePathname } from "next/navigation";

export function NavLinks({ liens }: { liens: { href: string; label: string }[] }) {
  const pathname = usePathname();

  return (
    <>
      {liens.map((lien) => {
        // Le premier lien est la racine de la section : actif seulement sur correspondance exacte.
        const actif = lien.href === liens[0]?.href ? pathname === lien.href : pathname.startsWith(lien.href);
        return (
          <a
            key={lien.href}
            href={lien.href}
            aria-current={actif ? "page" : undefined}
            className={actif ? "dash-nav-active" : ""}
          >
            {lien.label}
          </a>
        );
      })}
    </>
  );
}
