import { motion } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import { BRAND_CONTACTS, buildWhatsappLink } from '../utils/pricing';

export function FloatingWhatsApp() {
  const url = buildWhatsappLink(
    'Halo Tim Gagasin.Aja! Saya ingin berkonsultasi mengenai paket pendampingan esai juara.'
  );

  return (
    <motion.a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 0.9, type: 'spring', stiffness: 260, damping: 20 }}
      whileHover={{ scale: 1.06, y: -2 }}
      whileTap={{ scale: 0.96 }}
      className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 inline-flex h-12 w-12 items-center justify-center gap-2.5 rounded-full bg-[#0B7A6B] text-sm font-bold text-white shadow-lg shadow-teal-900/20 ring-2 ring-white transition hover:bg-[#085F53] sm:right-5 sm:bottom-5 sm:h-auto sm:w-auto sm:px-4 sm:py-3"
      title={`Chat WhatsApp ${BRAND_CONTACTS.whatsappDisplay}`}
      aria-label={`Chat WhatsApp ${BRAND_CONTACTS.whatsappDisplay}`}
    >
      <MessageCircle className="h-5 w-5" />
      <span className="hidden sm:inline">Konsultasi WA</span>
    </motion.a>
  );
}
