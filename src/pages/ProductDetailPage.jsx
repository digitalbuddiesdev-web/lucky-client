import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ShoppingBag, Scale, Plus, Minus, Truck, CheckCircle2 } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { calculatePrice, formatINR, formatWeight, resolveImageUrl } from '../lib/format';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { useToast } from '../components/ui/Toast';
import { Button } from '../components/ui/Button';
import { ErrorBanner } from '../components/ui/ErrorBanner';
import { ProductCard } from '../components/shop/ProductCard';
import { PincodeChecker } from '../components/shop/PincodeChecker';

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
      <div className="mx-auto max-w-[1200px] px-4 py-16">
        <div className="h-[460px] rounded-[8px] bg-white animate-pulse" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 space-y-6">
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
      <div className="mx-auto max-w-[1200px] px-4 py-20 text-center">
        <h1 className="font-display text-[42px] text-[#234386]">Product Not Found</h1>
        <Button to="/shop" className="mt-6">
          Back to All Cuts
        </Button>
      </div>
    );
  }

  const weights = product.availableWeightsGrams?.length
    ? product.availableWeightsGrams
    : [250, 500, 750, 1000, 1500, 2000, 3000];

  return (
    <div className="bg-[#fbf9f6] paper-grain py-10 sm:py-14">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 font-nav text-[11px] tracking-[0.16em] text-[#234386] hover:text-[#ed7328] mb-8"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to All Cuts
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Image */}
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-[8px] bg-white p-3 shadow-[-14px_10px_49px_0px_rgba(0,0,0,0.1)]">
              <img
                src={resolveImageUrl(product.images?.[0])}
                alt={product.name}
                className="w-full aspect-[4/3] object-cover rounded-[6px]"
              />
            </div>

            <div className="mt-6 rounded-[8px] bg-white p-5 border border-black/8">
              <p className="eyebrow-label text-[#ed7328] !text-[10px] mb-3">
                Check Doorstep Delivery
              </p>
              <PincodeChecker compact />
            </div>
          </div>

          {/* Info & Weight Config */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="eyebrow-label text-[#ed7328]">{product.category?.name}</span>
                {product.badge && (
                  <span className="rounded-[16px] bg-[#ffc400]/30 px-2.5 py-0.5 font-nav text-[10px] tracking-[0.14em] text-[#234386]">
                    {product.badge}
                  </span>
                )}
              </div>
              <h1 className="font-display text-[46px] sm:text-[54px] leading-[0.95] text-[#234386]">
                {product.name}
              </h1>
              <div className="mt-3 flex flex-wrap items-baseline gap-3">
                <span className="rounded-[32px] bg-[#234386] px-4 py-1 text-sm font-semibold text-white">
                  {formatINR(product.pricePerKg)} / KG
                </span>
                <span className="text-xs font-medium text-[#234386]/75 inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#234386]" />
                  {product.isAvailable ? 'Fresh & In Stock Today' : 'Currently Out of Stock'}
                </span>
              </div>
            </div>

            <p className="text-[15px] leading-relaxed text-black/75">
              {product.description || product.shortDescription}
            </p>

            {(product.prepNotes || product.servesHint) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {product.prepNotes && (
                  <div className="rounded-[8px] bg-white p-3.5 border border-black/8">
                    <span className="block font-nav text-[10px] tracking-[0.14em] text-[#234386] mb-1">
                      Cut & Prep
                    </span>
                    <span className="text-black/70">{product.prepNotes}</span>
                  </div>
                )}
                {product.servesHint && (
                  <div className="rounded-[8px] bg-white p-3.5 border border-black/8">
                    <span className="block font-nav text-[10px] tracking-[0.14em] text-[#234386] mb-1">
                      Serving Guide
                    </span>
                    <span className="text-black/70">{product.servesHint}</span>
                  </div>
                )}
              </div>
            )}

            {/* Weight Selection */}
            <div className="rounded-[8px] bg-white p-5 sm:p-6 border border-black/10 space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 font-nav text-[11px] tracking-[0.16em] text-[#234386]">
                  <Scale className="h-4 w-4 text-[#ed7328]" />
                  Choose Your Weight
                </span>
                <span className="text-xs text-black/55">
                  {activeGrams > 0 ? formatWeight(activeGrams) : '—'}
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
                    className={`rounded-[32px] px-4 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                      !useCustom && selectedWeight === g
                        ? 'bg-[#234386] border-[#234386] text-white'
                        : 'bg-[#fbf9f6] border-black/15 text-[#234386] hover:border-[#234386]'
                    }`}
                  >
                    {formatWeight(g)} · {formatINR(calculatePrice(product.pricePerKg, g))}
                  </button>
                ))}
                {product.allowCustomWeight && (
                  <button
                    type="button"
                    onClick={() => setUseCustom(true)}
                    className={`rounded-[32px] px-4 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                      useCustom
                        ? 'bg-[#234386] border-[#234386] text-white'
                        : 'bg-[#fbf9f6] border-[#ed7328]/60 text-[#ed7328] hover:border-[#ed7328]'
                    }`}
                  >
                    Custom Weight
                  </button>
                )}
              </div>

              {useCustom && (
                <div className="space-y-1.5 pt-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      type="number"
                      min={minCustom}
                      max={maxCustom}
                      step={50}
                      value={customGrams}
                      onChange={(e) => setCustomGrams(e.target.value)}
                      className={`editorial-input w-36 ${
                        !isCustomValid ? '!border-[#ed7328] focus:!border-[#ed7328]' : ''
                      }`}
                      placeholder="e.g. 1250"
                    />
                    <span className="text-xs text-black/60">
                      grams ({minCustom}g – {maxCustom / 1000} KG)
                    </span>
                  </div>
                  {!isCustomValid && (
                    <p className="text-xs font-medium text-[#ed7328]">
                      Enter a whole number between {minCustom}g and {maxCustom}g (for example, 750 or 1250).
                    </p>
                  )}
                </div>
              )}

              {/* Quantity & Total */}
              <div className="pt-4 border-t border-black/10 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="font-nav text-[10px] tracking-[0.16em] text-black/50">Packs</span>
                  <div className="inline-flex items-center rounded-[32px] border border-black/20 bg-[#fbf9f6]">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="p-2.5 text-[#234386] cursor-pointer"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-8 text-center text-sm font-semibold">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(25, q + 1))}
                      className="p-2.5 text-[#234386] cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="text-right">
                  <span className="block text-[11px] text-black/55">
                    {formatINR(product.pricePerKg)} × {((activeGrams || 0) / 1000).toFixed(2)} KG × {quantity}
                  </span>
                  <span className="block font-display text-[40px] leading-none text-[#234386]">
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
                <ShoppingBag className="h-4 w-4" />
                {!product.isAvailable
                  ? 'Out of Stock'
                  : !isCustomValid
                    ? 'Enter Valid Weight'
                    : `Add to Cart — ${formatINR(lineTotal)}`}
              </Button>

              <p className="text-xs text-black/55 flex items-center justify-center gap-1.5">
                <Truck className="h-3.5 w-3.5 text-[#ed7328]" />
                Estimated doorstep delivery: {settings.estimatedDeliveryTime}
              </p>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-20">
            <h2 className="font-display text-[38px] text-[#234386] mb-8">
              More From {product.category?.name}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {related.slice(0, 3).map((item) => (
                <ProductCard key={item._id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
