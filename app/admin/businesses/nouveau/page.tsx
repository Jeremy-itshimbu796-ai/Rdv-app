import Link from "next/link";
import { FormulaireBusiness } from "./formulaire-business";

export default function NouveauBusinessPage() {
  return (
    <div className="dash-detail">
      <Link href="/admin/businesses" className="dash-back-link">
        ← Retour aux commerces
      </Link>
      <h1>Ajouter un commerce</h1>
      <p className="dash-muted">
        Le commerce démarre en essai gratuit. Il passe en abonnement actif dès son premier paiement Chariow.
      </p>

      <FormulaireBusiness />
    </div>
  );
}
