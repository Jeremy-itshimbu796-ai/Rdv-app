"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase-server";
import { obtenirBusiness } from "@/lib/session";

/** Masque définitivement la liste « Bien démarrer » du tableau de bord. */
export async function masquerDemarrage(): Promise<void> {
  const business = await obtenirBusiness();
  if (!business) return;
  await createClient().from("businesses").update({ demarrage_masque: true }).eq("id", business.id);
  revalidatePath("/dashboard");
}
