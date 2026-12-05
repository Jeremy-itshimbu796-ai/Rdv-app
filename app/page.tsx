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
import { SelecteurLangue } from "@/components/i18n/SelecteurLangue";
import { formaterMontant } from "@/lib/format";
import { obtenirTraducteur } from "@/lib/i18n/serveur";
import { enListe } from "@/lib/i18n/traduire";
import { PLANS, facturationChariow, type PlanId } from "@/lib/plans";

const ETAPES = [
  { numero: "01", Icone: LinkIcon, cle: "lien" },
  { numero: "02", Icone: CalendarIcon, cle: "reserve" },
  { numero: "03", Icone: BellIcon, cle: "rappel" },
] as const;

const FORMULES: { id: PlanId; cle: "essentiel" | "pro"; populaire: boolean }[] = [
  { id: "basique", cle: "essentiel", populaire: false },
  { id: "pro", cle: "pro", populaire: true },
];

export default function HomePage() {
  const t = obtenirTraducteur();
  const metiers = enListe(t("accueil.metiers.liste"));
  return (
    <main className="lp">
      <header className="lp-header">
        <a className="lp-logo" href="/" aria-label={t("commun.accueilTonApp")}>
          <span className="lp-logo-badge" aria-hidden="true">
            <CalendarIcon size={18} />
          </span>
          TonApp
        </a>
        <nav className="lp-header-actions" aria-label={t("accueil.navCompte")}>
          <a className="lp-link" href="/auth/connexion">
            {t("commun.seConnecter")}
          </a>
          <a className="btn-pill btn-primary lp-header-cta" href="/auth/inscription">
            {t("commun.essaiGratuit")}
          </a>
        </nav>
      </header>

      {/* ---- Hero ---- */}
      <Section fond="creme" className="lp-hero-section">
        <div className="lp-hero">
          <div className="lp-hero-texte anim-entree">
            <Pill icone={<WhatsAppIcon size={16} />}>{t("accueil.hero.pastille")}</Pill>
            <HeroTitle
              avant={t("accueil.hero.titreAvant")}
              mot={t("accueil.hero.titreMot")}
              apres={t("accueil.hero.titreApres")}
            />
            <p className="lp-hero-intro">{t("accueil.hero.intro")}</p>
            <div className="lp-hero-actions">
              <a className="btn-pill btn-primary" href="/auth/inscription">
                {t("accueil.hero.ctaEssai")}{" "}
                <span className="icone-sens" aria-hidden="true">
                  →
                </span>
              </a>
              <a className="btn-pill btn-secondary" href="#fonctionnement">
                {t("accueil.hero.ctaDecouvrir")}
              </a>
            </div>
            <ListeIcones
              className="lp-hero-garanties"
              elements={[
                t("accueil.hero.garantieEssai"),
                t("accueil.hero.garantieInstallation"),
                t("accueil.hero.garantieAfrique"),
              ]}
            />
          </div>

          <Telephone
            className="lp-hero-telephone"
            description={t("accueil.hero.descriptionTelephone")}
            flottant={
              <Bloc flottant className="lp-carte-flottante">
                <Pill teinte="teal" cheval="gauche">
                  {t("accueil.hero.carteConfirme")}
                </Pill>
                <strong>Grâce M.</strong>
                <span>{t("accueil.hero.carteDetail")}</span>
              </Bloc>
            }
          >
            <ApercuWhatsApp t={t} />
          </Telephone>
        </div>
      </Section>

      {/* ---- 3 étapes ---- */}
      <Section fond="dore" id="fonctionnement" etiquette="titre-etapes">
        <Reveal className="lp-entete-section">
          <HeroTitle
            id="titre-etapes"
            as="h2"
            avant={t("accueil.etapes.titreAvant")}
            mot={t("accueil.etapes.titreMot")}
            centre
            chaud
          />
        </Reveal>
        <ol className="lp-etapes">
          {ETAPES.map(({ numero, Icone, cle }, i) => (
            <Reveal key={numero} as="li" delai={i * 90}>
              <Bloc decoupe={i === 1} interactif className="lp-etape">
                <Pill cheval="gauche" teinte={i === 1 ? "teal" : "marigold"}>
                  {t("accueil.etapes.etape", { numero })}
                </Pill>
                <span className="lp-etape-icone" aria-hidden="true">
                  <Icone size={22} />
                </span>
                <h3>{t(`accueil.etapes.${cle}Titre`)}</h3>
                <p>{t(`accueil.etapes.${cle}Texte`)}</p>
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
              {t("accueil.metiers.pastille")}
            </Pill>
            <h2 id="titre-metiers" className="lp-titre">
              {t("accueil.metiers.titreDebut")}{" "}
              <span className="lp-souligne">{t("accueil.metiers.titreSouligne")}</span>
              {t("accueil.metiers.titreFin")}
            </h2>
            <RechercheServices
              requete={t("accueil.metiers.recherche")}
              services={metiers}
              description={t("accueil.metiers.convient", { liste: metiers.join(", ") })}
            />
            <ListeIcones
              marigold
              className="lp-duo-liste"
              elements={[
                t("accueil.metiers.fonctionAgenda"),
                t("accueil.metiers.fonctionFiches"),
                t("accueil.metiers.fonctionVenir"),
                t("accueil.metiers.fonctionAvis"),
              ]}
            />
          </Reveal>
          <Reveal delai={100}>
            <Telephone
              cote="gauche"
              description={t("accueil.metiers.descriptionTelephone")}
              flottant={
                <Bloc flottant className="lp-carte-flottante lp-carte-chiffre">
                  <strong>+3</strong>
                  <span>{t("accueil.metiers.reservationsNuit")}</span>
                </Bloc>
              }
            >
              <ApercuAgenda t={t} />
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
            avant={t("accueil.tarifs.titreAvant")}
            mot={t("accueil.tarifs.titreMot")}
            apres={t("accueil.tarifs.titreApres")}
            centre
          />
        </Reveal>
        <div className="lp-tarifs">
          {FORMULES.map(({ id, cle, populaire }, i) => {
            const plan = PLANS[id];
            const facturation = facturationChariow(id);
            return (
              <Reveal key={id} delai={i * 90}>
                <Bloc decoupe={populaire} flottant={populaire} className="lp-tarif">
                  {populaire && <Pill cheval="centre">{t("accueil.tarifs.plusChoisi")}</Pill>}
                  <h3>{plan.nom}</h3>
                  <p className="lp-tarif-accroche">{t(`accueil.tarifs.${cle}Accroche`)}</p>
                  <p className="lp-tarif-prix">
                    <span className="lp-tarif-montant">{plan.prix} $</span>
                    <span className="lp-tarif-periode">{t("accueil.tarifs.parMois")}</span>
                  </p>
                  {facturation.devise !== "USD" && (
                    <p className="lp-tarif-local">
                      {t("accueil.tarifs.soitParMois", {
                        montant: formaterMontant(facturation.montant, facturation.devise),
                      })}
                    </p>
                  )}
                  <ListeIcones marigold={!populaire} elements={enListe(t(`accueil.tarifs.${cle}Avantages`))} />
                  <a
                    className={`btn-pill ${populaire ? "btn-primary" : "btn-secondary"} lp-tarif-bouton`}
                    href="/auth/inscription"
                  >
                    {t("accueil.tarifs.essayer")}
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
            <HeroTitle
              id="titre-final"
              as="h2"
              avant={t("accueil.final.titreAvant")}
              mot={t("accueil.final.titreMot")}
              centre
            />
            <p>{t("accueil.final.texte")}</p>
            <BarreAction href="/auth/inscription">{t("accueil.final.cta")}</BarreAction>
          </Bloc>
        </Reveal>

        <div className="lp-contact">
          <div>
            <h2 className="lp-contact-titre">{t("accueil.contact.titre")}</h2>
            <p>
              {t("accueil.contact.texte")} <MapPinIcon size={14} className="lp-contact-pin" />{" "}
              {t("accueil.contact.ville")}
            </p>
          </div>
          <Contact t={t} />
        </div>
      </Section>

      <footer className="lp-footer">
        <span>
          © {new Date().getFullYear()} {t("accueil.pied.slogan")}
        </span>
        <nav aria-label={t("accueil.pied.navigation")}>
          <a href="#tarifs">{t("accueil.pied.tarifs")}</a>
          <a href="/auth/connexion">{t("commun.seConnecter")}</a>
          <a href="/confidentialite">{t("legal.lienConfidentialite")}</a>
          <a href="/conditions">{t("legal.lienConditions")}</a>
          <SelecteurLangue />
        </nav>
      </footer>
    </main>
  );
}
