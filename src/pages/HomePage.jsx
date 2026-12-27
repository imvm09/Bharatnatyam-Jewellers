import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Award,
  RefreshCw,
  Truck,
  Sparkles,
  ArrowRight,
  Crown,
  Star,
  ExternalLink,
} from 'lucide-react';
import ProductCard from '../components/ProductCard.jsx';
import { STORE_INFO } from '../lib/format.js';

const CATEGORIES = [
  {
    name: 'Bridal Jewellery',
    image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=700&q=80',
    subtitle: 'Polki, Kundan & Wedding Sets',
  },
  {
    name: 'Temple Jewellery',
    image: 'https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?auto=format&fit=crop&w=700&q=80',
    subtitle: '1948 Madras Nakshi Heritage',
  },
  {
    name: 'Gold',
    image: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=700&q=80',
    subtitle: 'BIS Hallmarked 22K Classics',
  },
  {
    name: 'Diamond',
    image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=700&q=80',
    subtitle: 'IGI Certified Solitaires',
  },
  {
    name: 'Antique/Heritage',
    image: 'https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=700&q=80',
    subtitle: 'Heirloom Jhumkas & Kasu Mala',
  },
  {
    name: 'Daily Wear',
    image: 'https://images.unsplash.com/photo-1602173574767-37ac01994b2a?auto=format&fit=crop&w=700&q=80',
    subtitle: 'Refined Everyday Elegance',
  },
];

const TRUST_BADGES = [
  { icon: ShieldCheck, title: 'BIS Hallmarked Gold', desc: '100% HUID verified purity' },
  { icon: Award, title: 'IGI Certified Diamonds', desc: 'Globally graded brilliance' },
  { icon: RefreshCw, title: 'Lifetime Exchange', desc: 'Transparent buyback value' },
  { icon: Truck, title: 'Insured Shipping', desc: 'Tamper-proof delivery across India' },
  { icon: Crown, title: '75+ Years of Trust', desc: 'Three generations since 1948' },
];

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    fetch('/api/products?featured=true')
      .then((r) => r.json())
      .then((data) => setFeatured(Array.isArray(data) ? data.slice(0, 4) : []))
      .catch(() => {});
    fetch('/api/reviews')
      .then((r) => r.json())
      .then((data) => setReviews(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative min-h-[82vh] flex items-center justify-center bg-maroon overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1800&q=80"
          alt="Heritage gold temple jewellery"
          className="absolute inset-0 w-full h-full object-cover opacity-35 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-maroon/70 via-maroon/55 to-maroon-dark/90" />

        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center py-20 animate-fade-in-up">
          <p className="inline-flex items-center gap-2 text-gold text-xs uppercase tracking-[0.28em] mb-6 border border-gold/40 px-4 py-1.5 rounded-full bg-maroon-dark/40">
            <Sparkles size={13} />
            <span>Madras 1948 &bull; Ahmedabad 1978</span>
          </p>
          <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl text-ivory leading-tight font-medium">
            Crafting Timeless Legacies Since 1948
          </h1>
          <p className="mt-6 text-ivory/85 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed font-light">
            From the temple ateliers of Madras to the heart of Ahmedabad, Bharatnatyam Jewellers unites South Indian Nakshi mastery with royal Gujarati elegance.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/collections"
              className="btn-gold-shimmer px-8 py-4 rounded-sm text-maroon font-semibold text-xs uppercase tracking-[0.2em] flex items-center gap-2"
            >
              <span>Explore Collections</span>
              <ArrowRight size={16} />
            </Link>
            <Link
              to="/heritage"
              className="px-8 py-4 rounded-sm border border-gold/60 text-ivory hover:bg-ivory/10 text-xs uppercase tracking-[0.2em] transition"
            >
              Our Heritage Story
            </Link>
          </div>
        </div>
      </section>

      {/* Trust Badges Strip */}
      <section className="bg-ivory-warm border-b border-gold/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
          {TRUST_BADGES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex flex-col items-center text-center">
              <div className="w-11 h-11 rounded-full bg-maroon/5 border border-gold/40 flex items-center justify-center text-maroon mb-2.5">
                <Icon size={20} />
              </div>
              <h3 className="font-serif text-sm text-maroon font-medium">{title}</h3>
              <p className="text-[11px] text-stone-500 mt-0.5">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Heritage Timeline Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="text-xs uppercase tracking-[0.25em] text-gold-champagne mb-2">
            Our Journey
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl text-maroon">
            A Bridge Between Two Timeless Traditions
          </h2>
          <div className="gold-divider w-24 mx-auto mt-4" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              year: '1948',
              title: 'Born in Madras',
              desc: 'Founded in Chennai as a dedicated atelier crafting sacred temple harams, kemp rubies, and traditional South Indian bridal heirlooms.',
            },
            {
              year: '1978',
              title: 'Arrived in Ahmedabad',
              desc: 'Expanded to Gujarat, embracing the warmth of Ahmedabad and blending royal Kundan-Polki artistry with our signature Madras craftsmanship.',
            },
            {
              year: 'Today',
              title: 'Modern Heritage',
              desc: 'Serving three generations of families with BIS hallmarked gold, IGI certified solitaires, and bespoke bridal consultations.',
            },
          ].map((milestone) => (
            <div
              key={milestone.year}
              className="relative p-8 bg-white border border-gold/25 rounded-sm text-center hover:shadow-luxury transition"
            >
              <span className="font-display text-4xl text-gold font-semibold block mb-3">
                {milestone.year}
              </span>
              <h3 className="font-serif text-xl text-maroon mb-3">{milestone.title}</h3>
              <p className="text-sm text-stone-600 leading-relaxed">{milestone.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Categories */}
      <section className="bg-ivory-warm py-20 border-y border-gold/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-gold-champagne mb-2">
                Curated For You
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-maroon">
                Explore by Category
              </h2>
            </div>
            <Link
              to="/collections"
              className="text-xs uppercase tracking-[0.18em] text-maroon hover:text-gold-champagne font-medium inline-flex items-center gap-1.5"
            >
              View All Pieces <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.name}
                to={`/collections?category=${encodeURIComponent(cat.name)}`}
                className="group relative aspect-[4/3] overflow-hidden rounded-sm bg-maroon"
              >
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover opacity-80 group-hover:scale-105 group-hover:opacity-90 transition duration-700"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-maroon-dark/90 via-maroon/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-gold-light">
                    {cat.subtitle}
                  </p>
                  <h3 className="font-serif text-2xl text-ivory mt-1">{cat.name}</h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Creations */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs uppercase tracking-[0.25em] text-gold-champagne mb-2">
            Signature Pieces
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl text-maroon">
            Featured Creations
          </h2>
          <div className="gold-divider w-24 mx-auto mt-4" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="text-center mt-12">
          <Link
            to="/collections"
            className="inline-flex items-center gap-2 px-8 py-3.5 bg-maroon text-ivory text-xs uppercase tracking-[0.2em] rounded-sm hover:bg-maroon-light transition"
          >
            <span>View Complete Catalogue</span>
            <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      {/* Customer Reviews Section */}
      {reviews.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs uppercase tracking-[0.25em] text-gold-champagne mb-2">
              Google Verified Reviews
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-maroon">
              Words From Our Patrons
            </h2>
            <div className="flex items-center justify-center gap-1 text-gold mt-3">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star key={n} size={18} fill="currentColor" />
              ))}
              <span className="text-sm text-stone-600 ml-2 font-medium">5.0 Rating on Google</span>
            </div>
            <div className="gold-divider w-24 mx-auto mt-4" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="bg-white border border-gold/25 rounded-sm p-6 flex flex-col hover:shadow-luxury transition"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-0.5 text-gold">
                    {Array.from({ length: rev.rating || 5 }).map((_, i) => (
                      <Star key={i} size={14} fill="currentColor" />
                    ))}
                  </div>
                  <span className="text-[11px] text-stone-400">{rev.timeAgo}</span>
                </div>

                <p className="text-sm text-stone-700 leading-relaxed flex-1">
                  “{rev.text}”
                </p>

                {rev.ownerReply && (
                  <div className="mt-4 p-3 bg-ivory-warm border-l-2 border-gold text-xs text-stone-600">
                    <span className="font-semibold text-maroon block mb-0.5">
                      Response from the owner:
                    </span>
                    {rev.ownerReply}
                  </div>
                )}

                <div className="mt-4 pt-3 border-t border-ivory-dark flex items-center justify-between">
                  <div>
                    <p className="font-serif text-sm text-maroon font-medium">{rev.name}</p>
                    {rev.badge && (
                      <span className="text-[10px] uppercase tracking-wider text-gold-champagne">
                        {rev.badge}
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] uppercase tracking-wider text-emerald-royal font-medium">
                    Google Review
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-10">
            <a
              href={STORE_INFO.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-7 py-3 border border-maroon text-maroon hover:bg-maroon hover:text-ivory text-xs uppercase tracking-[0.18em] rounded-sm transition"
            >
              <span>Read more / Leave a review on Google</span>
              <ExternalLink size={14} />
            </a>
          </div>
        </section>
      )}

      {/* Ahmedabad Showroom CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-emerald-royal text-ivory rounded-sm overflow-hidden grid grid-cols-1 lg:grid-cols-2 border border-gold/30">
          <div className="p-10 sm:p-14 flex flex-col justify-center">
            <p className="text-xs uppercase tracking-[0.25em] text-gold mb-3">
              Private Viewing
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl leading-snug">
              Visit Our Flagship Showroom in Ahmedabad
            </h2>
            <p className="mt-4 text-ivory/80 text-sm leading-relaxed">
              Experience our bridal vault and South Indian temple heirlooms in person at 63 &amp; 64, Alpha Bazaar, Prahlad Nagar, Ahmedabad. Book a complimentary appointment with Maulik Mehta and our senior jewellery specialists.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/contact"
                className="btn-gold-shimmer px-7 py-3.5 rounded-sm text-maroon font-semibold text-xs uppercase tracking-[0.18em]"
              >
                Book Appointment
              </Link>
              <Link
                to="/heritage"
                className="px-7 py-3.5 rounded-sm border border-gold/50 text-ivory text-xs uppercase tracking-[0.18em] hover:bg-ivory/10 transition"
              >
                Read Our Story
              </Link>
            </div>
          </div>
          <div className="min-h-[280px] relative">
            <img
              src="https://images.unsplash.com/photo-1573408301185-9146fe634ad0?auto=format&fit=crop&w=900&q=80"
              alt="Luxury jewellery display"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
