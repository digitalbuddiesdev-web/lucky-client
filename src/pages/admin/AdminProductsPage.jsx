import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Upload, Star, X } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { formatINR, formatWeight, resolveImageUrl } from '../../lib/format';
import { WEIGHT_OPTIONS } from '../../lib/constants';
import { useToast } from '../../components/ui/Toast';
import { Button } from '../../components/ui/Button';
import { ErrorBanner } from '../../components/ui/ErrorBanner';
import { ConfirmModal } from '../../components/ui/ConfirmModal';

const EMPTY_FORM = {
  name: '',
  category: '',
  pricePerKg: 240,
  shortDescription: '',
  description: '',
  badge: '',
  prepNotes: '',
  servesHint: '',
  images: ['/images/cat-curry-cut.jpg'],
  availableWeightsGrams: [250, 500, 750, 1000, 1500, 2000, 3000],
  allowCustomWeight: true,
  isAvailable: true,
  isFeatured: false,
};

export function AdminProductsPage() {
  const { showToast } = useToast();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [editing, setEditing] = useState(null); // null | 'new' | product obj
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = async () => {
    setLoadError('');
    try {
      const [prodRes, catRes] = await Promise.all([
        apiRequest('/api/admin/products'),
        apiRequest('/api/admin/categories'),
      ]);
      setProducts(prodRes.products || []);
      setCategories(catRes.categories || []);
    } catch (err) {
      setLoadError(err.message || 'Failed to load products.');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openNew = () => {
    setForm({ ...EMPTY_FORM, category: categories[0]?._id || '' });
    setEditing('new');
  };

  const openEdit = (product) => {
    setForm({
      name: product.name,
      category: product.category?._id || product.category || '',
      pricePerKg: product.pricePerKg,
      shortDescription: product.shortDescription || '',
      description: product.description || '',
      badge: product.badge || '',
      prepNotes: product.prepNotes || '',
      servesHint: product.servesHint || '',
      images: product.images?.length ? product.images : ['/images/cat-curry-cut.jpg'],
      availableWeightsGrams: product.availableWeightsGrams || [250, 500, 750, 1000, 1500, 2000, 3000],
      allowCustomWeight: product.allowCustomWeight !== false,
      isAvailable: product.isAvailable !== false,
      isFeatured: Boolean(product.isFeatured),
    });
    setEditing(product);
  };

  const toggleWeight = (grams) => {
    setForm((prev) => {
      const has = prev.availableWeightsGrams.includes(grams);
      const next = has
        ? prev.availableWeightsGrams.filter((g) => g !== grams)
        : [...prev.availableWeightsGrams, grams].sort((a, b) => a - b);
      return { ...prev, availableWeightsGrams: next.length ? next : [500] };
    });
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await apiRequest('/api/admin/upload', { method: 'POST', body: fd });
      setForm((prev) => ({ ...prev, images: [res.url] }));
      showToast('Image uploaded successfully.');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editing === 'new') {
        await apiRequest('/api/admin/products', { method: 'POST', body: form });
        showToast('Product created!');
      } else {
        await apiRequest(`/api/admin/products/${editing._id}`, { method: 'PUT', body: form });
        showToast('Product updated!');
      }
      setEditing(null);
      await loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleQuickPrice = async (product, newPrice) => {
    const val = Number(newPrice);
    if (!val || val <= 0 || val === product.pricePerKg) return;
    try {
      await apiRequest(`/api/admin/products/${product._id}`, {
        method: 'PUT',
        body: { pricePerKg: val },
      });
      showToast(`Updated ${product.name} to ${formatINR(val)}/KG.`);
      await loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleToggle = async (product, field) => {
    try {
      await apiRequest(`/api/admin/products/${product._id}`, {
        method: 'PUT',
        body: { [field]: !product[field] },
      });
      await loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = (product) => {
    setDeleteTarget(product);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiRequest(`/api/admin/products/${deleteTarget._id}`, { method: 'DELETE' });
      showToast(`Deleted "${deleteTarget.name}".`);
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#DC0000]">
            Shop Menu &amp; Rates
          </p>
          <h2 className="text-[26px] sm:text-[34px] font-extrabold text-[#1f2937] leading-tight mt-0.5">
            Chicken Items &amp; Rates
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Add new chicken items, change per-KG price, or mark any item out of stock.
          </p>
        </div>
        <Button onClick={openNew} size="sm">
          <Plus className="h-4 w-4" />
          Add Chicken Item
        </Button>
      </div>

      {/* Product Modal Form */}
      {loadError && <ErrorBanner message={loadError} onRetry={loadData} />}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <form
            onSubmit={handleSave}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[8px] bg-white p-6 sm:p-8 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-black/10 pb-3">
              <h3 className="font-display text-[30px] text-[#234386]">
                {editing === 'new' ? 'Add Chicken Product' : `Edit: ${editing.name}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="text-black/50 hover:text-black cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#234386] mb-1">
                  Product Name *
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="editorial-input"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#234386] mb-1">Category *</label>
                <select
                  required
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="editorial-input"
                >
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#234386] mb-1">
                  Price Per KG (₹) *
                </label>
                <input
                  required
                  type="number"
                  min={1}
                  value={form.pricePerKg}
                  onChange={(e) => setForm({ ...form, pricePerKg: Number(e.target.value) })}
                  className="editorial-input"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#234386] mb-1">
                  Badge (Optional)
                </label>
                <input
                  value={form.badge}
                  onChange={(e) => setForm({ ...form, badge: e.target.value })}
                  placeholder="e.g. Bestseller, High Protein"
                  className="editorial-input"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#234386] mb-1">
                Short Description
              </label>
              <input
                value={form.shortDescription}
                onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
                className="editorial-input"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#234386] mb-1">
                Full Description
              </label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="editorial-input"
              />
            </div>

            {/* Image Upload */}
            <div className="flex flex-wrap items-center gap-4">
              <img
                src={resolveImageUrl(form.images?.[0])}
                alt="Preview"
                className="h-16 w-20 rounded-[8px] object-cover border border-black/10"
              />
              <label className="inline-flex items-center gap-2 rounded-[32px] border border-[#234386] px-4 py-2 text-xs font-medium text-[#234386] cursor-pointer hover:bg-[#234386]/5">
                <Upload className="h-4 w-4" />
                {uploading ? 'Uploading...' : 'Upload Image'}
                <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
              </label>
              <input
                value={form.images?.[0] || ''}
                onChange={(e) => setForm({ ...form, images: [e.target.value] })}
                placeholder="Or paste image URL"
                className="editorial-input flex-1 !py-2 text-xs"
              />
            </div>

            {/* Weights */}
            <div>
              <label className="block text-xs font-medium text-[#234386] mb-2">
                Available Weight Options
              </label>
              <div className="flex flex-wrap gap-2">
                {WEIGHT_OPTIONS.map((w) => {
                  const active = form.availableWeightsGrams.includes(w.grams);
                  return (
                    <button
                      key={w.grams}
                      type="button"
                      onClick={() => toggleWeight(w.grams)}
                      className={`rounded-[16px] px-3 py-1 text-xs border cursor-pointer ${
                        active
                          ? 'bg-[#234386] border-[#234386] text-white'
                          : 'bg-white border-black/20 text-black/70'
                      }`}
                    >
                      {formatWeight(w.grams)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Toggles */}
            <div className="flex flex-wrap gap-5 pt-2 text-xs font-medium text-[#234386]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isAvailable}
                  onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
                  className="accent-[#234386]"
                />
                Available / In Stock
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                  className="accent-[#234386]"
                />
                Featured on Homepage
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.allowCustomWeight}
                  onChange={(e) => setForm({ ...form, allowCustomWeight: e.target.checked })}
                  className="accent-[#234386]"
                />
                Allow Custom Weight
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-black/10">
              <Button type="button" variant="outlineIndigo" size="sm" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button type="submit" size="sm">
                Save Product
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Table */}
      <div className="rounded-[8px] bg-white border border-black/10 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-black/10 font-nav text-[10px] tracking-[0.14em] text-black/50 bg-[#fbf9f6]">
              <th className="p-4">Product</th>
              <th className="p-4">Category</th>
              <th className="p-4">Price / KG (Quick Edit)</th>
              <th className="p-4">Stock</th>
              <th className="p-4">Featured</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5">
            {products.map((product) => (
              <tr key={product._id} className="hover:bg-[#fbf9f6]/60">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={resolveImageUrl(product.images?.[0])}
                      alt={product.name}
                      className="h-11 w-14 rounded-[6px] object-cover shrink-0"
                    />
                    <div>
                      <p className="font-semibold text-[#234386]">{product.name}</p>
                      <p className="text-[10px] text-black/50">
                        {product.availableWeightsGrams?.length || 0} weights
                      </p>
                    </div>
                  </div>
                </td>
                <td className="p-4 text-black/70">{product.category?.name}</td>
                <td className="p-4">
                  <div className="inline-flex items-center gap-1.5">
                    <span className="text-black/50">₹</span>
                    <input
                      type="number"
                      defaultValue={product.pricePerKg}
                      key={`${product._id}-${product.pricePerKg}`}
                      onBlur={(e) => handleQuickPrice(product, e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleQuickPrice(product, e.currentTarget.value);
                      }}
                      className="w-20 rounded-[6px] border border-black/20 px-2 py-1 text-xs font-semibold text-[#234386] focus:border-[#234386] outline-none"
                    />
                  </div>
                </td>
                <td className="p-4">
                  <button
                    type="button"
                    onClick={() => handleToggle(product, 'isAvailable')}
                    className={`rounded-[16px] px-2.5 py-1 text-[10px] font-medium cursor-pointer ${
                      product.isAvailable
                        ? 'bg-[#a2d3a6]/35 text-[#234386]'
                        : 'bg-black/10 text-black/60'
                    }`}
                  >
                    {product.isAvailable ? 'In Stock' : 'Out'}
                  </button>
                </td>
                <td className="p-4">
                  <button
                    type="button"
                    onClick={() => handleToggle(product, 'isFeatured')}
                    className={`p-1.5 rounded-full cursor-pointer ${
                      product.isFeatured ? 'text-[#ed7328]' : 'text-black/25 hover:text-[#ed7328]'
                    }`}
                    title="Toggle Featured"
                  >
                    <Star className="h-4 w-4" fill={product.isFeatured ? '#ed7328' : 'none'} />
                  </button>
                </td>
                <td className="p-4 text-right whitespace-nowrap space-x-2">
                  <button
                    type="button"
                    onClick={() => openEdit(product)}
                    className="inline-flex p-1.5 text-[#234386] hover:text-[#ed7328] cursor-pointer"
                    title="Edit"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(product)}
                    className="inline-flex p-1.5 text-black/40 hover:text-[#ed7328] cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete Product?"
        message={`Are you sure you want to permanently remove "${deleteTarget?.name}" from the catalog?`}
        confirmLabel="Delete Product"
      />
    </div>
  );
}
