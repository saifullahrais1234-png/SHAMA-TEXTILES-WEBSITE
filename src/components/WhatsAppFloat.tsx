import { MessageCircle } from 'lucide-react';
import { buildGeneralWhatsAppMessage, buildWhatsAppUrl } from '../utils/format.ts';

interface WhatsAppFloatProps {
  whatsappNumber: string;
}

export function WhatsAppFloat({ whatsappNumber }: WhatsAppFloatProps) {
  const url = buildWhatsAppUrl(whatsappNumber, buildGeneralWhatsAppMessage());
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Enquire on WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-[#1F6E4A] px-4 py-3 text-sm font-medium text-white shadow-lg transition-transform duration-200 hover:scale-[1.03] hover:bg-[#195C3E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B89550]"
    >
      <MessageCircle className="h-5 w-5 shrink-0" />
      <span className="hidden sm:inline whitespace-nowrap">WhatsApp</span>
    </a>
  );
}
