import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function HeritagePage() {
  const milestones = [
    {
      year: '1948',
      location: 'Madras (Chennai)',
      title: 'The First Lamp Was Lit',
      text: 'In the historic lanes of Madras, our founder established Bharatnatyam Jewellers with a singular devotion: to preserve sacred South Indian temple goldsmithing—Nakshi sculpting, Kemp ruby setting, and hand-linked Kasu Malas.',
    },
    {
      year: '1965',
      location: 'Tamil Nadu',
      title: 'A Name Trusted by Generations',
      text: 'From classical Bharatanatyam dancers to royal wedding families, our heirloom oddiyanams and Lakshmi harams became synonymous with purity and timeless craftsmanship.',
    },
    {
      year: '1978',
      location: 'Ahmedabad, Gujarat',
      title: 'Bridging Two Heritage Capitals',
      text: 'Expanding our legacy to Gujarat, we opened our flagship showroom in Ahmedabad. Here, South Indian temple precision met the regal brilliance of Gujarati Kundan, Polki, and Jadtar.',
    },
    {
      year: 'Present Day',
      location: 'Prahlad Nagar, Ahmedabad',
      title: 'Heritage Reimagined for Today',
      text: 'Over 75 years later, led by Maulik Mehta at our Alpha Bazaar showroom in Prahlad Nagar, we carry forward the same promise: 100% BIS Hallmarked 22K gold, IGI certified diamonds, transparent pricing, and deeply personal service.',
    },
  ];

  return (
    <div>
      <section className="bg-maroon text-ivory py-24 px-4 text-center">
        <p className="text-xs uppercase tracking-[0.28em] text-gold mb-3">Since 1948</p>
        <h1 className="font-serif text-4xl sm:text-6xl max-w-3xl mx-auto leading-tight">
          Our Story: From Madras to Ahmedabad
        </h1>
        <p className="mt-6 text-ivory/80 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">
          Every ornament at Bharatnatyam Jewellers is a dialogue between two storied traditions—the sacred artistry of South India and the celebrated grace of Gujarat.
        </p>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-20 space-y-12">
        {milestones.map((m, idx) => (
          <div
            key={m.year}
            className={`grid grid-cols-1 md:grid-cols-12 gap-6 items-center p-8 bg-white border border-gold/25 rounded-sm ${
              idx % 2 === 1 ? 'md:text-right' : ''
            }`}
          >
            <div className={`md:col-span-4 ${idx % 2 === 1 ? 'md:order-2' : ''}`}>
              <span className="font-display text-5xl text-gold font-semibold block">
                {m.year}
              </span>
              <span className="text-xs uppercase tracking-[0.2em] text-stone-500 mt-1 block">
                {m.location}
              </span>
            </div>
            <div className={`md:col-span-8 ${idx % 2 === 1 ? 'md:order-1' : ''}`}>
              <h2 className="font-serif text-2xl text-maroon mb-3">{m.title}</h2>
              <p className="text-stone-600 text-sm sm:text-base leading-relaxed">{m.text}</p>
            </div>
          </div>
        ))}
      </section>

      <section className="max-w-4xl mx-auto px-4 pb-10 text-center">
        <h2 className="font-serif text-3xl text-maroon mb-4">Experience Our Craftsmanship</h2>
        <p className="text-sm text-stone-600 mb-8">
          Explore our curated collections online or book a private consultation at our Ahmedabad showroom.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link
            to="/collections"
            className="btn-gold-shimmer px-8 py-3.5 rounded-sm text-maroon font-semibold text-xs uppercase tracking-[0.18em] inline-flex items-center gap-2"
          >
            Explore Collections <ArrowRight size={15} />
          </Link>
          <Link
            to="/contact"
            className="px-8 py-3.5 rounded-sm bg-maroon text-ivory text-xs uppercase tracking-[0.18em] hover:bg-maroon-light transition"
          >
            Visit Ahmedabad Showroom
          </Link>
        </div>
      </section>
    </div>
  );
}
