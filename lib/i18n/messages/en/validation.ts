import type { DictionnairePartiel } from "../../traduire";
import type { validation as source } from "../fr/validation";

export const validation: DictionnairePartiel<typeof source> = {
  telephoneInternational: "Use an international WhatsApp number, with the country code (e.g. +243…).",
  email: "Invalid email address.",
  motDePasseCourt: "Your password must be at least 8 characters long.",
  motDePasseLong: "Your password cannot be longer than 72 characters.",
  motDePasseRequis: "Enter your password.",
  nomActiviteCourt: "Your business name must be at least 2 characters long.",
  pays: "Invalid country.",
  nomRequis: "Name is required.",
  nomServiceRequis: "Service name is required.",
  nomActiviteRequis: "Business name is required.",
  fermetureApresOuverture: "Closing time must be after opening time.",
  date: "Invalid date.",
  heure: "Invalid time.",
  dureeMin: "Minimum duration: 5 minutes.",
  dureeMax: "Maximum duration: 8 hours.",
  dureeMultiple: "Duration must be a multiple of 5 minutes.",
  notes500: "Notes: 500 characters maximum.",
  nomClientRequis: "Enter the client’s name.",
  numero: "Invalid number.",
  motif120: "Reason: 120 characters maximum.",
  finApresDebut: "The end must be after the start.",
  nomCourt: "Name must be at least 2 characters long.",
  notes2000: "Notes: 2,000 characters maximum.",
};
