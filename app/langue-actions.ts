"use server";

import { cookies } from "next/headers";
import { COOKIE_LANGUE, estLangueActive } from "@/lib/i18n/config";

/** Enregistre la langue choisie (un an). La page se recharge ensuite côté client. */
export async function changerLangue(langue: string): Promise<{ success: boolean }> {
  if (!estLangueActive(langue)) return { success: false };
  cookies().set(COOKIE_LANGUE, langue, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  return { success: true };
}
