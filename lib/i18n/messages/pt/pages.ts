import type { DictionnairePartiel } from "../../traduire";
import type * as fr from "../fr/pages";

export const avisPro: DictionnairePartiel<typeof fr.avisPro> = {
  titre: "Avaliações de clientes",
  intro:
    "Os clientes avaliam a visita a partir do link da marcação. As avaliações publicadas aparecem na sua página de marcações.",
  voirPage: "Ver na minha página ↗",
  aucun:
    "Ainda não há avaliações. Depois de uma visita, assinale a marcação como «O cliente veio» na agenda e toque em «Pedir uma avaliação no WhatsApp».",
  nombre: { un: "{n} avaliação", autre: "{n} avaliações" },
  repartition: "Distribuição das notas",
  surCinq: "{note} em 5",
  sansCommentaire: "Sem comentário.",
  masque: "Avaliação ocultada da sua página.",
  visible: "Avaliação visível de novo.",
  masquer: "Ocultar da minha página",
  afficher: "Mostrar na minha página",
  erreurs: {
    introuvable: "Avaliação não encontrada.",
    modification: "Não foi possível alterar esta avaliação.",
    lienHttps: "O link deve começar por https://",
    reglages: "Definições inválidas.",
    enregistrement: "Não foi possível guardar estas definições. Tente novamente.",
  },
};

export const stats: DictionnairePartiel<typeof fr.stats> = {
  titre: "Estatísticas",
  sousTitre: "Marcações dos últimos {periode} (hora do seu negócio).",
  periode: "Período",
  periodes: "30 dias|3 meses|12 meses",
  aucun: "Ainda não há marcações neste período. As estatísticas aparecerão com as primeiras visitas.",
  chiffre: "Volume de negócios (visitas concluídas)",
  panier: "Gasto médio: {montant}",
  rdv: "Marcações",
  venus: "{venus} vieram · {aVenir} por vir",
  tauxAbsence: "Taxa de faltas",
  absences: { un: "{n} falta · {annulations} de cancelamentos", autre: "{n} faltas · {annulations} de cancelamentos" },
  enLigne: "Marcações online",
  duTotal: "do total das marcações",
  clients: "Clientes",
  clientsDetail: "{nouveaux} novos · {fideles} voltaram 2 vezes ou mais",
  conseil:
    "💡 Mais de 15% de faltas: verifique se os lembretes no WhatsApp estão ativos (plano Pro) e assinale «O cliente faltou» na agenda para acompanhar esses clientes.",
  evolution: "Evolução",
  prestations: "Serviços mais pedidos",
  jours: "Dias mais movimentados",
  heures: "Horas mais pedidas",
  heure: "{h} h",
};

export const partager: DictionnairePartiel<typeof fr.partager> = {
  titre: "Partilhar a minha página",
  intro:
    "Imprima o cartaz para a sua montra ou o seu balcão: os seus clientes leem o código QR e marcam em 30 segundos.",
  apercu: "Pré-visualização do cartaz para imprimir",
  accroche: "Faça a sua marcação online",
  sousTitre: "24 h/24 · sem conta · confirmação e lembrete no WhatsApp",
  etapes: "Abra a câmara|Aponte para o código QR|Escolha o seu horário",
  propulse: "Com tecnologia TonApp",
  scannez: "Leia-me",
  imprimer: "Imprimir o cartaz",
  whatsapp: "Partilhar no WhatsApp",
  message: "Olá! Agora pode marcar em {nom} diretamente online, 24 h/24: {url}",
  telecharger: "Descarregar o código QR",
  copie: "Link copiado!",
  copier: "Copiar o link",
};
