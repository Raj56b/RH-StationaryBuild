import { MessageCircle } from 'lucide-react';
import { businessWaLink } from '../lib/whatsapp';

export function WhatsAppFab() {
  return (
    <a
      href={businessWaLink()}
      target="_blank"
      rel="noopener noreferrer"
      className="btn-fx no-print fixed right-4 bottom-4 z-40 inline-flex h-14 items-center gap-2 rounded-full bg-[#1f9d55] pr-5 pl-4 font-medium text-white shadow-[0_12px_32px_-10px_rgb(31_157_85/0.8)] ring-1 ring-white/15 hover:bg-[#22ad5e] sm:right-6 sm:bottom-6"
      style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
    >
      <MessageCircle className="size-6" aria-hidden />
      <span>
        <span className="sr-only">Chat with us on </span>WhatsApp
      </span>
    </a>
  );
}
