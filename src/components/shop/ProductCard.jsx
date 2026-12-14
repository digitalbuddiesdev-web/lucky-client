import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Scale } from 'lucide-react';
import { calculatePrice, formatINR, formatWeight, resolveImageUrl } from '../../lib/format';
import { useCart } from '../../context/CartContext';
import { useToast } from '../ui/Toast';

export function ProductCard({ product, onOrange = false }) {
  const { addItem } = useCart();
  const { showToast } = useToast();

  const weightOptions = useMemo(
    () =>
      product.availableWeightsGrams?.length
        ? product.availableWeightsGrams
        : [250, 500, 750, 1000, 1500, 2000, 3000],
    [product.availableWeightsGrams]
  );

  const defaultWeight = weightOptions.includes(500) ? 500 : weightOptions[0];
  const [selectedWeight, setSelectedWeight] = useState(defaultWeight);
  const [useCustom, setUseCustom] = useState(false);
  const [customGrams, setCustomGrams] = useState(defaultWeight);

  const activeGrams = useCustom ? Number(customGrams) : selectedWeight;
  const minCustom = product.minCustomWeightGrams || 250;
  const maxCustom = product.maxCustomWeightGrams || 10000;
  const isCustomValid =
    !useCustom ||
    (Number.isFinite(activeGrams) &&
      Number.isInteger(activeGrams) &&
      activeGrams >= minCustom &&
      activeGrams <= maxCustom);

  const totalPrice = useMemo(
    () => (isCustomValid ? calculatePrice(product.pricePerKg, activeGrams) : 0),
    [product.pricePerKg, activeGrams, isCustomValid]
  );

  const handleAdd = () => {
    if (!product.isAvailable) return;
    if (useCustom && !isCustomValid) {
      showToast(`Custom weight must be a whole number between ${minCustom}g and ${maxCustom}g.`, 'error');
      return;
    }
    addItem(product, activeGrams, 1);
    showToast(`Added ${product.name} (${formatWeight(activeGrams)}) to your basket.`);
  };

  return (
    <article
      className={`flex flex-col overflow-hidden ${
        onOrange ? 'editorial-card-orange' : 'editorial-card'
      }`}
    >
      {/* Image */}
      <Link to={`/product/${product.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-[#fbf9f6] group">
        <img
          src={resolveImageUrl(product.images?.[0])}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {product.badge && (
            <span className="rounded-[16px] bg-white/95 px-2.5 py-1 font-nav text-[10px] font-medium tracking-[0.16em] text-[#234386]">
              {product.badge}
            </span>
          )}
          {!product.isAvailable && (
            <span className="rounded-[16px] bg-black/80 px-2.5 py-1 font-nav text-[10px] font-medium tracking-[0.16em] text-white">
              Out of Stock
            </span>
          )}
        </div>

        {/* Bottom Price/KG Overlay */}
        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2 text-white">
          <span className="font-nav text-[11px] tracking-[0.16em] uppercase text-white/90">
            {product.category?.name || 'Fresh Cut'}
          </span>
          <span className="rounded-[16px] bg-[#234386] px-2.5 py-1 text-[11px] font-semibold tracking-wide">
            {formatINR(product.pricePerKg)} / KG
          </span>
        </div>
      </Link>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <Link to={`/product/${product.slug}`}>
          <h3 className="font-display text-[24px] leading-[1.02] text-[#234386] hover:text-[#ed7328] transition-colors">
            {product.name}
          </h3>
        </Link>

        <p className="mt-1.5 text-[13px] leading-relaxed text-black/65 line-clamp-2">
          {product.shortDescription || product.description}
        </p>

        {/* Weight Selector */}
        <div className="mt-4 pt-3 border-t border-black/8">
          <div className="flex items-center justify-between mb-2">
            <span className="inline-flex items-center gap-1.5 font-nav text-[10px] tracking-[0.16em] text-[#234386]/75">
              <Scale className="h-3.5 w-3.5" />
              Select Weight
            </span>
            <span className="text-[11px] text-black/50">
              {useCustom ? 'Custom' : formatWeight(selectedWeight)}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {weightOptions.slice(0, 5).map((g) => {
              const active = !useCustom && selectedWeight === g;
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    setUseCustom(false);
                    setSelectedWeight(g);
                  }}
                  className={`rounded-[16px] px-2.5 py-1 text-[11px] font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#234386] border-[#234386] text-white'
                      : 'bg-white border-black/15 text-black/80 hover:border-[#234386] hover:text-[#234386]'
                  }`}
                >
                  {formatWeight(g)}
                </button>
              );
            })}
            {weightOptions.length > 5 && (
              <select
                value={useCustom ? 'custom' : selectedWeight}
                onChange={(e) => {
                  if (e.target.value === 'custom') {
                    setUseCustom(true);
                  } else {
                    setUseCustom(false);
                    setSelectedWeight(Number(e.target.value));
                  }
                }}
                aria-label={`More weights for ${product.name}`}
                className="rounded-[16px] border border-black/15 bg-[#fbf9f6] px-2 py-1 text-[11px] font-medium text-[#234386] outline-none"
              >
                {weightOptions.map((g) => (
                  <option key={g} value={g}>
                    {formatWeight(g)}
                  </option>
                ))}
                {product.allowCustomWeight && <option value="custom">Custom</option>}
              </select>
            )}
          </div>

          {useCustom && (
            <div className="mt-2.5 flex items-center gap-2">
              <input
                type="number"
                min={product.minCustomWeightGrams || 250}
                max={product.maxCustomWeightGrams || 10000}
                step={50}
                value={customGrams}
                onChange={(e) => setCustomGrams(e.target.value)}
                className="w-28 rounded-[8px] border border-black/20 px-2.5 py-1.5 text-xs outline-none focus:border-[#234386]"
                placeholder="Grams"
              />
              <span className="text-[11px] text-black/55">grams (e.g. 1250 = 1.25 KG)</span>
            </div>
          )}
        </div>

        {/* Footer Price & CTA */}
        <div className="mt-auto pt-4 flex flex-wrap items-center justify-between gap-2.5">
          <div>
            <span className="block font-nav text-[10px] tracking-[0.15em] text-black/45">
              Total Price
            </span>
            <span className="block font-display text-[26px] sm:text-[28px] leading-none text-[#234386]">
              {formatINR(totalPrice)}
            </span>
          </div>

          <button
            type="button"
            disabled={!product.isAvailable || !isCustomValid}
            onClick={handleAdd}
            className="inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-[32px] bg-[#234386] px-4 py-2.5 sm:px-5 sm:py-3 font-nav text-[10px] sm:text-[11px] font-medium tracking-[0.12em] text-white hover:bg-[#1a3369] transition-colors cursor-pointer whitespace-nowrap disabled:bg-black/25 disabled:cursor-not-allowed"
          >
            <ShoppingBag className="h-3.5 w-3.5 shrink-0" />
            {!product.isAvailable ? 'Unavailable' : !isCustomValid ? 'Invalid Weight' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </article>
  );
}
