import "./landing.css";
import { CalendarIcon, CheckIcon, LinkIcon } from "@/components/Icons";
import { Reveal } from "@/components/Reveal";
import SpotlightCard from "@/components/SpotlightCard";

const ETAPES = [
  {
    numero: "01",
    Icone: LinkIcon,
    titre: "Un lien à partager",
    texte:
      "Votre page de réservation tient dans un lien. Bio Instagram, statut WhatsApp, carte de visite : elle vous suit partout.",
  },
  {
    numero: "02",
    Icone: CalendarIcon,
    titre: "Une réservation claire",
    texte:
      "Le client choisit sa prestation, son créneau et laisse son numéro. Pas de compte à créer, pas d’aller-retour.",
  },
  {
    numero: "03",
    Icone: CheckIcon,
    titre: "Un rappel qui compte",
    texte:
      "TonApp transforme chaque rendez-vous en confirmation concrète, avec le rappel WhatsApp que vos clients lisent vraiment.",
  },
];

export default function HomePage() {
  return (
    <main className="lp">
      <header className="lp-header">
        <div className="lp-logo">
          <span className="badge lp-logo-badge">
            <CalendarIcon size={20} style={{ color: "var(--teal-dark)" }} />
          </span>
          TonApp
        </div>
        <div className="lp-header-actions">
          <a className="lp-link" href="/auth/connexion">
            Se connecter
          </a>
          <a className="btn-pill btn-primary" href="/auth/inscription">
            Essai gratuit
          </a>
        </div>
      </header>

      <div className="lp-hero-zone">
        {/* Fond décoratif en CSS pur (aux couleurs de la charte), sans WebGL. */}
        <div className="lp-hero-fond" aria-hidden="true">
          <span className="lp-halo lp-halo-teal" />
          <span className="lp-halo lp-halo-marigold" />
          <span className="lp-hero-grille" />
        </div>

        <section className="lp-hero">
          <span className="eyebrow">La réception qui ne décroche jamais</span>
          <h1>
            Les rendez-vous bien <span className="accent">accueillis.</span>
          </h1>
          <p>
            TonApp donne à votre activité une adresse simple pour réserver, et à chaque client la certitude d’être
            attendu.
          </p>
          <div className="lp-hero-actions">
            <a className="btn-pill btn-primary" href="/auth/inscription">
              Démarrer mon essai de 14 jours <span aria-hidden="true">→</span>
            </a>
            <a className="btn-pill btn-secondary" href="#fonctionnement">
              Découvrir TonApp
            </a>
          </div>
        </section>

        <div className="lp-mockup-wrap">
          <div className="lp-mockup" role="img" aria-label="Aperçu du tableau de bord TonApp sur téléphone">
            <div className="lp-mockup-inner" aria-hidden="true">
              <div className="lp-mockup-date">Mardi 18 juin</div>
              <h3>Bonjour, Awa</h3>

              <div className="lp-visit-card">
                <div className="left">
                  <span className="icon">
                    <svg
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="6" cy="6" r="3" />
                      <circle cx="6" cy="18" r="3" />
                      <line x1="20" y1="4" x2="8.12" y2="15.88" />
                      <line x1="14.47" y1="14.48" x2="20" y2="20" />
                      <line x1="8.12" y1="8.12" x2="12" y2="12" />
                    </svg>
                  </span>
                  <div>
                    <div className="service">Coupe &amp; soin</div>
                    <div className="meta">Aujourd’hui · 15:30 · 45 min</div>
                  </div>
                </div>
                <span className="lp-badge-confirme">Confirmé</span>
              </div>

              <div className="lp-stats-row">
                <div className="lp-stat-box">
                  <div className="label">Ce mois-ci</div>
                  <div className="value">
                    84 <span className="up">+12%</span>
                  </div>
                </div>
                <div className="lp-stat-box">
                  <div className="label">Sans réponse</div>
                  <div className="value">0 message</div>
                </div>
              </div>

              <div className="lp-reminder-row">
                <span className="check">
                  <CheckIcon size={13} />
                </span>
                <div>
                  <div className="title">Rappel WhatsApp envoyé</div>
                  <div className="sub">Awa sait déjà où elle va.</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <section className="lp-section" id="fonctionnement">
        <Reveal>
          <span className="eyebrow">Simple côté client. Solide côté pro.</span>
          <h2 className="lp-titre-section">Votre journée, enfin à sa place.</h2>
        </Reveal>

        <div className="lp-steps">
          {ETAPES.map(({ numero, Icone, titre, texte }, i) => (
            <Reveal key={numero} delai={i * 80}>
              <SpotlightCard className="lp-step-card" spotlightColor="rgba(240, 169, 58, 0.22)">
                <span className="lp-step-corner">{numero}</span>
                <div className="lp-step-icon">
                  <Icone size={20} style={{ color: "var(--teal-dark)" }} />
                </div>
                <h3>{titre}</h3>
                <p>{texte}</p>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="lp-section">
        <div className="lp-touch-section">
          <Reveal>
            <span className="eyebrow">Ce qui fait la différence</span>
            <h2 className="lp-titre-section lp-titre-moyen">La touche TonApp</h2>
            <p className="lp-texte">
              Derrière la simplicité, un souci du détail : chaque rendez-vous est confirmé, rappelé et suivi
              automatiquement, pour que vos clients se sentent attendus du premier message jusqu’au jour J.
            </p>
          </Reveal>
          <Reveal delai={100} className="lp-touch-dark">
            <span className="eyebrow">Sans effort, promis</span>
            <h2>
              Le rappel WhatsApp,
              <span className="accent-orange">envoyé tout seul.</span>
            </h2>
            <p>
              Dès qu’un client réserve, TonApp prépare et envoie le rappel au bon moment. Vous n’avez rien à faire,
              votre client n’oublie rien.
            </p>
            <div className="lp-touch-footer">
              <span className="dot">
                <CheckIcon size={11} />
              </span>
              Rappel automatique inclus dans la formule Pro et pendant l’essai
            </div>
          </Reveal>
        </div>
      </section>

      <section className="lp-section">
        <Reveal>
          <span className="eyebrow">Pensé pour les indépendants</span>
          <h2 className="lp-titre-section">Une petite équipe. Une grande impression.</h2>
          <p className="lp-texte">
            Coiffeur, esthéticienne, photographe, réparateur ou coach : TonApp vous aide à montrer le sérieux de votre
            savoir-faire, sans vous demander de devenir gestionnaire.
          </p>
        </Reveal>

        <div className="lp-stats-band">
          <Reveal className="box">
            <div className="big">14 jours</div>
            <div className="small">pour tout essayer</div>
          </Reveal>
          <Reveal className="box" delai={80}>
            <div className="big">0 compte</div>
            <div className="small">à créer pour réserver</div>
          </Reveal>
        </div>

        <Reveal className="lp-cta-band">
          <span className="eyebrow lp-cta-eyebrow">Votre porte est ouverte</span>
          <h2>Prêt à mieux recevoir ?</h2>
          <a className="btn-pill btn-primary" href="/auth/inscription">
            Créer mon espace <span aria-hidden="true">→</span>
          </a>
        </Reveal>
      </section>

      <footer className="lp-footer">TonApp — la réception de proximité, en mieux.</footer>
    </main>
  );
}
