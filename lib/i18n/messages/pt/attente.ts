import type { DictionnairePartiel } from "../../traduire";
import type { attente as source } from "../fr/attente";

export const attente: DictionnairePartiel<typeof source> = {
  complet: "Sem vagas nesse dia? Deixe o seu número: o negócio avisa-o se uma vaga ficar livre.",
  prevenir: "Avisar-me se uma vaga ficar livre",
  explication: "Será contactado pelo WhatsApp se um horário ficar livre nesse dia. Ainda não é uma marcação.",
  valider: "Inscrever-me na lista de espera",
  envoi: "A inscrever…",
  inscrit: "Feito! Está na lista de espera. O negócio escreve-lhe no WhatsApp se uma vaga ficar livre.",
  erreurs: {
    pleine: "A lista de espera deste dia está cheia. Experimente outra data.",
    generique: "Não foi possível guardar a inscrição. Tente novamente.",
    introuvable: "Inscrição não encontrada.",
    miseAJour: "Não foi possível atualizar esta inscrição.",
  },
  pro: {
    titre: "Lista de espera",
    intro:
      "Os clientes que não encontraram vaga inscrevem-se aqui. Assim que um horário ficar livre, avise-os pelo WhatsApp: o primeiro a marcar fica com ele.",
    vide: "Ninguém na lista de espera. Quando um dia estiver cheio, os seus clientes podem inscrever-se na sua página de marcações.",
    placesLibres: { un: "{n} vaga livre agora", autre: "{n} vagas livres agora" },
    complet: "Continua cheio",
    message: "Olá {prenom}, ficou uma vaga livre em {commerce} no dia {jour}. Marque depressa aqui: {lien}",
    prevenir: "Avisar pelo WhatsApp",
    prevenirEncore: "Avisar de novo",
    prevenuLe: "Avisado em {date}",
    aReserve: "Marcou",
    reserveOk: "Inscrição assinalada como marcada.",
    retirer: "Retirar",
    retireOk: "Inscrição retirada da lista.",
    agenda: {
      un: "{n} cliente na lista de espera neste período → Ver",
      autre: "{n} clientes na lista de espera neste período → Ver",
    },
  },
};
