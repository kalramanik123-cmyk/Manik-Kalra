import { MapPin, Phone, Clock } from 'lucide-react';

export default function Contact({ settings }: { settings?: any }) {
  const contact = settings?.contact || {
    address: "Amroha main market, bazar, basawan ganj, Guzri Mohalla, Vivekanand Nagar, Amroha, Uttar Pradesh 244221, India",
    phone: "+91 82735 09998",
    email: "info@kasturistore.com",
    hours: "Wed - Mon: 10:30 AM - 8:30 PM (Tue: Closed)"
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
      <h1 className="text-5xl font-bold uppercase tracking-tighter mb-16 text-center">Contact Us</h1>
      <div className="flex flex-col md:flex-row gap-16">
        {/* Contact Info */}
        <div className="w-full md:w-1/2 space-y-12">
          <div>
            <h2 className="text-2xl font-bold uppercase tracking-tight mb-6 flex items-center">
              <MapPin className="mr-4 text-brand-gray" /> Visit Our Store
            </h2>
            <p className="text-lg text-brand-gray leading-relaxed ml-10">
              Kasturi Readymade Store<br />
              {contact.address}
            </p>
          </div>
          <div>
            <h2 className="text-2xl font-bold uppercase tracking-tight mb-6 flex items-center">
              <Phone className="mr-4 text-brand-gray" /> Call Us
            </h2>
            <p className="text-lg text-brand-gray leading-relaxed ml-10">
              <a href={`tel:${contact.phone}`} className="hover:text-brand-black transition-colors">{contact.phone}</a>
            </p>
          </div>
          <div>
            <h2 className="text-2xl font-bold uppercase tracking-tight mb-6 flex items-center">
              <Clock className="mr-4 text-brand-gray" /> Store Hours
            </h2>
            <p className="text-lg text-brand-gray leading-relaxed ml-10">
              {contact.hours}
            </p>
          </div>
        </div>

        {/* Map */}
        <div className="w-full md:w-1/2">
          <div className="aspect-square md:aspect-auto md:h-full bg-brand-gray-light overflow-hidden">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1m3!1m2!1s0x390a8a8e1b5b5b5b%3A0x1b5b5b5b5b5b5b5b!2sAmroha%20main%20market!5e0!3m2!1sen!2sin!4v1620000000000!5m2!1sen!2sin"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Kasturi Readymade Store Location"
            ></iframe>
          </div>
        </div>
      </div>
    </div>
  );
}
