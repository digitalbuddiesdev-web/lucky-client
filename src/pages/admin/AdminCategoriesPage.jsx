import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { resolveImageUrl } from '../../lib/format';
import { useToast } from '../../components/ui/Toast';
import { Button } from '../../components/ui/Button';
import { ErrorBanner } from '../../components/ui/ErrorBanner';
import { ConfirmModal } from '../../components/ui/ConfirmModal';

export function AdminCategoriesPage() {
  const { showToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [loadError, setLoadError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState({
    name: '',
    description: '',
    image: '/images/cat-curry-cut.jpg',
    sortOrder: 5,
  });

  const load = async () => {
    setLoadError('');
    try {
      const res = await apiRequest('/api/admin/categories');
      setCategories(res.categories || []);
    } catch (err) {
      setLoadError(err.message || 'Failed to load categories.');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/categories', { method: 'POST', body: form });
      showToast('Category added.');
      setForm({ name: '', description: '', image: '/images/cat-curry-cut.jpg', sortOrder: categories.length + 1 });
      await load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = (cat) => {
    setDeleteTarget(cat);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiRequest(`/api/admin/categories/${deleteTarget._id}`, { method: 'DELETE' });
      showToast(`Deleted category "${deleteTarget.name}".`);
      setDeleteTarget(null);
      await load();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#DC0000]">
          Menu Groups
        </p>
        <h2 className="text-[26px] sm:text-[34px] font-extrabold text-[#1f2937] leading-tight mt-0.5">
          Categories
        </h2>
        <p className="text-xs sm:text-sm text-gray-500 mt-1">
          Add or remove chicken categories shown on your website.
        </p>
      </div>

      <form
        onSubmit={handleAdd}
        className="rounded-[8px] bg-white p-6 border border-black/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end"
      >
        <div>
          <label className="block text-xs font-medium text-[#234386] mb-1">Category Name *</label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Marinated Cuts"
            className="editorial-input !py-2"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#234386] mb-1">Description</label>
          <input
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Short summary"
            className="editorial-input !py-2"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#234386] mb-1">Image Path/URL</label>
          <input
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
            className="editorial-input !py-2"
          />
        </div>
        <Button type="submit" size="sm">
          <Plus className="h-4 w-4" />
          Add Category
        </Button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {loadError && (
          <div className="col-span-full">
            <ErrorBanner message={loadError} onRetry={load} />
          </div>
        )}
        {categories.map((cat) => (
          <div key={cat._id} className="rounded-[8px] bg-white border border-black/10 overflow-hidden">
            <img
              src={resolveImageUrl(cat.image)}
              alt={cat.name}
              className="h-36 w-full object-cover"
            />
            <div className="p-4 flex items-start justify-between gap-2">
              <div>
                <h3 className="font-display text-[22px] text-[#234386] leading-tight">
                  {cat.name}
                </h3>
                <p className="text-xs text-black/60 mt-1">{cat.description}</p>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(cat)}
                className="text-black/35 hover:text-[#ed7328] cursor-pointer"
                title="Delete category"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete Category?"
        message={`Are you sure you want to delete the "${deleteTarget?.name}" category?`}
        confirmLabel="Delete Category"
      />
    </div>
  );
}
