import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import test from "node:test";
import { pulseSchema, signatureValide, venteConforme, venteSchema } from "../lib/chariow-webhook";
import { versCsv } from "../lib/csv";

const SECRET = "whsec_test";
const signer = (corps: string, secret = SECRET) => `sha256=${createHmac("sha256", secret).update(corps).digest("hex")}`;

test("signature HMAC valide acceptée", () => {
  const corps = JSON.stringify({ event: "successful.sale", sale: { id: "sal_1" } });
  assert.equal(signatureValide(corps, signer(corps), SECRET), true);
});

test("signature refusée : corps modifié, mauvais secret, en-tête absent ou mal formé", () => {
  const corps = JSON.stringify({ event: "successful.sale", sale: { id: "sal_1" } });
  const signature = signer(corps);
  assert.equal(signatureValide(corps.replace("sal_1", "sal_2"), signature, SECRET), false);
  assert.equal(signatureValide(corps, signer(corps, "autre_secret"), SECRET), false);
  assert.equal(signatureValide(corps, null, SECRET), false);
  assert.equal(signatureValide(corps, signature.replace("sha256=", ""), SECRET), false);
  assert.equal(signatureValide(corps, "sha256=00", SECRET), false);
});

test("pulse : contenu minimal accepté, champs inconnus conservés", () => {
  const r = pulseSchema.safeParse({
    event: "successful.sale",
    sale: { id: "sal_1", custom_metadata: { reference_interne: "tonapp_x" }, extra: 1 },
  });
  assert.ok(r.success);
  assert.equal(r.data.sale?.custom_metadata?.reference_interne, "tonapp_x");
});

test("pulse : contenu mal formé refusé", () => {
  assert.ok(!pulseSchema.safeParse({ event: "successful.sale", sale: "oops" }).success);
  assert.ok(!pulseSchema.safeParse({ sale: { id: "sal_1" } }).success);
  assert.ok(!pulseSchema.safeParse({ event: "successful.sale", sale: { id: "" } }).success);
});

const venteBase = {
  id: "sal_1",
  status: "completed",
  amount: { value: 10, currency: "USD" },
  product: { id: "prd_essentiel" },
};
const attendu = { saleId: "sal_1", produitId: "prd_essentiel", montant: 10, devise: "USD" };

test("vente conforme : Essentiel à 10 USD", () => {
  const vente = venteSchema.parse(venteBase);
  assert.equal(venteConforme(vente, attendu), true);
});

test("vente non conforme : statut, produit, montant, devise ou identifiant différents", () => {
  const cas = [
    { ...venteBase, status: "pending" },
    { ...venteBase, product: { id: "prd_pro" } },
    { ...venteBase, amount: { value: 20, currency: "USD" } },
    { ...venteBase, amount: { value: 10, currency: "CDF" } },
    { ...venteBase, id: "sal_2" },
  ];
  for (const vente of cas) {
    assert.equal(venteConforme(venteSchema.parse(vente), attendu), false, JSON.stringify(vente));
  }
});

test("CSV : séparateur ;, guillemets échappés, formules neutralisées, téléphones intacts", () => {
  const csv = versCsv(["Nom", "Téléphone", "Note"], [['Salon "Awa"; Kin', "+243812345678", '=HYPERLINK("x")']]);
  assert.equal(csv.charCodeAt(0), 0xfeff, "BOM UTF-8 attendu pour Excel");
  const ligne = csv.trim().split("\r\n")[1];
  assert.equal(ligne, '"Salon ""Awa""; Kin";+243812345678;"\'=HYPERLINK(""x"")"');
});
