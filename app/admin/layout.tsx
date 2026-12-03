import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase-server";
import { estEmailAdmin } from "@/lib/admin-auth";
import { DashboardShell } from "@/components/DashboardShell";
import { NavLinks } from "@/components/NavLinks";
import { GlobeIcon } from "@/components/Icons";
import "../dashboard/dashboard.css";
import "../dashboard/composants.css";
import "../dashboard/affiche.css";

// Toujours rendu à la demande : la vérification admin ne doit jamais être mise en cache.
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/connexion");
  if (!estEmailAdmin(user.email)) redirect("/dashboard");

  const logo = (
    <Link href="/admin" className="dash-logo">
      <span className="badge dash-logo-badge" aria-hidden="true">
        <GlobeIcon size={18} />
      </span>
      Admin TonApp
    </Link>
  );

  const nav = (
    <NavLinks
      liens={[
        { href: "/admin", label: "Vue d'ensemble" },
        { href: "/admin/businesses", label: "Commerces" },
        { href: "/admin/paiements", label: "Paiements" },
      ]}
    />
  );

  const footer = (
    <div className="dash-sidebar-footer">
      <div className="dash-business-name">{user.email}</div>
      <div className="dash-link-public">
        <Link href="/dashboard">← Retour au dashboard</Link>
      </div>
    </div>
  );

  return (
    <DashboardShell logo={logo} nav={nav} footer={footer}>
      {children}
    </DashboardShell>
  );
}
