import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, ShieldCheck } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { resolveCategoryOrProductMedia } from '../lib/mediaMap';
import { ProductCard } from '../components/shop/ProductCard';
import { ErrorBanner } from '../components/ui/ErrorBanner';

const LIVE_BIRD_SLUGS = ['cockerel', 'hyderabadi', 'layer', 'broiler', 'parent', 'gavrani'];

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
      {/* ABIS Pro Soft Peach Category Header */}
      <section className="bg-[#FFF0EA] border-b border-[#f5d8cc] py-7">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#1E8E3E]">
              <ShieldCheck className="h-4 w-4" />
              Fresh · Cut to Order · Chamdi nikal ke / Bhuna Hua Chicken
            </p>
            <h1 className="text-[28px] sm:text-[34px] font-extrabold text-[#1f2937] mt-1 leading-tight">
              {activeCatObj ? activeCatObj.name : 'All Chicken Cuts'}
            </h1>
            <p className="text-[13px] text-gray-600 mt-1 max-w-xl">
              {activeCatObj?.description ||
                'Choose from Live Bird (Cockerel, Hyderabadi, Layer, Broiler, Parent) and Dressed Meat (Boneless, Leg, Wings, Lollipop).'}
            </p>
          </div>
          <div className="rounded-full bg-white border border-[#f5cfc0] px-4 py-2 text-center shadow-xs">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-[#1E8E3E]">
              100% Fresh
            </span>
            <span className="block text-[13px] font-extrabold text-[#DC0000]">
              {products.length} Item{products.length !== 1 ? 's' : ''}
            </span>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-7">
        {/* Big Visual Category Selector Strip */}
        <div className="flex flex-nowrap gap-4 sm:gap-5 overflow-x-auto no-scrollbar pb-4 mb-6 border-b border-gray-100">
          <button
            type="button"
            onClick={() => handleCategoryChange('all')}
            className={`group relative overflow-hidden rounded-[16px] shrink-0 w-28 sm:w-32 aspect-[4/3] border-2 transition-all cursor-pointer ${
              activeCategory === 'all'
                ? 'border-[#DC0000] ring-3 ring-[#DC0000]/15 shadow-md'
                : 'border-gray-200 hover:border-[#EE3E42]'
            }`}
          >
            <img
              src="/images/hero-chicken.jpg"
              alt="All Items"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
            <span className="absolute inset-x-2 bottom-2 text-left text-[12px] font-extrabold text-white leading-tight">
              All Items
            </span>
          </button>

          {categories.map((cat) => {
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
                className={`group relative overflow-hidden rounded-[16px] shrink-0 w-28 sm:w-32 aspect-[4/3] bg-white border-2 transition-all cursor-pointer ${
                  active
                    ? 'border-[#DC0000] ring-3 ring-[#DC0000]/15 shadow-md'
                    : 'border-gray-200 hover:border-[#EE3E42]'
                }`}
              >
                <img
                  src={media.image}
                  alt={cat.name}
                  className={`h-full w-full ${media.isStudio ? 'object-contain bg-white' : 'object-cover'} transition-transform duration-300 group-hover:scale-105`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                <span className="absolute inset-x-2 bottom-2 text-left text-[12px] font-extrabold text-white leading-tight line-clamp-2">
                  {cat.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* Filter & Sort Toolbar */}
        <div className="mb-6 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Cockerel, Broiler, Boneless, Wings, Lollipop..."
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

        {/* Product Grid (3 columns on desktop, 1 on mobile like ABIS Pro) */}
        {error ? (
          <ErrorBanner message={error} onRetry={loadProducts} className="mb-8" />
        ) : loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-80 rounded-[18px] bg-[#FFF0EA] animate-pulse" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-[18px] border border-[#f5d8cc] bg-[#FFF0EA] p-14 text-center">
            <h3 className="text-[20px] font-bold text-[#1f2937]">No matching items found</h3>
            <p className="text-[13px] text-gray-600 mt-1.5">
              Try clearing your search or selecting another category.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pb-10">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
