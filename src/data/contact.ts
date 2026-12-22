export const OFFICIAL_CONTACTS = {
  whatsappDisplay: "+258 840 316 948",
  whatsappDigits: "258840316948",
  whatsappBaseUrl: "https://wa.me/258840316948",
  whatsappDefaultMessage:
    "Olá! Entrei no Projecto Corpo Leve e gostaria de receber ajuda. Podem esclarecer a minha dúvida?",
  whatsappGroupUrl:
    "https://chat.whatsapp.com/INn4mFQ2aM5Dh1y39cvwOQ?s=cl&p=a&iam=2",
  whatsappGroupMessage:
    "Junta-te à nossa comunidade para dicas diárias, motivação e novidades do Projecto Corpo Leve.",
  tiktokHandle: "@corpo.leve.ofc",
  tiktokUrl: "https://www.tiktok.com/@corpo.leve.ofc",
  tiktokMessage:
    "Acompanha os nossos conteúdos, dicas e novidades sobre hábitos saudáveis.",
  checkoutUrl: "https://checkout.escalepay.com/2109624",
  assistantName: "ASSISTENTE CORPO LEVE",
  assistantGreeting:
    "Olá! 👋 Bem-vindo ao Projecto Corpo Leve. Sou o assistente virtual e estou aqui para ajudar com as tuas dúvidas. Como posso ajudar?",
} as const;

export function buildWhatsAppUrl(message: string): string {
  const trimmed = message.trim();
  const safeMessage =
    trimmed.length > 0 ? trimmed : OFFICIAL_CONTACTS.whatsappDefaultMessage;
  return `${OFFICIAL_CONTACTS.whatsappBaseUrl}?text=${encodeURIComponent(
    safeMessage
  )}`;
}

export type SupportTab = "assistant" | "whatsapp" | "tiktok";
