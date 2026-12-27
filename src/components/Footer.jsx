import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock, Youtube, ExternalLink } from 'lucide-react';
import { STORE_INFO } from '../lib/format.js';

export default function Footer() {
  return (
    <footer className="bg-maroon text-ivory/90 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand */}
        <div>
          <h3 className="font-display text-xl tracking-[0.16em] text-gold uppercase">
            Bharatnatyam
          </h3>
          <p className="text-[11px] tracking-[0.3em] text-gold-light/80 uppercase mt-1 mb-4">
            Jewellers &bull; Since 1948
          </p>
          <p className="text-sm text-ivory/75 leading-relaxed">
            Born in Madras in 1948 and flourishing in Ahmedabad since 1978. Led by Maulik Mehta, uniting South Indian temple artistry with royal Gujarati elegance.
          </p>
          <div className="flex flex-wrap items-center gap-3 mt-5">
            <a
              href={STORE_INFO.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-sm border border-gold/40 text-gold hover:bg-gold hover:text-maroon transition"
            >
              <Youtube size={15} />
              <span>YouTube</span>
            </a>
            <a
              href={STORE_INFO.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-sm border border-gold/40 text-gold hover:bg-gold hover:text-maroon transition"
            >
              <ExternalLink size={14} />
              <span>Google Reviews</span>
            </a>
          </div>
        </div>

        {/* Collections */}
        <div>
          <h4 className="font-serif text-gold text-base mb-4">Collections</h4>
          <ul className="space-y-2.5 text-sm text-ivory/75">
            <li><Link to="/collections?category=Bridal%20Jewellery" className="hover:text-gold transition">Bridal Jewellery</Link></li>
            <li><Link to="/collections?category=Temple%20Jewellery" className="hover:text-gold transition">Temple Jewellery</Link></li>
            <li><Link to="/collections?category=Gold" className="hover:text-gold transition">22K Gold Classics</Link></li>
            <li><Link to="/collections?category=Diamond" className="hover:text-gold transition">IGI Certified Diamonds</Link></li>
            <li><Link to="/collections?category=Antique%2FHeritage" className="hover:text-gold transition">Antique / Heritage</Link></li>
            <li><Link to="/collections?category=Daily%20Wear" className="hover:text-gold transition">Daily Wear</Link></li>
          </ul>
        </div>

        {/* Heritage & Info */}
        <div>
          <h4 className="font-serif text-gold text-base mb-4">Our House</h4>
          <ul className="space-y-2.5 text-sm text-ivory/75">
            <li><Link to="/heritage" className="hover:text-gold transition">Our Story (1948 – Present)</Link></li>
            <li><Link to="/contact" className="hover:text-gold transition">Book Store Appointment</Link></li>
            <li><Link to="/contact" className="hover:text-gold transition">Ahmedabad Showroom</Link></li>
            <li><Link to="/admin" className="hover:text-gold transition">Owner / Admin Login</Link></li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h4 className="font-serif text-gold text-base mb-4">Ahmedabad Showroom</h4>
          <ul className="space-y-3 text-sm text-ivory/75">
            <li className="flex items-start gap-2.5">
              <MapPin size={16} className="text-gold shrink-0 mt-0.5" />
              <span>{STORE_INFO.address}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone size={16} className="text-gold shrink-0" />
              <a href={`tel:${STORE_INFO.phoneHref}`} className="hover:text-gold transition">{STORE_INFO.phone}</a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail size={16} className="text-gold shrink-0" />
              <a href={`mailto:${STORE_INFO.email}`} className="hover:text-gold transition break-all">{STORE_INFO.email}</a>
            </li>
            <li className="flex items-center gap-2.5">
              <Clock size={16} className="text-gold shrink-0" />
              <span>{STORE_INFO.hours}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-gold/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-ivory/60">
          <p>&copy; {new Date().getFullYear()} Bharatnatyam Jewellers. All rights reserved.</p>
          <p>BIS Hallmarked Gold &bull; IGI Certified Diamonds &bull; Insured Pan-India Delivery</p>
        </div>
      </div>
    </footer>
  );
}
