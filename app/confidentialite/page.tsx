import type { Metadata } from "next";
import "../landing.css";
import { PageLegale } from "@/components/PageLegale";
import { obtenirTraducteur } from "@/lib/i18n/serveur";

export function generateMetadata(): Metadata {
  return { title: obtenirTraducteur()("legal.confidentialite.titre") + " · TonApp" };
}

export default function Page() {
  return <PageLegale page="confidentialite" sections={9} />;
}
