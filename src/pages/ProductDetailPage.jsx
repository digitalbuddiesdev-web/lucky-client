import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Plus,
  Minus,
  Scale,
  Check,
  X,
  Zap,
  ThermometerSnowflake,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { calculatePrice, formatINR, formatWeight, resolveImageUrl } from '../lib/format';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { useToast } from '../components/ui/Toast';
import { Button } from '../components/ui/Button';
import { ErrorBanner } from '../components/ui/ErrorBanner';
import { ProductCard } from '../components/shop/ProductCard';
import { PincodeChecker } from '../components/shop/PincodeChecker';

const WHAT_YOU_GET = [
  'Humanely raised farm-fresh chicken',
  '100% free from added hormones & antibiotic residue',
  'Artisanal cuts trimmed cleanly by trained butchers',
  'Hygienically cleaned & sealed pack',
  'Net weight of prepped meat only — zero waste billed',
  'Chilled at 0°–4°C — never frozen',
];

const WHAT_YOU_DONT_GET = [
  'Growth promoters or artificial additives',
  'Frozen / thawed old stock',
  'Hidden fat or uncleaned trimmings',
];

export function ProductDetailPage() {
  const { slug } = useParams();
  const { addItem } = useCart();
  const { settings } = useStore();
  const { showToast } = useToast();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedWeight, setSelectedWeight] = useState(500);
  const [useCustom, setUseCustom] = useState(false);
  const [customGrams, setCustomGrams] = useState(750);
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

  const activeGrams = useCustom ? Number(customGrams) : selectedWeight;
  const minCustom = product?.minCustomWeightGrams || 250;
  const maxCustom = product?.maxCustomWeightGrams || 10000;
  const isCustomValid =
    !useCustom ||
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
    if (useCustom && !isCustomValid) {
      showToast(
        `Please enter a whole-gram weight between ${minCustom}g and ${maxCustom}g.`,
        'error'
      );
      return;
    }
    addItem(product, activeGrams, quantity);
    showToast(`Added ${quantity} × ${product.name} (${formatWeight(activeGrams)}) to your cart.`);
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-12">
        <div className="h-[440px] rounded-[12px] bg-[#f7f7f7] animate-pulse" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 space-y-5">
        <ErrorBanner message={error} onRetry={loadProduct} />
        <div className="text-center">
          <Button to="/shop" variant="outlineIndigo">
            Back to All Cuts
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
          Back to All Cuts
        </Button>
      </div>
    );
  }

  const weights = product.availableWeightsGrams?.length
    ? product.availableWeightsGrams
    : [250, 500, 750, 1000, 1500, 2000, 3000];

  return (
    <div className="bg-white pb-24">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-6 sm:py-8">
        {/* Breadcrumb */}
        <nav className="flex flex-wrap items-center gap-1.5 text-[12px] text-gray-500 mb-6">
          <Link to="/" className="hover:text-[#D11243]">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link to={`/shop?category=${product.category?.slug || ''}`} className="hover:text-[#D11243]">
            {product.category?.name || 'Chicken'}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-semibold text-[#1f2937]">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Left Image Gallery */}
          <div className="lg:col-span-6 space-y-5">
            <div className="relative overflow-hidden rounded-[14px] border border-gray-200 bg-[#f7f7f7]">
              <img
                src={resolveImageUrl(product.images?.[0])}
                alt={product.name}
                className="w-full aspect-[4/3] object-cover"
              />
              <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-[6px] bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#1d9b5e] shadow-sm">
                <ShieldCheck className="h-3.5 w-3.5" />
                Fresh · 0°–4°C Chilled
              </span>
            </div>

            <div className="rounded-[12px] border border-gray-200 bg-[#f9fafb] p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#D11243] mb-2.5">
                Check Doorstep Delivery
              </p>
              <PincodeChecker compact />
            </div>
          </div>

          {/* Right Product Info & Weight Config */}
          <div className="lg:col-span-6 space-y-5">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="inline-flex h-4 w-4 items-center justify-center rounded-[3px] border border-[#D11243]">
                  <span className="h-2 w-2 rounded-full bg-[#D11243]" />
                </span>
                <span className="text-[12px] font-semibold text-gray-500">
                  {product.category?.name}
                </span>
                {product.badge && (
                  <span className="rounded-[4px] bg-[#FDF2F4] px-2 py-0.5 text-[11px] font-bold text-[#D11243]">
                    {product.badge}
                  </span>
                )}
              </div>

              <h1 className="text-[26px] sm:text-[32px] font-extrabold text-[#1f2937] leading-tight">
                {product.name}
              </h1>

              {/* Spec Chips */}
              <div className="mt-3 flex flex-wrap gap-2 text-[12px] font-semibold text-[#1f2937]">
                <span className="rounded-full bg-[#f7f7f7] px-3 py-1">
                  {isCustomValid ? formatWeight(activeGrams) : 'Custom'}
                </span>
                <span className="rounded-full bg-[#f7f7f7] px-3 py-1">
                  {product.servesHint || 'Fresh cut'}
                </span>
                <span className="rounded-full bg-[#dcf5e8] text-[#1d9b5e] px-3 py-1">
                  {formatINR(product.pricePerKg)} / KG
                </span>
              </div>
            </div>

            <p className="text-[14px] leading-relaxed text-gray-600">
              {product.description || product.shortDescription}
            </p>

            {/* Weight Selector Box */}
            <div className="rounded-[12px] border border-gray-200 bg-white p-5 space-y-4 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#1f2937]">
                  <Scale className="h-4 w-4 text-[#D11243]" />
                  Select Weight
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#D11243]">
                  <Zap className="h-3.5 w-3.5 fill-[#D11243]" />
                  {settings.estimatedDeliveryTime}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {weights.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => {
                      setUseCustom(false);
                      setSelectedWeight(g);
                    }}
                    className={`rounded-[8px] px-3 py-2 text-[12px] font-semibold border transition-colors cursor-pointer ${
                      !useCustom && selectedWeight === g
                        ? 'bg-[#FDF2F4] border-[#D11243] text-[#D11243]'
                        : 'bg-white border-gray-200 text-gray-700 hover:border-[#D11243]'
                    }`}
                  >
                    {formatWeight(g)} · {formatINR(calculatePrice(product.pricePerKg, g))}
                  </button>
                ))}
                {product.allowCustomWeight && (
                  <button
                    type="button"
                    onClick={() => setUseCustom(true)}
                    className={`rounded-[8px] px-3 py-2 text-[12px] font-semibold border transition-colors cursor-pointer ${
                      useCustom
                        ? 'bg-[#D11243] border-[#D11243] text-white'
                        : 'bg-white border-[#D11243]/50 text-[#D11243]'
                    }`}
                  >
                    Custom Weight
                  </button>
                )}
              </div>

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
                        !isCustomValid ? '!border-[#D11243]' : ''
                      }`}
                      placeholder="e.g. 1250"
                    />
                    <span className="text-xs text-gray-500">
                      grams ({minCustom}g – {maxCustom / 1000} KG)
                    </span>
                  </div>
                  {!isCustomValid && (
                    <p className="text-xs font-medium text-[#D11243]">
                      Enter a whole number between {minCustom}g and {maxCustom}g.
                    </p>
                  )}
                </div>
              )}

              <div className="pt-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="text-[12px] font-semibold text-gray-500">Packs</span>
                  <div className="inline-flex items-center rounded-[8px] border border-[#D11243] bg-white">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="p-2 text-[#D11243] hover:bg-[#FDF2F4] cursor-pointer"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-8 text-center text-sm font-bold text-[#D11243]">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(25, q + 1))}
                      className="p-2 text-[#D11243] hover:bg-[#FDF2F4] cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="text-right">
                  <span className="block text-[11px] text-gray-500">
                    {formatINR(product.pricePerKg)} × {((isCustomValid ? activeGrams : 0) / 1000).toFixed(2)} KG × {quantity}
                  </span>
                  <span className="block text-[26px] font-extrabold text-[#1f2937] leading-none">
                    {formatINR(lineTotal)}
                  </span>
                </div>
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
                    ? 'Enter Valid Weight'
                    : `Add to Cart — ${formatINR(lineTotal)}`}
              </Button>
            </div>

            {/* Nutrition per 100g & Storage Info */}
            <div className="rounded-[12px] bg-[#f7f7f7] p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              {[
                { label: 'Energy', val: '127 kcal' },
                { label: 'Protein', val: '21.6 g' },
                { label: 'Fat', val: '4.5 g' },
                { label: 'Carbs', val: '0 g' },
              ].map((n) => (
                <div key={n.label} className="rounded-[8px] bg-white p-2.5 border border-gray-100">
                  <span className="block text-[10px] font-semibold uppercase text-gray-500">
                    {n.label}
                  </span>
                  <span className="block text-[14px] font-extrabold text-[#1f2937] mt-0.5">
                    {n.val}
                  </span>
                </div>
              ))}
              <p className="col-span-full text-[11px] text-gray-500 flex items-center justify-center gap-1.5 pt-1">
                <ThermometerSnowflake className="h-3.5 w-3.5 text-[#D11243]" />
                Approximate values per 100g raw chicken. Store chilled at 0°–4°C; do not refreeze.
              </p>
            </div>
          </div>
        </div>

        {/* Licious Signature "What You Get ✓" vs "What You Don't Get ✕" */}
        <section className="mt-12 rounded-[14px] bg-[#FDF2F4] border border-[#f5dfe4] p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h2 className="text-[18px] font-extrabold text-[#1f2937] mb-4">
              What you <span className="text-[#1d9b5e]">get</span>
            </h2>
            <ul className="space-y-2.5">
              {WHAT_YOU_GET.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-[13px] text-gray-700">
                  <span className="h-5 w-5 rounded-full bg-[#dcf5e8] text-[#1d9b5e] flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="h-3.5 w-3.5" strokeWidth={2.8} />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-[18px] font-extrabold text-[#1f2937] mb-4">
              What you <span className="text-[#D11243]">don&rsquo;t get</span>
            </h2>
            <ul className="space-y-2.5">
              {WHAT_YOU_DONT_GET.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-[13px] text-gray-700">
                  <span className="h-5 w-5 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center shrink-0 mt-0.5">
                    <X className="h-3.5 w-3.5" strokeWidth={2.5} />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-14">
            <h2 className="text-[22px] font-extrabold text-[#1f2937] mb-5">
              You may also like
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {related.slice(0, 4).map((item) => (
                <ProductCard key={item._id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Fixed Sticky Bottom Buy Bar (Licious PDP signature) */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-gray-200 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="hidden sm:flex items-center gap-3 min-w-0">
            <img
              src={resolveImageUrl(product.images?.[0])}
              alt={product.name}
              className="h-11 w-11 rounded-[8px] object-cover border border-gray-200"
            />
            <div className="min-w-0">
              <p className="text-[13px] font-bold text-[#1f2937] truncate">{product.name}</p>
              <p className="text-[11px] text-gray-500">
                {isCustomValid ? formatWeight(activeGrams) : 'Custom'} · {settings.estimatedDeliveryTime}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto">
            <div>
              <span className="block text-[10px] text-gray-500">Total (incl. taxes)</span>
              <span className="text-[19px] font-extrabold text-[#D11243]">
                {formatINR(lineTotal)}
              </span>
            </div>
            <Button
              type="button"
              size="md"
              disabled={!product.isAvailable || !isCustomValid}
              onClick={handleAdd}
              className="min-w-[140px]"
            >
              {!product.isAvailable ? 'Out of Stock' : 'Add'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
