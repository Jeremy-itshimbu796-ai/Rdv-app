"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase-browser";
import { CalendarIcon } from "@/components/Icons";
import SpotlightCard from "@/components/SpotlightCard";
import "../auth.css";
import { useT } from "@/components/i18n/LangueProvider";

export default function NouveauMotDePassePage() {
  const t = useT();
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
      setErreur(t("validation.motDePasseCourt"));
      return;
    }
    if (motDePasse !== confirmation) {
      setErreur(t("auth.nouveau.differents"));
      return;
    }

    setEnCours(true);
    const { error } = await supabase.auth.updateUser({ password: motDePasse });
    setEnCours(false);

    if (error) {
      setErreur(
        error.code === "same_password"
          ? t("auth.nouveau.identique")
          : error.code === "weak_password"
            ? t("auth.erreurs.mdpFaible")
            : t("auth.nouveau.lienExpire"),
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
              <h1>{t("auth.nouveau.misAJour")}</h1>
              <p className="sub" role="status">
                {t("auth.nouveau.redirection")}
              </p>
            </>
          ) : !pret ? (
            <>
              <h1>{t("auth.nouveau.verification")}</h1>
              <p className="sub">
                {t("auth.nouveau.expire")} <a href="/auth/mot-de-passe-oublie">{t("auth.nouveau.redemander")}</a>.
              </p>
            </>
          ) : (
            <>
              <h1>{t("auth.nouveau.titre")}</h1>
              <p className="sub">{t("auth.nouveau.texte")}</p>

              <form onSubmit={handleSubmit}>
                {erreur && (
                  <p className="auth-erreur" role="alert">
                    {erreur}
                  </p>
                )}

                <div className="auth-champ">
                  <label htmlFor="nouveau-mdp">{t("auth.nouveau.nouveau")}</label>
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
                  <label htmlFor="confirmation-mdp">{t("auth.nouveau.confirmer")}</label>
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
                  {enCours ? t("auth.nouveau.miseAJour") : t("auth.nouveau.changer")}
                </button>
              </form>
            </>
          )}
        </SpotlightCard>
      </div>
    </div>
  );
}
