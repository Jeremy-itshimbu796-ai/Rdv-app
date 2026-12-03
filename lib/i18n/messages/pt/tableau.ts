import type { DictionnairePartiel } from "../../traduire";
import type * as fr from "../fr/tableau";

export const tableau: DictionnairePartiel<typeof fr.tableau> = {
  bonjour: "Olá, {nom}",
  aucunAujourdhui: "Nenhuma marcação hoje.",
  rdvAujourdhui: { un: "{n} marcação hoje", autre: "{n} marcações hoje" },
  dontAVenir: ", das quais {n} por vir",
  ouvrirAgenda: "Abrir a agenda",
  plusRdv: "+ Marcação",
  statAujourdhui: "Hoje",
  statSemaine: "Esta semana",
  statNouveaux: "Novos clientes (30 d)",
  statAbsences: "Faltas (30 d)",
  titreAujourdhui: "Hoje",
  journeeLibre: "Dia livre por agora.",
  ajouterRdv: "Adicionar uma marcação",
  sansPrestation: "Sem serviço específico",
  enLigne: " · online",
  etapes: {
    prestations: "Adicionar os seus serviços",
    prestationsDetail: "Nome, duração e preço.",
    horaires: "Definir o horário de funcionamento",
    horairesDetail: "Os horários propostos dependem dele.",
    logo: "Adicionar o seu logótipo",
    logoDetail: "A sua página inspira confiança.",
    rdv: "Registar uma marcação na agenda",
    rdvDetail: "Mesmo as feitas por telefone.",
    enLigne: "Receber uma primeira marcação online",
    enLigneDetail: "Partilhe o seu link no WhatsApp.",
  },
  demarrage: {
    titre: "Começar bem com a TonApp",
    progres: { un: "{n} passo de {total} concluído", autre: "{n} passos de {total} concluídos" },
    masquer: "Ocultar",
    progression: "Progresso da configuração",
    termine: "Concluído",
    faire: "Fazer →",
  },
};

export const statuts: DictionnairePartiel<typeof fr.statuts> = {
  rdv: { confirme: "Confirmada", annule: "Cancelada", termine: "Concluída", no_show: "Faltou" },
  paiement: {
    pending: "Pendente",
    successful: "Concluído",
    failed: "Falhou",
    cancelled: "Cancelado",
    refunded: "Reembolsado",
  },
};
