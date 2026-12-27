import { useState } from 'react';
import { X, CheckCircle2, Send } from 'lucide-react';

export default function InquiryModal({ product, onClose }) {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    message: product
      ? `Namaste, I would like to inquire about "${product.name}" (SKU: ${product.sku}). Please share details regarding customization, weight options, or private viewing at your Ahmedabad showroom.`
      : '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          productId: product?.id || null,
          productName: product?.name || 'General Inquiry',
          productSku: product?.sku || 'GENERAL',
          productImage: product?.images?.[0] || null,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Could not submit inquiry');
      }
      setSubmitted(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-xs" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-ivory rounded-sm shadow-2xl border border-gold/30 overflow-hidden">
        <div className="bg-maroon text-ivory px-6 py-4 flex items-center justify-between">
          <div>
            <h3 className="font-serif text-lg">Inquire About This Piece</h3>
            {product && (
              <p className="text-xs text-gold-light mt-0.5">
                {product.name} &bull; SKU: {product.sku}
              </p>
            )}
          </div>
          <button onClick={onClose} className="text-ivory/80 hover:text-gold transition">
            <X size={20} />
          </button>
        </div>

        {submitted ? (
          <div className="p-8 text-center">
            <CheckCircle2 className="text-emerald-royal mx-auto mb-3" size={44} />
            <h4 className="font-serif text-xl text-maroon mb-2">Inquiry Received</h4>
            <p className="text-sm text-stone-600 mb-6">
              Thank you, {form.name}. Our jewellery concierge at the Ahmedabad showroom will contact you shortly on {form.phone}.
            </p>
            <button
              onClick={onClose}
              className="px-6 py-2.5 bg-maroon text-ivory text-xs uppercase tracking-widest rounded-sm hover:bg-maroon-light transition"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-sm">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs uppercase tracking-wider text-stone-600 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g., Priya Deshmukh"
                className="w-full px-3.5 py-2.5 bg-white border border-stone-300 rounded-sm text-sm focus:outline-none focus:border-gold"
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
                  placeholder="+91 98250 00000"
                  className="w-full px-3.5 py-2.5 bg-white border border-stone-300 rounded-sm text-sm focus:outline-none focus:border-gold"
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
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 bg-white border border-stone-300 rounded-sm text-sm focus:outline-none focus:border-gold"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-stone-600 mb-1">
                Message / Customization Request *
              </label>
              <textarea
                required
                rows={4}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-white border border-stone-300 rounded-sm text-sm focus:outline-none focus:border-gold"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full btn-gold-shimmer text-maroon font-semibold text-xs uppercase tracking-[0.16em] py-3 rounded-sm flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <Send size={15} />
              <span>{submitting ? 'Sending...' : 'Send Inquiry to Concierge'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
