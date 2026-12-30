import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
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

const HERO_SLIDES = [
  {
    id: 'fresh-cuts',
    theme: 'red',
    script: 'Your craving',
    headline: 'FRESH CHICKEN, CUT YOUR WAY',
    sub: 'Chamdi nikal ke (Without Skin) · bhunj ke chicken (Roasted)',
    cta: 'Order Now',
    to: '/shop',
    secondaryCta: 'Track Order',
    secondaryTo: '/track-order',
    image: '/images/banner-fresh-cuts.png',
    mobileImage: '/images/banner-fresh-cuts-mobile.png',
    badge: '100% FRESH · CUT ON ORDER',
  },
  {
    id: 'live-birds',
    theme: 'peach',
    script: 'Farm Fresh Daily',
    headline: 'FRESH LIVE BIRDS, WEIGHED LIVE',
    sub: 'Cockerel · Hyderabadi · Broiler · Layer · Gavrani — Enter exact KG weight',
    cta: 'Explore Live Birds',
    to: '/shop?type=live',
    secondaryCta: null,
    secondaryTo: null,
    image: '/images/banner-live-birds.png',
    mobileImage: '/images/banner-live-birds-mobile.png',
    badge: 'LIVE BIRD · 2-MIN SHOP CONFIRMATION',
  },
  {
    id: 'bulk-orders',
    theme: 'dark',
    script: 'Party, Hotel & Catering',
    headline: 'BULK CHICKEN ORDERS MADE EASY',
    sub: 'Daily fresh supply for weddings, hotels & events · +91 90211 22131',
    cta: 'Book Bulk Order',
    to: '/bulk-order',
    secondaryCta: null,
    secondaryTo: null,
    image: '/images/banner-bulk-orders.png',
    mobileImage: '/images/banner-bulk-orders-mobile.png',
    badge: 'WHOLESALE RATES · NAGPUR DELIVERY',
  },
];

const QUICK_CATEGORIES = [
  { label: 'All Items', to: '/shop', image: '/images/dressed-curry-cut.jpg' },
  { label: 'Dressed Cuts', to: '/shop?type=dressed', image: '/images/dressed-legs.jpg' },
  { label: 'Boneless', to: '/shop?search=boneless', image: '/images/dressed-boneless.jpg' },
  { label: 'Wings & Lollipop', to: '/shop?search=wings', image: '/images/dressed-wings-lollipop.jpg' },
  { label: 'Live Bird', to: '/shop?type=live', image: '/images/live-hyderabadi.jpg' },
];

export function HomePage() {
  const { settings } = useStore();
  const [categories, setCategories] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [calcWeight, setCalcWeight] = useState(500);
  const [showAllLiveBirds, setShowAllLiveBirds] = useState(false);
  const [showAllDressed, setShowAllDressed] = useState(false);
  const [heroIdx, setHeroIdx] = useState(0);
  const examplePricePerKg = 240;

  useEffect(() => {
    const id = setInterval(() => {
      setHeroIdx((i) => (i + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => clearInterval(id);
  }, []);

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

  const liveBirdProducts = allProducts.filter((p) =>
    LIVE_BIRD_SLUGS.includes(p.category?.slug)
  );
  const dressedMeatProducts = allProducts.filter(
    (p) => p.category?.slug === 'dressed-meat'
  );

  const activeSlide = HERO_SLIDES[heroIdx];
  const isLightSlide = activeSlide.theme === 'peach';
  const mobileTopBg =
    activeSlide.theme === 'dark'
      ? 'bg-[#151c27]'
      : activeSlide.theme === 'peach'
        ? 'bg-[#FFF0EA]'
        : 'bg-gradient-to-br from-[#EB3A42] to-[#DC0000]';

  const prevSlide = () =>
    setHeroIdx((i) => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  const nextSlide = () => setHeroIdx((i) => (i + 1) % HERO_SLIDES.length);

  return (
    <div className="bg-white min-h-screen">
      {/* ─── FULL-WIDTH 16:6 LAPTOP & RESPONSIVE MOBILE HERO CAROUSEL ────── */}
      <section className="bg-gradient-to-b from-[#EB3A42] via-[#DC0000] to-[#FFF0EA] pt-3.5 pb-6 sm:pt-5 sm:pb-7">
        <div className="mx-auto max-w-[1320px] px-3 sm:px-6">
          <div className="relative overflow-hidden rounded-[22px] sm:rounded-[26px] shadow-[0_16px_44px_rgba(160,0,0,0.22)] border border-white/30">
            {/* ── LAPTOP / DESKTOP 16:6 FULL-BLEED BANNER ── */}
            <div className="hidden md:block relative w-full aspect-[16/6] min-h-[340px] max-h-[460px] overflow-hidden">
              <img
                key={activeSlide.image}
                src={activeSlide.image}
                alt={activeSlide.headline}
                loading="eager"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover object-right animate-fade-in"
              />

              {/* Text & CTA Overlay on Left Canvas */}
              <div className="relative z-10 h-full flex flex-col justify-center px-10 lg:px-14 max-w-[54%] space-y-3 animate-fade-in">
                <span
                  className={`w-fit inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10.5px] font-extrabold tracking-wider uppercase shadow-xs ${
                    activeSlide.theme === 'peach'
                      ? 'bg-[#DC0000] text-white'
                      : activeSlide.theme === 'dark'
                        ? 'bg-[#DC0000] text-white'
                        : 'bg-[#1E8E3E] text-white'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {activeSlide.badge}
                </span>

                <div>
                  <p
                    className={`font-script text-[28px] lg:text-[34px] leading-none ${
                      isLightSlide ? 'text-[#DC0000]' : 'text-[#ffe082]'
                    }`}
                  >
                    {activeSlide.script}
                  </p>
                  <h1
                    className={`font-display-hero text-[30px] lg:text-[42px] xl:text-[46px] font-extrabold leading-[1.06] mt-1 ${
                      isLightSlide ? 'text-[#1f2937]' : 'text-white'
                    }`}
                  >
                    {activeSlide.headline}
                  </h1>
                </div>

                <p
                  className={`text-[13px] lg:text-[14.5px] font-medium leading-relaxed max-w-md ${
                    isLightSlide ? 'text-gray-700' : 'text-white/90'
                  }`}
                >
                  {activeSlide.sub}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    to={activeSlide.to}
                    className={`inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-[13px] font-extrabold shadow-md transition-transform hover:scale-[1.03] active:scale-95 ${
                      activeSlide.theme === 'red'
                        ? 'bg-white text-[#DC0000] hover:bg-[#FFF0EA]'
                        : 'bg-[#DC0000] text-white hover:bg-[#b80000]'
                    }`}
                  >
                    {activeSlide.cta}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  {activeSlide.secondaryCta && (
                    <Link
                      to={activeSlide.secondaryTo}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/70 bg-white/15 backdrop-blur-xs px-5 py-2.5 text-[13px] font-bold text-white hover:bg-white/25 transition-colors"
                    >
                      {activeSlide.secondaryCta}
                    </Link>
                  )}
                </div>

                <div
                  className={`flex flex-wrap gap-x-4 gap-y-1 pt-1 text-[11px] font-bold ${
                    isLightSlide ? 'text-gray-600' : 'text-white/85'
                  }`}
                >
                  <span className="inline-flex items-center gap-1">
                    <ThermometerSnowflake className="h-3.5 w-3.5" />
                    Chill Below 4°C
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Scale className="h-3.5 w-3.5" />
                    Exact Weight
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Truck className="h-3.5 w-3.5" />
                    Free Delivery above {formatINR(settings.freeDeliveryThreshold)}
                  </span>
                </div>
              </div>

              {/* Left / Right Carousel Arrows */}
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous banner"
                className="absolute left-3 top-1/2 -translate-y-1/2 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/25 hover:bg-black/45 text-white backdrop-blur-xs transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next banner"
                className="absolute right-3 top-1/2 -translate-y-1/2 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/25 hover:bg-black/45 text-white backdrop-blur-xs transition-colors cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            {/* ── MOBILE FULL-BLEED 3:4 BANNER (Overlay on Top Canvas, Photo Below) ── */}
            <div className={`md:hidden relative w-full aspect-[3/4] max-h-[500px] overflow-hidden ${mobileTopBg}`}>
              <img
                key={`m-${activeSlide.mobileImage}`}
                src={activeSlide.mobileImage}
                alt={activeSlide.headline}
                loading="eager"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover object-bottom animate-fade-in"
              />

              {/* Centered Copy & CTA positioned cleanly in the upper solid canvas */}
              <div className="relative z-10 px-5 pt-5 pb-3 text-center flex flex-col items-center space-y-2 animate-fade-in">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[9.5px] font-extrabold tracking-wider uppercase shadow-xs ${
                    activeSlide.theme === 'red'
                      ? 'bg-[#1E8E3E] text-white'
                      : 'bg-[#DC0000] text-white'
                  }`}
                >
                  <CheckCircle2 className="h-3 w-3" />
                  {activeSlide.badge}
                </span>

                <div>
                  <p
                    className={`font-script text-[24px] leading-none ${
                      isLightSlide ? 'text-[#DC0000]' : 'text-[#ffe082]'
                    }`}
                  >
                    {activeSlide.script}
                  </p>
                  <h1
                    className={`font-display-hero text-[22px] sm:text-[26px] font-extrabold leading-[1.08] mt-1 ${
                      isLightSlide ? 'text-[#1f2937]' : 'text-white'
                    }`}
                  >
                    {activeSlide.headline}
                  </h1>
                </div>

                <p
                  className={`text-[12px] font-medium leading-snug max-w-[290px] ${
                    isLightSlide ? 'text-gray-700' : 'text-white/90'
                  }`}
                >
                  {activeSlide.sub}
                </p>

                <div className="pt-0.5">
                  <Link
                    to={activeSlide.to}
                    className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-[12px] font-extrabold shadow-md active:scale-95 transition-transform ${
                      activeSlide.theme === 'red'
                        ? 'bg-white text-[#DC0000]'
                        : 'bg-[#DC0000] text-white'
                    }`}
                  >
                    {activeSlide.cta}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              {/* Mobile Prev / Next Tap Arrows */}
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous banner"
                className="absolute left-2 top-1/2 -translate-y-1/2 z-20 inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/25 text-white backdrop-blur-xs cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next banner"
                className="absolute right-2 top-1/2 -translate-y-1/2 z-20 inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/25 text-white backdrop-blur-xs cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Slide Dots */}
          <div className="mt-3.5 flex items-center justify-center gap-2">
            {HERO_SLIDES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setHeroIdx(idx)}
                aria-label={`Slide ${idx + 1}`}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  heroIdx === idx ? 'w-7 bg-[#DC0000]' : 'w-2 bg-[#DC0000]/30 hover:bg-[#DC0000]/60'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ─── ABIS PRO CIRCULAR QUICK CATEGORY STRIP (Desktop & Mobile) ────── */}
      <section className="bg-white border-b border-gray-100 py-5 sm:py-7">
        <div className="mx-auto max-w-[1280px] px-3 sm:px-6">
          <div className="flex items-center justify-start sm:justify-center gap-4 sm:gap-9 overflow-x-auto no-scrollbar pb-1">
            {QUICK_CATEGORIES.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className="group flex flex-col items-center gap-2 shrink-0 w-[68px] sm:w-[88px] text-center"
              >
                <div className="h-14 w-14 sm:h-[74px] sm:w-[74px] rounded-full overflow-hidden border-2 border-[#f5d8cc] bg-[#FFF0EA] shadow-xs group-hover:border-[#DC0000] group-hover:scale-105 transition-all">
                  <img
                    src={item.image}
                    alt={item.label}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <span className="text-[11px] sm:text-[12px] font-bold text-[#1f2937] group-hover:text-[#DC0000] leading-tight">
                  {item.label}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SHOP BY CATEGORY (2 Main Categories: Dressed Chicken & Live Bird) */}
      <Reveal>
        <section className="mx-auto max-w-[1280px] px-4 sm:px-6 py-8 sm:py-11">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="text-[22px] sm:text-[30px] font-extrabold text-[#1f2937] leading-tight">
                Shop by Category
              </h2>
              <p className="text-[12.5px] sm:text-[13px] text-gray-500 mt-1">
                Choose Dressed Chicken or Fresh Live Bird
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
            {/* 1. Dressed Chicken (Clean ABIS Pro Studio Shot) */}
            <Link
              to="/shop?type=dressed"
              className="group relative overflow-hidden rounded-[22px] sm:rounded-[24px] bg-white border border-[#f5d8cc] shadow-[0_8px_28px_rgba(0,0,0,0.07)] hover:shadow-[0_16px_38px_rgba(220,0,0,0.14)] hover:border-[#EE3E42] transition-all duration-300"
            >
              <div className="aspect-[16/10] w-full overflow-hidden">
                <img
                  src="/images/dressed-curry-cut.jpg"
                  alt="Dressed Chicken"
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-108"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />
              <span className="absolute top-4 left-4 z-10 rounded-full bg-white/95 px-3 py-1 text-[11px] font-extrabold text-[#1E8E3E] shadow-xs">
                Cleaned &amp; Ready to Cook
              </span>
              <div className="absolute inset-x-0 bottom-0 z-10 p-5 sm:p-7 flex items-end justify-between gap-4">
                <div>
                  <h3 className="text-[24px] sm:text-[28px] font-extrabold text-white leading-tight">
                    Dressed Chicken
                  </h3>
                  <p className="text-[12.5px] sm:text-[13.5px] text-white/85 mt-1">
                    Broiler Dressed · Boneless · Leg · Wings · Lollipop · Layer Dressed
                  </p>
                </div>
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#DC0000] group-hover:bg-[#EE3E42] group-hover:text-white transition-colors shadow-md">
                  <ArrowRight className="h-5 w-5" />
                </span>
              </div>
            </Link>

            {/* 2. Live Bird (Hover-to-Play 360° Video!) */}
            <Link
              to="/shop?type=live"
              className="group relative overflow-hidden rounded-[24px] bg-white border border-[#f5d8cc] shadow-[0_8px_28px_rgba(0,0,0,0.07)] hover:shadow-[0_16px_38px_rgba(220,0,0,0.14)] hover:border-[#EE3E42] transition-all duration-300"
            >
              <div className="aspect-[16/10] w-full overflow-hidden">
                <HoverVideoMedia
                  image="/images/live-hyderabadi.jpg"
                  video="/videos/hyderabadi.mp4"
                  alt="Live Bird"
                  isStudio
                  badgePosition="top-right"
                />
              </div>
              <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/80 via-black/35 to-transparent pointer-events-none" />
              <span className="absolute top-4 left-4 z-10 rounded-full bg-[#DC0000] px-3 py-1 text-[11px] font-extrabold text-white shadow-xs">
                800 g – 2 KG Average Weight
              </span>
              <div className="absolute inset-x-0 bottom-0 z-10 p-5 sm:p-7 flex items-end justify-between gap-4 pointer-events-none">
                <div>
                  <h3 className="text-[24px] sm:text-[28px] font-extrabold text-white leading-tight">
                    Live Bird
                  </h3>
                  <p className="text-[12.5px] sm:text-[13.5px] text-white/90 mt-1">
                    Cockerel · Hyderabadi · Layer · Broiler · Parent · Gavrani
                  </p>
                </div>
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#DC0000] group-hover:bg-[#EE3E42] group-hover:text-white transition-colors shadow-md">
                  <ArrowRight className="h-5 w-5" />
                </span>
              </div>
            </Link>
          </div>
        </section>
      </Reveal>

      {error && (
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 pb-6">
          <ErrorBanner message={error} onRetry={loadHomeData} />
        </div>
      )}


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

          {/* Mobile: ABIS Pro horizontal peeking slider | Tablet/Desktop: 2-col / 3-col grid */}
          <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:gap-5 no-scrollbar">
            {(showAllDressed ? dressedMeatProducts : dressedMeatProducts.slice(0, 3)).map(
              (product) => (
                <div
                  key={product._id}
                  className="w-[82vw] max-w-[310px] shrink-0 snap-start sm:w-auto sm:max-w-none"
                >
                  <ProductCard product={product} />
                </div>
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
    </div>
  );
}
