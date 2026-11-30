import { CLASSE_TONALITE, type Tonalite } from "@/lib/format";

export function Badge({ tonalite, children }: { tonalite: Tonalite; children: React.ReactNode }) {
  return <span className={`dash-badge ${CLASSE_TONALITE[tonalite]}`}>{children}</span>;
}
