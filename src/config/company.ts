export const COMPANY_CONTACT = {
  brandName: 'Setu Engineering',
  email: 'contact@setuengineering.com',
  phoneDisplay: '+91 98000 00000',
  phoneHref: 'tel:+919800000000',
  whatsappDisplay: '+91 98000 00000',
  whatsappDigits: '919800000000',
} as const;

export function buildWhatsAppHref(topic?: string): string {
  const text = topic
    ? `Hello Setu Engineering, I would like to discuss pricing and scope for: ${topic}.`
    : 'Hello Setu Engineering, I would like to discuss custom software development and pricing.';
  return `https://wa.me/${COMPANY_CONTACT.whatsappDigits}?text=${encodeURIComponent(text)}`;
}

export function buildMailtoHref(topic?: string): string {
  const subject = topic
    ? `Project & Pricing Inquiry: ${topic}`
    : 'Project & Pricing Inquiry — Setu Engineering';
  return `mailto:${COMPANY_CONTACT.email}?subject=${encodeURIComponent(subject)}`;
}
