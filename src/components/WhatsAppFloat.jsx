import { MessageCircle } from 'lucide-react';
import { getWhatsAppLink } from '../lib/format.js';

export default function WhatsAppFloat() {
  const url = getWhatsAppLink(
    'Namaste Bharatnatyam Jewellers, I would like to inquire about your heritage jewellery collections.'
  );

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-6 right-6 z-30 flex items-center gap-2 bg-emerald-royal text-ivory px-4 py-3 rounded-full shadow-lg border border-gold/40 hover:bg-emerald-light hover:scale-105 transition"
    >
      <MessageCircle size={20} className="text-gold" />
      <span className="hidden sm:inline text-xs uppercase tracking-wider font-medium">
        WhatsApp Concierge
      </span>
    </a>
  );
}
