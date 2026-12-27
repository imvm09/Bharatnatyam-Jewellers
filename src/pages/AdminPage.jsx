import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Lock,
  Package,
  MessageSquareText,
  ShoppingBag,
  Plus,
  Trash2,
  Edit3,
  LogOut,
  Upload,
  Phone,
  Mail,
  MessageCircle,
  ExternalLink,
  X,
} from 'lucide-react';
import { formatINR, formatDate } from '../lib/format.js';

const EMPTY_PRODUCT = {
  name: '',
  sku: '',
  category: 'Gold',
  metalType: 'Gold',
  purity: '22K BIS Hallmarked Gold',
  weightGrams: '',
  occasion: 'Festive',
  price: '',
  stockStatus: 'In Stock',
  stockCount: 1,
  featured: false,
  description: '',
  images: [],
};

export default function AdminPage() {
  const [token, setToken] = useState(() => localStorage.getItem('bj_admin_token') || '');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [tab, setTab] = useState('products');

  const [products, setProducts] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [orders, setOrders] = useState([]);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [uploading, setUploading] = useState(false);

  const authHeaders = () => ({
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  });

  const loadAll = async () => {
    const [pRes, iRes, oRes] = await Promise.all([
      fetch('/api/products'),
      fetch('/api/inquiries', { headers: { Authorization: `Bearer ${token}` } }),
      fetch('/api/orders', { headers: { Authorization: `Bearer ${token}` } }),
    ]);
    if (iRes.status === 401) {
      setToken('');
      localStorage.removeItem('bj_admin_token');
      return;
    }
    setProducts(await pRes.json());
    setInquiries(await iRes.json());
    setOrders(await oRes.json());
  };

  useEffect(() => {
    if (token) loadAll();
  }, [token]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    if (!res.ok) {
      setAuthError('Incorrect password. Default demo password: bharatnatyam1948');
      return;
    }
    const data = await res.json();
    localStorage.setItem('bj_admin_token', data.token);
    setToken(data.token);
    setPassword('');
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
    localStorage.removeItem('bj_admin_token');
    setToken('');
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    try {
      const fd = new FormData();
      files.forEach((f) => fd.append('images', f));
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      const data = await res.json();
      setForm((prev) => ({ ...prev, images: [...prev.images, ...(data.urls || [])] }));
    } finally {
      setUploading(false);
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    const url = editingId ? `/api/products/${editingId}` : '/api/products';
    const method = editingId ? 'PUT' : 'POST';
    await fetch(url, {
      method,
      headers: authHeaders(),
      body: JSON.stringify(form),
    });
    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY_PRODUCT);
    loadAll();
  };

  const handleEdit = (p) => {
    setEditingId(p.id);
    setForm({ ...p });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this product from your catalogue?')) return;
    await fetch(`/api/products/${id}`, { method: 'DELETE', headers: authHeaders() });
    loadAll();
  };

  const handleInquiryStatus = async (id, status) => {
    await fetch(`/api/inquiries/${id}`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ status }),
    });
    loadAll();
  };

  const handleOrderStatus = async (id, orderStatus) => {
    await fetch(`/api/orders/${id}`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ orderStatus }),
    });
    loadAll();
  };

  if (!token) {
    return (
      <div className="min-h-screen bg-maroon flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-ivory rounded-sm shadow-2xl border border-gold/40 p-8">
          <div className="text-center mb-8">
            <div className="w-14 h-14 rounded-full bg-maroon/10 border border-gold/40 flex items-center justify-center mx-auto mb-3 text-maroon">
              <Lock size={24} />
            </div>
            <h1 className="font-serif text-2xl text-maroon">Owner Admin Portal</h1>
            <p className="text-xs text-stone-500 mt-1">Bharatnatyam Jewellers &bull; Est. 1948</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            {authError && <div className="p-3 bg-red-50 text-red-700 text-xs rounded-sm">{authError}</div>}
            <div>
              <label className="block text-xs uppercase tracking-wider text-stone-600 mb-1">
                Admin Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter owner password"
                className="w-full px-3.5 py-2.5 bg-white border border-stone-300 rounded-sm text-sm focus:outline-none focus:border-gold"
              />
            </div>
            <button
              type="submit"
              className="w-full btn-gold-shimmer py-3 rounded-sm text-maroon font-semibold text-xs uppercase tracking-[0.18em]"
            >
              Sign In to Dashboard
            </button>
          </form>
          <p className="text-[11px] text-center text-stone-500 mt-5">
            Demo password: <code className="bg-ivory-warm px-1.5 py-0.5 rounded">bharatnatyam1948</code>
          </p>
          <Link to="/" className="block text-center text-xs text-maroon underline mt-4">
            &larr; Return to Storefront
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ivory">
      {/* Admin Header */}
      <header className="bg-maroon text-ivory px-6 py-4 flex items-center justify-between border-b border-gold/40">
        <div>
          <h1 className="font-serif text-xl text-gold">Bharatnatyam Jewellers — Admin Panel</h1>
          <p className="text-[11px] text-ivory/70">Manage Inventory, Customer Inquiries &amp; Orders</p>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/" className="text-xs uppercase tracking-wider text-ivory/80 hover:text-gold flex items-center gap-1">
            <ExternalLink size={14} /> View Store
          </Link>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-xs uppercase tracking-wider px-3 py-1.5 border border-gold/40 rounded-sm hover:bg-maroon-light transition"
          >
            <LogOut size={14} /> Logout
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-8 border-b border-gold/25 pb-4">
          {[
            { id: 'products', label: `Products (${products.length})`, icon: Package },
            { id: 'inquiries', label: `Inquiries (${inquiries.length})`, icon: MessageSquareText },
            { id: 'orders', label: `Orders (${orders.length})`, icon: ShoppingBag },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-sm text-xs uppercase tracking-wider font-medium transition ${
                tab === id
                  ? 'bg-maroon text-ivory shadow'
                  : 'bg-white text-stone-700 border border-stone-200 hover:border-gold'
              }`}
            >
              <Icon size={15} className={tab === id ? 'text-gold' : ''} />
              {label}
            </button>
          ))}
        </div>

        {/* ---- Products Tab ---- */}
        {tab === 'products' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="font-serif text-2xl text-maroon">Product Catalogue</h2>
              <button
                onClick={() => {
                  setEditingId(null);
                  setForm(EMPTY_PRODUCT);
                  setShowForm(true);
                }}
                className="btn-gold-shimmer px-5 py-2.5 rounded-sm text-maroon font-semibold text-xs uppercase tracking-wider flex items-center gap-1.5"
              >
                <Plus size={15} /> Add New Product
              </button>
            </div>

            <div className="bg-white border border-gold/25 rounded-sm overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-ivory-warm text-[11px] uppercase tracking-wider text-stone-600 border-b border-gold/20">
                  <tr>
                    <th className="p-4">Product</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Purity / Weight</th>
                    <th className="p-4">Price</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ivory-dark">
                  {products.map((p) => (
                    <tr key={p.id} className="hover:bg-ivory/50">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img src={p.images?.[0]} alt={p.name} className="w-12 h-12 object-cover rounded-sm" />
                          <div>
                            <p className="font-serif text-maroon font-medium">{p.name}</p>
                            <p className="text-[11px] text-stone-500">SKU: {p.sku}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-stone-600">{p.category}</td>
                      <td className="p-4 text-stone-600 text-xs">
                        {p.purity}<br />{p.weightGrams}g
                      </td>
                      <td className="p-4 font-semibold">{formatINR(p.price)}</td>
                      <td className="p-4">
                        <span className={`text-[11px] px-2.5 py-1 rounded-full font-medium ${
                          p.stockStatus === 'In Stock' ? 'bg-emerald-50 text-emerald-royal' : 'bg-red-50 text-red-700'
                        }`}>
                          {p.stockStatus}
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-2 whitespace-nowrap">
                        <button onClick={() => handleEdit(p)} className="p-1.5 text-maroon hover:text-gold-champagne" title="Edit">
                          <Edit3 size={16} />
                        </button>
                        <button onClick={() => handleDelete(p.id)} className="p-1.5 text-stone-400 hover:text-red-700" title="Delete">
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ---- Inquiries Tab ---- */}
        {tab === 'inquiries' && (
          <div className="space-y-4">
            <h2 className="font-serif text-2xl text-maroon mb-4">Customer Inquiries Inbox</h2>
            {inquiries.map((inq) => (
              <div key={inq.id} className="bg-white border border-gold/25 rounded-sm p-5 flex flex-col md:flex-row gap-4 justify-between">
                <div className="flex gap-4">
                  {inq.productImage && (
                    <img src={inq.productImage} alt={inq.productName} className="w-16 h-16 object-cover rounded-sm shrink-0" />
                  )}
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-serif text-lg text-maroon">{inq.name}</h3>
                      <span className="text-[11px] text-stone-500">&bull; {formatDate(inq.createdAt)}</span>
                      <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full font-semibold ${
                        inq.status === 'New' ? 'bg-amber-100 text-amber-800' : inq.status === 'Contacted' ? 'bg-blue-100 text-blue-800' : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {inq.status}
                      </span>
                    </div>
                    <p className="text-xs text-gold-champagne font-medium mt-0.5">
                      Re: {inq.productName} (SKU: {inq.productSku})
                    </p>
                    <p className="text-sm text-stone-700 mt-2">{inq.message}</p>
                    <div className="flex flex-wrap gap-3 mt-3">
                      <a
                        href={`https://wa.me/${inq.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Namaste ${inq.name}, regarding your inquiry for ${inq.productName} at Bharatnatyam Jewellers:`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs bg-emerald-royal text-ivory px-3 py-1.5 rounded-sm hover:bg-emerald-light"
                      >
                        <MessageCircle size={13} /> Reply on WhatsApp
                      </a>
                      <a href={`tel:${inq.phone}`} className="inline-flex items-center gap-1.5 text-xs border border-stone-300 px-3 py-1.5 rounded-sm hover:border-maroon">
                        <Phone size={13} /> {inq.phone}
                      </a>
                      {inq.email && (
                        <a href={`mailto:${inq.email}`} className="inline-flex items-center gap-1.5 text-xs border border-stone-300 px-3 py-1.5 rounded-sm hover:border-maroon">
                          <Mail size={13} /> Email
                        </a>
                      )}
                    </div>
                  </div>
                </div>
                <div className="shrink-0">
                  <select
                    value={inq.status}
                    onChange={(e) => handleInquiryStatus(inq.id, e.target.value)}
                    className="px-3 py-1.5 bg-ivory border border-stone-300 rounded-sm text-xs"
                  >
                    <option value="New">New</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ---- Orders Tab ---- */}
        {tab === 'orders' && (
          <div className="space-y-4">
            <h2 className="font-serif text-2xl text-maroon mb-4">Customer Orders</h2>
            {orders.map((ord) => (
              <div key={ord.id} className="bg-white border border-gold/25 rounded-sm p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-ivory-dark">
                  <div>
                    <span className="font-serif text-lg text-maroon font-semibold">{ord.id}</span>
                    <span className="text-xs text-stone-500 ml-3">{formatDate(ord.createdAt)}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-[11px] px-2.5 py-1 rounded-full font-medium ${
                      ord.paymentStatus === 'Paid' ? 'bg-emerald-50 text-emerald-royal' : 'bg-amber-50 text-amber-800'
                    }`}>
                      {ord.paymentStatus} ({ord.paymentMethod})
                    </span>
                    <select
                      value={ord.orderStatus}
                      onChange={(e) => handleOrderStatus(ord.id, e.target.value)}
                      className="px-3 py-1 bg-ivory border border-stone-300 rounded-sm text-xs"
                    >
                      <option value="Processing">Processing</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Delivered">Delivered</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 text-sm">
                  <div>
                    <p className="font-medium text-maroon">{ord.customerName} &bull; {ord.phone}</p>
                    <p className="text-xs text-stone-600 mt-1">
                      {ord.address}, {ord.city}, {ord.state} - {ord.pincode}
                    </p>
                  </div>
                  <div className="md:text-right">
                    <p className="text-xs text-stone-500">
                      {ord.items.map((i) => `${i.name} (x${i.quantity})`).join(', ')}
                    </p>
                    <p className="font-serif text-lg text-maroon font-semibold mt-1">{formatINR(ord.totalAmount)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Product Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="bg-ivory w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-sm shadow-2xl border border-gold/40">
            <div className="bg-maroon text-ivory px-6 py-4 flex items-center justify-between sticky top-0">
              <h3 className="font-serif text-lg">{editingId ? 'Edit Product' : 'Add New Product'}</h3>
              <button onClick={() => setShowForm(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSaveProduct} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-stone-600 mb-1">Product Name *</label>
                  <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 bg-white border border-stone-300 rounded-sm text-sm" />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-stone-600 mb-1">SKU *</label>
                  <input required value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} placeholder="BJ-GLD-1001" className="w-full px-3 py-2 bg-white border border-stone-300 rounded-sm text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-stone-600 mb-1">Category</label>
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full px-3 py-2 bg-white border border-stone-300 rounded-sm text-sm">
                    {['Bridal Jewellery', 'Temple Jewellery', 'Gold', 'Diamond', 'Antique/Heritage', 'Daily Wear'].map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-stone-600 mb-1">Metal Type</label>
                  <select value={form.metalType} onChange={(e) => setForm({ ...form, metalType: e.target.value })} className="w-full px-3 py-2 bg-white border border-stone-300 rounded-sm text-sm">
                    {['Gold', 'Diamond', 'Rose Gold', 'Silver'].map((m) => <option key={m}>{m}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-stone-600 mb-1">Stock Status</label>
                  <select value={form.stockStatus} onChange={(e) => setForm({ ...form, stockStatus: e.target.value })} className="w-full px-3 py-2 bg-white border border-stone-300 rounded-sm text-sm">
                    <option>In Stock</option>
                    <option>Out of Stock</option>
                    <option>Sold Out</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-stone-600 mb-1">Price (INR) *</label>
                  <input type="number" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="w-full px-3 py-2 bg-white border border-stone-300 rounded-sm text-sm" />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-stone-600 mb-1">Weight (grams)</label>
                  <input type="number" step="0.1" value={form.weightGrams} onChange={(e) => setForm({ ...form, weightGrams: e.target.value })} className="w-full px-3 py-2 bg-white border border-stone-300 rounded-sm text-sm" />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-stone-600 mb-1">Purity</label>
                  <input value={form.purity} onChange={(e) => setForm({ ...form, purity: e.target.value })} className="w-full px-3 py-2 bg-white border border-stone-300 rounded-sm text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-stone-600 mb-1">Description</label>
                <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 bg-white border border-stone-300 rounded-sm text-sm" />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-stone-600 mb-2">Product Images</label>
                <label className="flex items-center justify-center gap-2 p-4 border-2 border-dashed border-gold/50 rounded-sm cursor-pointer hover:bg-gold-pale/20 text-xs text-maroon">
                  <Upload size={16} />
                  <span>{uploading ? 'Uploading...' : 'Click to upload product photos'}</span>
                  <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
                {form.images?.length > 0 && (
                  <div className="flex gap-2 mt-3 flex-wrap">
                    {form.images.map((url, i) => (
                      <div key={i} className="relative w-16 h-16">
                        <img src={url} alt="" className="w-full h-full object-cover rounded-sm" />
                        <button
                          type="button"
                          onClick={() => setForm({ ...form, images: form.images.filter((_, idx) => idx !== i) })}
                          className="absolute -top-1.5 -right-1.5 bg-red-600 text-white rounded-full p-0.5"
                        >
                          <X size={10} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-ivory-dark">
                <button type="button" onClick={() => setShowForm(false)} className="px-5 py-2 border border-stone-300 rounded-sm text-xs uppercase tracking-wider">Cancel</button>
                <button type="submit" className="btn-gold-shimmer px-6 py-2 rounded-sm text-maroon font-semibold text-xs uppercase tracking-wider">
                  {editingId ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
