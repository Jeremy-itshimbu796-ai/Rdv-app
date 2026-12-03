import { SelecteurLangue } from "@/components/i18n/SelecteurLangue";

/** Fond commun aux pages d'authentification : dégradé crème avec motif en filigrane (style « affiche »). */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="auth-fond">
      <span className="auth-forme auth-forme-teal" aria-hidden="true" />
      <span className="auth-forme auth-forme-marigold" aria-hidden="true" />
      {children}
      <div className="auth-langue">
        <SelecteurLangue />
      </div>
    </div>
  );
}
