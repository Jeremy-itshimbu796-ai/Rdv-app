"use client";

import { useEffect, useState, useMemo, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CalendarIcon } from "@/components/Icons";
import SpotlightCard from "@/components/SpotlightCard";
import { genererSlug } from "@/lib/auth-utils";
import { drapeau, exempleNumero, numeroInternational, paysDepuisFuseau, paysTries, trouverPays } from "@/lib/pays";
import { creerMonEspace, inscrire } from "../actions";
import { BoutonGoogle } from "@/components/BoutonGoogle";
import "../auth.css";
import { useT, useLangue } from "@/components/i18n/LangueProvider";
import { enListe } from "@/lib/i18n/traduire";

export default function InscriptionPage() {
  const router = useRouter();
  const t = useT();

  const [etape, setEtape] = useState<1 | 2>(1);
  /** Compte déjà connecté (Google) sans espace : seule l'étape « Votre espace » reste à faire. */
  const [compteConnecte, setCompteConnecte] = useState(false);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("etape") === "espace") {
      setCompteConnecte(true);
      setEtape(2);
    }
  }, []);
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [nomBusiness, setNomBusiness] = useState("");
  const [telephone, setTelephone] = useState("");
  const [pays, setPays] = useState("CD");
  const langue = useLangue();
  const listePays = useMemo(() => paysTries(langue), [langue]);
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

  const labelForce = enListe(t("auth.inscription.forces"))[forcePassword];

  async function handleCompteSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (motDePasse.length < 8) {
      setErreur(t("validation.motDePasseCourt"));
      return;
    }
    setErreur(null);
    setEtape(2);
  }

  function handleBusinessSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErreur(null);

    startTransition(async () => {
      if (compteConnecte) {
        const r = await creerMonEspace({
          nomBusiness,
          telephone: numeroInternational(telephone, infosPays.indicatif, infosPays.garderZero),
          pays,
        });
        if (!r.success) {
          setErreur(r.error);
          return;
        }
        router.push("/dashboard");
        router.refresh();
        return;
      }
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
              <span className="auth-step-label">{t("auth.inscription.etape1")}</span>
              <h1>{t("auth.inscription.titre")}</h1>
              <p className="sub">{t("auth.inscription.sousTitre")}</p>

              <BoutonGoogle />

              <form onSubmit={handleCompteSubmit}>
                {erreur && (
                  <p className="auth-erreur" role="alert">
                    {erreur}
                  </p>
                )}

                <div className="auth-champ">
                  <label htmlFor="inscription-email">{t("auth.email")}</label>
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
                  <label htmlFor="inscription-mdp">{t("auth.motDePasse")}</label>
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
                    {t("auth.inscription.minimum")}
                  </p>
                </div>

                <button type="submit" className="auth-submit">
                  {t("auth.inscription.continuer")}
                </button>
              </form>
            </>
          ) : (
            <>
              <span className="auth-step-label">{t("auth.inscription.etape2")}</span>
              <h1>{t("auth.inscription.votreEspace")}</h1>
              <p className="sub">{t("auth.inscription.infosPage")}</p>

              <form onSubmit={handleBusinessSubmit}>
                {erreur && (
                  <p className="auth-erreur" role="alert">
                    {erreur}
                  </p>
                )}

                <div className="auth-champ">
                  <label htmlFor="inscription-nom">{t("auth.inscription.nomActivite")}</label>
                  <input
                    id="inscription-nom"
                    type="text"
                    minLength={2}
                    maxLength={120}
                    placeholder={t("auth.inscription.exempleNom")}
                    value={nomBusiness}
                    onChange={(e) => setNomBusiness(e.target.value)}
                    required
                  />
                  {slug && <p className="auth-slug-preview">Votre lien : /{slug}</p>}
                </div>

                <div className="auth-champ">
                  <label htmlFor="inscription-pays">{t("auth.inscription.pays")}</label>
                  <select id="inscription-pays" value={pays} onChange={(e) => setPays(e.target.value)} required>
                    {listePays.map((x) => (
                      <option key={x.code} value={x.code}>
                        {drapeau(x.code)} {x.nom} ({x.indicatif})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="auth-champ">
                  <label htmlFor="inscription-tel">{t("auth.inscription.numeroWhatsapp")}</label>
                  <input
                    id="inscription-tel"
                    type="tel"
                    autoComplete="tel"
                    placeholder={exempleNumero(infosPays.indicatif)}
                    value={telephone}
                    onChange={(e) => setTelephone(e.target.value)}
                    required
                  />
                  <p className="hint">{t("auth.inscription.indicatifAjoute", { indicatif: infosPays.indicatif })}</p>
                </div>

                <button type="submit" className="auth-submit" disabled={enCours}>
                  {enCours ? t("auth.inscription.creation") : t("auth.inscription.creer")}
                </button>
              </form>
            </>
          )}

          {!compteConnecte && (
            <p className="auth-switch">
              {t("auth.dejaCompte")} <a href="/auth/connexion">{t("auth.seConnecter")}</a>
            </p>
          )}
        </SpotlightCard>
      </div>
    </div>
  );
}
