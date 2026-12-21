import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ShieldCheck,
  ThermometerSnowflake,
  Scale,
  Truck,
  CheckCircle2,
  Star,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { calculatePrice, formatINR } from '../lib/format';
import { resolveCategoryOrProductMedia } from '../lib/mediaMap';
import { useStore } from '../context/StoreContext';
import { Button } from '../components/ui/Button';
import { ProductCard } from '../components/shop/ProductCard';
import { HoverVideoMedia } from '../components/shop/HoverVideoMedia';
import { PincodeChecker } from '../components/shop/PincodeChecker';
import { ErrorBanner } from '../components/ui/ErrorBanner';
import { Reveal } from '../components/ui/Reveal';

const TESTIMONIALS = [
  {
    name: 'Priya Deshmukh',
    city: 'Nagpur',
    quote: 'Ordered Cockerel with Bhuna Hua Chicken option — super fresh and cleaned just like home.',
    tilt: '-rotate-1',
  },
  {
    name: 'Rohan Kulkarni',
    city: 'Nagpur',
    quote: 'Wings, Lollipop, and Boneless arrived chilled and on time. Simple ordering, exact weight!',
    tilt: 'rotate-1',
  },
  {
    name: 'Sneha Joshi',
    city: 'Raipur',
    quote: 'Love that I can choose Chamdi nikal ke or Bhuna Hua Chicken for every single order.',
    tilt: '-rotate-1',
  },
  {
    name: 'Amit Verma',
    city: 'Nagpur',
    quote: 'Best fresh Hyderabadi and Broiler chicken in town. Clean cuts and fast delivery.',
    tilt: 'rotate-1',
  },
];

const EXAMPLE_WEIGHTS = [250, 500, 750, 1000, 1500, 2000];
const LIVE_BIRD_SLUGS = ['cockerel', 'hyderabadi', 'layer', 'broiler', 'parent', 'gavrani'];

export function HomePage() {
  const { settings } = useStore();
  const [categories, setCategories] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [calcWeight, setCalcWeight] = useState(500);
  const [showAllProPicks, setShowAllProPicks] = useState(false);
  const [showAllLiveBirds, setShowAllLiveBirds] = useState(false);
  const [showAllDressed, setShowAllDressed] = useState(false);
  const examplePricePerKg = 240;

  const loadHomeData = async () => {
    setLoading(true);
    setError('');
    try {
      const [catRes, prodRes] = await Promise.all([
        apiRequest('/api/categories'),
        apiRequest('/api/products?available=true'),
      ]);
      setCategories(catRes.categories || []);
      setAllProducts(prodRes.products || []);
    } catch (err) {
      setError(err.message || 'Unable to load fresh chicken catalog.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHomeData();
  }, []);

  const proPicks = allProducts.filter((p) => p.isFeatured);
  const proPicksSource = proPicks.length > 0 ? proPicks : allProducts;
  const liveBirdProducts = allProducts.filter((p) =>
    LIVE_BIRD_SLUGS.includes(p.category?.slug)
  );
  const dressedMeatProducts = allProducts.filter(
    (p) => p.category?.slug === 'dressed-meat'
  );

  return (
    <div className="bg-white min-h-screen">
      {/* ─── HERO BANNER (Big Image, Minimal Text — ABIS Pro Style) ───────── */}
      <section className="bg-peach-dots border-b border-[#f5d8cc] py-5 sm:py-8">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
          <div className="overflow-hidden rounded-[24px] bg-white border border-[#f5d8cc] shadow-[0_12px_36px_rgba(220,0,0,0.08)]">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-5 p-6 sm:p-9 lg:p-10 flex flex-col justify-center space-y-4 animate-fade-in-up">
                <span className="w-fit inline-flex items-center gap-1.5 rounded-full bg-[#FFF0EA] border border-[#f5cfc0] px-3 py-1 text-[11px] font-bold text-[#DC0000]">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#1E8E3E]" />
                  Fresh Daily · {settings.estimatedDeliveryTime}
                </span>

                <h1 className="font-display-hero text-[34px] sm:text-[44px] font-extrabold leading-[1.06] text-[#1f2937]">
                  Fresh Chicken, <span className="text-[#DC0000]">Cut Your Way</span>
                </h1>

                <p className="text-[14px] font-semibold text-gray-600">
                  Chamdi nikal ke · Bhuna Hua Chicken
                </p>

                <div className="flex flex-wrap gap-3 pt-1">
                  <Button to="/shop" size="lg">
                    Order Now
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                  <Button to="/track-order" variant="secondary" size="lg">
                    Track Order
                  </Button>
                </div>

                <div className="flex flex-wrap gap-x-4 gap-y-1.5 pt-2 text-[11.5px] font-bold text-gray-600">
                  <span className="inline-flex items-center gap-1">
                    <ThermometerSnowflake className="h-3.5 w-3.5 text-[#DC0000]" />
                    Never Frozen
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Scale className="h-3.5 w-3.5 text-[#DC0000]" />
                    Exact Weight
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#1E8E3E]" />
                    100% Fresh
                  </span>
                </div>
              </div>

              <div className="lg:col-span-7 relative min-h-[260px] sm:min-h-[340px] lg:min-h-[410px]">
                <img
                  src="/images/hero-chicken.jpg"
                  alt="Fresh chicken cuts"
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-4 left-4 rounded-full bg-white/95 backdrop-blur-xs px-4 py-2 shadow-md flex items-center gap-2.5">
                  <span className="h-7 w-7 rounded-full bg-[#FFF0EA] flex items-center justify-center text-[#DC0000]">
                    <Truck className="h-4 w-4" />
                  </span>
                  <span className="text-[12px] font-extrabold text-[#1f2937]">
                    Free Delivery above {formatINR(settings.freeDeliveryThreshold)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SHOP BY CATEGORY (Big Visual Photo Cards, Minimal Text) ──────── */}
      <Reveal>
        <section className="mx-auto max-w-[1280px] px-4 sm:px-6 py-10 sm:py-12">
          <div className="flex items-end justify-between gap-4 mb-7">
            <div>
              <h2 className="text-[24px] sm:text-[30px] font-extrabold text-[#1f2937] leading-tight">
                Shop by Category
              </h2>
              <p className="text-[13px] text-gray-500 mt-1">
                Pick a category to explore fresh cuts
              </p>
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-1 rounded-full bg-[#FFF0EA] px-4 py-2 text-[12px] font-extrabold text-[#DC0000] hover:bg-[#EE3E42] hover:text-white transition-colors whitespace-nowrap"
            >
              All Items
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {categories.map((cat) => {
              const isLiveBird = LIVE_BIRD_SLUGS.includes(cat.slug);
              const media = resolveCategoryOrProductMedia({
                slug: cat.slug,
                name: cat.name,
                fallbackImage: cat.image,
              });
              return (
                <Link
                  key={cat._id}
                  to={`/shop?category=${cat.slug}`}
                  className="group relative overflow-hidden rounded-[22px] bg-white border border-[#f5d8cc] shadow-[0_6px_22px_rgba(0,0,0,0.06)] hover:shadow-[0_14px_32px_rgba(220,0,0,0.14)] hover:border-[#EE3E42] transition-all duration-300"
                >
                  <div className="aspect-[4/3] sm:aspect-square w-full overflow-hidden">
                    <HoverVideoMedia
                      image={media.image}
                      video={media.video}
                      alt={cat.name}
                      isStudio={media.isStudio}
                      badgePosition="top-right"
                    />
                  </div>

                  {/* Subtle bottom gradient for crisp white title */}
                  <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/75 via-black/30 to-transparent pointer-events-none" />

                  {/* Clean Top-Left Category Type Pill */}
                  <span
                    className={`absolute top-3 left-3 z-10 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold shadow-xs ${
                      isLiveBird
                        ? 'bg-[#DC0000] text-white'
                        : 'bg-white/95 text-[#1E8E3E]'
                    }`}
                  >
                    {isLiveBird ? 'Live Bird' : 'Dressed Meat'}
                  </span>

                  {/* Bottom Title Only — Clean, Big, Zero Clutter */}
                  <div className="absolute inset-x-0 bottom-0 z-10 p-4 sm:p-5 flex items-end justify-between gap-2 pointer-events-none">
                    <h3 className="text-[17px] sm:text-[20px] font-extrabold text-white leading-tight drop-shadow-xs">
                      {cat.name}
                    </h3>
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/90 text-[#DC0000] group-hover:bg-[#EE3E42] group-hover:text-white transition-colors shadow-xs">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </Reveal>

      {/* ─── PRO PICKS FOR YOU (ABIS Pro Featured Section) ────────────────── */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-6 pb-10">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-[22px] sm:text-[26px] font-extrabold text-[#1f2937]">
              Pro Picks For You
            </h2>
            <p className="text-[13px] text-gray-500 mt-0.5">
              Tap ADD to pick Chamdi nikal ke or Bhuna Hua Chicken
            </p>
          </div>
          <Link
            to="/shop"
            className="text-[13px] font-bold text-[#DC0000] hover:underline whitespace-nowrap"
          >
            View All →
          </Link>
        </div>

        {error ? (
          <ErrorBanner message={error} onRetry={loadHomeData} />
        ) : loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-80 rounded-[18px] bg-[#FFF0EA] animate-pulse" />
            ))}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {(showAllProPicks ? proPicksSource : proPicksSource.slice(0, 3)).map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
            {proPicksSource.length > 3 && (
              <div className="mt-7 text-center">
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={() => setShowAllProPicks((v) => !v)}
                >
                  {showAllProPicks
                    ? 'Show Less'
                    : `View More (${proPicksSource.length - 3} more)`}
                </Button>
              </div>
            )}
          </>
        )}
      </section>


      {/* ─── LIVE BIRD SECTION (Full-Bleed Soft Peach Band) ───────────────── */}
      {liveBirdProducts.length > 0 && (
        <section className="bg-[#FFF0EA] border-y border-[#f5d8cc] py-10 mt-8">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
            <div className="flex items-end justify-between gap-4 mb-6">
              <div>
                <span className="inline-block rounded-full bg-[#DC0000] px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white mb-1.5">
                  Live Bird
                </span>
                <h2 className="text-[22px] sm:text-[26px] font-extrabold text-[#1f2937]">
                  Fresh Live Birds
                </h2>
                <p className="text-[13px] text-gray-600 mt-0.5">
                  Cockerel · Hyderabadi · Layer · Broiler · Parent
                </p>
              </div>
              <Link
                to="/shop?category=cockerel"
                className="text-[13px] font-bold text-[#DC0000] hover:underline whitespace-nowrap"
              >
                Explore Live Bird →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {(showAllLiveBirds ? liveBirdProducts : liveBirdProducts.slice(0, 3)).map(
                (product) => (
                  <ProductCard key={product._id} product={product} />
                )
              )}
            </div>
            {liveBirdProducts.length > 3 && (
              <div className="mt-7 text-center">
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={() => setShowAllLiveBirds((v) => !v)}
                >
                  {showAllLiveBirds
                    ? 'Show Less'
                    : `View More (${liveBirdProducts.length - 3} more)`}
                </Button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ─── DRESSED MEAT COUNTER ─────────────────────────────────────────── */}
      {dressedMeatProducts.length > 0 && (
        <section className="mx-auto max-w-[1280px] px-4 sm:px-6 py-10">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <span className="inline-block rounded-full bg-[#dcf5e8] px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#1E8E3E] mb-1.5">
                Dressed Meat
              </span>
              <h2 className="text-[22px] sm:text-[26px] font-extrabold text-[#1f2937]">
                Dressed Meat &amp; Cuts
              </h2>
              <p className="text-[13px] text-gray-500 mt-0.5">
                Broiler Dressed · Boneless · Leg · Wings · Lollipop · Layer Chicken Dressed
              </p>
            </div>
            <Link
              to="/shop?category=dressed-meat"
              className="text-[13px] font-bold text-[#DC0000] hover:underline whitespace-nowrap"
            >
              View All →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {(showAllDressed ? dressedMeatProducts : dressedMeatProducts.slice(0, 3)).map(
              (product) => (
                <ProductCard key={product._id} product={product} />
              )
            )}
          </div>
          {dressedMeatProducts.length > 3 && (
            <div className="mt-7 text-center">
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={() => setShowAllDressed((v) => !v)}
              >
                {showAllDressed
                  ? 'Show Less'
                  : `View More (${dressedMeatProducts.length - 3} more)`}
              </Button>
            </div>
          )}
        </section>
      )}

      {/* ─── WEIGHT CALCULATOR + DELIVERY PIN CHECKER ─────────────────────── */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-6 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 rounded-[20px] border border-gray-200 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-gray-100">
              <div>
                <p className="eyebrow-label text-[#DC0000]">Transparent Pricing</p>
                <h3 className="text-[20px] font-extrabold text-[#1f2937] mt-0.5">
                  Live Weight Price Calculator
                </h3>
              </div>
              <span className="rounded-full bg-[#FFF0EA] px-3 py-1 text-[12px] font-bold text-[#DC0000]">
                Example: {formatINR(examplePricePerKg)} / KG
              </span>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {EXAMPLE_WEIGHTS.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setCalcWeight(g)}
                  className={`rounded-full px-4 py-1.5 text-[12px] font-bold border transition-colors cursor-pointer ${
                    calcWeight === g
                      ? 'bg-[#EE3E42] border-[#EE3E42] text-white'
                      : 'bg-white border-gray-200 text-gray-700 hover:border-[#EE3E42]'
                  }`}
                >
                  {g >= 1000 ? `${g / 1000} KG` : `${g} g`}
                </button>
              ))}
            </div>

            <div className="mt-5 flex items-center justify-between rounded-[16px] bg-[#FFF0EA] border border-[#f5d8cc] px-5 py-4">
              <div>
                <span className="block text-[12px] font-bold text-gray-700">
                  {calcWeight / 1000} KG × {formatINR(examplePricePerKg)}/KG
                </span>
                <span className="block text-[11px] text-[#1E8E3E] font-semibold mt-0.5">
                  Pay only for exact weight ordered
                </span>
              </div>
              <span className="text-[32px] font-extrabold text-[#DC0000] leading-none">
                {formatINR(calculatePrice(examplePricePerKg, calcWeight))}
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <PincodeChecker />
          </div>
        </div>
      </section>


            {/* ─── CRIMSON GRADIENT MID-BANNER (Bulk Party & Hotel Orders) ──────── */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-6 py-4">
        <div className="rounded-[24px] sm:rounded-full bg-gradient-to-r from-[#DC0000] via-[#EE3E42] to-[#DC0000] px-6 sm:px-10 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-white shadow-md">
          <div className="text-center sm:text-left">
            <p className="text-[11px] font-bold uppercase tracking-widest text-white/85">
              Party · Hotel · Restaurant · Catering
            </p>
            <h3 className="text-[18px] sm:text-[22px] font-extrabold leading-tight mt-0.5">
              Need Bulk Chicken? Book Wholesale Supply Today
            </h3>
          </div>
          <Button to="/bulk-order" variant="white" size="md" className="shrink-0">
            Bulk Order Inquiry
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </section>



      {/* ─── STORIES FROM OUR HAPPY HOME (ABIS Pro Cream Grid Polaroids) ──── */}
      <Reveal>
        <section className="bg-cream-grid py-14 border-t border-[#f0e5dc]">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
            <div className="text-center mb-9">
              <p className="font-script text-[28px] text-[#DC0000] leading-none">
                Stories from our happy home
              </p>
              <h2 className="text-[24px] sm:text-[28px] font-extrabold text-[#1f2937] mt-1">
                Loved by Families Every Day
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {TESTIMONIALS.map((t) => (
                <div
                  key={t.name}
                  className={`relative rounded-[18px] bg-white p-5 pt-7 border border-[#efe5dd] shadow-[0_6px_20px_rgba(0,0,0,0.06)] flex flex-col justify-between transition-transform duration-200 hover:rotate-0 ${t.tilt}`}
                >
                  {/* Orange Pushpin */}
                  <span
                    aria-hidden="true"
                    className="absolute -top-2.5 left-1/2 -translate-x-1/2 h-5 w-5 rounded-full bg-[#EE3E42] border-2 border-white shadow-sm"
                  />
                  <div>
                    <div className="flex gap-0.5 text-[#DC0000] mb-3">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-[#DC0000]" />
                      ))}
                    </div>
                    <p className="text-[13px] leading-relaxed text-gray-700">&ldquo;{t.quote}&rdquo;</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-gray-100">
                    <p className="text-[13px] font-extrabold text-[#1f2937]">{t.name}</p>
                    <p className="text-[11px] font-semibold text-gray-500">{t.city}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </Reveal>
    </div>
  );
}
