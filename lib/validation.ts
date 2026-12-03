import { z } from "zod";

/** Retire espaces, points, tirets et parenthèses : « +243 81 234-56-78 » → « +243812345678 ». */
export function normaliserTelephone(valeur: string): string {
  return valeur.replace(/[\s.\-()]/g, "");
}

export const telephoneSchema = z
  .string()
  .transform(normaliserTelephone)
  .pipe(
    z.string().regex(/^\+[1-9]\d{6,14}$/, "Utilisez un numéro WhatsApp international, par exemple +243 81 234 5678."),
  );

export const emailSchema = z.string().trim().toLowerCase().email("Adresse email invalide.").max(254);

export const motDePasseSchema = z
  .string()
  .min(8, "Le mot de passe doit contenir au moins 8 caractères.")
  .max(72, "Le mot de passe ne peut pas dépasser 72 caractères.");

export const connexionSchema = z.object({
  email: emailSchema,
  motDePasse: z.string().min(1, "Saisissez votre mot de passe.").max(72),
});

export const inscriptionSchema = z.object({
  email: emailSchema,
  motDePasse: motDePasseSchema,
  nomBusiness: z.string().trim().min(2, "Le nom de l'activité doit contenir au moins 2 caractères.").max(120),
  telephone: telephoneSchema,
  /** Code ISO du pays (facultatif : RDC par défaut). */
  pays: z
    .string()
    .regex(/^[A-Z]{2}$/, "Pays invalide.")
    .optional(),
});

export const motDePasseOublieSchema = z.object({ email: emailSchema });

export const reservationSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(3)
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  serviceId: z.string().uuid(),
  date: z.string().date(),
  heure: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  clientNom: z.string().trim().min(2, "Le nom est obligatoire.").max(120),
  clientTelephone: telephoneSchema,
  collaborateurId: z.string().uuid().nullable().optional(),
});

export const disponibilitesSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(3)
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  serviceId: z.string().uuid(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  collaborateurId: z.string().uuid().nullable().optional(),
});

export const cancellationTokenSchema = z.string().uuid();

export const serviceSchema = z.object({
  nom: z.string().trim().min(2, "Le nom du service est obligatoire.").max(100),
  prix: z.coerce.number().min(0).max(1_000_000),
  duree: z.coerce.number().int().min(5).max(480).multipleOf(5),
  dateFin: z.union([z.string().date(), z.literal("")]),
  description: z.string().trim().max(500),
  visible: z.boolean(),
});

export const statutRendezVousSchema = z.enum(["annule", "termine", "no_show"]);

export const businessSchema = z.object({
  nom: z.string().trim().min(2, "Le nom de l'activité est obligatoire.").max(120),
  telephone: telephoneSchema,
  adresse: z.string().trim().max(250),
  description: z.string().trim().max(1_000),
});

export const horaireSchema = z
  .object({
    ferme: z.boolean(),
    ouverture: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    fermeture: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  })
  .refine(({ ferme, ouverture, fermeture }) => ferme || ouverture < fermeture, {
    message: "L'heure de fermeture doit être après l'heure d'ouverture.",
  });

const jourSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date invalide.");
const heureSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Heure invalide.");

/** Rendez-vous créé ou modifié par le professionnel depuis l'agenda. */
export const rendezVousProSchema = z
  .object({
    clientId: z.string().uuid().optional(),
    clientNom: z.string().trim().max(120).optional(),
    clientTelephone: z.string().optional(),
    serviceId: z.string().uuid().nullable(),
    collaborateurId: z.string().uuid().nullable().optional(),
    date: jourSchema,
    heure: heureSchema,
    duree: z.coerce
      .number()
      .int()
      .min(5, "Durée minimale : 5 minutes.")
      .max(480, "Durée maximale : 8 heures.")
      .multipleOf(5, "La durée doit être un multiple de 5 minutes."),
    notes: z.string().trim().max(500, "Notes : 500 caractères maximum.").optional(),
    envoyerConfirmation: z.boolean().optional(),
  })
  .superRefine((v, ctx) => {
    if (v.clientId) return;
    if (!v.clientNom || v.clientNom.length < 2) {
      ctx.addIssue({ code: "custom", path: ["clientNom"], message: "Indiquez le nom du client." });
    }
    const tel = telephoneSchema.safeParse(v.clientTelephone ?? "");
    if (!tel.success) {
      ctx.addIssue({
        code: "custom",
        path: ["clientTelephone"],
        message: tel.error.issues[0]?.message ?? "Numéro invalide.",
      });
    }
  });

export type RendezVousProInput = z.input<typeof rendezVousProSchema>;

/** Indisponibilité (congé, pause, fermeture exceptionnelle). */
export const indisponibiliteSchema = z
  .object({
    dateDebut: jourSchema,
    heureDebut: heureSchema,
    dateFin: jourSchema,
    heureFin: heureSchema,
    motif: z.string().trim().max(120, "Motif : 120 caractères maximum.").optional(),
    collaborateurId: z.string().uuid().nullable().optional(),
  })
  .refine((v) => `${v.dateFin}T${v.heureFin}` > `${v.dateDebut}T${v.heureDebut}`, {
    message: "La fin doit être après le début.",
    path: ["heureFin"],
  });

export const clientSchema = z.object({
  nom: z.string().trim().min(2, "Le nom doit contenir au moins 2 caractères.").max(120),
  telephone: telephoneSchema,
  notes: z.string().trim().max(2000, "Notes : 2 000 caractères maximum."),
});

export function lireChaine(formData: FormData, cle: string): string {
  const valeur = formData.get(cle);
  return typeof valeur === "string" ? valeur : "";
}
