/** Fond commun aux pages d'authentification : mêmes halos que l'accueil, sans animation. */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="auth-fond">
      <span className="auth-halo auth-halo-teal" aria-hidden="true" />
      <span className="auth-halo auth-halo-marigold" aria-hidden="true" />
      {children}
    </div>
  );
}
