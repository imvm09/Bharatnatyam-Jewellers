import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, CreditCard, Store, ShieldCheck, ArrowLeft, AlertCircle } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { formatINR } from '../lib/format.js';

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [paymentChannel, setPaymentChannel] = useState('UPI / Card / NetBanking');
  const [form, setForm] = useState({
    customerName: '',
    phone: '',
    email: '',
    address: '',
    city: 'Ahmedabad',
    state: 'Gujarat',
    pincode: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');

  const handleCheckout = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    const cartPayload = items.map((i) => ({ id: i.id, quantity: i.quantity }));

    try {
      // Pay at Ahmedabad Store / Book Appointment (clearly Pending, never Paid)
      if (paymentMethod === 'store') {
        const res = await fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...form,
            items: cartPayload,
            paymentMethod: 'store',
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Could not create store reservation.');
        setOrder(data);
        clearCart();
        return;
      }

      // Online payment via real Razorpay Checkout
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        throw new Error('Could not load Razorpay Checkout. Please check your internet connection and retry.');
      }

      const createRes = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          items: cartPayload,
          paymentChannel,
        }),
      });
      const orderData = await createRes.json();
      if (!createRes.ok) {
        throw new Error(orderData.error || 'Could not initialize payment order.');
      }

      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'Bharatnatyam Jewellers',
        description: `Order ${orderData.orderId}`,
        order_id: orderData.razorpayOrderId,
        prefill: {
          name: form.customerName,
          email: form.email,
          contact: form.phone,
        },
        theme: { color: '#4A0E17' },
        handler: async (response) => {
          try {
            const verifyRes = await fetch('/api/payments/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                orderId: orderData.orderId,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            const verifyData = await verifyRes.json();
            if (!verifyRes.ok || !verifyData.verified) {
              setError(verifyData.error || 'Payment verification failed. Please contact support.');
              return;
            }
            setOrder(verifyData.order);
            clearCart();
          } catch {
            setError('Could not verify payment with our server. Your order remains Pending until verified.');
          } finally {
            setSubmitting(false);
          }
        },
        modal: {
          ondismiss: () => {
            setError('Payment was cancelled before completion. Your order is still Pending — you can retry below.');
            setSubmitting(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (resp) => {
        setError(
          `Payment failed: ${resp.error?.description || 'Transaction declined'}. Your order is not paid — please try again.`
        );
        setSubmitting(false);
      });
      rzp.open();
      return;
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  if (order) {
    const isPaid = order.paymentStatus === 'Paid';
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <CheckCircle2 className="text-emerald-royal mx-auto mb-4" size={56} />
        <p className="text-xs uppercase tracking-[0.25em] text-gold-champagne">
          {isPaid ? 'Payment Verified & Order Confirmed' : 'Store Appointment Reserved'}
        </p>
        <h1 className="font-serif text-4xl text-maroon mt-2">Thank You, {order.customerName}</h1>
        <p className="text-sm text-stone-600 mt-4">
          {isPaid
            ? <>Your payment has been verified and order <strong>{order.id}</strong> is now being processed.</>
            : <>Your appointment reservation <strong>{order.id}</strong> is saved with status <strong>Pending (Pay at Store)</strong>. We look forward to welcoming you at our Prahlad Nagar showroom.</>}
        </p>

        <div className="mt-8 bg-white border border-gold/25 rounded-sm p-6 text-left space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-stone-500">Order Reference</span>
            <span className="font-semibold text-maroon">{order.id}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-stone-500">Payment Method</span>
            <span>{order.paymentMethod}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-stone-500">Payment Status</span>
            <span className={`font-semibold ${isPaid ? 'text-emerald-royal' : 'text-amber-700'}`}>
              {order.paymentStatus}
            </span>
          </div>
          {order.razorpayPaymentId && (
            <div className="flex justify-between">
              <span className="text-stone-500">Razorpay Payment ID</span>
              <span className="font-mono text-xs">{order.razorpayPaymentId}</span>
            </div>
          )}
          <div className="flex justify-between pt-2 border-t border-ivory-dark font-semibold text-maroon">
            <span>Total Amount</span>
            <span>{formatINR(order.totalAmount)}</span>
          </div>
        </div>

        <Link
          to="/collections"
          className="inline-block mt-8 px-8 py-3 bg-maroon text-ivory text-xs uppercase tracking-widest rounded-sm hover:bg-maroon-light transition"
        >
          Continue Browsing
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <h1 className="font-serif text-3xl text-maroon mb-3">Your Jewellery Bag Is Empty</h1>
        <p className="text-sm text-stone-500 mb-6">Add a creation from our collections to proceed to checkout.</p>
        <Link to="/collections" className="px-6 py-3 bg-maroon text-ivory text-xs uppercase tracking-widest rounded-sm">
          Explore Collections
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Link to="/collections" className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-stone-500 hover:text-maroon mb-6">
        <ArrowLeft size={14} /> Continue Shopping
      </Link>
      <h1 className="font-serif text-3xl sm:text-4xl text-maroon mb-8">Secure Checkout</h1>

      <form onSubmit={handleCheckout} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-gold/25 rounded-sm p-6 space-y-4">
            <h2 className="font-serif text-xl text-maroon">Shipping Details (India)</h2>
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-sm flex items-start gap-2">
                <AlertCircle size={15} className="shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-stone-600 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={form.customerName}
                  onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-ivory border border-stone-300 rounded-sm text-sm focus:outline-none focus:border-gold"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-stone-600 mb-1">Phone / WhatsApp *</label>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 99985 98127"
                  className="w-full px-3.5 py-2.5 bg-ivory border border-stone-300 rounded-sm text-sm focus:outline-none focus:border-gold"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-stone-600 mb-1">Email Address</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-ivory border border-stone-300 rounded-sm text-sm focus:outline-none focus:border-gold"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-stone-600 mb-1">Street Address / Society *</label>
              <input
                type="text"
                required
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="House/Flat No., Landmark, Area"
                className="w-full px-3.5 py-2.5 bg-ivory border border-stone-300 rounded-sm text-sm focus:outline-none focus:border-gold"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-stone-600 mb-1">City *</label>
                <input
                  type="text"
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-ivory border border-stone-300 rounded-sm text-sm focus:outline-none focus:border-gold"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-stone-600 mb-1">State *</label>
                <input
                  type="text"
                  required
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-ivory border border-stone-300 rounded-sm text-sm focus:outline-none focus:border-gold"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-stone-600 mb-1">Pincode *</label>
                <input
                  type="text"
                  required
                  pattern="[0-9]{6}"
                  maxLength={6}
                  value={form.pincode}
                  onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                  placeholder="380015"
                  className="w-full px-3.5 py-2.5 bg-ivory border border-stone-300 rounded-sm text-sm focus:outline-none focus:border-gold"
                />
              </div>
            </div>
          </div>

          <div className="bg-white border border-gold/25 rounded-sm p-6 space-y-4">
            <h2 className="font-serif text-xl text-maroon">Payment Method</h2>

            <label
              className={`flex items-start gap-3 p-4 border rounded-sm cursor-pointer transition ${
                paymentMethod === 'razorpay' ? 'border-gold bg-gold-pale/30' : 'border-stone-200'
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                value="razorpay"
                checked={paymentMethod === 'razorpay'}
                onChange={() => setPaymentMethod('razorpay')}
                className="mt-1 accent-maroon"
              />
              <div className="flex-1">
                <div className="flex items-center gap-2 font-medium text-maroon text-sm">
                  <CreditCard size={16} />
                  <span>Pay Online via Razorpay (UPI / Card / Net Banking)</span>
                </div>
                <p className="text-xs text-stone-500 mt-1">
                  Opens the official Razorpay Checkout modal. Your order is marked Paid only after server-side signature verification.
                </p>
                {paymentMethod === 'razorpay' && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {['UPI', 'Credit/Debit Card', 'Net Banking'].map((ch) => (
                      <button
                        type="button"
                        key={ch}
                        onClick={() => setPaymentChannel(ch)}
                        className={`text-[11px] px-3 py-1 rounded-full border ${
                          paymentChannel === ch
                            ? 'bg-maroon text-ivory border-maroon'
                            : 'bg-white text-stone-600 border-stone-300'
                        }`}
                      >
                        {ch}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </label>

            <label
              className={`flex items-start gap-3 p-4 border rounded-sm cursor-pointer transition ${
                paymentMethod === 'store' ? 'border-gold bg-gold-pale/30' : 'border-stone-200'
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                value="store"
                checked={paymentMethod === 'store'}
                onChange={() => setPaymentMethod('store')}
                className="mt-1 accent-maroon"
              />
              <div>
                <div className="flex items-center gap-2 font-medium text-maroon text-sm">
                  <Store size={16} />
                  <span>Book Appointment / Pay at Ahmedabad Store (Pending)</span>
                </div>
                <p className="text-xs text-stone-500 mt-1">
                  Reserve your pieces online (status: Pending / Pay at Store) and complete payment at Alpha Bazaar, Prahlad Nagar, Ahmedabad.
                </p>
              </div>
            </label>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="bg-ivory-warm border border-gold/30 rounded-sm p-6 sticky top-28 space-y-4">
            <h2 className="font-serif text-xl text-maroon">Order Summary</h2>
            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.id} className="flex gap-3 text-sm pb-3 border-b border-ivory-dark">
                  <img src={item.image} alt={item.name} className="w-14 h-14 object-cover rounded-sm" />
                  <div className="flex-1 min-w-0">
                    <p className="font-serif text-maroon truncate">{item.name}</p>
                    <p className="text-[11px] text-stone-500">Qty: {item.quantity} &bull; {item.sku}</p>
                    <p className="font-medium mt-0.5">{formatINR(item.price * item.quantity)}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-sm pt-2">
              <div className="flex justify-between">
                <span className="text-stone-600">Subtotal (incl. GST)</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-600">Insured Shipping</span>
                <span className="text-emerald-royal font-medium">Complimentary</span>
              </div>
              <div className="flex justify-between pt-3 border-t border-gold/30 font-serif text-xl text-maroon font-semibold">
                <span>Total</span>
                <span>{formatINR(subtotal)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full btn-gold-shimmer py-4 rounded-sm text-maroon font-semibold text-xs uppercase tracking-[0.18em] flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <ShieldCheck size={16} />
              <span>
                {submitting
                  ? 'Opening Secure Checkout...'
                  : paymentMethod === 'store'
                  ? 'Confirm Store Reservation (Pending)'
                  : `Pay ${formatINR(subtotal)} with Razorpay`}
              </span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
