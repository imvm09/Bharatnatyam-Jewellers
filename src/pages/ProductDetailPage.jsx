import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ShoppingBag,
  MessageSquareText,
  ShieldCheck,
  Award,
  Truck,
  CheckCircle2,
} from 'lucide-react';
import { formatINR } from '../lib/format.js';
import { useCart } from '../context/CartContext.jsx';
import InquiryModal from '../components/InquiryModal.jsx';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const [product, setProduct] = useState(null);
  const [activeImage, setActiveImage] = useState(0);
  const [showInquiry, setShowInquiry] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/products/${id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        setProduct(data);
        setActiveImage(0);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-stone-500">
        Loading heirloom details...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="font-serif text-3xl text-maroon mb-4">Product Not Found</h1>
        <Link to="/collections" className="text-sm text-gold-champagne underline">
          Return to Collections
        </Link>
      </div>
    );
  }

  const isOutOfStock = product.stockStatus === 'Out of Stock' || product.stockStatus === 'Sold Out';
  const images = product.images?.length
    ? product.images
    : ['https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?auto=format&fit=crop&w=900&q=80'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link
        to="/collections"
        className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-stone-500 hover:text-maroon mb-8 transition"
      >
        <ArrowLeft size={14} /> Back to Collections
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Image Gallery with Zoom on Hover */}
        <div className="space-y-4">
          <div className="aspect-square overflow-hidden bg-ivory-warm border border-gold/25 rounded-sm group cursor-zoom-in">
            <img
              src={images[activeImage]}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-125 transition duration-700 ease-out"
            />
          </div>
          {images.length > 1 && (
            <div className="flex gap-3">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(idx)}
                  className={`w-20 h-20 overflow-hidden rounded-sm border-2 transition ${
                    activeImage === idx ? 'border-gold' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt={`${product.name} ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-gold-champagne font-medium">
            {product.category} &bull; {product.occasion}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-maroon mt-2">
            {product.name}
          </h1>
          <div className="flex flex-wrap items-center gap-3 mt-3 text-xs text-stone-500">
            <span>SKU: <strong className="text-stone-800">{product.sku}</strong></span>
            <span>&bull;</span>
            <span
              className={`inline-flex items-center gap-1 font-medium ${
                isOutOfStock ? 'text-red-700' : 'text-emerald-royal'
              }`}
            >
              <CheckCircle2 size={13} /> {product.stockStatus}
            </span>
          </div>

          <div className="mt-6 pb-6 border-b border-gold/25">
            <p className="font-serif text-3xl sm:text-4xl text-stone-900 font-semibold">
              {formatINR(product.price)}
            </p>
            <p className="text-xs text-stone-500 mt-1">Inclusive of 3% GST &amp; BIS Hallmarking</p>
          </div>

          {/* Transparent Price Breakdown */}
          <div className="mt-6 bg-ivory-warm border border-gold/25 rounded-sm p-5">
            <h3 className="text-xs uppercase tracking-widest text-maroon font-semibold mb-3">
              Transparent Price Breakdown
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-stone-600">Purity</span>
                <span className="font-medium text-stone-900">{product.purity}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-600">Gross Weight</span>
                <span className="font-medium text-stone-900">{product.weightGrams} grams</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-600">Metal / Stone Value</span>
                <span>{formatINR(product.goldValue)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-600">Artisan Making Charges</span>
                <span>{formatINR(product.makingCharges)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-600">GST (3%)</span>
                <span>{formatINR(product.gstAmount)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-gold/30 font-semibold text-maroon">
                <span>Total Payable</span>
                <span>{formatINR(product.price)}</span>
              </div>
            </div>
          </div>

          <p className="mt-6 text-sm text-stone-700 leading-relaxed">{product.description}</p>

          {/* Dual Action Buttons */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              disabled={isOutOfStock}
              onClick={() => {
                addItem(product, 1);
                navigate('/checkout');
              }}
              className="btn-gold-shimmer text-maroon font-semibold text-xs uppercase tracking-[0.16em] py-4 rounded-sm flex items-center justify-center gap-2 disabled:opacity-40"
            >
              <ShoppingBag size={16} />
              <span>{isOutOfStock ? 'Out of Stock' : 'Buy Now / Add to Bag'}</span>
            </button>

            <button
              onClick={() => setShowInquiry(true)}
              className="bg-maroon text-ivory hover:bg-maroon-light font-medium text-xs uppercase tracking-[0.16em] py-4 rounded-sm flex items-center justify-center gap-2 transition"
            >
              <MessageSquareText size={16} className="text-gold" />
              <span>Inquire About This Product</span>
            </button>
          </div>

          <div className="mt-8 grid grid-cols-3 gap-4 pt-6 border-t border-ivory-dark text-center text-[11px] text-stone-600">
            <div className="flex flex-col items-center gap-1.5">
              <ShieldCheck size={18} className="text-maroon" />
              <span>BIS Hallmarked</span>
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <Award size={18} className="text-maroon" />
              <span>Certified Authenticity</span>
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <Truck size={18} className="text-maroon" />
              <span>Insured Delivery</span>
            </div>
          </div>
        </div>
      </div>

      {showInquiry && (
        <InquiryModal product={product} onClose={() => setShowInquiry(false)} />
      )}
    </div>
  );
}
