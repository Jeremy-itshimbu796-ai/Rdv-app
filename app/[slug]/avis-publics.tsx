export type ResumeAvis = {
  moyenne: number | string | null;
  total: number | string;
  derniers: { prenom: string; note: number; commentaire: string | null; date: string }[] | null;
};

function Etoiles({ note }: { note: number }) {
  return (
    <span className="avis-public-etoiles" aria-label={`${note} sur 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} aria-hidden="true" className={n <= note ? "plein" : ""}>
          ★
        </span>
      ))}
    </span>
  );
}

/** Derniers avis vérifiés (laissés après un rendez-vous réel), affichés sous le formulaire. */
export function AvisPublics({ resume }: { resume: ResumeAvis }) {
  const moyenne = Number(resume.moyenne ?? 0);
  const derniers = resume.derniers ?? [];
  const dateCourte = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" });

  return (
    <section id="avis" className="booking-shell avis-publics" aria-labelledby="avis-titre">
      <div className="avis-publics-entete">
        <h2 id="avis-titre">Avis clients</h2>
        <p>
          <strong>{moyenne.toLocaleString("fr-FR")}</strong> / 5 <Etoiles note={Math.round(moyenne)} />
          <span className="avis-publics-total"> · {resume.total} avis vérifiés</span>
        </p>
      </div>

      {derniers.length > 0 && (
        <ul className="avis-publics-liste">
          {derniers.map((a, i) => (
            <li key={`${a.date}-${i}`}>
              <div className="avis-publics-meta">
                <strong>{a.prenom}</strong>
                <Etoiles note={a.note} />
              </div>
              {a.commentaire && <p>{a.commentaire}</p>}
              <span className="avis-publics-date">{dateCourte.format(new Date(a.date))}</span>
            </li>
          ))}
        </ul>
      )}
      <p className="avis-publics-mention">Seuls les clients ayant eu un rendez-vous peuvent laisser un avis.</p>
    </section>
  );
}
