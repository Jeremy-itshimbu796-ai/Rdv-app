import type { DictionnairePartiel } from "../../traduire";
import type { legal as source } from "../fr/legal";

export const legal: DictionnairePartiel<typeof source> = {
  miseAJour: "Última atualização: 5 de dezembro de 2026",
  lienConfidentialite: "Privacidade",
  lienConditions: "Termos de utilização",
  contactTitre: "Contacte-nos",
  contactTexte:
    "Para qualquer pergunta sobre estas páginas ou os seus dados, ou para pedir a eliminação da sua conta, escreva-nos:",
  confidentialite: {
    titre: "Política de privacidade",
    intro:
      "O TonApp é um serviço de marcações online para profissionais independentes e negócios (cabeleireiros, salões, treinadores…). Esta página explica que dados tratamos, porquê, com quem são partilhados e como exercer os seus direitos.",
    s1: {
      titre: "Os dados que tratamos",
      texte:
        "Profissionais inscritos: nome, endereço de e-mail, número de WhatsApp, nome, morada e localização do negócio, horários, serviços, equipa, fotografias e logótipo, país, fuso horário e idioma. Se entrar com o Google, recebemos do Google o seu nome, e-mail e fotografia de perfil, nada mais.|Clientes dos profissionais: nome, número de WhatsApp, marcações, inscrições na lista de espera, avaliações e as notas ou informações de fidelização adicionadas pelo profissional.|Dados técnicos: cookies necessários para a sessão e a escolha do idioma, registos técnicos de segurança.",
    },
    s2: {
      titre: "Para que os usamos",
      texte:
        "Para o serviço funcionar: criar e proteger a sua conta, mostrar a sua página de marcações, registar marcações, enviar confirmações, lembretes e mensagens de WhatsApp, e notificá-lo.|Para gerir a assinatura e a sua faturação, prevenir abusos e fraude, e responder aos seus pedidos de apoio.|Não vendemos dados e não fazemos publicidade direcionada.",
    },
    s3: {
      titre: "Quem decide sobre os dados dos clientes",
      texte:
        "Os dados dos clientes de um negócio pertencem a esse negócio: é o profissional que decide como são usados (lembretes, contactos, fidelização). O TonApp trata-os apenas em seu nome, para prestar o serviço.|Se é cliente de um negócio, pode dirigir-se a ele ou a nós para qualquer pedido sobre os seus dados.",
    },
    s4: {
      titre: "Os nossos prestadores",
      texte:
        "Recorremos a prestadores de confiança, apenas para o TonApp funcionar: Supabase (base de dados e sessão), Vercel (alojamento do site), Chariow (pagamento da assinatura), Google (entrada com o Google e, se o profissional ativar, o Google Calendar) e WhatsApp (mensagens).|Estes prestadores podem alojar os dados fora do seu país. Só podem usá-los para nos prestar o serviço.",
    },
    s5: {
      titre: "Prazo de conservação",
      texte:
        "Conservamos os dados enquanto a conta do profissional estiver ativa. Quando uma conta é eliminada, os seus dados e os dos seus clientes são apagados, exceto o que a lei nos obriga a guardar (por exemplo, informações de pagamento).",
    },
    s6: {
      titre: "Os seus direitos",
      texte:
        "Pode pedir para consultar, corrigir ou eliminar os seus dados, ou opor-se à sua utilização. Os profissionais podem corrigir a maior parte das informações diretamente no painel.|Para qualquer outro pedido, contacte-nos: respondemos num prazo razoável, depois de verificar a sua identidade.",
    },
    s7: {
      titre: "Cookies",
      texte:
        "O TonApp só usa cookies necessários: um mantém a sua sessão aberta e outro guarda o seu idioma. Nenhum cookie de publicidade nem de seguimento de outras empresas.",
    },
    s8: {
      titre: "Segurança",
      texte:
        "As ligações são cifradas (HTTPS), as palavras-passe nunca são guardadas em texto simples e cada profissional só tem acesso aos dados do seu próprio negócio.",
    },
    s9: {
      titre: "Alterações",
      texte:
        "Podemos atualizar esta política. A data no topo da página indica a última versão; em caso de alteração importante, avisamos os profissionais inscritos.",
    },
  },
  conditions: {
    titre: "Termos de utilização",
    intro:
      "Estes termos aplicam-se à utilização do TonApp, seja um profissional inscrito ou um cliente que marca online. Ao usar o TonApp, aceita-os.",
    s1: {
      titre: "O serviço",
      texte:
        "O TonApp permite aos profissionais oferecer marcações online dos seus serviços, gerir a agenda e os clientes, e comunicar com eles, nomeadamente pelo WhatsApp. Os clientes podem marcar, alterar ou cancelar uma marcação sem criar conta.",
    },
    s2: {
      titre: "A sua conta",
      texte:
        "Para abrir um espaço profissional, deve ter capacidade legal para se comprometer e dar informações exatas. É responsável pelo que acontece com a sua conta: mantenha a palavra-passe secreta e avise-nos de qualquer acesso não autorizado.",
    },
    s3: {
      titre: "Período de teste e assinatura",
      texte:
        "É oferecido um período de teste gratuito na inscrição. Depois, a utilização contínua requer uma assinatura, paga antecipadamente através do nosso prestador de pagamentos Chariow, aos preços indicados no site.|Sem pagamento no vencimento, o espaço é suspenso: a página de marcações deixa de estar disponível, mas os seus dados são conservados e tudo volta assim que pagar. Os valores pagos não são reembolsados, salvo se a lei o exigir.",
    },
    s4: {
      titre: "Boa utilização",
      texte:
        "Compromete-se a usar o TonApp de forma legal e honesta: sem conteúdo enganoso, ilegal ou ofensivo, sem mensagens não solicitadas (spam), sem tentar prejudicar o serviço ou aceder aos dados de outras pessoas.|As mensagens de WhatsApp enviadas a partir do TonApp devem dizer respeito às marcações e à relação com os seus clientes.",
    },
    s5: {
      titre: "As suas responsabilidades perante os clientes",
      texte:
        "O profissional é o único responsável pelos seus serviços, preços, horários e pela relação com os seus clientes. Usa os dados dos clientes respeitando a lei e a nossa política de privacidade.",
    },
    s6: {
      titre: "Os seus conteúdos",
      texte:
        "Os textos, fotografias e logótipos que publica continuam a ser seus. Apenas nos autoriza a mostrá-los e guardá-los para a sua página e o serviço funcionarem.",
    },
    s7: {
      titre: "Disponibilidade",
      texte:
        "Fazemos o possível para que o TonApp funcione continuamente, mas podem ocorrer interrupções (manutenção, falha de um prestador, rede). As mensagens de WhatsApp também dependem de serviços externos ao TonApp.",
    },
    s8: {
      titre: "Responsabilidade",
      texte:
        "Na medida permitida pela lei, o TonApp não é responsável por perdas indiretas (lucros cessantes, marcações falhadas, litígios entre um profissional e o seu cliente). A nossa responsabilidade total está limitada aos valores pagos pela assinatura nos últimos três meses.",
    },
    s9: {
      titre: "Suspensão e cancelamento",
      texte:
        "Pode deixar de usar o TonApp a qualquer momento e pedir-nos para eliminar a sua conta. Podemos suspender uma conta que não respeite estes termos, avisando o profissional, salvo urgência.",
    },
    s10: {
      titre: "Alterações",
      texte:
        "Podemos alterar estes termos. A data no topo da página indica a última versão; em caso de alteração importante, avisamos os profissionais inscritos. Continuar a usar o TonApp significa aceitar a nova versão.",
    },
  },
};
