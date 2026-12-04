import type { DictionnairePartiel } from "../../traduire";
import type { fidelite as source } from "../fr/fidelite";

export const fidelite: DictionnairePartiel<typeof source> = {
  recompenseDefaut: "uma visita grátis",
  erreurs: {
    enregistrement: "Não foi possível guardar as definições de fidelização.",
    aucuneRecompense: "Este cliente não tem nenhuma recompensa a receber.",
    miseAJour: "Não foi possível guardar a atualização. Tente novamente.",
    recompenseLongue: "A recompensa deve ter no máximo 120 caracteres.",
  },
  reglages: {
    titre: "Fidelização e lembretes",
    sousTitre: "Recompense os seus clientes fiéis e traga de volta os que deixaram de vir.",
    carte: "Cartão de fidelização",
    carteAide: "Cada marcação concluída conta como uma visita. Vê o cartão na ficha de cada cliente.",
    activer: "Ativar o cartão de fidelização",
    seuil: "Uma recompensa a cada",
    seuilOption: "{n} visitas",
    recompense: "Recompensa",
    recompenseExemple: "Ex.: 10.º corte grátis, –50 % num tratamento…",
    relance: "Contactar um cliente ausente há",
    relanceOption: "{n} dias",
    relanceAide:
      "Estes clientes aparecem em Clientes → Clientes a contactar, com uma mensagem de WhatsApp pronta a enviar.",
  },
  carte: {
    titre: "Cartão de fidelização",
    compte: "{n} / {total} visitas",
    gagnees: { un: "{n} recompensa a oferecer:", autre: "{n} recompensas a oferecer:" },
    restantes: { un: "Falta {n} visita para: {recompense}", autre: "Faltam {n} visitas para: {recompense}" },
    offrir: "Recompensa oferecida",
    offerteOk: "Recompensa registada como oferecida.",
    aOffrir: "Recompensa de fidelização a oferecer",
  },
  relance: {
    lien: "Clientes a contactar",
    titre: "Clientes a contactar",
    intro: {
      un: "Clientes que já vieram, sem marcação prevista, e que não voltam há {n} dia. Envie-lhes uma pequena mensagem para os trazer de volta.",
      autre:
        "Clientes que já vieram, sem marcação prevista, e que não voltam há {n} dias. Envie-lhes uma pequena mensagem para os trazer de volta.",
    },
    reglages: "Alterar o prazo",
    vide: "Nenhum cliente a contactar por agora. Parabéns, os seus clientes voltam!",
    message:
      "Olá {prenom}, já faz algum tempo! Toda a equipa de {commerce} gostaria de o voltar a ver. Marque num clique: {lien}",
    messageGagnee: "Boa notícia: a sua recompensa de fidelização está à sua espera ({recompense}).",
    messageCarte: {
      un: "Falta só {n} visita para a sua recompensa: {recompense}.",
      autre: "Faltam só {n} visitas para a sua recompensa: {recompense}.",
    },
    relancer: "Contactar pelo WhatsApp",
    relancerEncore: "Contactar de novo",
    derniereVisite: "Última visita: {date}",
    ilYa: { un: "há {n} dia", autre: "há {n} dias" },
    relanceLe: "Contactado em {date}",
  },
};
