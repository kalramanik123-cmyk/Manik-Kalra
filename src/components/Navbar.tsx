import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, Search, ShoppingBag, User, X } from 'lucide-react';

export default function Navbar({ settings }: { settings?: any }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const announcement = settings?.announcement || { text: "Free Delivery on orders over ₹2000!", enabled: true };

  const navLinks = [
    { name: 'Men', path: '/category/men' },
    { name: 'Women', path: '/category/women' },
    { name: 'Kids', path: '/category/kids' },
    { name: 'About', path: '/about' },
    { name: 'Contact', path: '/contact' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-brand-white border-b border-brand-gray-light">
      {/* Announcement Bar */}
      {announcement.enabled && (
        <div className="bg-brand-black text-brand-white py-2 px-4 text-center text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em]">
          {announcement.text}
        </div>
      )}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Mobile menu button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-brand-black hover:text-brand-gray focus:outline-none"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

          {/* Logo */}
          <div className="flex-shrink-0 flex items-center justify-center md:justify-start flex-1 md:flex-none">
            <Link to="/" className="text-2xl font-bold tracking-tighter uppercase">
              Kasturi
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className="text-sm font-medium text-brand-black hover:text-brand-gray transition-colors uppercase tracking-wide"
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Icons */}
          <div className="flex items-center space-x-4 md:space-x-6">
            <button className="text-brand-black hover:text-brand-gray">
              <Search size={20} />
            </button>
            <Link to="/account" className="text-brand-black hover:text-brand-gray hidden md:block">
              <User size={20} />
            </Link>
            <Link to="/cart" className="text-brand-black hover:text-brand-gray relative">
              <ShoppingBag size={20} />
              <span className="absolute -top-1 -right-1 bg-brand-black text-brand-white text-[10px] font-bold h-4 w-4 rounded-full flex items-center justify-center">
                1
              </span>
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div className="md:hidden bg-brand-white border-t border-brand-gray-light absolute w-full">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className="block px-3 py-2 text-base font-medium text-brand-black hover:bg-brand-gray-light uppercase tracking-wide"
                onClick={() => setIsMenuOpen(false)}
              >
                {link.name}
              </Link>
            ))}
            <div className="border-t border-brand-gray-light pt-4 pb-2">
              <Link
                to="/account"
                className="block px-3 py-2 text-base font-medium text-brand-black hover:bg-brand-gray-light uppercase tracking-wide"
                onClick={() => setIsMenuOpen(false)}
              >
                My Account
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
