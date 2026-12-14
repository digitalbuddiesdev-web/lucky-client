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
import { calculatePrice, formatINR, resolveImageUrl } from '../lib/format';
import { useStore } from '../context/StoreContext';
import { Button } from '../components/ui/Button';
import { ProductCard } from '../components/shop/ProductCard';
import { PincodeChecker } from '../components/shop/PincodeChecker';
import { ErrorBanner } from '../components/ui/ErrorBanner';
import { Reveal } from '../components/ui/Reveal';

const TESTIMONIALS = [
  {
    name: 'Priya Deshmukh',
    city: 'Nagpur',
    quote: 'The curry cut pieces are super clean, fresh, and never smelly. Weight matches exactly what I pay for!',
  },
  {
    name: 'Rohan Kulkarni',
    city: 'Nagpur',
    quote: 'Ordered boneless breast and drumsticks for Sunday BBQ — delivered chilled right to my doorstep.',
  },
  {
    name: 'Sneha Joshi',
    city: 'Pune',
    quote: 'Love the live weight calculator! I can pick 750g or 1.25 KG and see the exact price instantly.',
  },
  {
    name: 'Amit Verma',
    city: 'Nagpur',
    quote: 'Best desi country chicken online. Transparent pricing and smooth tracking from kitchen to door.',
  },
];

const EXAMPLE_WEIGHTS = [250, 500, 750, 1000, 1500, 2000];

export function HomePage() {
  const { settings } = useStore();
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [calcWeight, setCalcWeight] = useState(500);
  const examplePricePerKg = 240;

  const loadHomeData = async () => {
    setLoading(true);
    setError('');
    try {
      const [catRes, prodRes] = await Promise.all([
        apiRequest('/api/categories'),
        apiRequest('/api/products?available=true'),
      ]);
      const prods = prodRes.products || [];
      setCategories(catRes.categories || []);
      setAllProducts(prods);
      setFeatured(prods.filter((p) => p.isFeatured).slice(0, 8));
    } catch (err) {
      setError(err.message || 'Unable to load fresh chicken catalog.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHomeData();
  }, []);

  const budgetCuts = allProducts.filter((p) => p.pricePerKg <= 300).slice(0, 4);

  return (
    <div className="bg-white min-h-screen">
      {/* ─── HERO BANNER (Licious Crisp Split Banner) ─────────────────────── */}
      <section className="bg-gradient-to-r from-[#FDF2F4] via-[#fff7f8] to-[#ffffff] border-b border-[#f5dfe4]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-8 sm:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-4 animate-fade-in-up">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#f3c4cf] px-3 py-1 text-[11px] font-bold text-[#D11243]">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#1d9b5e]" />
                Fresh · Antibiotic-Residue Free · {settings.estimatedDeliveryTime}
              </span>

              <h1 className="font-display-hero text-[34px] sm:text-[46px] lg:text-[52px] font-extrabold leading-[1.06] text-[#1f2937]">
                Fresh Chicken, Delivered{' '}
                <span className="text-[#D11243]">to Your Doorstep</span>
              </h1>

              <p className="text-[14px] sm:text-[15px] leading-relaxed text-gray-600 max-w-lg">
                Choose your favourite cuts, pick your exact weight from 250g to 3 KG (or custom
                weight), check transparent per-KG pricing, and get chilled fresh chicken delivered
                straight to your kitchen.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <Button to="/shop" size="lg" className="w-full sm:w-auto">
                  Shop Fresh Chicken
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button to="/track-order" variant="secondary" size="lg" className="w-full sm:w-auto">
                  Track Your Order
                </Button>
              </div>

              {/* Compact Trust Strip */}
              <div className="flex flex-wrap gap-x-5 gap-y-2 pt-2 text-[12px] font-semibold text-gray-700">
                <span className="inline-flex items-center gap-1.5">
                  <ThermometerSnowflake className="h-4 w-4 text-[#D11243]" />
                  0°–4°C Chilled
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Scale className="h-4 w-4 text-[#D11243]" />
                  Net Weight Pricing
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-[#1d9b5e]" />
                  Hygienically Packed
                </span>
              </div>
            </div>

            <div className="lg:col-span-6 animate-fade-in-up" style={{ animationDelay: '90ms' }}>
              <div className="relative overflow-hidden rounded-[16px] shadow-[0_14px_38px_rgba(0,0,0,0.12)] border border-white bg-white">
                <img
                  src="/images/hero-chicken.jpg"
                  alt="Fresh whole chicken and herb-garnished cuts"
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  className="w-full aspect-[4/3] object-cover"
                />
                <div className="absolute bottom-3 left-3 right-3 sm:right-auto rounded-[10px] bg-white/95 backdrop-blur-xs px-4 py-2.5 shadow-md flex items-center gap-3">
                  <span className="h-9 w-9 rounded-full bg-[#FDF2F4] flex items-center justify-center text-[#D11243]">
                    <Truck className="h-5 w-5" />
                  </span>
                  <div className="leading-tight">
                    <p className="text-[12px] font-extrabold text-[#1f2937]">
                      Free Delivery above {formatINR(settings.freeDeliveryThreshold)}
                    </p>
                    <p className="text-[11px] text-gray-500">
                      Never frozen · Cut fresh on order
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SHOP BY CATEGORIES (Licious Circular Thumbnails) ─────────────── */}
      <Reveal>
        <section className="mx-auto max-w-[1280px] px-4 sm:px-6 py-10 sm:py-12">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-[22px] sm:text-[26px] font-extrabold text-[#1f2937]">
              Shop by categories
            </h2>
            <p className="text-[13px] text-gray-500 mt-0.5">
              Freshest chicken cuts and much more!
            </p>
          </div>
          <Link
            to="/shop"
            className="text-[13px] font-bold text-[#D11243] hover:underline whitespace-nowrap"
          >
            View All →
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 sm:gap-8">
          {categories.map((cat) => (
            <Link
              key={cat._id}
              to={`/shop?category=${cat.slug}`}
              className="group flex flex-col items-center text-center"
            >
              <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-full overflow-hidden border-2 border-[#f5dfe4] group-hover:border-[#D11243] shadow-sm transition-all duration-200 bg-[#f7f7f7]">
                <img
                  src={resolveImageUrl(cat.image)}
                  alt={cat.name}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-108"
                />
              </div>
              <h3 className="mt-3 text-[14px] sm:text-[15px] font-bold text-[#1f2937] group-hover:text-[#D11243] transition-colors">
                {cat.name}
              </h3>
              <span className="text-[11px] text-gray-500 mt-0.5">
                {cat.productCount || 0} cuts
              </span>
            </Link>
          ))}
        </div>
        </section>
      </Reveal>

      {/* ─── BESTSELLERS (Our Current Hits) ───────────────────────────────── */}
      <section className="bg-[#f7f7f7] py-10 sm:py-12 border-y border-gray-100">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="text-[22px] sm:text-[26px] font-extrabold text-[#1f2937]">
                Bestsellers
              </h2>
              <p className="text-[13px] text-gray-500 mt-0.5">
                Most popular cuts near you — pick your weight &amp; add instantly!
              </p>
            </div>
            <Link
              to="/shop"
              className="text-[13px] font-bold text-[#D11243] hover:underline whitespace-nowrap"
            >
              Explore All →
            </Link>
          </div>

          {error ? (
            <ErrorBanner message={error} onRetry={loadHomeData} />
          ) : loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-80 rounded-[12px] bg-white animate-pulse border border-gray-200" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {featured.slice(0, 8).map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ─── CRAVINGS ON A BUDGET + DYNAMIC WEIGHT CALCULATOR ─────────────── */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-6 py-10 sm:py-12 space-y-12">
        {budgetCuts.length > 0 && (
          <div>
            <div className="flex items-end justify-between gap-4 mb-6">
              <div>
                <h2 className="text-[22px] sm:text-[26px] font-extrabold text-[#1f2937]">
                  Everyday Value Cuts
                </h2>
                <p className="text-[13px] text-gray-500 mt-0.5">
                  Fresh daily staples under ₹300 / KG
                </p>
              </div>
              <Link
                to="/shop"
                className="text-[13px] font-bold text-[#D11243] hover:underline whitespace-nowrap"
              >
                View All →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {budgetCuts.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          </div>
        )}

        {/* Transparent Dynamic Pricing Calculator + PIN Checker */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 rounded-[14px] border border-gray-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-gray-100">
              <div>
                <p className="eyebrow-label text-[#D11243]">Transparent Pricing</p>
                <h3 className="text-[20px] font-extrabold text-[#1f2937] mt-0.5">
                  Live Weight Price Calculator
                </h3>
              </div>
              <span className="rounded-full bg-[#FDF2F4] px-3 py-1 text-[12px] font-bold text-[#D11243]">
                Example: {formatINR(examplePricePerKg)} / KG
              </span>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {EXAMPLE_WEIGHTS.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setCalcWeight(g)}
                  className={`rounded-[8px] px-3.5 py-2 text-[12px] font-semibold border transition-colors cursor-pointer ${
                    calcWeight === g
                      ? 'bg-[#D11243] border-[#D11243] text-white'
                      : 'bg-white border-gray-200 text-gray-700 hover:border-[#D11243]'
                  }`}
                >
                  {g >= 1000 ? `${g / 1000} KG` : `${g} g`}
                </button>
              ))}
            </div>

            <div className="mt-5 flex items-center justify-between rounded-[10px] bg-[#FDF2F4] border border-[#f5dfe4] px-4 py-4">
              <div>
                <span className="block text-[11px] font-semibold text-gray-600">
                  {calcWeight / 1000} KG × {formatINR(examplePricePerKg)}/KG
                </span>
                <span className="block text-[11px] text-[#1d9b5e] font-semibold mt-0.5">
                  Server-verified net weight price
                </span>
              </div>
              <span className="text-[32px] font-extrabold text-[#D11243] leading-none">
                {formatINR(calculatePrice(examplePricePerKg, calcWeight))}
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <PincodeChecker />
          </div>
        </div>
      </section>

      {/* ─── WHAT OUR CUSTOMERS SAY (Licious Blush Pink Band) ─────────────── */}
      <Reveal>
        <section className="bg-[#FDF2F4] py-12 border-t border-[#f8dce2]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
          <div className="mb-7">
            <h2 className="text-[22px] sm:text-[26px] font-extrabold text-[#1f2937]">
              What our customers say
            </h2>
            <p className="text-[13px] text-gray-600 mt-0.5">
              Hear it directly from families cooking with Lucky Chicken
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.name}
                className="rounded-[12px] bg-white p-5 border border-[#f5dfe4] shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex gap-0.5 text-[#D11243] mb-3">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-[#D11243]" />
                    ))}
                  </div>
                  <p className="text-[13px] leading-relaxed text-gray-700">&ldquo;{t.quote}&rdquo;</p>
                </div>
                <div className="mt-4 pt-3 border-t border-gray-100">
                  <p className="text-[13px] font-bold text-[#1f2937]">{t.name}</p>
                  <p className="text-[11px] text-gray-500">{t.city}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        </section>
      </Reveal>

      {/* ─── PRE-FOOTER TRUST PROMISE BAND (Licious Signature) ────────────── */}
      <section className="bg-[#fff7f8] py-12 border-t border-[#f5dfe4]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-2 border-t-2 border-[#D11243] pt-4">
            <h3 className="text-[16px] font-extrabold text-[#1f2937]">
              We will sell only the chicken we would eat ourselves.
            </h3>
            <p className="text-[13px] text-gray-600 leading-relaxed">
              Every bird is selected for tenderness, cleaned thoroughly, and free from added
              hormones or antibiotic residue.
            </p>
          </div>
          <div className="space-y-2 border-t-2 border-[#D11243] pt-4">
            <h3 className="text-[16px] font-extrabold text-[#1f2937]">
              If it&rsquo;s not fresh, we won&rsquo;t sell it.
            </h3>
            <p className="text-[13px] text-gray-600 leading-relaxed">
              Maintained in a strict <strong>0°–4°C cold chain</strong> from cut to doorstep so
              your chicken stays naturally juicy — never frozen.
            </p>
          </div>
          <div className="space-y-2 border-t-2 border-[#D11243] pt-4">
            <h3 className="text-[16px] font-extrabold text-[#1f2937]">
              We charge only for what you cook.
            </h3>
            <p className="text-[13px] text-gray-600 leading-relaxed">
              Transparent per-KG rates based on prepped net weight — trimmed, cleaned, and weighed
              accurately before dispatch.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
