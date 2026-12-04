import { createClient } from "@/lib/supabase-server";
import { redirect } from "next/navigation";
import { estEmailAdmin } from "@/lib/admin-auth";
import { obtenirBusiness, obtenirUtilisateur } from "@/lib/session";
import { DashboardShell } from "@/components/DashboardShell";
import { NavLinks } from "@/components/NavLinks";
import { NotificationsButton } from "@/components/NotificationsButton";
import { UserMenu } from "@/components/UserMenu";
import { CalendarIcon, HomeIcon, ListIcon, UsersIcon } from "@/components/Icons";
import { SelecteurLangue } from "@/components/i18n/SelecteurLangue";
import "./dashboard.css";
import "./composants.css";
import "./affiche.css";
import { obtenirTraducteur } from "@/lib/i18n/serveur";
import { pluriel } from "@/lib/i18n/traduire";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  // Mis en cache pour la requête : la page affichée réutilise ces résultats sans nouvel appel.
  const user = await obtenirUtilisateur();
  if (!user) redirect("/auth/connexion");

  const business = await obtenirBusiness();
  const t = obtenirTraducteur();
  if (!business) redirect(estEmailAdmin(user.email) ? "/admin" : "/auth/inscription?etape=espace");

  const supabase = createClient();
  const { data: dernierPaiement } = await supabase
    .from("subscription_payments")
    .select("periode_fin")
    .eq("business_id", business.id)
    .eq("statut", "successful")
    .order("periode_fin", { ascending: false })
    .limit(1)
    .maybeSingle();

  const finEssai = new Date(business.trial_ends_at);
  const joursRestants = Math.ceil((finEssai.getTime() - Date.now()) / 86_400_000);
  const essaiExpire = business.plan === "trial" && joursRestants < 0;
  const essaiBientotExpire = business.plan === "trial" && joursRestants >= 0 && joursRestants <= 3;
  const finAbonnement = dernierPaiement?.periode_fin ? new Date(dernierPaiement.periode_fin) : null;
  const joursAbonnementRestants = finAbonnement ? Math.ceil((finAbonnement.getTime() - Date.now()) / 86_400_000) : null;
  const abonnementBientotExpire =
    business.plan === "active" &&
    joursAbonnementRestants !== null &&
    joursAbonnementRestants >= 0 &&
    joursAbonnementRestants <= 3;
  const abonnementExpire =
    business.plan === "active" && (joursAbonnementRestants === null || joursAbonnementRestants < 0);
  const suspendu = business.plan === "suspended";

  const logo = (
    <a href="/" className="dash-logo">
      <span className="badge dash-logo-badge">
        <CalendarIcon size={20} style={{ color: "var(--teal)" }} />
      </span>
      TonApp
    </a>
  );

  const nav = (
    <NavLinks
      liens={[
        { href: "/dashboard", label: t("cadre.nav.vueEnsemble") },
        { href: "/dashboard/agenda", label: t("cadre.nav.agenda") },
        { href: "/dashboard/rendez-vous", label: t("cadre.nav.rendezVous") },
        { href: "/dashboard/attente", label: t("cadre.nav.attente") },
        { href: "/dashboard/clients", label: t("cadre.nav.clients") },
        { href: "/dashboard/avis", label: t("cadre.nav.avis") },
        { href: "/dashboard/statistiques", label: t("cadre.nav.statistiques") },
        { href: "/dashboard/partager", label: t("cadre.nav.partager") },
        { href: "/dashboard/services", label: t("cadre.nav.services") },
        { href: "/dashboard/equipe", label: t("cadre.nav.equipe") },
        { href: "/dashboard/parametres", label: t("cadre.nav.parametres") },
        { href: "/dashboard/abonnement", label: t("cadre.nav.abonnement") },
      ]}
    />
  );

  const headerActions = (
    <>
      <NotificationsButton />
      <UserMenu nom={business.nom} slug={business.slug} />
    </>
  );

  const footer = (
    <div className="dash-sidebar-footer">
      <div className="dash-business-name">{business.nom}</div>
      <div className="dash-link-public">
        <a href={`/${business.slug}`} target="_blank">
          {t("cadre.nav.voirPage")}
        </a>
      </div>
      <SelecteurLangue className="dash-langue" />
    </div>
  );

  return (
    <DashboardShell
      logo={logo}
      nav={nav}
      footer={footer}
      headerActions={headerActions}
      navMobile={[
        { href: "/dashboard", label: t("cadre.nav.ongletAccueil"), icone: <HomeIcon size={22} /> },
        { href: "/dashboard/agenda", label: t("cadre.nav.agenda"), icone: <CalendarIcon size={22} /> },
        { href: "/dashboard/rendez-vous", label: t("cadre.nav.ongletRdv"), icone: <ListIcon size={22} /> },
        { href: "/dashboard/clients", label: t("cadre.nav.clients"), icone: <UsersIcon size={22} /> },
      ]}
    >
      {suspendu && (
        <div className="dash-trial-alert dash-trial-expired" role="alert">
          <div>
            <strong>{t("cadre.alertes.suspendu")}</strong>
            <span> {t("cadre.alertes.suspenduDetail")}</span>
          </div>
        </div>
      )}
      {abonnementExpire && (
        <div className="dash-trial-alert dash-trial-expired" role="alert">
          <div>
            <strong>{t("cadre.alertes.abonnementExpire")}</strong>
            <span> {t("cadre.alertes.pageIndisponible")}</span>
          </div>
          <a href="/dashboard/abonnement">{t("cadre.alertes.renouveler")}</a>
        </div>
      )}
      {essaiExpire && (
        <div className="dash-trial-alert dash-trial-expired" role="alert">
          <div>
            <strong>{t("cadre.alertes.essaiTermine")}</strong>
            <span> {t("cadre.alertes.pageIndisponible")}</span>
          </div>
          <a href="/dashboard/abonnement">{t("cadre.alertes.voirAbonnement")}</a>
        </div>
      )}
      {essaiBientotExpire && (
        <div className="dash-trial-alert" role="status">
          <div>
            <strong>
              {joursRestants === 0
                ? t("cadre.alertes.essaiAujourdhui")
                : pluriel(t, "cadre.alertes.essaiDans", joursRestants)}
            </strong>
            <span> {t("cadre.alertes.activer")}</span>
          </div>
          <a href="/dashboard/abonnement">{t("cadre.alertes.choisirAbonnement")}</a>
        </div>
      )}
      {abonnementBientotExpire && (
        <div className="dash-trial-alert" role="status">
          <div>
            <strong>
              {joursAbonnementRestants === 0
                ? t("cadre.alertes.abonnementAujourdhui")
                : pluriel(t, "cadre.alertes.abonnementDans", joursAbonnementRestants ?? 0)}
            </strong>
            <span> {t("cadre.alertes.renouvelerDetail")}</span>
          </div>
          <a href="/dashboard/abonnement">{t("cadre.alertes.renouveler")}</a>
        </div>
      )}
      {children}
    </DashboardShell>
  );
}
