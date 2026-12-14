import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Zap, Scale } from 'lucide-react';
import { calculatePrice, formatINR, formatWeight, resolveImageUrl } from '../../lib/format';
import { useCart } from '../../context/CartContext';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../ui/Toast';

export function ProductCard({ product }) {
  const { addItem } = useCart();
  const { settings } = useStore();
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
    showToast(`Added ${product.name} (${formatWeight(activeGrams)}) to your cart.`);
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-[12px] bg-white border border-gray-200/90 shadow-[0_2px_10px_rgba(0,0,0,0.04)] hover:shadow-[0_10px_28px_rgba(209,18,67,0.09)] hover:border-[#f3c4cf] transition-all duration-200">
      {/* Product Photo */}
      <Link
        to={`/product/${product.slug}`}
        className="relative block aspect-[4/3] overflow-hidden bg-[#f7f7f7]"
      >
        <img
          src={resolveImageUrl(product.images?.[0])}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Top-left Non-Veg Symbol + Badge */}
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
          <span
            title="Fresh Chicken"
            className="inline-flex h-4 w-4 items-center justify-center rounded-[3px] border border-[#D11243] bg-white"
          >
            <span className="h-2 w-2 rounded-full bg-[#D11243]" />
          </span>
          {product.badge && (
            <span className="rounded-[4px] bg-white/95 px-2 py-0.5 text-[10px] font-bold text-[#D11243] shadow-sm">
              {product.badge}
            </span>
          )}
        </div>

        {/* Bottom-right Rate per KG pill */}
        <span className="absolute bottom-2.5 right-2.5 rounded-[6px] bg-black/70 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
          {formatINR(product.pricePerKg)}/KG
        </span>

        {!product.isAvailable && (
          <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
            <span className="rounded-[6px] bg-[#1f2937] px-3 py-1 text-[11px] font-bold text-white">
              Out of Stock
            </span>
          </div>
        )}
      </Link>

      {/* Body */}
      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        <Link to={`/product/${product.slug}`}>
          <h3 className="text-[15px] font-bold leading-snug text-[#1f2937] group-hover:text-[#D11243] transition-colors line-clamp-1">
            {product.name}
          </h3>
        </Link>

        <p className="mt-1 text-[12px] text-gray-500 line-clamp-2 leading-relaxed">
          {product.shortDescription || product.description}
        </p>

        {/* Licious-style Spec Line: Weight | Serves */}
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-gray-700">
          <span>{useCustom && isCustomValid ? formatWeight(activeGrams) : formatWeight(selectedWeight)}</span>
          <span className="text-gray-300">|</span>
          <span className="text-gray-500 font-medium">
            {product.servesHint || 'Cleaned & trimmed'}
          </span>
        </div>

        {/* Inline Weight Selector */}
        <div className="mt-3 pt-2.5 border-t border-gray-100">
          <div className="flex flex-wrap items-center gap-1.5">
            {weightOptions.slice(0, 4).map((g) => {
              const active = !useCustom && selectedWeight === g;
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    setUseCustom(false);
                    setSelectedWeight(g);
                  }}
                  className={`rounded-[6px] px-2 py-1 text-[11px] font-semibold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#FDF2F4] border-[#D11243] text-[#D11243]'
                      : 'bg-white border-gray-200 text-gray-600 hover:border-[#D11243]/50'
                  }`}
                >
                  {formatWeight(g)}
                </button>
              );
            })}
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
              className="rounded-[6px] border border-gray-200 bg-[#f9fafb] px-1.5 py-1 text-[11px] font-semibold text-[#1f2937] outline-none"
            >
              {weightOptions.map((g) => (
                <option key={g} value={g}>
                  {formatWeight(g)}
                </option>
              ))}
              {product.allowCustomWeight && <option value="custom">Custom</option>}
            </select>
          </div>

          {useCustom && (
            <div className="mt-2 flex items-center gap-2">
              <Scale className="h-3.5 w-3.5 text-[#D11243] shrink-0" />
              <input
                type="number"
                min={minCustom}
                max={maxCustom}
                step={50}
                value={customGrams}
                onChange={(e) => setCustomGrams(e.target.value)}
                className={`w-24 rounded-[6px] border px-2 py-1 text-xs outline-none ${
                  !isCustomValid ? 'border-[#D11243]' : 'border-gray-300 focus:border-[#D11243]'
                }`}
                placeholder="Grams"
              />
              <span className="text-[10px] text-gray-500">
                {isCustomValid ? 'grams' : `Min ${minCustom}g`}
              </span>
            </div>
          )}
        </div>

        {/* Footer: Price + Delivery ETA + Crimson Add + Button */}
        <div className="mt-auto pt-3.5 flex items-end justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-[16px] font-extrabold text-[#1f2937]">
                {formatINR(totalPrice)}
              </span>
              <span className="text-[10px] font-semibold text-[#1d9b5e]">Net wt.</span>
            </div>
            <p className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-semibold text-[#D11243]">
              <Zap className="h-3 w-3 fill-[#D11243]" />
              {settings.estimatedDeliveryTime}
            </p>
          </div>

          <button
            type="button"
            disabled={!product.isAvailable || !isCustomValid}
            onClick={handleAdd}
            className="inline-flex items-center gap-1 rounded-[8px] bg-[#D11243] px-3.5 py-2 text-[12px] font-bold text-white shadow-sm hover:bg-[#b00f38] active:scale-95 transition-all duration-150 cursor-pointer whitespace-nowrap disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            {!product.isAvailable ? 'Out' : !isCustomValid ? 'Invalid' : 'Add'}
            {product.isAvailable && isCustomValid && <Plus className="h-3.5 w-3.5" strokeWidth={2.8} />}
          </button>
        </div>
      </div>
    </article>
  );
}
