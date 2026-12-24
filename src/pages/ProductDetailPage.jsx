import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Plus,
  Minus,
  Scale,
  Check,
  Zap,
  ThermometerSnowflake,
  ShieldCheck,
  ChevronRight,
  AlertCircle,
  Heart,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import {
  isLiveBirdProduct,
  LIVE_BIRD_WEIGHT_RANGES,
  PREP_STYLE_OPTIONS,
} from '../lib/constants';
import { calculatePrice, formatINR, formatWeight, resolveImageUrl } from '../lib/format';
import { resolveCategoryOrProductMedia } from '../lib/mediaMap';
import { useCart } from '../context/CartContext';
import { useFavourites } from '../context/FavouritesContext';
import { useStore } from '../context/StoreContext';
import { useToast } from '../components/ui/Toast';
import { Button } from '../components/ui/Button';
import { ErrorBanner } from '../components/ui/ErrorBanner';
import { ProductCard } from '../components/shop/ProductCard';
import { HoverVideoMedia } from '../components/shop/HoverVideoMedia';
import { PincodeChecker } from '../components/shop/PincodeChecker';

export function ProductDetailPage() {
  const { slug } = useParams();
  const { addItem } = useCart();
  const { isFavourite, toggleFavourite } = useFavourites();
  const { settings } = useStore();
  const { showToast } = useToast();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedWeight, setSelectedWeight] = useState(500);
  const [selectedRange, setSelectedRange] = useState(LIVE_BIRD_WEIGHT_RANGES[3]);
  const [useCustom, setUseCustom] = useState(false);
  const [customGrams, setCustomGrams] = useState(750);
  const [customLiveKg, setCustomLiveKg] = useState('');
  const [selectedPrep, setSelectedPrep] = useState('');
  const [prepError, setPrepError] = useState(false);
  const [quantity, setQuantity] = useState(1);

  const loadProduct = async () => {
    setLoading(true);
    setError('');
    try {
      const d = await apiRequest(`/api/products/${slug}`);
      setProduct(d.product);
      setRelated(d.related || []);
      const weights = d.product?.availableWeightsGrams || [500];
      setSelectedWeight(weights.includes(500) ? 500 : weights[0]);
      setUseCustom(false);
      setCustomLiveKg('');
      setSelectedPrep('');
      setPrepError(false);
      setQuantity(1);
    } catch (err) {
      setProduct(null);
      if (err.status !== 404) {
        setError(err.message || 'Unable to load product details.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProduct();
  }, [slug]);

  const isLiveBird = isLiveBirdProduct(product);
  const parsedLiveKg = Number(customLiveKg);
  const hasCustomLive = isLiveBird && String(customLiveKg).trim() !== '';
  const isCustomLiveValid =
    hasCustomLive && Number.isFinite(parsedLiveKg) && parsedLiveKg >= 0.5 && parsedLiveKg <= 15;

  const activeGrams = isLiveBird
    ? isCustomLiveValid
      ? Math.round(parsedLiveKg * 1000)
      : 0
    : useCustom
      ? Number(customGrams)
      : selectedWeight;
  const minCustom = product?.minCustomWeightGrams || 250;
  const maxCustom = product?.maxCustomWeightGrams || 10000;
  const isCustomValid = isLiveBird
    ? isCustomLiveValid
    : !useCustom ||
      (Number.isFinite(activeGrams) &&
        Number.isInteger(activeGrams) &&
        activeGrams >= minCustom &&
        activeGrams <= maxCustom);

  const unitPrice = useMemo(
    () => (product && isCustomValid ? calculatePrice(product.pricePerKg, activeGrams) : 0),
    [product, activeGrams, isCustomValid]
  );
  const lineTotal = unitPrice * quantity;

  const handleAdd = () => {
    if (!product || !product.isAvailable) return;
    if (!selectedPrep) {
      setPrepError(true);
      showToast(
        'Please select Chamdi nikal ke ( Without Skin) or bhunj ke chicken ( Roasted Chicken).',
        'error'
      );
      return;
    }
    if (isLiveBird && !isCustomLiveValid) {
      showToast('Please enter your required Weight in KG (between 0.5 and 15 KG).', 'error');
      return;
    }
    if (!isLiveBird && useCustom && !isCustomValid) {
      showToast(
        `Please enter a whole-gram weight between ${minCustom}g and ${maxCustom}g.`,
        'error'
      );
      return;
    }
    const meta = isLiveBird
      ? {
          weightRangeLabel: `${parsedLiveKg} KG`,
          expectedDressedLabel: '',
        }
      : {};
    const qtyToAdd = isLiveBird ? 1 : quantity;
    addItem(product, activeGrams, qtyToAdd, selectedPrep, meta);
    showToast(
      isLiveBird
        ? `Added ${product.name} (${parsedLiveKg} KG · ${selectedPrep}) to cart.`
        : `Added ${quantity} × ${product.name} (${formatWeight(activeGrams)} · ${selectedPrep}) to cart.`
    );
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-12">
        <div className="h-[440px] rounded-[20px] bg-[#FFF0EA] animate-pulse" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 space-y-5">
        <ErrorBanner message={error} onRetry={loadProduct} />
        <div className="text-center">
          <Button to="/shop" variant="secondary">
            Back to All Items
          </Button>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-20 text-center">
        <h1 className="text-[28px] font-extrabold text-[#1f2937]">Product Not Found</h1>
        <Button to="/shop" className="mt-5">
          Back to All Items
        </Button>
      </div>
    );
  }

  const weights = product.availableWeightsGrams?.length
    ? product.availableWeightsGrams
    : [250, 500, 750, 1000, 1500, 2000];
  const heroMedia = resolveCategoryOrProductMedia({
    slug: product.slug,
    name: product.name,
    fallbackImage: product.images?.[0],
  });

  return (
    <div className="bg-white pb-28">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-6 sm:py-8">
        {/* Breadcrumb */}
        <nav className="flex flex-wrap items-center gap-1.5 text-[12px] text-gray-500 mb-6">
          <Link to="/" className="hover:text-[#DC0000]">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link to={`/shop?category=${product.category?.slug || ''}`} className="hover:text-[#DC0000]">
            {product.category?.name || 'Chicken'}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-bold text-[#1f2937]">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Left Image + Storage Card */}
          <div className="lg:col-span-6 space-y-5">
            <div className="relative overflow-hidden rounded-[22px] border border-gray-200 bg-white shadow-sm aspect-[4/3]">
              <HoverVideoMedia
                image={heroMedia.image}
                video={heroMedia.video}
                alt={product.name}
                isStudio={heroMedia.isStudio}
                badgePosition="bottom-right"
              />
              {product.badge && (
                <span className="absolute top-4 left-4 z-10 rounded-full bg-[#DC0000] px-3 py-1 text-[11px] font-bold text-white shadow-sm">
                  {product.badge}
                </span>
              )}
              <button
                type="button"
                onClick={() => {
                  const currentlyFav = isFavourite(product._id);
                  toggleFavourite(product);
                  showToast(
                    currentlyFav
                      ? `Removed ${product.name} from Favourites.`
                      : `Saved ${product.name} to Favourites!`
                  );
                }}
                aria-label="Toggle favourite"
                className={`absolute top-4 right-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/95 shadow-md transition-transform hover:scale-110 active:scale-95 cursor-pointer ${
                  isFavourite(product._id) ? 'text-[#DC0000]' : 'text-gray-400 hover:text-[#DC0000]'
                }`}
              >
                <Heart
                  className={`h-5 w-5 ${isFavourite(product._id) ? 'fill-[#DC0000]' : ''}`}
                />
              </button>
            </div>

            {/* ABIS Pro-style Storage Instructions Card */}
            <div className="rounded-[18px] bg-[#FFF0EA] border border-[#f5d8cc] p-4 flex flex-wrap items-center justify-around gap-4 text-center">
              <div className="flex items-center gap-2.5">
                <span className="h-9 w-9 rounded-full bg-white flex items-center justify-center text-[#DC0000] shadow-xs">
                  <ThermometerSnowflake className="h-5 w-5" />
                </span>
                <div className="text-left">
                  <p className="text-[12px] font-extrabold text-[#1f2937]">Chill Below 4°C</p>
                  <p className="text-[11px] text-gray-600">0° – 4°C · Never Frozen</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="h-9 w-9 rounded-full bg-white flex items-center justify-center text-[#1E8E3E] shadow-xs">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <div className="text-left">
                  <p className="text-[12px] font-extrabold text-[#1f2937]">Cut Fresh on Order</p>
                  <p className="text-[11px] text-gray-600">Hygienically Cleaned</p>
                </div>
              </div>
            </div>

            <div className="rounded-[18px] border border-gray-200 bg-[#f9fafb] p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#DC0000] mb-2.5">
                Check Doorstep Delivery
              </p>
              <PincodeChecker compact />
            </div>
          </div>

          {/* Right Product Details, Compulsory Prep Option & Weight Cards */}
          <div className="lg:col-span-6 space-y-5">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="inline-flex h-4.5 w-4.5 items-center justify-center rounded-[4px] border border-[#9b3d1e]">
                  <span className="h-2 w-2 rounded-full bg-[#9b3d1e]" />
                </span>
                <span className="text-[12px] font-bold text-gray-500">
                  {product.category?.name}
                </span>
                <span className="rounded-full bg-[#dcf5e8] text-[#1E8E3E] px-2.5 py-0.5 text-[11px] font-bold">
                  {formatINR(product.pricePerKg)} / KG
                </span>
              </div>

              <h1 className="text-[28px] sm:text-[34px] font-extrabold text-[#1f2937] leading-tight">
                {product.name}
              </h1>

              <p className="mt-2 text-[14px] leading-relaxed text-gray-600">
                {product.description || product.shortDescription}
              </p>
            </div>

            {/* COMPULSORY PREPARATION OPTION (Chamdi / Without Skin / Bhuna Hua Chicken) */}
            <div
              className={`rounded-[18px] border-2 p-5 space-y-3 transition-colors ${
                prepError
                  ? 'border-[#DC0000] bg-[#FFF0EA]'
                  : 'border-[#f5d8cc] bg-[#FFF0EA]/55'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[14px] font-extrabold text-[#1f2937]">
                  Choose Preparation Style <span className="text-[#DC0000]">*</span>
                </span>
                <span className="rounded-full bg-[#DC0000] px-2.5 py-0.5 text-[10px] font-bold text-white">
                  Compulsory
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {PREP_STYLE_OPTIONS.map((option) => {
                  const active = selectedPrep === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => {
                        setSelectedPrep(option);
                        setPrepError(false);
                      }}
                      className={`flex items-center justify-between gap-2 rounded-[14px] border-2 px-3.5 py-3 text-[13px] font-bold transition-all cursor-pointer ${
                        active
                          ? 'bg-[#DC0000] border-[#DC0000] text-white shadow-sm'
                          : 'bg-white border-gray-200 text-[#1f2937] hover:border-[#EE3E42]'
                      }`}
                    >
                      <span className="truncate">{option}</span>
                      {active ? (
                        <Check className="h-4 w-4 shrink-0" strokeWidth={3} />
                      ) : (
                        <span className="h-4 w-4 rounded-full border border-gray-300 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {prepError && (
                <p className="flex items-center gap-1.5 text-[12px] font-bold text-[#DC0000]">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  Please select Chamdi nikal ke ( Without Skin) or bhunj ke chicken ( Roasted Chicken) before adding to cart.
                </p>
              )}
            </div>

            {/* Select Weight Box (Live Bird Average Weight Ranges OR Dressed Net Weight) */}
            <div className="rounded-[18px] border border-gray-200 bg-white p-5 space-y-4 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[14px] font-extrabold text-[#1f2937]">
                  <Scale className="h-4 w-4 text-[#DC0000]" />
                  {isLiveBird ? 'Approx. Live Bird Price Chart' : 'Select Weight'}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#DC0000]">
                  <Zap className="h-3.5 w-3.5 fill-[#DC0000]" />
                  2-Min Shop Approval
                </span>
              </div>

              {isLiveBird ? (
                <div className="space-y-4">
                  {/* Read-Only Price Reference Chart (For Customer View Only) */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {LIVE_BIRD_WEIGHT_RANGES.map((r) => (
                      <div
                        key={r.id}
                        className="rounded-[14px] px-3.5 py-2.5 text-left border border-gray-200 bg-[#f9fafb] text-[#1f2937]"
                      >
                        <span className="block text-[12.5px] font-extrabold">{r.label}</span>
                        <span className="block text-[13px] font-bold text-[#DC0000] mt-0.5">
                          ~{formatINR(calculatePrice(product.pricePerKg, r.grams))}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Single Weight (KG) Input Only */}
                  <div className="rounded-[16px] bg-[#FFF0EA] border-2 border-[#f5cfc0] p-4">
                    <label
                      htmlFor="custom-live-weight"
                      className="block text-[13px] font-extrabold text-[#1f2937] mb-2"
                    >
                      Weight (KG) <span className="text-[#DC0000]">*</span>
                    </label>
                    <div className="flex flex-wrap items-center gap-3">
                      <input
                        id="custom-live-weight"
                        type="number"
                        step="0.1"
                        min="0.5"
                        max="15"
                        value={customLiveKg}
                        onChange={(e) => setCustomLiveKg(e.target.value)}
                        placeholder="e.g. 2"
                        className={`editorial-input w-40 !py-2.5 text-base font-bold ${
                          hasCustomLive && !isCustomLiveValid ? '!border-[#DC0000]' : ''
                        }`}
                      />
                      <span className="text-xs font-bold text-gray-600">
                        {isCustomLiveValid
                          ? `${parsedLiveKg} KG selected · Final amount will be provided by Chicken Corner`
                          : 'Enter KG (e.g. 1.5, 2, 2.5)'}
                      </span>
                    </div>
                    {hasCustomLive && !isCustomLiveValid && (
                      <p className="text-xs font-semibold text-[#DC0000] mt-1.5">
                        Please enter a weight between 0.5 KG and 15 KG.
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {weights.map((g) => {
                    const active = !useCustom && selectedWeight === g;
                    return (
                      <button
                        key={g}
                        type="button"
                        onClick={() => {
                          setUseCustom(false);
                          setSelectedWeight(g);
                        }}
                        className={`rounded-[14px] px-3.5 py-2.5 text-left border-2 transition-all cursor-pointer ${
                          active
                            ? 'bg-[#FFF0EA] border-[#DC0000] text-[#DC0000]'
                            : 'bg-white border-gray-200 text-[#1f2937] hover:border-[#EE3E42]'
                        }`}
                      >
                        <span className="block text-[13px] font-extrabold">{formatWeight(g)}</span>
                        <span className="block text-[12px] font-bold opacity-85">
                          {formatINR(calculatePrice(product.pricePerKg, g))}
                        </span>
                      </button>
                    );
                  })}
                  {product.allowCustomWeight && (
                    <button
                      type="button"
                      onClick={() => setUseCustom(true)}
                      className={`rounded-[14px] px-3.5 py-2.5 text-left border-2 transition-all cursor-pointer ${
                        useCustom
                          ? 'bg-[#DC0000] border-[#DC0000] text-white'
                          : 'bg-[#FFF0EA] border-[#f5cfc0] text-[#DC0000]'
                      }`}
                    >
                      <span className="block text-[13px] font-extrabold">Custom</span>
                      <span className="block text-[11px] font-semibold opacity-85">Enter grams</span>
                    </button>
                  )}
                </div>
              )}

              {useCustom && (
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      type="number"
                      min={minCustom}
                      max={maxCustom}
                      step={50}
                      value={customGrams}
                      onChange={(e) => setCustomGrams(e.target.value)}
                      className={`editorial-input w-36 ${
                        !isCustomValid ? '!border-[#DC0000]' : ''
                      }`}
                      placeholder="e.g. 1250"
                    />
                    <span className="text-xs text-gray-500">
                      grams ({minCustom}g – {maxCustom / 1000} KG)
                    </span>
                  </div>
                  {!isCustomValid && (
                    <p className="text-xs font-semibold text-[#DC0000]">
                      Enter a whole number between {minCustom}g and {maxCustom}g.
                    </p>
                  )}
                </div>
              )}

              <div className="pt-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-4">
                {!isLiveBird && (
                  <div className="flex items-center gap-3">
                    <span className="text-[12px] font-bold text-gray-500">Packs</span>
                    <div className="inline-flex items-center rounded-full border border-[#EE3E42] bg-white overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        className="px-3 py-1.5 text-[#EE3E42] hover:bg-[#FFF0EA] cursor-pointer"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-8 text-center text-sm font-extrabold text-[#1f2937]">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.min(25, q + 1))}
                        className="px-3 py-1.5 text-[#EE3E42] hover:bg-[#FFF0EA] cursor-pointer"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}

                {isLiveBird ? (
                  <div className="w-full flex items-center justify-between gap-2">
                    <span className="text-[12px] font-bold text-gray-500">
                      Amount Provided By
                    </span>
                    <span className="text-[14px] font-extrabold text-[#DC0000] leading-tight">
                      Chicken Corner (2-Min Quote)
                    </span>
                  </div>
                ) : (
                  <div className="text-right">
                    <span className="block text-[11px] text-gray-500">
                      {formatINR(product.pricePerKg)} ×{' '}
                      {((isCustomValid ? activeGrams : 0) / 1000).toFixed(2)} KG × {quantity}
                    </span>
                    <span className="block text-[26px] font-extrabold text-[#DC0000] leading-none">
                      {formatINR(lineTotal)}
                    </span>
                  </div>
                )}
              </div>

              <Button
                type="button"
                className="w-full"
                size="lg"
                disabled={!product.isAvailable || !isCustomValid}
                onClick={handleAdd}
              >
                {!product.isAvailable
                  ? 'Out of Stock'
                  : !isCustomValid
                    ? 'Enter Weight (KG)'
                    : isLiveBird
                      ? `ADD TO CART — ${parsedLiveKg} KG`
                      : `ADD TO CART — ${formatINR(lineTotal)}`}
              </Button>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-14">
            <h2 className="text-[22px] font-extrabold text-[#1f2937] mb-5">
              You may also like
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {related.slice(0, 3).map((item) => (
                <ProductCard key={item._id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Fixed Sticky Bottom Buy Bar (Desktop & Tablet; mobile uses bottom nav + inline CTA) */}
      <div className="hidden md:block fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-gray-200 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
        <div className="mx-auto max-w-[1280px] px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={resolveImageUrl(product.images?.[0])}
              alt={product.name}
              className="h-11 w-11 rounded-[10px] object-cover border border-gray-200"
            />
            <div className="min-w-0">
              <p className="text-[14px] font-extrabold text-[#1f2937] truncate">{product.name}</p>
              <p className="text-[11px] text-gray-500">
                {isCustomValid ? formatWeight(activeGrams) : 'Custom'}
                {selectedPrep ? ` · ${selectedPrep}` : ' · Select preparation style'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {isLiveBird ? (
              <div className="text-right">
                <span className="block text-[10px] text-gray-500">Final Price</span>
                <span className="text-[14px] font-extrabold text-[#DC0000]">
                  By Chicken Corner
                </span>
              </div>
            ) : (
              <div className="text-right">
                <span className="block text-[10px] text-gray-500">Total</span>
                <span className="text-[20px] font-extrabold text-[#DC0000]">
                  {formatINR(lineTotal)}
                </span>
              </div>
            )}
            <Button
              type="button"
              size="md"
              disabled={!product.isAvailable || !isCustomValid}
              onClick={handleAdd}
              className="min-w-[150px]"
            >
              {!product.isAvailable ? 'Out of Stock' : 'ADD +'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
