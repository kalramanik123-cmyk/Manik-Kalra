import { MessageCircle } from 'lucide-react';

export default function WhatsAppButton({ settings }: { settings?: any }) {
  const phoneNumber = settings?.socialLinks?.whatsapp?.replace(/\D/g, '') || '918273509998';
  const message = 'Hello Kasturi Readymade Store! I have a question about your products.';
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 bg-green-500 text-white p-4 rounded-full shadow-lg hover:bg-green-600 transition-colors z-50 flex items-center justify-center"
      aria-label="Chat with us on WhatsApp"
    >
      <MessageCircle size={28} />
    </a>
  );
}
