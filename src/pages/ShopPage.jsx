import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, ShieldCheck } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { isLiveBirdProduct, LIVE_BIRD_SLUGS } from '../lib/constants';
import { resolveCategoryOrProductMedia } from '../lib/mediaMap';
import { ProductCard } from '../components/shop/ProductCard';
import { ErrorBanner } from '../components/ui/ErrorBanner';

export function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialType = searchParams.get('type') || 'all'; // 'all' | 'dressed' | 'live'
  const initialCat = searchParams.get('category') || 'all';
  const initialSearch = searchParams.get('search') || '';

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [activeType, setActiveType] = useState(initialType);
  const [activeCategory, setActiveCategory] = useState(initialCat);
  const [search, setSearch] = useState(initialSearch);
  const [sort, setSort] = useState('default');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setActiveType(searchParams.get('type') || 'all');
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

  const handleTypeChange = (type) => {
    setActiveType(type);
    setActiveCategory('all');
    const next = new URLSearchParams(searchParams);
    next.delete('category');
    if (type === 'all') next.delete('type');
    else next.set('type', type);
    setSearchParams(next);
  };

  const handleCategoryChange = (slug) => {
    setActiveCategory(slug);
    const next = new URLSearchParams(searchParams);
    if (slug === 'all') next.delete('category');
    else next.set('category', slug);
    setSearchParams(next);
  };

  const visibleProducts = useMemo(() => {
    if (activeType === 'live') return products.filter((p) => isLiveBirdProduct(p));
    if (activeType === 'dressed') return products.filter((p) => !isLiveBirdProduct(p));
    return products;
  }, [products, activeType]);

  const liveBirdCategories = categories.filter((c) => LIVE_BIRD_SLUGS.includes(c.slug));

  const pageTitle =
    activeType === 'live'
      ? 'Live Bird'
      : activeType === 'dressed'
        ? 'Dressed Chicken'
        : 'All Chicken Cuts';

  const pageDesc =
    activeType === 'live'
      ? 'Select your Live Bird breed and average weight (800 g – 2 KG). We cut & clean fresh on order with 2-minute Chicken Corner confirmation.'
      : activeType === 'dressed'
        ? 'Fresh cleaned Dressed Chicken cuts — Broiler Dressed, Boneless, Leg, Wings, Lollipop & Layer Dressed.'
        : 'Explore Dressed Chicken and Fresh Live Bird options — choose Chamdi nikal ke ( Without Skin) or bhunj ke chicken ( Roasted Chicken).';

  return (
    <div className="bg-white min-h-screen">
      {/* Soft Peach Header */}
      <section className="bg-[#FFF0EA] border-b border-[#f5d8cc] py-7">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#1E8E3E]">
              <ShieldCheck className="h-4 w-4" />
              Fresh · Chamdi nikal ke ( Without Skin) / bhunj ke chicken ( Roasted Chicken)
            </p>
            <h1 className="text-[28px] sm:text-[34px] font-extrabold text-[#1f2937] mt-1 leading-tight">
              {pageTitle}
            </h1>
            <p className="text-[13px] text-gray-600 mt-1 max-w-xl">{pageDesc}</p>
          </div>
          <div className="rounded-full bg-white border border-[#f5cfc0] px-4 py-2 text-center shadow-xs">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-[#1E8E3E]">
              100% Fresh
            </span>
            <span className="block text-[13px] font-extrabold text-[#DC0000]">
              {visibleProducts.length} Item{visibleProducts.length !== 1 ? 's' : ''}
            </span>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-7">
        {/* 2 Primary Category Switcher Tabs: All | Dressed Chicken | Live Bird */}
        <div className="flex flex-wrap gap-3 mb-5">
          {[
            { id: 'all', label: 'All Chicken' },
            { id: 'dressed', label: 'Dressed Chicken' },
            { id: 'live', label: 'Live Bird (800 g – 2 KG)' },
          ].map((tab) => {
            const active = activeType === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTypeChange(tab.id)}
                className={`rounded-full px-5 py-2 text-[13px] font-extrabold border transition-all cursor-pointer ${
                  active
                    ? 'bg-[#DC0000] border-[#DC0000] text-white shadow-sm'
                    : 'bg-white border-gray-200 text-[#1f2937] hover:border-[#EE3E42]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Live Bird Breed Sub-Cards (shown when Live Bird is active) */}
        {activeType === 'live' && liveBirdCategories.length > 0 && (
          <div className="flex flex-nowrap gap-3.5 overflow-x-auto no-scrollbar pb-4 mb-5 border-b border-gray-100">
            <button
              type="button"
              onClick={() => handleCategoryChange('all')}
              className={`rounded-full px-4 py-2 text-xs font-extrabold border shrink-0 cursor-pointer ${
                activeCategory === 'all'
                  ? 'bg-[#FFF0EA] border-[#DC0000] text-[#DC0000]'
                  : 'bg-white border-gray-200 text-gray-700'
              }`}
            >
              All Live Birds
            </button>
            {liveBirdCategories.map((cat) => {
              const active = activeCategory === cat.slug;
              const media = resolveCategoryOrProductMedia({
                slug: cat.slug,
                name: cat.name,
                fallbackImage: cat.image,
              });
              return (
                <button
                  key={cat._id}
                  type="button"
                  onClick={() => handleCategoryChange(cat.slug)}
                  className={`inline-flex items-center gap-2 rounded-full pr-4 pl-1.5 py-1 text-xs font-extrabold border shrink-0 cursor-pointer transition-all ${
                    active
                      ? 'bg-[#FFF0EA] border-[#DC0000] text-[#DC0000]'
                      : 'bg-white border-gray-200 text-gray-700 hover:border-[#EE3E42]'
                  }`}
                >
                  <img
                    src={media.image}
                    alt={cat.name}
                    className="h-7 w-7 rounded-full object-contain bg-white border border-gray-200"
                  />
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Filter & Sort Toolbar */}
        <div className="mb-6 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Cockerel, Broiler, Hyderabadi, Boneless, Wings..."
              className="w-full rounded-full border border-gray-200 bg-[#f9fafb] pl-10 pr-4 py-2.5 text-[13px] outline-none focus:bg-white focus:border-[#EE3E42]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3.5 py-1.5 text-[12px] font-semibold text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="accent-[#DC0000] h-3.5 w-3.5"
              />
              In Stock Only
            </label>

            <div className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3.5 py-1.5">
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-80 rounded-[18px] bg-[#FFF0EA] animate-pulse" />
            ))}
          </div>
        ) : visibleProducts.length === 0 ? (
          <div className="rounded-[18px] border border-[#f5d8cc] bg-[#FFF0EA] p-14 text-center">
            <h3 className="text-[20px] font-bold text-[#1f2937]">No matching items found</h3>
            <p className="text-[13px] text-gray-600 mt-1.5">
              Try clearing your search or switching between Dressed Chicken and Live Bird.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pb-10">
            {visibleProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
