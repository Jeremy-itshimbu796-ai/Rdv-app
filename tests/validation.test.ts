import assert from "node:assert/strict";
import test from "node:test";
import {
  connexionSchema,
  horaireSchema,
  inscriptionSchema,
  normaliserTelephone,
  reservationSchema,
  serviceSchema,
} from "../lib/validation";
import { cheminInterne, genererSlug } from "../lib/auth-utils";

const reservationValide = {
  slug: "salon-awa",
  serviceId: "3f1c2a4e-1b2c-4d5e-8f90-123456789abc",
  date: "2030-01-07",
  heure: "09:30",
  clientNom: "Awa Mbuyi",
  clientTelephone: "+243 81 234-56-78",
};

test("téléphone : espaces, points et tirets sont retirés", () => {
  assert.equal(normaliserTelephone("+243 81.234-56 78"), "+243812345678");
});

test("réservation valide : le téléphone est normalisé", () => {
  const r = reservationSchema.safeParse(reservationValide);
  assert.ok(r.success);
  assert.equal(r.data.clientTelephone, "+243812345678");
});

test("réservation : numéro sans indicatif international refusé avec un message en français", () => {
  const r = reservationSchema.safeParse({ ...reservationValide, clientTelephone: "0812345678" });
  assert.ok(!r.success);
  assert.match(r.error.issues[0]?.message ?? "", /numéro WhatsApp international/);
});

test("réservation : heure, date et slug invalides refusés", () => {
  assert.ok(!reservationSchema.safeParse({ ...reservationValide, heure: "25:00" }).success);
  assert.ok(!reservationSchema.safeParse({ ...reservationValide, date: "07/01/2030" }).success);
  assert.ok(!reservationSchema.safeParse({ ...reservationValide, slug: "Salon Awa" }).success);
  assert.ok(!reservationSchema.safeParse({ ...reservationValide, serviceId: "pas-un-uuid" }).success);
});

test("inscription : mot de passe de 8 caractères minimum, email normalisé", () => {
  const base = {
    email: "  Awa@Exemple.CD ",
    motDePasse: "motdepasse",
    nomBusiness: "Salon Awa",
    telephone: "+243812345678",
  };
  const ok = inscriptionSchema.safeParse(base);
  assert.ok(ok.success);
  assert.equal(ok.data.email, "awa@exemple.cd");
  assert.ok(!inscriptionSchema.safeParse({ ...base, motDePasse: "court" }).success);
});

test("connexion : email invalide refusé", () => {
  assert.ok(!connexionSchema.safeParse({ email: "pas-un-email", motDePasse: "x" }).success);
});

test("service : durée multiple de 5 entre 5 et 480 minutes", () => {
  const base = { nom: "Coupe", prix: "15", duree: "30", dateFin: "", description: "", visible: true };
  assert.ok(serviceSchema.safeParse(base).success);
  assert.ok(!serviceSchema.safeParse({ ...base, duree: "32" }).success);
  assert.ok(!serviceSchema.safeParse({ ...base, duree: "600" }).success);
  assert.ok(!serviceSchema.safeParse({ ...base, prix: "-1" }).success);
});

test("horaires : la fermeture doit suivre l'ouverture, sauf jour fermé", () => {
  assert.ok(horaireSchema.safeParse({ ferme: false, ouverture: "09:00", fermeture: "18:00" }).success);
  assert.ok(!horaireSchema.safeParse({ ferme: false, ouverture: "18:00", fermeture: "09:00" }).success);
  assert.ok(horaireSchema.safeParse({ ferme: true, ouverture: "18:00", fermeture: "09:00" }).success);
});

test("slug : accents et ponctuation retirés", () => {
  assert.equal(genererSlug("  Salon Belle Époque !! "), "salon-belle-epoque");
  assert.equal(genererSlug("Chez -- Mama Ngozi"), "chez-mama-ngozi");
});

test("redirection après connexion : seulement des chemins internes", () => {
  assert.equal(cheminInterne("/dashboard/services"), "/dashboard/services");
  assert.equal(cheminInterne("/admin"), "/admin");
  assert.equal(cheminInterne("//evil.com"), null);
  assert.equal(cheminInterne("/\\evil.com"), null);
  assert.equal(cheminInterne("https://evil.com"), null);
  assert.equal(cheminInterne("/auth/connexion"), null);
  assert.equal(cheminInterne(null), null);
});
