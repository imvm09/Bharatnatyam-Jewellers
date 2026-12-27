import { useEffect, useState, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import ProductCard from '../components/ProductCard.jsx';
import { formatINR } from '../lib/format.js';

const CATEGORIES = ['All', 'Bridal Jewellery', 'Temple Jewellery', 'Gold', 'Diamond', 'Antique/Heritage', 'Daily Wear'];
const METALS = ['All', 'Gold', 'Diamond', 'Rose Gold', 'Silver'];
const OCCASIONS = ['All', 'Bridal', 'Festive', 'Daily'];

export default function CollectionsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [metalType, setMetalType] = useState('All');
  const [occasion, setOccasion] = useState('All');
  const [maxPrice, setMaxPrice] = useState(1000000);
  const [sort, setSort] = useState('newest');
  const [search, setSearch] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat) setCategory(paramCat);
  }, [searchParams]);

  useEffect(() => {
    setLoading(true);
    fetch('/api/products')
      .then((r) => r.json())
      .then((data) => setProducts(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    let list = [...products];
    if (category !== 'All') list = list.filter((p) => p.category === category);
    if (metalType !== 'All') list = list.filter((p) => p.metalType === metalType);
    if (occasion !== 'All') list = list.filter((p) => p.occasion === occasion);
    list = list.filter((p) => p.price <= maxPrice);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }
    if (sort === 'price_asc') list.sort((a, b) => a.price - b.price);
    else if (sort === 'price_desc') list.sort((a, b) => b.price - a.price);
    else list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return list;
  }, [products, category, metalType, occasion, maxPrice, sort, search]);

  const suggestions = useMemo(() => {
    if (!search.trim()) return [];
    const q = search.toLowerCase();
    return products
      .filter((p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q))
      .slice(0, 5);
  }, [products, search]);

  const resetFilters = () => {
    setCategory('All');
    setMetalType('All');
    setOccasion('All');
    setMaxPrice(1000000);
    setSearch('');
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-10">
        <p className="text-xs uppercase tracking-[0.25em] text-gold-champagne mb-2">
          Bharatnatyam Jewellers
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl text-maroon">
          Our Collections
        </h1>
        <p className="text-sm text-stone-600 mt-3">
          Discover BIS Hallmarked 22K gold, South Indian temple harams, bridal polki sets, and IGI certified diamonds.
        </p>
      </div>

      {/* Search & Sort Bar */}
      <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between mb-6 bg-white p-4 border border-gold/25 rounded-sm">
        <div className="relative flex-1 max-w-lg">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
          <input
            type="text"
            value={search}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 180)}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by jewellery name, SKU, or category..."
            className="w-full pl-10 pr-9 py-2.5 bg-ivory border border-stone-200 rounded-sm text-sm focus:outline-none focus:border-gold"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-maroon"
            >
              <X size={15} />
            </button>
          )}
          {/* Live suggestions */}
          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-gold/30 shadow-xl rounded-sm z-20 overflow-hidden">
              {suggestions.map((item) => (
                <Link
                  key={item.id}
                  to={`/product/${item.id}`}
                  className="flex items-center gap-3 p-2.5 hover:bg-ivory-warm transition border-b border-ivory-dark last:border-0"
                >
                  <img
                    src={item.images?.[0]}
                    alt={item.name}
                    className="w-10 h-10 object-cover rounded-sm"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-serif text-maroon truncate">{item.name}</p>
                    <p className="text-[11px] text-stone-500">{item.sku} &bull; {formatINR(item.price)}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-stone-500 whitespace-nowrap">
            {filtered.length} {filtered.length === 1 ? 'piece' : 'pieces'}
          </span>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="px-3 py-2.5 bg-ivory border border-stone-200 rounded-sm text-xs uppercase tracking-wider text-stone-700 focus:outline-none focus:border-gold"
          >
            <option value="newest">Sort: Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-ivory-warm p-5 border border-gold/20 rounded-sm mb-10">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-maroon font-semibold">
            <SlidersHorizontal size={14} />
            <span>Refine Your Search</span>
          </div>
          <button
            onClick={resetFilters}
            className="text-xs text-stone-500 hover:text-maroon underline"
          >
            Reset All
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-stone-600 mb-1.5">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-stone-200 rounded-sm text-sm focus:outline-none focus:border-gold"
            >
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-wider text-stone-600 mb-1.5">
              Metal Type
            </label>
            <select
              value={metalType}
              onChange={(e) => setMetalType(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-stone-200 rounded-sm text-sm focus:outline-none focus:border-gold"
            >
              {METALS.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-wider text-stone-600 mb-1.5">
              Occasion
            </label>
            <select
              value={occasion}
              onChange={(e) => setOccasion(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-stone-200 rounded-sm text-sm focus:outline-none focus:border-gold"
            >
              {OCCASIONS.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-wider text-stone-600 mb-1.5">
              Max Price: <span className="font-semibold text-maroon">{formatINR(maxPrice)}</span>
            </label>
            <input
              type="range"
              min={25000}
              max={1000000}
              step={25000}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-maroon mt-2"
            />
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-96 bg-ivory-warm animate-pulse rounded-sm" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 bg-white border border-gold/20 rounded-sm">
          <p className="font-serif text-xl text-maroon mb-2">No pieces match your filters</p>
          <p className="text-sm text-stone-500 mb-5">Try adjusting your price range or category.</p>
          <button
            onClick={resetFilters}
            className="px-6 py-2.5 bg-maroon text-ivory text-xs uppercase tracking-widest rounded-sm"
          >
            Show All Jewellery
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
