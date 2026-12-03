"use client";

import { useEffect, useState, useMemo, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CalendarIcon } from "@/components/Icons";
import SpotlightCard from "@/components/SpotlightCard";
import { genererSlug } from "@/lib/auth-utils";
import { drapeau, exempleNumero, numeroInternational, paysDepuisFuseau, paysTries, trouverPays } from "@/lib/pays";
import { inscrire } from "../actions";
import "../auth.css";

export default function InscriptionPage() {
  const router = useRouter();

  const [etape, setEtape] = useState<1 | 2>(1);
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [nomBusiness, setNomBusiness] = useState("");
  const [telephone, setTelephone] = useState("");
  const [pays, setPays] = useState("CD");
  const listePays = useMemo(() => paysTries("fr"), []);
  const infosPays = trouverPays(pays);

  // Pays deviné à partir du fuseau du téléphone (ex. Africa/Abidjan → Côte d'Ivoire), modifiable.
  useEffect(() => {
    const devine = paysDepuisFuseau(Intl.DateTimeFormat().resolvedOptions().timeZone);
    if (devine) setPays(devine);
  }, []);
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, startTransition] = useTransition();

  const slug = useMemo(() => genererSlug(nomBusiness), [nomBusiness]);

  const forcePassword = useMemo(() => {
    let score = 0;
    if (motDePasse.length >= 8) score++;
    if (motDePasse.length >= 10) score++;
    if (/[A-Z]/.test(motDePasse) && /[a-z]/.test(motDePasse)) score++;
    if (/\d/.test(motDePasse) || /[^A-Za-z0-9]/.test(motDePasse)) score++;
    return score;
  }, [motDePasse]);

  const labelForce = ["Trop court", "Faible", "Moyen", "Bon", "Excellent"][forcePassword];

  async function handleCompteSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (motDePasse.length < 8) {
      setErreur("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    setErreur(null);
    setEtape(2);
  }

  function handleBusinessSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErreur(null);

    startTransition(async () => {
      const resultat = await inscrire({
        email,
        motDePasse,
        nomBusiness,
        telephone: numeroInternational(telephone, infosPays.indicatif, infosPays.garderZero),
        pays,
      });
      if (!resultat.success) {
        setErreur(resultat.error);
        return;
      }
      if (resultat.confirmationRequise) {
        router.push("/auth/connexion?info=inscription");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    });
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
          {etape === 1 ? (
            <>
              <span className="auth-step-label">Étape 1/2</span>
              <h1>Créer votre compte</h1>
              <p className="sub">14 jours d’essai gratuit, sans carte bancaire.</p>

              <form onSubmit={handleCompteSubmit}>
                {erreur && (
                  <p className="auth-erreur" role="alert">
                    {erreur}
                  </p>
                )}

                <div className="auth-champ">
                  <label htmlFor="inscription-email">Email</label>
                  <input
                    id="inscription-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                  />
                </div>

                <div className="auth-champ">
                  <label htmlFor="inscription-mdp">Mot de passe</label>
                  <input
                    id="inscription-mdp"
                    type="password"
                    value={motDePasse}
                    onChange={(e) => setMotDePasse(e.target.value)}
                    required
                    autoComplete="new-password"
                    minLength={8}
                    aria-describedby="inscription-mdp-aide"
                  />
                  {motDePasse.length > 0 && (
                    <div className="password-strength" aria-live="polite">
                      <div className="password-strength-bar">
                        {[0, 1, 2, 3].map((i) => (
                          <span
                            key={i}
                            className={`password-strength-segment ${i < forcePassword ? `password-strength-${forcePassword}` : ""}`}
                          />
                        ))}
                      </div>
                      <span className="password-strength-label">{labelForce}</span>
                    </div>
                  )}
                  <p className="hint" id="inscription-mdp-aide">
                    Minimum 8 caractères.
                  </p>
                </div>

                <button type="submit" className="auth-submit">
                  Continuer →
                </button>
              </form>
            </>
          ) : (
            <>
              <span className="auth-step-label">Étape 2/2</span>
              <h1>Votre espace</h1>
              <p className="sub">Ces infos apparaîtront sur votre page de réservation.</p>

              <form onSubmit={handleBusinessSubmit}>
                {erreur && (
                  <p className="auth-erreur" role="alert">
                    {erreur}
                  </p>
                )}

                <div className="auth-champ">
                  <label htmlFor="inscription-nom">Nom de votre activité</label>
                  <input
                    id="inscription-nom"
                    type="text"
                    minLength={2}
                    maxLength={120}
                    placeholder="Salon Awa Coiffure"
                    value={nomBusiness}
                    onChange={(e) => setNomBusiness(e.target.value)}
                    required
                  />
                  {slug && <p className="auth-slug-preview">Votre lien : /{slug}</p>}
                </div>

                <div className="auth-champ">
                  <label htmlFor="inscription-pays">Pays</label>
                  <select id="inscription-pays" value={pays} onChange={(e) => setPays(e.target.value)} required>
                    {listePays.map((x) => (
                      <option key={x.code} value={x.code}>
                        {drapeau(x.code)} {x.nom} ({x.indicatif})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="auth-champ">
                  <label htmlFor="inscription-tel">Numéro WhatsApp</label>
                  <input
                    id="inscription-tel"
                    type="tel"
                    autoComplete="tel"
                    placeholder={exempleNumero(infosPays.indicatif)}
                    value={telephone}
                    onChange={(e) => setTelephone(e.target.value)}
                    required
                  />
                  <p className="hint">L&apos;indicatif {infosPays.indicatif} est ajouté si vous ne le tapez pas.</p>
                </div>

                <button type="submit" className="auth-submit" disabled={enCours}>
                  {enCours ? "Création en cours…" : "Créer mon espace →"}
                </button>
              </form>
            </>
          )}

          <p className="auth-switch">
            Déjà un compte ? <a href="/auth/connexion">Se connecter</a>
          </p>
        </SpotlightCard>
      </div>
    </div>
  );
}
