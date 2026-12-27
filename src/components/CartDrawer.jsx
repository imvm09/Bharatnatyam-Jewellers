import { Link } from 'react-router-dom';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { formatINR } from '../lib/format.js';

export default function CartDrawer() {
  const { items, isOpen, setIsOpen, updateQuantity, removeItem, subtotal } = useCart();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-xs"
        onClick={() => setIsOpen(false)}
      />

      {/* Drawer */}
      <div className="relative w-full max-w-md bg-ivory h-full shadow-2xl flex flex-col">
        <div className="px-6 py-5 border-b border-gold/25 flex items-center justify-between bg-ivory-warm">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="text-maroon" size={20} />
            <h2 className="font-serif text-xl text-maroon">Your Jewellery Bag</h2>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="p-1.5 text-stone-500 hover:text-maroon transition"
            aria-label="Close cart"
          >
            <X size={22} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-full bg-gold-pale flex items-center justify-center mb-4">
                <ShoppingBag className="text-gold-champagne" size={28} />
              </div>
              <p className="font-serif text-lg text-maroon mb-1">Your bag is empty</p>
              <p className="text-sm text-stone-500 mb-6 max-w-xs">
                Discover heirloom temple jewellery, bridal polki sets, and certified diamonds.
              </p>
              <Link
                to="/collections"
                onClick={() => setIsOpen(false)}
                className="px-6 py-2.5 bg-maroon text-ivory text-xs uppercase tracking-widest rounded-sm hover:bg-maroon-light transition"
              >
                Explore Collections
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex gap-4 p-3 bg-white border border-gold/20 rounded-sm"
              >
                <img
                  src={item.image || 'https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?auto=format&fit=crop&w=300&q=80'}
                  alt={item.name}
                  className="w-20 h-20 object-cover rounded-sm border border-ivory-dark"
                />
                <div className="flex-1 min-w-0">
                  <Link
                    to={`/product/${item.id}`}
                    onClick={() => setIsOpen(false)}
                    className="font-serif text-sm text-maroon font-medium hover:text-gold-champagne line-clamp-1"
                  >
                    {item.name}
                  </Link>
                  <p className="text-[11px] text-stone-500 mt-0.5">SKU: {item.sku}</p>
                  <p className="text-sm font-semibold text-stone-900 mt-1">
                    {formatINR(item.price)}
                  </p>

                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center border border-stone-200 rounded-sm">
                      <button
                        onClick={() => updateQuantity(item.id, -1)}
                        className="p-1 hover:bg-ivory-warm text-stone-600"
                        aria-label="Decrease quantity"
                      >
                        <Minus size={13} />
                      </button>
                      <span className="px-2.5 text-xs font-medium">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, 1)}
                        className="p-1 hover:bg-ivory-warm text-stone-600"
                        aria-label="Increase quantity"
                      >
                        <Plus size={13} />
                      </button>
                    </div>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-stone-400 hover:text-red-700 transition"
                      aria-label="Remove item"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 border-t border-gold/25 bg-ivory-warm space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-stone-600">Subtotal (incl. GST)</span>
              <span className="font-serif text-xl text-maroon font-semibold">
                {formatINR(subtotal)}
              </span>
            </div>
            <p className="text-[11px] text-stone-500">
              Complimentary insured shipping across India or private pickup at our Ahmedabad showroom.
            </p>
            <Link
              to="/checkout"
              onClick={() => setIsOpen(false)}
              className="w-full btn-gold-shimmer text-maroon font-semibold text-xs uppercase tracking-[0.16em] py-3.5 rounded-sm flex items-center justify-center gap-2"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
