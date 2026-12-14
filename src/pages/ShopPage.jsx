import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, ShieldCheck } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { resolveImageUrl } from '../lib/format';
import { ProductCard } from '../components/shop/ProductCard';
import { ErrorBanner } from '../components/ui/ErrorBanner';

export function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = searchParams.get('category') || 'all';
  const initialSearch = searchParams.get('search') || '';

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [activeCategory, setActiveCategory] = useState(initialCat);
  const [search, setSearch] = useState(initialSearch);
  const [sort, setSort] = useState('default');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setActiveCategory(searchParams.get('category') || 'all');
    const urlSearch = searchParams.get('search');
    if (urlSearch !== null) setSearch(urlSearch);
  }, [searchParams]);

  useEffect(() => {
    apiRequest('/api/categories')
      .then((d) => setCategories(d.categories || []))
      .catch((err) => setError((prev) => prev || err.message));
  }, []);

  const loadProducts = async () => {
    setLoading(true);
    setError('');
    const params = new URLSearchParams();
    if (activeCategory && activeCategory !== 'all') params.set('category', activeCategory);
    if (search.trim()) params.set('search', search.trim());
    if (sort !== 'default') params.set('sort', sort);
    if (onlyAvailable) params.set('available', 'true');

    try {
      const d = await apiRequest(`/api/products?${params.toString()}`);
      setProducts(d.products || []);
    } catch (err) {
      setProducts([]);
      setError(err.message || 'Unable to load products.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, [activeCategory, search, sort, onlyAvailable]);

  const handleCategoryChange = (slug) => {
    setActiveCategory(slug);
    const next = new URLSearchParams(searchParams);
    if (slug === 'all') next.delete('category');
    else next.set('category', slug);
    setSearchParams(next);
  };

  const activeCatObj = categories.find((c) => c.slug === activeCategory);

  return (
    <div className="bg-white min-h-screen">
      {/* Blush-Pink Category Hero Banner (Licious /chicken theme) */}
      <section className="bg-[#FDF2F4] border-b border-[#f5dfe4] py-7 sm:py-9">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#1d9b5e]">
              <ShieldCheck className="h-4 w-4" />
              Fresh · Chilled 0°–4°C · Antibiotic-Residue Free
            </p>
            <h1 className="text-[28px] sm:text-[34px] font-extrabold text-[#1f2937] mt-1 leading-tight">
              {activeCatObj ? activeCatObj.name : 'Fresh Chicken Cuts'}
            </h1>
            <p className="text-[13px] text-gray-600 mt-1 max-w-xl">
              {activeCatObj?.description ||
                'Safe without a doubt. Pick your cut, choose your exact weight, and get doorstep delivery.'}
            </p>
          </div>
          <div className="rounded-full bg-white border-2 border-[#f3c4cf] px-4 py-2 text-center shadow-sm">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-[#1d9b5e]">
              Nothing Hidden
            </span>
            <span className="block text-[14px] font-extrabold text-[#D11243]">
              100% FRESH &amp; SAFE
            </span>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-7">
        {/* Circular Thumbnail Subcategory Tabs */}
        <div className="flex flex-nowrap gap-4 sm:gap-6 overflow-x-auto no-scrollbar pb-3 mb-5 border-b border-gray-100">
          <button
            type="button"
            onClick={() => handleCategoryChange('all')}
            className="flex flex-col items-center shrink-0 cursor-pointer group"
          >
            <div
              className={`h-14 w-14 sm:h-16 sm:w-16 rounded-full overflow-hidden border-2 flex items-center justify-center bg-[#FDF2F4] transition-all ${
                activeCategory === 'all' ? 'border-[#D11243] ring-2 ring-[#D11243]/20' : 'border-gray-200'
              }`}
            >
              <img
                src="/images/hero-chicken.jpg"
                alt="All cuts"
                className="h-full w-full object-cover"
              />
            </div>
            <span
              className={`mt-2 text-[11px] sm:text-[12px] font-bold whitespace-nowrap ${
                activeCategory === 'all' ? 'text-[#D11243]' : 'text-gray-600 group-hover:text-[#D11243]'
              }`}
            >
              All Cuts
            </span>
          </button>

          {categories.map((cat) => {
            const active = activeCategory === cat.slug;
            return (
              <button
                key={cat._id}
                type="button"
                onClick={() => handleCategoryChange(cat.slug)}
                className="flex flex-col items-center shrink-0 cursor-pointer group"
              >
                <div
                  className={`h-14 w-14 sm:h-16 sm:w-16 rounded-full overflow-hidden border-2 transition-all ${
                    active ? 'border-[#D11243] ring-2 ring-[#D11243]/20' : 'border-gray-200'
                  }`}
                >
                  <img
                    src={resolveImageUrl(cat.image)}
                    alt={cat.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <span
                  className={`mt-2 text-[11px] sm:text-[12px] font-bold whitespace-nowrap ${
                    active ? 'text-[#D11243]' : 'text-gray-600 group-hover:text-[#D11243]'
                  }`}
                >
                  {cat.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* Filter & Sort Toolbar */}
        <div className="mb-6 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search curry cut, boneless, lollipop, keema..."
              className="editorial-input pl-10 !py-2.5 text-[13px]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[12px] font-semibold text-gray-500">
              {products.length} item{products.length !== 1 ? 's' : ''} available
            </span>

            <label className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3.5 py-1.5 text-[12px] font-semibold text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="accent-[#D11243] h-3.5 w-3.5"
              />
              In Stock Only
            </label>

            <div className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3 py-1.5">
              <SlidersHorizontal className="h-3.5 w-3.5 text-gray-500" />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                aria-label="Sort products"
                className="text-[12px] font-semibold text-[#1f2937] bg-transparent outline-none cursor-pointer"
              >
                <option value="default">Recommended</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="name">Name: A to Z</option>
              </select>
            </div>
          </div>
        </div>

        {/* Product Grid */}
        {error ? (
          <ErrorBanner message={error} onRetry={loadProducts} className="mb-8" />
        ) : loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className="h-80 rounded-[12px] bg-[#f7f7f7] animate-pulse" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-[12px] border border-gray-200 bg-[#f7f7f7] p-14 text-center">
            <h3 className="text-[20px] font-bold text-[#1f2937]">No matching cuts found</h3>
            <p className="text-[13px] text-gray-500 mt-1.5">
              Try clearing your search or switching to another chicken category.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 pb-8">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
