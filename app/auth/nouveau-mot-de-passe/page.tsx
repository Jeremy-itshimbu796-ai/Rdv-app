"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase-browser";
import { CalendarIcon } from "@/components/Icons";
import SpotlightCard from "@/components/SpotlightCard";
import "../auth.css";

export default function NouveauMotDePassePage() {
  const router = useRouter();
  const supabase = createClient();

  const [pret, setPret] = useState(false);
  const [motDePasse, setMotDePasse] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);
  const [succes, setSucces] = useState(false);

  useEffect(() => {
    // Le lien de reset ouvre une session temporaire cote client (event PASSWORD_RECOVERY)
    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setPret(true);
      }
    });

    // Si la session existe deja au chargement (cas frequent), on autorise directement
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) setPret(true);
    });

    return () => listener.subscription.unsubscribe();
  }, [supabase]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErreur(null);

    if (motDePasse.length < 8) {
      setErreur("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    if (motDePasse !== confirmation) {
      setErreur("Les deux mots de passe ne correspondent pas.");
      return;
    }

    setEnCours(true);
    const { error } = await supabase.auth.updateUser({ password: motDePasse });
    setEnCours(false);

    if (error) {
      setErreur(
        error.code === "same_password"
          ? "Choisissez un mot de passe différent de l'ancien."
          : error.code === "weak_password"
            ? "Ce mot de passe est trop faible. Choisissez-en un plus long ou plus varié."
            : "Le lien a peut-être expiré. Demandez un nouveau lien de réinitialisation.",
      );
      return;
    }

    // On ferme la session de récupération : l'utilisateur se reconnecte avec son nouveau mot de passe.
    await supabase.auth.signOut();
    setSucces(true);
    setTimeout(() => {
      router.push("/auth/connexion?info=mdp");
    }, 1500);
  }

  return (
    <div className="auth-shell">
      <a href="/" className="auth-logo">
        <span className="badge auth-logo-badge">
          <CalendarIcon size={20} style={{ color: "var(--ink)" }} />
        </span>
        TonApp
      </a>

      <div className="anim-entree">
        <SpotlightCard className="auth-card" spotlightColor="rgba(79, 168, 155, 0.2)">
          {succes ? (
            <>
              <h1>Mot de passe mis à jour</h1>
              <p className="sub" role="status">
                Redirection vers la connexion…
              </p>
            </>
          ) : !pret ? (
            <>
              <h1>Vérification du lien…</h1>
              <p className="sub">
                Si rien ne se passe, le lien a peut-être expiré.{" "}
                <a href="/auth/mot-de-passe-oublie">Redemander un lien</a>.
              </p>
            </>
          ) : (
            <>
              <h1>Nouveau mot de passe</h1>
              <p className="sub">Choisissez un nouveau mot de passe pour votre compte.</p>

              <form onSubmit={handleSubmit}>
                {erreur && (
                  <p className="auth-erreur" role="alert">
                    {erreur}
                  </p>
                )}

                <div className="auth-champ">
                  <label htmlFor="nouveau-mdp">Nouveau mot de passe</label>
                  <input
                    id="nouveau-mdp"
                    type="password"
                    value={motDePasse}
                    onChange={(e) => setMotDePasse(e.target.value)}
                    required
                    minLength={8}
                    autoComplete="new-password"
                  />
                </div>

                <div className="auth-champ">
                  <label htmlFor="confirmation-mdp">Confirmer le mot de passe</label>
                  <input
                    id="confirmation-mdp"
                    type="password"
                    value={confirmation}
                    onChange={(e) => setConfirmation(e.target.value)}
                    required
                    minLength={8}
                    autoComplete="new-password"
                  />
                </div>

                <button type="submit" className="auth-submit" disabled={enCours}>
                  {enCours ? "Mise à jour…" : "Changer le mot de passe"}
                </button>
              </form>
            </>
          )}
        </SpotlightCard>
      </div>
    </div>
  );
}
