import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Scale,
  Truck,
  ShieldCheck,
  Sparkles,
  ShoppingBag,
  Layers,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { calculatePrice, formatINR, resolveImageUrl } from '../lib/format';
import { useStore } from '../context/StoreContext';
import { Button } from '../components/ui/Button';
import { WaveDivider } from '../components/brand/WaveDivider';
import { OrganicBlob } from '../components/brand/OrganicBlob';
import {
  RosemarySprig,
  GarlicBulb,
  ButcherKnifeSketch,
} from '../components/brand/BotanicalLineArt';
import { ScrollIndicator } from '../components/brand/ScrollIndicator';
import { ProductCard } from '../components/shop/ProductCard';
import { PincodeChecker } from '../components/shop/PincodeChecker';
import { ErrorBanner } from '../components/ui/ErrorBanner';

const PROMISES = [
  { icon: Sparkles, title: 'Fresh Chicken', text: 'Prepared fresh daily and chilled carefully before dispatch — never frozen.' },
  { icon: Layers, title: 'Multiple Varieties', text: 'Whole birds, curry cuts, boneless fillets, drumsticks, wings, keema & more.' },
  { icon: Scale, title: 'Transparent Pricing', text: 'Exact per-KG rates with instant price calculation for every weight you choose.' },
  { icon: ShoppingBag, title: 'Easy Online Ordering', text: 'Add multiple cuts and weights to one basket and check out in under a minute.' },
  { icon: Truck, title: 'Doorstep Delivery', text: 'Reliable home delivery directly to your kitchen with live PIN code checks.' },
  { icon: ShieldCheck, title: 'Simple & Secure', text: 'Cash on Delivery, UPI, and configurable server-verified Razorpay payments.' },
];

const EXAMPLE_WEIGHTS = [250, 500, 750, 1000, 1500, 2000];

export function HomePage() {
  const { settings } = useStore();
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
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
        apiRequest('/api/products?featured=true&available=true'),
      ]);
      setCategories(catRes.categories || []);
      setFeatured((prodRes.products || []).slice(0, 6));
    } catch (err) {
      setError(err.message || 'Unable to load fresh chicken catalog.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHomeData();
  }, []);

  return (
    <div className="bg-[#fbf9f6] paper-grain overflow-hidden">
      {/* ─── HERO SECTION ─────────────────────────────────────────────────── */}
      <section className="relative pt-8 pb-12 sm:pt-10 sm:pb-14 lg:pt-14 lg:pb-20 overflow-hidden">
        {/* Decorative background botanical line-art */}
        <RosemarySprig
          color="#6aa8dc"
          className="hidden md:block absolute -left-8 top-10 h-64 w-36 opacity-55 -rotate-12"
        />
        <GarlicBulb
          color="#234386"
          className="hidden lg:block absolute left-[43%] bottom-6 h-24 w-24 opacity-25 rotate-12"
        />

        <div className="relative mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-6 relative z-10">
              <p className="eyebrow-label text-[#ed7328]">
                Artisan Fresh Retail · {settings.estimatedDeliveryTime}
              </p>

              <h1 className="font-display-hero font-semibold text-[38px] sm:text-[56px] lg:text-[68px] leading-[0.95] text-[#234386]">
                Fresh Chicken,
                <br />
                Delivered to Your
                <br />
                Doorstep!
              </h1>

              <p className="font-script text-[24px] sm:text-[32px] lg:text-[36px] leading-[1.1] text-[#234386]/90">
                Choose your cut, pick your exact weight — priced honestly.
              </p>

              <p className="max-w-lg text-[14px] sm:text-[16px] leading-[1.65] text-black/75">
                Discover a wide variety of fresh chicken products at Lucky Chicken. Choose your
                favourite cuts, select your preferred weight, check transparent pricing, and order
                conveniently from your home. We make fresh chicken shopping simple and hassle-free.
              </p>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4 pt-2">
                <Button to="/shop" size="lg" className="w-full sm:w-auto">
                  Shop Fresh Chicken
                </Button>
                <Button to="/shop" variant="secondary" size="lg" className="w-full sm:w-auto">
                  Explore All Products
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Right Hero Photo + Organic SVG Blobs */}
            <div className="lg:col-span-6 relative flex items-center justify-center mt-4 lg:mt-0">
              <OrganicBlob
                color="#ffc400"
                variant={1}
                className="absolute -top-6 -right-4 sm:-top-10 sm:-right-8 w-[220px] sm:w-[380px] lg:w-[440px] h-[220px] sm:h-[380px] lg:h-[440px] opacity-90"
              />
              <OrganicBlob
                color="#a2d3a6"
                variant={2}
                className="absolute -bottom-6 -left-4 sm:-bottom-12 sm:-left-6 w-[180px] sm:w-[280px] lg:w-[320px] h-[180px] sm:h-[280px] lg:h-[320px] opacity-85"
              />
              <div className="relative z-10 w-full max-w-[540px] overflow-hidden rounded-[8px] shadow-[-10px_10px_36px_0px_rgba(0,0,0,0.14)] sm:shadow-[-14px_10px_49px_0px_rgba(0,0,0,0.16)] bg-white p-2 sm:p-2.5">
                <img
                  src="/images/hero-chicken.jpg"
                  alt="Fresh whole chicken and herb-garnished cuts on a wooden butcher board"
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  className="w-full aspect-[4/3] object-cover rounded-[6px]"
                />
              </div>
            </div>
          </div>

          <div className="mt-12 flex justify-center">
            <ScrollIndicator targetId="promise" />
          </div>
        </div>
      </section>

      {/* ─── OUR PROMISE ──────────────────────────────────────────────────── */}
      <section id="promise" className="relative py-16 sm:py-20 bg-white">
        <ButcherKnifeSketch
          color="#6aa8dc"
          className="hidden lg:block absolute right-6 top-8 w-44 opacity-40 rotate-6"
        />
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="eyebrow-label text-[#ed7328]">Our Promise</p>
            <h2 className="font-display text-[40px] sm:text-[48px] text-[#234386] mt-2 leading-none">
              Simple, Transparent & Fresh
            </h2>
            <p className="font-script text-[28px] text-[#234386]/80 mt-2">
              Every cut trimmed cleanly, weighed accurately.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {PROMISES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-[8px] border border-black/10 bg-[#fbf9f6] p-6 transition-transform duration-200 hover:-translate-y-1"
                >
                  <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-white border border-[#234386]/15 text-[#234386]">
                    <Icon className="h-5 w-5" strokeWidth={1.6} />
                  </div>
                  <h3 className="font-display text-[26px] text-[#234386] leading-tight">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-black/70">{item.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── FEATURED CUTS (BURNT ORANGE EDITORIAL BAND) ──────────────────── */}
      <WaveDivider fill="#ed7328" bg="#ffffff" variant={1} />
      <section className="relative bg-[#ed7328] py-16 sm:py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="eyebrow-label text-white/90">Kitchen Favourites</p>
              <h2 className="font-display text-[44px] sm:text-[54px] text-white leading-[0.95] mt-1">
                Featured Fresh Cuts
              </h2>
              <p className="font-script text-[28px] text-[#ffc400] mt-1">
                Select your weight right on the card and see the exact price.
              </p>
            </div>
            <Button to="/shop" variant="white" size="md">
              Explore All Products
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>

          {error ? (
            <div className="rounded-[8px] bg-white p-6">
              <ErrorBanner message={error} onRetry={loadHomeData} />
            </div>
          ) : loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-96 rounded-[8px] bg-white/30 animate-pulse" />
              ))}
            </div>
          ) : featured.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {featured.map((product) => (
                <ProductCard key={product._id} product={product} onOrange />
              ))}
            </div>
          ) : (
            <div className="rounded-[8px] bg-white p-10 text-center text-[#234386]">
              <p className="font-display text-[28px]">Fresh cuts are being stocked</p>
              <p className="text-sm text-black/65 mt-2">
                Please run the seed script or add products from the Admin Dashboard.
              </p>
            </div>
          )}
        </div>
      </section>
      <WaveDivider fill="#fbf9f6" bg="#ed7328" variant={3} />

      {/* ─── PRODUCT CATEGORIES ───────────────────────────────────────────── */}
      <section className="relative py-16 sm:py-20">
        <RosemarySprig
          color="#234386"
          className="hidden lg:block absolute -right-6 bottom-8 h-64 w-36 opacity-20 rotate-12"
        />
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="eyebrow-label text-[#ed7328]">Browse by Category</p>
            <h2 className="font-display text-[42px] sm:text-[50px] text-[#234386] leading-none mt-2">
              Every Cut for Your Kitchen
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                to={`/shop?category=${cat.slug}`}
                className="editorial-card group overflow-hidden flex flex-col"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#fbf9f6]">
                  <img
                    src={resolveImageUrl(cat.image)}
                    alt={cat.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  <span className="absolute bottom-3 left-3 font-nav text-[10px] tracking-[0.18em] text-[#ffc400]">
                    {cat.productCount || 0} Varieties
                  </span>
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="font-display text-[26px] text-[#234386] group-hover:text-[#ed7328] transition-colors">
                    {cat.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-black/65 flex-1">
                    {cat.description}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 font-nav text-[11px] tracking-[0.15em] text-[#234386]">
                    Order Now
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── TRANSPARENT WEIGHT PRICING DEMO ──────────────────────────────── */}
      <section className="py-16 bg-white relative">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-4">
              <p className="eyebrow-label text-[#ed7328]">Dynamic Pricing Formula</p>
              <h2 className="font-display text-[42px] sm:text-[48px] text-[#234386] leading-[0.95]">
                Pay Strictly for the Weight You Choose
              </h2>
              <p className="font-script text-[28px] text-[#234386]/80">
                No hidden math, no surprise billing.
              </p>
              <p className="text-sm leading-relaxed text-black/70">
                Every product at Lucky Chicken has a clear price per kilogram controlled live by our
                store. Whether you need 250g for a quick lunch or 3 KG for a family feast, your
                exact price updates instantaneously:
              </p>
              <div className="rounded-[8px] border border-[#234386]/20 bg-[#fbf9f6] px-4 py-3 text-sm font-medium text-[#234386]">
                Total Price = Price Per KG × Selected Weight in KG
              </div>
              <div className="pt-2">
                <Button to="/shop" size="md">
                  Get It Delivered
                </Button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-[8px] bg-[#fbf9f6] border border-black/10 p-6 sm:p-8 shadow-[-14px_10px_49px_0px_rgba(0,0,0,0.06)]">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-black/10">
                  <div>
                    <p className="eyebrow-label text-[#234386]/65 !text-[10px]">Live Example</p>
                    <h3 className="font-display text-[28px] text-[#234386]">
                      Fresh Chicken Curry Cut
                    </h3>
                  </div>
                  <span className="rounded-[32px] bg-[#234386] px-4 py-1.5 text-sm font-semibold text-white">
                    {formatINR(examplePricePerKg)} / KG
                  </span>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  {EXAMPLE_WEIGHTS.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setCalcWeight(g)}
                      className={`rounded-[32px] px-4 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                        calcWeight === g
                          ? 'bg-[#234386] border-[#234386] text-white'
                          : 'bg-white border-black/15 text-[#234386] hover:border-[#234386]'
                      }`}
                    >
                      {g >= 1000 ? `${g / 1000} KG` : `${g} g`}
                    </button>
                  ))}
                </div>

                <div className="mt-6 flex items-center justify-between rounded-[8px] bg-white p-5 border border-[#234386]/15">
                  <div>
                    <span className="block font-nav text-[10px] tracking-[0.16em] text-black/50">
                      Calculated Total ({calcWeight / 1000} KG × {formatINR(examplePricePerKg)})
                    </span>
                    <span className="block text-xs text-black/55 mt-0.5">
                      Validated automatically on our server at checkout
                    </span>
                  </div>
                  <span className="font-display text-[44px] leading-none text-[#234386]">
                    {formatINR(calculatePrice(examplePricePerKg, calcWeight))}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-3 sm:grid-cols-6 gap-2 text-center">
                  {EXAMPLE_WEIGHTS.map((g) => (
                    <div
                      key={g}
                      className={`rounded-[6px] py-2 px-1 border text-xs ${
                        calcWeight === g
                          ? 'border-[#ed7328] bg-[#ed7328]/10 text-[#234386] font-semibold'
                          : 'border-black/8 bg-white text-black/65'
                      }`}
                    >
                      <div className="text-[10px] opacity-75">
                        {g >= 1000 ? `${g / 1000} KG` : `${g}g`}
                      </div>
                      <div>{formatINR(calculatePrice(examplePricePerKg, g))}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── PIN CODE CHECKER + ABOUT US ─────────────────────────────────── */}
      <section className="relative py-16 sm:py-20">
        <OrganicBlob
          color="#d2b68c"
          variant={3}
          className="hidden lg:block absolute -left-24 top-12 w-72 h-72 opacity-25"
        />
        <div className="relative mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7">
            <PincodeChecker />
          </div>
          <div className="lg:col-span-5 space-y-4 lg:pt-2">
            <p className="eyebrow-label text-[#ed7328]">About Lucky Chicken</p>
            <h2 className="font-display text-[38px] text-[#234386] leading-none">
              Reliable Chicken Shopping, Right From Home
            </h2>
            <p className="text-sm leading-relaxed text-black/75">
              Lucky Chicken makes buying fresh chicken easier and more convenient. We offer a wide
              selection of chicken varieties and cuts to suit different cooking needs. Customers can
              browse products, choose their desired weight, and place orders online for doorstep
              delivery.
            </p>
            <p className="text-sm leading-relaxed text-black/75">
              Our goal is to provide a convenient and reliable chicken shopping experience.
            </p>
            <Button to="/contact" variant="secondary" size="sm">
              Contact Lucky Chicken
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
