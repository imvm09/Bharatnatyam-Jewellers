import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingBag, Menu, X, ShieldCheck } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { itemCount, setIsOpen } = useCart();
  const location = useLocation();

  const links = [
    { to: '/', label: 'Home' },
    { to: '/collections', label: 'Collections' },
    { to: '/collections?category=Temple%20Jewellery', label: 'Temple Jewellery' },
    { to: '/collections?category=Bridal%20Jewellery', label: 'Bridal' },
    { to: '/heritage', label: 'Our Heritage' },
    { to: '/contact', label: 'Contact' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-ivory/95 backdrop-blur-md border-b border-gold/25">
      {/* Top Heritage Announcement Bar */}
      <div className="bg-maroon text-ivory text-[11px] tracking-[0.18em] uppercase text-center py-2 px-4">
        Est. 1948 Madras &bull; Ahmedabad Showroom Since 1978 &bull; BIS Hallmarked 22K Gold &amp; IGI Diamonds
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        {/* Mobile menu toggle */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="lg:hidden p-2 text-maroon hover:text-gold transition"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        {/* Brand Logo */}
        <Link to="/" className="flex flex-col items-center lg:items-start leading-none group">
          <span className="font-display text-lg sm:text-xl tracking-[0.14em] text-maroon font-semibold uppercase group-hover:text-maroon-light transition">
            Bharatnatyam
          </span>
          <span className="text-[10px] tracking-[0.35em] text-gold-champagne uppercase mt-1">
            Jewellers &bull; 1948
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-7">
          {links.map((link) => {
            const active =
              location.pathname === link.to ||
              (link.to === '/collections' && location.pathname === '/collections' && !location.search);
            return (
              <Link
                key={link.label}
                to={link.to}
                className={`text-xs uppercase tracking-[0.14em] font-medium transition hover:text-gold-champagne ${
                  active ? 'text-maroon border-b border-gold pb-0.5' : 'text-stone-700'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-4">
          <Link
            to="/admin"
            title="Owner Admin Portal"
            className="hidden sm:flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-stone-500 hover:text-maroon transition"
          >
            <ShieldCheck size={16} />
            <span>Admin</span>
          </Link>

          <button
            onClick={() => setIsOpen(true)}
            className="relative flex items-center gap-2 px-3 py-2 rounded-full border border-gold/40 text-maroon hover:bg-maroon hover:text-ivory transition"
            aria-label="Open shopping cart"
          >
            <ShoppingBag size={18} />
            <span className="hidden sm:inline text-xs uppercase tracking-wider font-medium">Bag</span>
            {itemCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-gold text-maroon text-[11px] font-bold flex items-center justify-center shadow">
                {itemCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <nav className="lg:hidden bg-ivory border-t border-gold/20 px-6 py-4 space-y-3 animate-fade-in">
          {links.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-sm uppercase tracking-[0.12em] text-stone-800 hover:text-maroon border-b border-ivory-dark"
            >
              {link.label}
            </Link>
          ))}
          <Link
            to="/admin"
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-sm uppercase tracking-[0.12em] text-maroon font-medium"
          >
            Owner Admin Panel
          </Link>
        </nav>
      )}
    </header>
  );
}
