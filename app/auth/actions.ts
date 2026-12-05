"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase-server";
import { createAdminClient } from "@/lib/supabase-admin";
import { estEmailAdmin } from "@/lib/admin-auth";
import { ipClient, limiteAtteinte } from "@/lib/rate-limit";
import { connexionSchema, inscriptionSchema, motDePasseOublieSchema } from "@/lib/validation";
import { cheminInterne, genererSlug } from "@/lib/auth-utils";
import { trouverPays } from "@/lib/pays";
import { obtenirTraducteur } from "@/lib/i18n/serveur";

export type EtatAuth = { erreur: string | null; info: string | null };

/** Messages traduits dans la langue du visiteur. */
const t = (cle: string) => obtenirTraducteur()(cle);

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
    return { erreur: t(validation.error.issues[0]?.message ?? "auth.erreurs.identifiants"), info: null };
  }
  const { email, motDePasse } = validation.data;

  const ip = ipClient();
  if (
    (await limiteAtteinte(`connexion:ip:${ip}`, 20, 15 * 60_000)) ||
    (await limiteAtteinte(`connexion:email:${email}`, 8, 15 * 60_000))
  ) {
    return { erreur: t("auth.erreurs.trop"), info: null };
  }

  const supabase = createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password: motDePasse });
  if (error) {
    if (error.code === "email_not_confirmed") {
      return {
        erreur: t("auth.erreurs.confirmerEmail"),
        info: null,
      };
    }
    if (error.code === "invalid_credentials" || error.status === 400) {
      return { erreur: t("auth.erreurs.identifiants"), info: null };
    }
    console.error("Connexion impossible:", error.code ?? error.status);
    return { erreur: t("auth.erreurs.generique"), info: null };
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

const SLUGS_RESERVES = new Set([
  "admin",
  "annulation",
  "api",
  "auth",
  "conditions",
  "confidentialite",
  "dashboard",
  "hors-ligne",
  "rdv",
]);

async function slugDisponible(admin: ReturnType<typeof createAdminClient>, base: string): Promise<string> {
  const racine = base.slice(0, 70) || "espace";
  // Adresses déjà prises par les pages du site : un commerce ne peut pas les recouvrir.
  const candidats = SLUGS_RESERVES.has(racine)
    ? [`${racine}-2`, `${racine}-3`]
    : [racine, `${racine}-2`, `${racine}-3`];
  for (const candidat of candidats) {
    const { data } = await admin.from("businesses").select("id").eq("slug", candidat).maybeSingle();
    if (!data) return candidat;
  }
  return `${racine}-${Math.random().toString(36).slice(2, 6)}`;
}

/** Crée l'espace (commerce) d'un utilisateur : essai de 14 jours, fuseau et pays. Renvoie l'erreur éventuelle. */
async function insererEspace(
  admin: ReturnType<typeof createAdminClient>,
  ownerId: string,
  nomBusiness: string,
  telephone: string,
  pays: ReturnType<typeof trouverPays>,
) {
  const finEssai = new Date(Date.now() + 14 * 86_400_000).toISOString();
  let slug = await slugDisponible(admin, genererSlug(nomBusiness));
  const creerEspace = async (avecPays: boolean) =>
    admin.from("businesses").insert({
      owner_id: ownerId,
      nom: nomBusiness,
      slug,
      telephone,
      plan: "trial",
      trial_ends_at: finEssai,
      fuseau_horaire: pays.fuseaux[0].valeur,
      ...(avecPays ? { pays: pays.code } : {}),
    });
  let { error } = await creerEspace(true);

  // Colonne « pays » pas encore créée (migration 202612060001 non exécutée) : l'inscription passe quand même.
  if (error?.code === "42703" || error?.code === "PGRST204") ({ error } = await creerEspace(false));

  if (error?.code === "23505") {
    // Course sur le slug : nouvel essai avec un suffixe aléatoire.
    slug = `${slug.slice(0, 70)}-${Math.random().toString(36).slice(2, 6)}`;
    ({ error } = await creerEspace(true));
    if (error?.code === "42703" || error?.code === "PGRST204") ({ error } = await creerEspace(false));
  }
  return error;
}

export async function inscrire(donnees: DonneesInscription): Promise<ResultatInscription> {
  if (await limiteAtteinte(`inscription:ip:${ipClient()}`, 5, 60 * 60_000)) {
    return { success: false, error: t("auth.erreurs.trop") };
  }

  const validation = inscriptionSchema.safeParse(donnees);
  if (!validation.success) {
    return { success: false, error: t(validation.error.issues[0]?.message ?? "auth.erreurs.infosInvalides") };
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
        error: t("auth.erreurs.compteExiste"),
      };
    }
    if (error.code === "weak_password") {
      return { success: false, error: t("auth.erreurs.mdpFaible") };
    }
    if (error.code === "over_email_send_rate_limit" || error.status === 429) {
      return { success: false, error: t("auth.erreurs.trop") };
    }
    console.error("Inscription impossible:", error.code ?? error.status);
    return { success: false, error: t("auth.erreurs.generique") };
  }

  const utilisateur = data.user;
  // Avec la confirmation email activée, Supabase renvoie un utilisateur sans identité si l'email existe déjà.
  if (!utilisateur || utilisateur.identities?.length === 0) {
    return {
      success: false,
      error: t("auth.erreurs.compteExiste"),
    };
  }

  // Le commerce est créé côté serveur : fonctionne même si la confirmation email est activée (pas encore de session).
  const admin = createAdminClient();
  const erreurBusiness = await insererEspace(admin, utilisateur.id, nomBusiness, telephone, pays);

  if (erreurBusiness) {
    console.error("Création de l'espace impossible:", erreurBusiness.code);
    await supabase.auth.signOut();
    await admin.auth.admin.deleteUser(utilisateur.id);
    return {
      success: false,
      error: t("auth.erreurs.espaceImpossible"),
    };
  }

  return { success: true, confirmationRequise: !data.session };
}

// ---------------------------------------------------------------------------
// Compte déjà connecté (Google) mais sans espace : création de l'espace seul.
// ---------------------------------------------------------------------------
const espaceSchema = inscriptionSchema.pick({ nomBusiness: true, telephone: true, pays: true });

export async function creerMonEspace(donnees: {
  nomBusiness: string;
  telephone: string;
  pays?: string;
}): Promise<{ success: true } | { success: false; error: string }> {
  if (await limiteAtteinte(`espace:ip:${ipClient()}`, 5, 60 * 60_000)) {
    return { success: false, error: t("auth.erreurs.trop") };
  }
  const validation = espaceSchema.safeParse(donnees);
  if (!validation.success) {
    return { success: false, error: t(validation.error.issues[0]?.message ?? "auth.erreurs.infosInvalides") };
  }

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: t("actions.session") };

  const admin = createAdminClient();
  const { data: existant } = await admin.from("businesses").select("id").eq("owner_id", user.id).maybeSingle();
  if (existant) return { success: true }; // Espace déjà créé (double clic, onglet ouvert deux fois).

  const erreur = await insererEspace(
    admin,
    user.id,
    validation.data.nomBusiness,
    validation.data.telephone,
    trouverPays(validation.data.pays),
  );
  if (erreur) {
    console.error("Création de l'espace (compte connecté) impossible:", erreur.code);
    return { success: false, error: t("auth.erreurs.espaceImpossible") };
  }
  return { success: true };
}

// ---------------------------------------------------------------------------
// Mot de passe oublié : réponse identique que le compte existe ou non.
// ---------------------------------------------------------------------------
export async function demanderReinitialisation(_etat: EtatAuth, formData: FormData): Promise<EtatAuth> {
  const validation = motDePasseOublieSchema.safeParse({ email: lire(formData, "email") });
  if (!validation.success) return { erreur: t("validation.email"), info: null };
  const { email } = validation.data;

  const succes: EtatAuth = {
    erreur: null,
    info: t("auth.erreurs.lienEnvoye"),
  };

  if (
    (await limiteAtteinte(`reset:ip:${ipClient()}`, 5, 60 * 60_000)) ||
    (await limiteAtteinte(`reset:email:${email}`, 3, 60 * 60_000))
  ) {
    return { erreur: t("auth.erreurs.trop"), info: null };
  }

  const supabase = createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${urlApp()}/auth/nouveau-mot-de-passe`,
  });
  if (error && error.status !== 400 && error.status !== 404) {
    console.error("Réinitialisation impossible:", error.code ?? error.status);
    if (error.status === 429) return { erreur: t("auth.erreurs.trop"), info: null };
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
