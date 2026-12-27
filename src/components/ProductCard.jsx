import { Link } from 'react-router-dom';
import { ShoppingBag, Sparkles } from 'lucide-react';
import { formatINR } from '../lib/format.js';
import { useCart } from '../context/CartContext.jsx';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const isOutOfStock = product.stockStatus === 'Out of Stock' || product.stockStatus === 'Sold Out';

  return (
    <div className="group bg-white border border-gold/20 rounded-sm overflow-hidden hover:shadow-luxury hover:border-gold/50 transition duration-300 flex flex-col">
      <Link to={`/product/${product.id}`} className="relative aspect-[4/5] overflow-hidden bg-ivory-warm">
        <img
          src={product.images?.[0] || 'https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?auto=format&fit=crop&w=800&q=80'}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-700"
          loading="lazy"
        />
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.isNew && (
            <span className="bg-maroon text-ivory text-[10px] uppercase tracking-widest px-2.5 py-1 flex items-center gap-1">
              <Sparkles size={10} className="text-gold" /> New
            </span>
          )}
          {isOutOfStock && (
            <span className="bg-stone-900/85 text-ivory text-[10px] uppercase tracking-widest px-2.5 py-1">
              {product.stockStatus}
            </span>
          )}
        </div>
      </Link>

      <div className="p-4 flex-1 flex flex-col">
        <p className="text-[10px] uppercase tracking-[0.2em] text-gold-champagne font-medium">
          {product.category}
        </p>
        <Link
          to={`/product/${product.id}`}
          className="font-serif text-base text-maroon mt-1 group-hover:text-maroon-light transition line-clamp-1"
        >
          {product.name}
        </Link>
        <p className="text-xs text-stone-500 mt-1 line-clamp-1">
          {product.purity} &bull; {product.weightGrams}g
        </p>

        <div className="mt-auto pt-3 flex items-center justify-between border-t border-ivory-dark/70">
          <span className="font-semibold text-stone-900">{formatINR(product.price)}</span>
          <button
            disabled={isOutOfStock}
            onClick={() => addItem(product, 1)}
            className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider font-medium text-maroon hover:text-gold-champagne disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            <ShoppingBag size={14} />
            <span>{isOutOfStock ? 'Unavailable' : 'Add'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
