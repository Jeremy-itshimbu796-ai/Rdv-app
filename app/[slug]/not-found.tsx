import Link from "next/link";

export default function ReservationIntrouvable() {
  return (
    <main className="not-found-shell">
      <span className="eyebrow">Réservation indisponible</span>
      <h1>Cette page de réservation n&apos;est pas disponible.</h1>
      <p>Le lien est peut-être incorrect, ou le commerce a suspendu ses réservations en ligne.</p>
      <Link href="/" className="not-found-link">
        Découvrir TonApp
      </Link>
    </main>
  );
}
