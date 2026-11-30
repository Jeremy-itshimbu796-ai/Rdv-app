import { createAdminClient } from "@/lib/supabase-admin";
import Link from "next/link";

export default async function AdminBusinessesPage() {
  const supabase = createAdminClient();

  const { data: businesses } = await supabase
    .from("businesses")
    .select("id, nom, slug, telephone, plan, trial_ends_at, created_at")
    .order("created_at", { ascending: false });

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
          marginBottom: "20px",
        }}
      >
        <h1 style={{ margin: 0 }}>Tous les commerces</h1>
        <Link href="/admin/businesses/nouveau" className="dash-btn dash-btn-primary">
          + Ajouter un commerce
        </Link>
      </div>

      {!businesses?.length ? (
        <div className="dash-empty">Aucun commerce inscrit.</div>
      ) : (
        <table className="dash-table">
          <thead>
            <tr>
              <th>Nom</th>
              <th>Lien public</th>
              <th>Téléphone</th>
              <th>Plan</th>
              <th>Fin d'essai</th>
              <th>Inscrit le</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {businesses.map((b) => (
              <tr key={b.id}>
                <td style={{ fontWeight: 600 }}>{b.nom}</td>
                <td className="mono">
                  <a href={`/${b.slug}`} target="_blank">/{b.slug}</a>
                </td>
                <td className="mono">{b.telephone}</td>
                <td>
                  <span className={`dash-badge ${b.plan === "active" ? "dash-badge-confirme" : b.plan === "suspended" ? "dash-badge-annule" : "dash-badge-termine"}`}>
                    {b.plan}
                  </span>
                </td>
                <td>{b.trial_ends_at ? new Date(b.trial_ends_at).toLocaleDateString("fr-FR") : "—"}</td>
                <td>{new Date(b.created_at).toLocaleDateString("fr-FR")}</td>
                <td>
                  <Link href={`/admin/businesses/${b.id}`} className="dash-link">
                    Voir détail →
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}