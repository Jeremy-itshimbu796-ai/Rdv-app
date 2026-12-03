"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase-server";
import { createAdminClient } from "@/lib/supabase-admin";
import { estEmailAdmin } from "@/lib/admin-auth";
import { ipClient, limiteAtteinte } from "@/lib/rate-limit";
import { connexionSchema, inscriptionSchema, motDePasseOublieSchema } from "@/lib/validation";
import { cheminInterne, genererSlug } from "@/lib/auth-utils";
import { trouverPays } from "@/lib/pays";

export type EtatAuth = { erreur: string | null; info: string | null };

const MSG_TROP_DE_TENTATIVES = "Trop de tentatives. Réessayez dans quelques minutes.";
const MSG_GENERIQUE = "Une erreur est survenue. Veuillez réessayer.";

function urlApp(): string {
  return (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

function lire(formData: FormData, cle: string): string {
  const valeur = formData.get(cle);
  return typeof valeur === "string" ? valeur : "";
}

// ---------------------------------------------------------------------------
// Connexion
// ---------------------------------------------------------------------------
export async function connecter(_etat: EtatAuth, formData: FormData): Promise<EtatAuth> {
  const validation = connexionSchema.safeParse({
    email: lire(formData, "email"),
    motDePasse: lire(formData, "motDePasse"),
  });
  if (!validation.success) {
    return { erreur: validation.error.issues[0]?.message ?? "Email ou mot de passe incorrect.", info: null };
  }
  const { email, motDePasse } = validation.data;

  const ip = ipClient();
  if (
    (await limiteAtteinte(`connexion:ip:${ip}`, 20, 15 * 60_000)) ||
    (await limiteAtteinte(`connexion:email:${email}`, 8, 15 * 60_000))
  ) {
    return { erreur: MSG_TROP_DE_TENTATIVES, info: null };
  }

  const supabase = createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password: motDePasse });
  if (error) {
    if (error.code === "email_not_confirmed") {
      return {
        erreur: "Confirmez d'abord votre adresse email : le lien vous a été envoyé (vérifiez aussi les spams).",
        info: null,
      };
    }
    if (error.code === "invalid_credentials" || error.status === 400) {
      return { erreur: "Email ou mot de passe incorrect.", info: null };
    }
    console.error("Connexion impossible:", error.code ?? error.status);
    return { erreur: MSG_GENERIQUE, info: null };
  }

  const destination = cheminInterne(lire(formData, "redirect")) ?? (estEmailAdmin(email) ? "/admin" : "/dashboard");
  redirect(destination);
}

// ---------------------------------------------------------------------------
// Inscription : compte + espace professionnel, avec annulation si l'une des étapes échoue.
// ---------------------------------------------------------------------------
export type DonneesInscription = {
  email: string;
  motDePasse: string;
  nomBusiness: string;
  telephone: string;
  pays?: string;
};

export type ResultatInscription = { success: true; confirmationRequise: boolean } | { success: false; error: string };

async function slugDisponible(admin: ReturnType<typeof createAdminClient>, base: string): Promise<string> {
  const racine = base.slice(0, 70) || "espace";
  for (const candidat of [racine, `${racine}-2`, `${racine}-3`]) {
    const { data } = await admin.from("businesses").select("id").eq("slug", candidat).maybeSingle();
    if (!data) return candidat;
  }
  return `${racine}-${Math.random().toString(36).slice(2, 6)}`;
}

export async function inscrire(donnees: DonneesInscription): Promise<ResultatInscription> {
  if (await limiteAtteinte(`inscription:ip:${ipClient()}`, 5, 60 * 60_000)) {
    return { success: false, error: MSG_TROP_DE_TENTATIVES };
  }

  const validation = inscriptionSchema.safeParse(donnees);
  if (!validation.success) {
    return { success: false, error: validation.error.issues[0]?.message ?? "Les informations saisies sont invalides." };
  }
  const { email, motDePasse, nomBusiness, telephone } = validation.data;
  const pays = trouverPays(validation.data.pays);

  const supabase = createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password: motDePasse,
    options: { emailRedirectTo: `${urlApp()}/auth/callback?next=/dashboard` },
  });

  if (error) {
    if (error.code === "user_already_exists" || error.code === "email_exists") {
      return {
        success: false,
        error: "Un compte existe déjà avec cette adresse. Connectez-vous ou réinitialisez votre mot de passe.",
      };
    }
    if (error.code === "weak_password") {
      return { success: false, error: "Ce mot de passe est trop faible. Choisissez-en un plus long ou plus varié." };
    }
    if (error.code === "over_email_send_rate_limit" || error.status === 429) {
      return { success: false, error: MSG_TROP_DE_TENTATIVES };
    }
    console.error("Inscription impossible:", error.code ?? error.status);
    return { success: false, error: MSG_GENERIQUE };
  }

  const utilisateur = data.user;
  // Avec la confirmation email activée, Supabase renvoie un utilisateur sans identité si l'email existe déjà.
  if (!utilisateur || utilisateur.identities?.length === 0) {
    return {
      success: false,
      error: "Un compte existe déjà avec cette adresse. Connectez-vous ou réinitialisez votre mot de passe.",
    };
  }

  // Le commerce est créé côté serveur : fonctionne même si la confirmation email est activée (pas encore de session).
  const admin = createAdminClient();
  const finEssai = new Date(Date.now() + 14 * 86_400_000).toISOString();
  let slug = await slugDisponible(admin, genererSlug(nomBusiness));
  const creerEspace = async (avecPays: boolean) =>
    admin.from("businesses").insert({
      owner_id: utilisateur.id,
      nom: nomBusiness,
      slug,
      telephone,
      plan: "trial",
      trial_ends_at: finEssai,
      fuseau_horaire: pays.fuseaux[0].valeur,
      ...(avecPays ? { pays: pays.code } : {}),
    });
  let { error: erreurBusiness } = await creerEspace(true);

  // Colonne « pays » pas encore créée (migration 202612060001 non exécutée) : l'inscription passe quand même.
  if (erreurBusiness?.code === "42703" || erreurBusiness?.code === "PGRST204") {
    ({ error: erreurBusiness } = await creerEspace(false));
  }

  if (erreurBusiness?.code === "23505") {
    // Course sur le slug : nouvel essai avec un suffixe aléatoire.
    slug = `${slug.slice(0, 70)}-${Math.random().toString(36).slice(2, 6)}`;
    ({ error: erreurBusiness } = await creerEspace(true));
    if (erreurBusiness?.code === "42703" || erreurBusiness?.code === "PGRST204") {
      ({ error: erreurBusiness } = await creerEspace(false));
    }
  }

  if (erreurBusiness) {
    console.error("Création de l'espace impossible:", erreurBusiness.code);
    await supabase.auth.signOut();
    await admin.auth.admin.deleteUser(utilisateur.id);
    return {
      success: false,
      error: "Impossible de créer votre espace. Aucun compte n'a été créé, veuillez réessayer.",
    };
  }

  return { success: true, confirmationRequise: !data.session };
}

// ---------------------------------------------------------------------------
// Mot de passe oublié : réponse identique que le compte existe ou non.
// ---------------------------------------------------------------------------
export async function demanderReinitialisation(_etat: EtatAuth, formData: FormData): Promise<EtatAuth> {
  const validation = motDePasseOublieSchema.safeParse({ email: lire(formData, "email") });
  if (!validation.success) return { erreur: "Adresse email invalide.", info: null };
  const { email } = validation.data;

  const succes: EtatAuth = {
    erreur: null,
    info: "Si un compte existe avec cette adresse, un lien de réinitialisation vient d'être envoyé. Vérifiez votre boîte mail (et les spams).",
  };

  if (
    (await limiteAtteinte(`reset:ip:${ipClient()}`, 5, 60 * 60_000)) ||
    (await limiteAtteinte(`reset:email:${email}`, 3, 60 * 60_000))
  ) {
    return { erreur: MSG_TROP_DE_TENTATIVES, info: null };
  }

  const supabase = createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${urlApp()}/auth/nouveau-mot-de-passe`,
  });
  if (error && error.status !== 400 && error.status !== 404) {
    console.error("Réinitialisation impossible:", error.code ?? error.status);
    if (error.status === 429) return { erreur: MSG_TROP_DE_TENTATIVES, info: null };
  }
  return succes;
}

// ---------------------------------------------------------------------------
// Déconnexion
// ---------------------------------------------------------------------------
export async function deconnecter(): Promise<void> {
  const supabase = createClient();
  await supabase.auth.signOut();
  redirect("/auth/connexion");
}
