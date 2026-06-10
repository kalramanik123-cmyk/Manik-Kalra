import { Link } from 'react-router-dom';
import { Facebook, Instagram, Twitter } from 'lucide-react';

export default function Footer({ settings }: { settings?: any }) {
  const contact = settings?.contact || {
    address: "Amroha main market, bazar, basawan ganj, Guzri Mohalla, Vivekanand Nagar, Amroha, Uttar Pradesh 244221, India",
    phone: "+91 82735 09998",
    email: "info@kasturistore.com"
  };

  return (
    <footer className="bg-brand-gray-light text-brand-black py-12 border-t border-brand-gray">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Shop */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider mb-4">Shop</h3>
            <ul className="space-y-2">
              <li><Link to="/category/men" className="text-sm hover:underline">Men</Link></li>
              <li><Link to="/category/women" className="text-sm hover:underline">Women</Link></li>
              <li><Link to="/category/kids" className="text-sm hover:underline">Kids</Link></li>
              <li><Link to="/category/new-arrivals" className="text-sm hover:underline">New Arrivals</Link></li>
            </ul>
          </div>

          {/* Corporate Info */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider mb-4">Corporate Info</h3>
            <ul className="space-y-2">
              <li><Link to="/about" className="text-sm hover:underline">About Kasturi</Link></li>
              <li><Link to="/careers" className="text-sm hover:underline">Careers</Link></li>
              <li><Link to="/sustainability" className="text-sm hover:underline">Sustainability</Link></li>
              <li><Link to="/press" className="text-sm hover:underline">Press</Link></li>
            </ul>
          </div>

          {/* Help */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider mb-4">Help</h3>
            <ul className="space-y-2">
              <li><Link to="/contact" className="text-sm hover:underline">Customer Service</Link></li>
              <li><Link to="/account" className="text-sm hover:underline">My Account</Link></li>
              <li><Link to="/store-locator" className="text-sm hover:underline">Store Locator</Link></li>
              <li><Link to="/legal" className="text-sm hover:underline">Legal & Privacy</Link></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider mb-4">Newsletter</h3>
            <p className="text-sm mb-4">Sign up now and be the first to know about exclusive offers, latest fashion news & style tips!</p>
            <form className="flex flex-col space-y-2">
              <input
                type="email"
                placeholder="Enter your email"
                className="px-4 py-2 border border-brand-gray focus:outline-none focus:border-brand-black text-sm w-full"
                required
              />
              <button
                type="submit"
                className="bg-brand-black text-brand-white px-4 py-2 text-sm font-bold uppercase tracking-wider hover:bg-brand-charcoal transition-colors"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="mt-12 pt-8 border-t border-brand-gray flex flex-col md:flex-row items-center justify-between">
          <div className="flex space-x-6 mb-4 md:mb-0">
            {settings?.socialLinks?.facebook && (
              <a href={settings.socialLinks.facebook} target="_blank" rel="noopener noreferrer" className="text-brand-black hover:text-brand-gray">
                <Facebook size={20} />
              </a>
            )}
            {settings?.socialLinks?.instagram && (
              <a href={settings.socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="text-brand-black hover:text-brand-gray">
                <Instagram size={20} />
              </a>
            )}
            {settings?.socialLinks?.twitter && (
              <a href={settings.socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="text-brand-black hover:text-brand-gray">
                <Twitter size={20} />
              </a>
            )}
          </div>
          <p className="text-xs text-brand-gray text-center md:text-right">
            The content of this site is copyright-protected and is the property of Kasturi Readymade Store.
            <br />
            {contact.address}
          </p>
        </div>
      </div>
    </footer>
  );
}
