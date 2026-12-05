import type { DictionnairePartiel } from "../traduire";
import type { Messages } from "./fr";
import { apercu, rendezVousClient, reservation, venir } from "./pt/public";
import { validation } from "./pt/validation";
import { auth } from "./pt/auth";
import { legal } from "./pt/legal";
import { fidelite } from "./pt/fidelite";
import { attente } from "./pt/attente";
import { cadre } from "./pt/cadre";
import { abonnement, parametres } from "./pt/parametres";
import { avisPro, partager, stats } from "./pt/pages";
import { equipe } from "./pt/equipe";
import { services } from "./pt/services";
import { clients, listeRdv } from "./pt/clients";
import { actions, agenda } from "./pt/agenda";
import { statuts, tableau } from "./pt/tableau";

/**
 * Português (Angola, Moçambique, Cabo Verde, Guiné-Bissau, São Tomé e Príncipe).
 * Norma próxima do português europeu. Chaves em falta: recurso ao francês.
 */
export const pt: DictionnairePartiel<Messages> = {
  validation,
  auth,
  cadre,
  attente,
  fidelite,
  legal,
  parametres,
  abonnement,
  avisPro,
  stats,
  partager,
  equipe,
  services,
  listeRdv,
  clients,
  agenda,
  actions,
  tableau,
  statuts,
  reservation,
  rendezVousClient,
  venir,
  apercu,
  commun: {
    langue: "Idioma",
    choisirLangue: "Escolher o idioma",
    seConnecter: "Entrar",
    essaiGratuit: "Teste grátis",
    accueilTonApp: "TonApp, página inicial",
    contactWhatsapp: "Escrever à TonApp no WhatsApp",
    contactInstagram: "TonApp no Instagram",
    contactFacebook: "TonApp no Facebook",
    chargement: "A carregar…",
    titreSite: "TonApp — Marque num toque",
    descriptionSite: "Marcações online com lembretes automáticos no WhatsApp",
  },
  erreurs: {
    oups: "Ups",
    titre: "Ocorreu um erro.",
    texte: "A culpa não é sua. Tente novamente daqui a pouco; se o problema continuar, contacte o suporte TonApp.",
    reference: "Referência: {code}",
    reessayer: "Tentar novamente",
    retourAccueil: "Voltar à página inicial",
    pageIndisponible: "Não é possível mostrar esta página.",
    retourTableau: "Voltar ao painel",
    introuvablePastille: "Página não encontrada",
    introuvableTitre: "Este link já não está disponível.",
    introuvableTexte: "Verifique o endereço ou volte à página inicial.",
    retourTonApp: "Voltar à TonApp",
    horsLigneTitrePage: "Sem ligação — TonApp",
    horsLigne: "Sem ligação",
    horsLigneTitre: "Sem ligação à Internet.",
    horsLigneTexte:
      "As suas marcações e definições não ficam guardadas neste telemóvel, para proteger os seus dados. Volte a ligar-se à rede e recarregue a página.",
  },
  accueil: {
    navCompte: "Conta",
    hero: {
      pastille: "Lembretes automáticos no WhatsApp",
      titreAvant: "As suas marcações,",
      titreMot: "confirmadas.",
      titreApres: "Os seus clientes, lembrados automaticamente.",
      intro:
        "A TonApp dá ao seu negócio uma página de marcações simples e envia a cada cliente a confirmação e o lembrete no WhatsApp. Menos faltas, menos chamadas.",
      ctaEssai: "Começar o meu teste de 14 dias",
      ctaDecouvrir: "Como funciona",
      garantieEssai: "14 dias de teste grátis",
      garantieInstallation: "Os seus clientes não instalam nada",
      garantieAfrique: "Pensado para África",
      descriptionTelephone: "Exemplo: lembrete no WhatsApp recebido por uma cliente na véspera da marcação.",
      carteConfirme: "Confirmado",
      carteDetail: "Tranças · amanhã 10:00",
    },
    etapes: {
      titreAvant: "Tudo em",
      titreMot: "3 passos",
      etape: "Passo {numero}",
      lienTitre: "Partilhe o seu link",
      lienTexte: "A sua página de marcações cabe num link: bio do Instagram, estado do WhatsApp, cartaz com código QR.",
      reserveTitre: "O cliente marca sozinho",
      reserveTexte: "Escolhe o serviço e a hora e deixa o número. Sem conta, sem chamadas.",
      rappelTitre: "A TonApp lembra-o",
      rappelTexte: "Confirmação imediata e depois um lembrete no WhatsApp antes da marcação. Você só trabalha.",
    },
    metiers: {
      pastille: "Para independentes",
      titreDebut: "Uma pequena equipa, uma",
      titreSouligne: "grande impressão",
      titreFin: ".",
      recherche: "A minha profissão…",
      convient: "A TonApp serve, por exemplo, para: {liste}.",
      liste: "Cabeleireiro & tranças|Barbeiro|Manicure|Estética & massagem|Fotógrafo|Personal trainer",
      fonctionAgenda: "Agenda do dia e da semana, por funcionário",
      fonctionFiches: "Fichas de clientes e histórico de visitas",
      fonctionVenir: "Bloco «Como chegar» com itinerário e mapa",
      fonctionAvis: "Pedido de avaliação depois da marcação",
      descriptionTelephone: "Exemplo: a agenda do dia no painel TonApp.",
      reservationsNuit: "marcações recebidas durante a noite",
    },
    tarifs: {
      titreAvant: "Preços",
      titreMot: "simples",
      titreApres: "Sem fidelização. Pague por Mobile Money ou cartão.",
      plusChoisi: "O mais escolhido",
      parMois: "/ mês",
      soitParMois: "ou seja, {montant} por mês",
      essayer: "Experimentar 14 dias grátis",
      essentielAccroche: "Para começar com uma gestão simples.",
      essentielAvantages:
        "Página de marcações online ilimitada|Serviços, horários e agenda|Fichas de clientes|Lembrete manual (envia-o num toque)",
      proAccroche: "Para nunca mais pensar em lembretes.",
      proAvantages:
        "Tudo o que está incluído no Essentiel|Lembretes automáticos no WhatsApp (24 h e 1 h antes)|Equipa: uma agenda por funcionário|Estatísticas e suporte prioritário",
    },
    final: {
      titreAvant: "A sua porta está aberta.",
      titreMot: "Pronto?",
      texte: "Crie a sua página em poucos minutos. Os seus primeiros clientes podem marcar hoje mesmo.",
      cta: "Criar a minha página de marcações",
    },
    contact: {
      titre: "Alguma dúvida?",
      texte: "Escreva-nos no WhatsApp ou ligue-nos.",
      ville: "Lubumbashi, RD Congo",
    },
    pied: {
      slogan: "TonApp — a sua receção, ainda melhor.",
      navigation: "Links do rodapé",
      tarifs: "Preços",
    },
  },
};
