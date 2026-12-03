"use client";

import { createContext, useContext, useMemo } from "react";
import type { Langue } from "@/lib/i18n/config";
import { creerTraducteur, type Dictionnaire, type Traducteur } from "@/lib/i18n/traduire";

const Contexte = createContext<{ langue: Langue; t: Traducteur } | null>(null);

/** Fournit la langue et les textes aux composants client (posé une fois dans app/layout.tsx). */
export function LangueProvider({
  langue,
  messages,
  children,
}: {
  langue: Langue;
  messages: Dictionnaire;
  children: React.ReactNode;
}) {
  const valeur = useMemo(() => ({ langue, t: creerTraducteur(messages) }), [langue, messages]);
  return <Contexte.Provider value={valeur}>{children}</Contexte.Provider>;
}

function useContexte() {
  const c = useContext(Contexte);
  if (!c) throw new Error("LangueProvider manquant");
  return c;
}

/** `const t = useT(); t("commun.seConnecter")` */
export function useT(): Traducteur {
  return useContexte().t;
}

export function useLangue(): Langue {
  return useContexte().langue;
}
