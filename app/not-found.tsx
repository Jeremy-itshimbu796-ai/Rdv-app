import Link from "next/link";

export default function NotFound() {
  return (
    <main className="not-found-shell">
      <span className="eyebrow">Page introuvable</span>
      <h1>Ce lien n&apos;est plus disponible.</h1>
      <p>Vérifiez l&apos;adresse ou retournez à l&apos;accueil.</p>
      <Link href="/" className="not-found-link">
        Retour à TonApp
      </Link>
    </main>
  );
}
