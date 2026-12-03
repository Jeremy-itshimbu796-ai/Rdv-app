import "./landing.css";
import { BellIcon, CalendarIcon, LinkIcon, MapPinIcon, SparkIcon, WhatsAppIcon } from "@/components/Icons";
import { Reveal } from "@/components/Reveal";
import {
  ApercuAgenda,
  ApercuWhatsApp,
  BarreAction,
  Bloc,
  Contact,
  HeroTitle,
  ListeIcones,
  Pill,
  RechercheServices,
  Section,
  Telephone,
} from "@/components/ui";
import { formaterMontant } from "@/lib/format";
import { PLANS, facturationChariow, type PlanId } from "@/lib/plans";

const ETAPES = [
  {
    numero: "01",
    Icone: LinkIcon,
    titre: "Partagez votre lien",
    texte: "Votre page de réservation tient dans un lien : bio Instagram, statut WhatsApp, affiche QR code.",
  },
  {
    numero: "02",
    Icone: CalendarIcon,
    titre: "Le client réserve seul",
    texte: "Il choisit la prestation et l’heure, laisse son numéro. Aucun compte à créer, aucun appel.",
  },
  {
    numero: "03",
    Icone: BellIcon,
    titre: "TonApp le rappelle",
    texte: "Confirmation immédiate, puis rappel WhatsApp avant le rendez-vous. Vous, vous travaillez.",
  },
];

const FORMULES: { id: PlanId; accroche: string; avantages: string[]; populaire: boolean }[] = [
  {
    id: "basique",
    accroche: "Pour démarrer avec une gestion simple.",
    avantages: [
      "Page de réservation en ligne illimitée",
      "Services, horaires et agenda",
      "Fiches clients",
      "Rappel manuel (vous l’envoyez en un clic)",
    ],
    populaire: false,
  },
  {
    id: "pro",
    accroche: "Pour ne plus jamais penser aux rappels.",
    avantages: [
      "Tout ce qui est inclus dans Essentiel",
      "Rappels WhatsApp automatiques (24 h et 1 h avant)",
      "Équipe : un agenda par employé",
      "Statistiques et support prioritaire",
    ],
    populaire: true,
  },
];

const METIERS = ["Coiffure & tresses", "Barbier", "Onglerie", "Esthétique & massage", "Photographe", "Coach sportif"];

export default function HomePage() {
  return (
    <main className="lp">
      <header className="lp-header">
        <a className="lp-logo" href="/" aria-label="TonApp, accueil">
          <span className="lp-logo-badge" aria-hidden="true">
            <CalendarIcon size={18} />
          </span>
          TonApp
        </a>
        <nav className="lp-header-actions" aria-label="Compte">
          <a className="lp-link" href="/auth/connexion">
            Se connecter
          </a>
          <a className="btn-pill btn-primary lp-header-cta" href="/auth/inscription">
            Essai gratuit
          </a>
        </nav>
      </header>

      {/* ---- Hero ---- */}
      <Section fond="creme" className="lp-hero-section">
        <div className="lp-hero">
          <div className="lp-hero-texte anim-entree">
            <Pill icone={<WhatsAppIcon size={16} />}>Rappels WhatsApp automatiques</Pill>
            <HeroTitle avant="Vos rendez-vous," mot="confirmés." apres="Vos clients, rappelés tout seuls." />
            <p className="lp-hero-intro">
              TonApp donne à votre activité une page de réservation simple, et envoie à chaque client la confirmation et
              le rappel sur WhatsApp. Moins d’oublis, moins d’appels.
            </p>
            <div className="lp-hero-actions">
              <a className="btn-pill btn-primary" href="/auth/inscription">
                Démarrer mon essai de 14 jours <span aria-hidden="true">→</span>
              </a>
              <a className="btn-pill btn-secondary" href="#fonctionnement">
                Comment ça marche
              </a>
            </div>
            <ListeIcones
              className="lp-hero-garanties"
              elements={["14 jours d’essai gratuit", "Vos clients n’ont rien à installer", "Pensé pour l’Afrique"]}
            />
          </div>

          <Telephone
            className="lp-hero-telephone"
            description="Exemple : rappel WhatsApp reçu par une cliente la veille de son rendez-vous."
            flottant={
              <Bloc flottant className="lp-carte-flottante">
                <Pill teinte="teal" cheval="gauche">
                  Confirmé
                </Pill>
                <strong>Grâce M.</strong>
                <span>Tresses · demain 10:00</span>
              </Bloc>
            }
          >
            <ApercuWhatsApp />
          </Telephone>
        </div>
      </Section>

      {/* ---- 3 étapes ---- */}
      <Section fond="dore" id="fonctionnement" etiquette="titre-etapes">
        <Reveal className="lp-entete-section">
          <HeroTitle id="titre-etapes" as="h2" avant="Tout se fait en" mot="3 étapes" centre chaud />
        </Reveal>
        <ol className="lp-etapes">
          {ETAPES.map(({ numero, Icone, titre, texte }, i) => (
            <Reveal key={numero} as="li" delai={i * 90}>
              <Bloc decoupe={i === 1} interactif className="lp-etape">
                <Pill cheval="gauche" teinte={i === 1 ? "teal" : "marigold"}>
                  Étape {numero}
                </Pill>
                <span className="lp-etape-icone" aria-hidden="true">
                  <Icone size={22} />
                </span>
                <h3>{titre}</h3>
                <p>{texte}</p>
              </Bloc>
            </Reveal>
          ))}
        </ol>
      </Section>

      {/* ---- Pour qui + agenda ---- */}
      <Section fond="creme" etiquette="titre-metiers">
        <div className="lp-duo">
          <Reveal className="lp-duo-texte">
            <Pill teinte="blanc" icone={<SparkIcon size={16} />}>
              Pour les indépendants
            </Pill>
            <h2 id="titre-metiers" className="lp-titre">
              Une petite équipe, une <span className="lp-souligne">grande impression</span>.
            </h2>
            <RechercheServices
              requete="Mon métier…"
              services={METIERS}
              description={`TonApp convient notamment à : ${METIERS.join(", ")}.`}
            />
            <ListeIcones
              marigold
              className="lp-duo-liste"
              elements={[
                "Agenda du jour, de la semaine, par employé",
                "Fiches clients et historique des visites",
                "Bloc « Comment venir » avec itinéraire et carte",
                "Demande d’avis après le rendez-vous",
              ]}
            />
          </Reveal>
          <Reveal delai={100}>
            <Telephone
              cote="gauche"
              description="Exemple : l'agenda du jour dans le tableau de bord TonApp."
              flottant={
                <Bloc flottant className="lp-carte-flottante lp-carte-chiffre">
                  <strong>+3</strong>
                  <span>réservations reçues cette nuit</span>
                </Bloc>
              }
            >
              <ApercuAgenda />
            </Telephone>
          </Reveal>
        </div>
      </Section>

      {/* ---- Tarifs ---- */}
      <Section fond="teal" id="tarifs" etiquette="titre-tarifs">
        <Reveal className="lp-entete-section">
          <HeroTitle
            id="titre-tarifs"
            as="h2"
            avant="Des prix"
            mot="simples"
            apres="Sans engagement, payable en francs congolais."
            centre
          />
        </Reveal>
        <div className="lp-tarifs">
          {FORMULES.map(({ id, accroche, avantages, populaire }, i) => {
            const plan = PLANS[id];
            const facturation = facturationChariow(id);
            return (
              <Reveal key={id} delai={i * 90}>
                <Bloc decoupe={populaire} flottant={populaire} className="lp-tarif">
                  {populaire && <Pill cheval="centre">Le plus choisi</Pill>}
                  <h3>{plan.nom}</h3>
                  <p className="lp-tarif-accroche">{accroche}</p>
                  <p className="lp-tarif-prix">
                    <span className="lp-tarif-montant">{plan.prix} $</span>
                    <span className="lp-tarif-periode">/ mois</span>
                  </p>
                  {facturation.devise !== "USD" && (
                    <p className="lp-tarif-local">
                      soit {formaterMontant(facturation.montant, facturation.devise)} par mois
                    </p>
                  )}
                  <ListeIcones marigold={!populaire} elements={avantages} />
                  <a
                    className={`btn-pill ${populaire ? "btn-primary" : "btn-secondary"} lp-tarif-bouton`}
                    href="/auth/inscription"
                  >
                    Essayer 14 jours gratuitement
                  </a>
                </Bloc>
              </Reveal>
            );
          })}
        </div>
      </Section>

      {/* ---- Appel final + contact ---- */}
      <Section fond="creme" etiquette="titre-final">
        <Reveal>
          <Bloc decoupe className="lp-final">
            <HeroTitle id="titre-final" as="h2" avant="Votre porte est ouverte." mot="Prêt ?" centre />
            <p>Créez votre page en quelques minutes. Vos premiers clients peuvent réserver dès aujourd’hui.</p>
            <BarreAction href="/auth/inscription">Créer ma page de réservation</BarreAction>
          </Bloc>
        </Reveal>

        <div className="lp-contact">
          <div>
            <h2 className="lp-contact-titre">Une question ?</h2>
            <p>
              Écrivez-nous sur WhatsApp ou appelez-nous. <MapPinIcon size={14} className="lp-contact-pin" /> Lubumbashi,
              RDC.
            </p>
          </div>
          <Contact />
        </div>
      </Section>

      <footer className="lp-footer">
        <span>© {new Date().getFullYear()} TonApp — la réception de proximité, en mieux.</span>
        <nav aria-label="Liens du pied de page">
          <a href="#tarifs">Tarifs</a>
          <a href="/auth/connexion">Se connecter</a>
        </nav>
      </footer>
    </main>
  );
}
