import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { ProductCard } from '../components/shop/ProductCard';
import { RosemarySprig } from '../components/brand/BotanicalLineArt';
import { ErrorBanner } from '../components/ui/ErrorBanner';

export function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = searchParams.get('category') || 'all';

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [activeCategory, setActiveCategory] = useState(initialCat);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('default');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setActiveCategory(searchParams.get('category') || 'all');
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
    if (slug === 'all') {
      searchParams.delete('category');
      setSearchParams(searchParams);
    } else {
      setSearchParams({ category: slug });
    }
  };

  return (
    <div className="bg-[#fbf9f6] paper-grain min-h-screen py-12 sm:py-16 relative overflow-hidden">
      <RosemarySprig
        color="#6aa8dc"
        className="hidden lg:block absolute -right-6 top-16 h-60 w-32 opacity-30 rotate-12"
      />

      <div className="relative mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-2xl mb-10">
          <p className="eyebrow-label text-[#ed7328]">Lucky Chicken Counter</p>
          <h1 className="font-display text-[48px] sm:text-[58px] text-[#234386] leading-none mt-1">
            Explore Fresh Chicken Cuts
          </h1>
          <p className="font-script text-[28px] text-[#234386]/80 mt-2">
            Pick your cut, choose your weight, see instant honest pricing.
          </p>
        </div>

        {/* Category Filter Pills — horizontal swipeable on mobile, wrapped on tablet/desktop */}
        <div className="flex flex-nowrap sm:flex-wrap gap-2 sm:gap-2.5 mb-6 sm:mb-7 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
          <button
            type="button"
            onClick={() => handleCategoryChange('all')}
            className={`shrink-0 rounded-[32px] px-4 sm:px-5 py-2 sm:py-2.5 font-nav text-[10px] sm:text-[11px] tracking-[0.14em] border transition-colors cursor-pointer whitespace-nowrap ${
              activeCategory === 'all'
                ? 'bg-[#234386] border-[#234386] text-white'
                : 'bg-white border-black/15 text-[#234386] hover:border-[#234386]'
            }`}
          >
            All Cuts
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              type="button"
              onClick={() => handleCategoryChange(cat.slug)}
              className={`shrink-0 rounded-[32px] px-4 sm:px-5 py-2 sm:py-2.5 font-nav text-[10px] sm:text-[11px] tracking-[0.14em] border transition-colors cursor-pointer whitespace-nowrap ${
                activeCategory === cat.slug
                  ? 'bg-[#234386] border-[#234386] text-white'
                  : 'bg-white border-black/15 text-[#234386] hover:border-[#234386]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Search + Sort Bar */}
        <div className="mb-10 flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between rounded-[8px] bg-white p-4 border border-black/10">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#234386]/60" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search curry cut, boneless, lollipop, keema..."
              className="editorial-input pl-10 !py-2.5"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#234386] cursor-pointer">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="accent-[#234386] h-4 w-4"
              />
              In Stock Only
            </label>

            <div className="inline-flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-[#234386]/70" />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                aria-label="Sort products"
                className="rounded-[8px] border border-black/20 bg-[#fbf9f6] px-3 py-2 text-xs font-medium text-[#234386] outline-none"
              >
                <option value="default">Recommended</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="name">Name: A to Z</option>
              </select>
            </div>
          </div>
        </div>

        {/* Grid */}
        {error ? (
          <ErrorBanner message={error} onRetry={loadProducts} className="mb-8" />
        ) : loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-[420px] rounded-[8px] bg-white animate-pulse border border-black/5" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-[8px] bg-white p-14 text-center border border-black/10">
            <h3 className="font-display text-[32px] text-[#234386]">No matching cuts found</h3>
            <p className="text-sm text-black/60 mt-2">
              Try clearing your search or switching to another chicken category.
            </p>
          </div>
        ) : (
          <>
            <p className="mb-5 text-xs font-nav tracking-[0.14em] text-black/50">
              Showing {products.length} fresh chicken product{products.length !== 1 ? 's' : ''}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
