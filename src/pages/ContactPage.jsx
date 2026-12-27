import { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2, MessageCircle, Youtube, ExternalLink } from 'lucide-react';
import { STORE_INFO, getWhatsAppLink } from '../lib/format.js';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', phone: '', email: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          productName: 'Store Appointment / Contact Form',
          productSku: 'APPT-AMD',
        }),
      });
      if (res.ok) {
        setSubmitted(true);
        setForm({ name: '', phone: '', email: '', message: '' });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="text-center max-w-2xl mx-auto mb-14">
        <p className="text-xs uppercase tracking-[0.25em] text-gold-champagne mb-2">
          Visit Us
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl text-maroon">
          Ahmedabad Showroom &amp; Concierge
        </h1>
        <p className="text-sm text-stone-600 mt-3">
          Book a private bridal viewing, request bespoke customization, or speak with our jewellery specialists.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Store Details + Map Placeholder */}
        <div className="space-y-6">
          <div className="bg-white border border-gold/25 rounded-sm p-8 space-y-5">
            <h2 className="font-serif text-2xl text-maroon">Showroom Details</h2>
            <div className="space-y-4 text-sm text-stone-700">
              <div className="flex items-start gap-3">
                <MapPin className="text-gold-champagne shrink-0 mt-0.5" size={18} />
                <div>
                  <p className="font-medium text-maroon">Flagship Address (Owner: {STORE_INFO.owner})</p>
                  <p>{STORE_INFO.address}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="text-gold-champagne shrink-0 mt-0.5" size={18} />
                <div>
                  <p className="font-medium text-maroon">Store Hours</p>
                  <p>{STORE_INFO.hours}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="text-gold-champagne shrink-0 mt-0.5" size={18} />
                <div>
                  <p className="font-medium text-maroon">Telephone / WhatsApp</p>
                  <a href={`tel:${STORE_INFO.phoneHref}`} className="hover:text-gold-champagne">{STORE_INFO.phone}</a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="text-gold-champagne shrink-0 mt-0.5" size={18} />
                <div>
                  <p className="font-medium text-maroon">Email</p>
                  <a href={`mailto:${STORE_INFO.email}`} className="hover:text-gold-champagne">{STORE_INFO.email}</a>
                </div>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <a
                href={getWhatsAppLink('Namaste Bharatnatyam Jewellers, I would like to book an appointment at your Ahmedabad showroom.')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 bg-emerald-royal text-ivory text-xs uppercase tracking-widest rounded-sm hover:bg-emerald-light transition"
              >
                <MessageCircle size={16} className="text-gold" />
                Chat on WhatsApp
              </a>
              <a
                href={STORE_INFO.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 border border-gold/50 text-maroon text-xs uppercase tracking-widest rounded-sm hover:bg-gold-pale/40 transition"
              >
                <Youtube size={16} className="text-red-700" />
                YouTube Channel
              </a>
              <a
                href={STORE_INFO.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 border border-gold/50 text-maroon text-xs uppercase tracking-widest rounded-sm hover:bg-gold-pale/40 transition"
              >
                <ExternalLink size={15} />
                Google Maps &amp; Reviews
              </a>
            </div>
          </div>

          {/* Embedded Map for Alpha Bazaar, Venus Atlantis, Prahlad Nagar, Ahmedabad */}
          <div className="h-64 bg-ivory-warm border border-gold/25 rounded-sm overflow-hidden">
            <iframe
              title="Bharatnatyam Jewellers - Alpha Bazaar, Prahlad Nagar, Ahmedabad"
              src="https://www.openstreetmap.org/export/embed.html?bbox=72.500%2C23.005%2C72.520%2C23.020&layer=mapnik&marker=23.0125%2C72.5100"
              className="w-full h-full border-0 grayscale-[20%]"
              loading="lazy"
            />
          </div>
        </div>

        {/* Contact / Appointment Form */}
        <div className="bg-white border border-gold/25 rounded-sm p-8">
          <h2 className="font-serif text-2xl text-maroon mb-2">
            Book an Appointment / Send a Message
          </h2>
          <p className="text-xs text-stone-500 mb-6">
            Our team replies promptly during showroom hours.
          </p>

          {submitted ? (
            <div className="py-12 text-center">
              <CheckCircle2 className="text-emerald-royal mx-auto mb-3" size={44} />
              <h3 className="font-serif text-2xl text-maroon mb-2">Thank You!</h3>
              <p className="text-sm text-stone-600 mb-6">
                Your appointment request has been received. Our concierge will call you shortly to confirm your visit.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="px-6 py-2.5 bg-maroon text-ivory text-xs uppercase tracking-widest rounded-sm"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-stone-600 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-ivory border border-stone-300 rounded-sm text-sm focus:outline-none focus:border-gold"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-stone-600 mb-1">
                    Phone / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-ivory border border-stone-300 rounded-sm text-sm focus:outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-stone-600 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-ivory border border-stone-300 rounded-sm text-sm focus:outline-none focus:border-gold"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-stone-600 mb-1">
                  Preferred Date / Message *
                </label>
                <textarea
                  required
                  rows={5}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Tell us what pieces you'd like to view or your preferred appointment time..."
                  className="w-full px-3.5 py-2.5 bg-ivory border border-stone-300 rounded-sm text-sm focus:outline-none focus:border-gold"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full btn-gold-shimmer py-3.5 rounded-sm text-maroon font-semibold text-xs uppercase tracking-[0.18em] flex items-center justify-center gap-2"
              >
                <Send size={15} />
                <span>{submitting ? 'Submitting...' : 'Submit Request'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
