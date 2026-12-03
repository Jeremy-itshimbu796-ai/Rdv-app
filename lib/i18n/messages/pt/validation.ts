import type { DictionnairePartiel } from "../../traduire";
import type { validation as source } from "../fr/validation";

export const validation: DictionnairePartiel<typeof source> = {
  telephoneInternational: "Use um número de WhatsApp internacional, com o indicativo do país (ex.: +244…).",
  email: "Endereço de email inválido.",
  motDePasseCourt: "A palavra-passe deve ter pelo menos 8 caracteres.",
  motDePasseLong: "A palavra-passe não pode ter mais de 72 caracteres.",
  motDePasseRequis: "Introduza a sua palavra-passe.",
  nomActiviteCourt: "O nome do negócio deve ter pelo menos 2 caracteres.",
  pays: "País inválido.",
  nomRequis: "O nome é obrigatório.",
  nomServiceRequis: "O nome do serviço é obrigatório.",
  nomActiviteRequis: "O nome do negócio é obrigatório.",
  fermetureApresOuverture: "A hora de fecho deve ser depois da hora de abertura.",
  date: "Data inválida.",
  heure: "Hora inválida.",
  dureeMin: "Duração mínima: 5 minutos.",
  dureeMax: "Duração máxima: 8 horas.",
  dureeMultiple: "A duração deve ser um múltiplo de 5 minutos.",
  notes500: "Notas: máximo de 500 caracteres.",
  nomClientRequis: "Indique o nome do cliente.",
  numero: "Número inválido.",
  motif120: "Motivo: máximo de 120 caracteres.",
  finApresDebut: "O fim deve ser depois do início.",
  nomCourt: "O nome deve ter pelo menos 2 caracteres.",
  notes2000: "Notas: máximo de 2000 caracteres.",
};
