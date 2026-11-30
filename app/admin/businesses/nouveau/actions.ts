"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { creerClientAdminVerifie } from "@/lib/admin-auth";
import { lireChaine } from "@/lib/validation";

export type EtatCreationBusiness = { erreur: string | null };

const creationBusinessSchema = z.object({
  nom: z.string().trim().min(2, "Le nom doit contenir au moins 2 caractères.").max(120),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, "Le lien public doit contenir au moins 3 caractères.")
    .max(80)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Le lien public ne peut contenir que des lettres minuscules, des chiffres et des tirets.",
    ),
  telephone: z
    .string()
    .transform((valeur) => valeur.replace(/[\s.-]/g, ""))
    .pipe(z.string().regex(/^\+[1-9]\d{6,14}$/, "Utilisez un numéro international, par exemple +243XXXXXXXXX.")),
  email: z.string().trim().toLowerCase().email("Adresse email invalide."),
  password: z.string().min(8, "Le mot de passe temporaire doit contenir au moins 8 caractères.").max(72),
  joursEssai: z.coerce
    .number()
    .int()
    .min(1, "L'essai doit durer au moins 1 jour.")
    .max(90, "L'essai ne peut pas dépasser 90 jours."),
});

export async function creerBusiness(_etat: EtatCreationBusiness, formData: FormData): Promise<EtatCreationBusiness> {
  let supabase;
  try {
    ({ supabase } = await creerClientAdminVerifie());
  } catch {
    return { erreur: "Accès refusé." };
  }

  const validation = creationBusinessSchema.safeParse({
    nom: lireChaine(formData, "nom"),
    slug: lireChaine(formData, "slug"),
    telephone: lireChaine(formData, "telephone"),
    email: lireChaine(formData, "email"),
    password: lireChaine(formData, "password"),
    joursEssai: lireChaine(formData, "jours_essai") || "14",
  });
  if (!validation.success) {
    return { erreur: validation.error.issues[0]?.message ?? "Les informations saisies sont invalides." };
  }
  const donnees = validation.data;

  const { data: slugPris } = await supabase.from("businesses").select("id").eq("slug", donnees.slug).maybeSingle();
  if (slugPris) return { erreur: "Ce lien public est déjà utilisé par un autre commerce." };

  // 1. Compte de connexion
  const { data: compte, error: erreurCompte } = await supabase.auth.admin.createUser({
    email: donnees.email,
    password: donnees.password,
    email_confirm: true,
  });
  if (erreurCompte || !compte.user) {
    console.error("Création du compte impossible:", erreurCompte?.code ?? erreurCompte?.status);
    return {
      erreur:
        erreurCompte?.code === "email_exists"
          ? "Un compte existe déjà avec cette adresse email."
          : "Impossible de créer le compte de connexion.",
    };
  }

  // 2. Fiche commerce liée (essai gratuit)
  const finEssai = new Date(Date.now() + donnees.joursEssai * 86_400_000);
  const { data: business, error: erreurBusiness } = await supabase
    .from("businesses")
    .insert({
      owner_id: compte.user.id,
      nom: donnees.nom,
      slug: donnees.slug,
      telephone: donnees.telephone,
      plan: "trial",
      trial_ends_at: finEssai.toISOString(),
    })
    .select("id")
    .single();

  if (erreurBusiness || !business) {
    // Annulation : on supprime le compte créé à l'étape 1.
    await supabase.auth.admin.deleteUser(compte.user.id);
    console.error("Création du commerce impossible:", erreurBusiness?.code);
    return {
      erreur:
        erreurBusiness?.code === "23505"
          ? "Ce lien public est déjà utilisé par un autre commerce."
          : "Impossible de créer le commerce. Aucune donnée n'a été enregistrée.",
    };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/businesses");
  redirect(`/admin/businesses/${business.id}`);
}
