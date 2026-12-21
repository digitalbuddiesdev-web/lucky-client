import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Scale, ChevronDown, X, Check, Heart } from 'lucide-react';
import { PREP_STYLE_OPTIONS } from '../../lib/constants';
import { calculatePrice, formatINR, formatWeight } from '../../lib/format';
import { resolveCategoryOrProductMedia } from '../../lib/mediaMap';
import { useCart } from '../../context/CartContext';
import { useFavourites } from '../../context/FavouritesContext';
import { useToast } from '../ui/Toast';
import { HoverVideoMedia } from './HoverVideoMedia';

export function ProductCard({ product }) {
  const { addItem } = useCart();
  const { isFavourite, toggleFavourite } = useFavourites();
  const { showToast } = useToast();
  const fav = isFavourite(product._id);
  const media = resolveCategoryOrProductMedia({
    slug: product.slug,
    name: product.name,
    fallbackImage: product.images?.[0],
  });

  const handleToggleFav = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavourite(product);
    showToast(
      fav ? `Removed ${product.name} from Favourites.` : `Saved ${product.name} to Favourites!`
    );
  };

  const weightOptions = useMemo(
    () =>
      product.availableWeightsGrams?.length
        ? product.availableWeightsGrams
        : [250, 500, 750, 1000, 1500, 2000],
    [product.availableWeightsGrams]
  );

  const defaultWeight = weightOptions.includes(500) ? 500 : weightOptions[0];
  const [selectedWeight, setSelectedWeight] = useState(defaultWeight);
  const [useCustom, setUseCustom] = useState(false);
  const [customGrams, setCustomGrams] = useState(defaultWeight);
  const [selectedPrep, setSelectedPrep] = useState('');
  const [overlayOpen, setOverlayOpen] = useState(false);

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

  const handleAddClick = () => {
    if (!product.isAvailable) return;
    if (useCustom && !isCustomValid) {
      showToast(`Custom weight must be a whole number between ${minCustom}g and ${maxCustom}g.`, 'error');
      return;
    }
    // Compulsory option: Chamdi / Without Skin / Bhuna Hua Chicken
    if (!selectedPrep) {
      setOverlayOpen(true);
      return;
    }
    addItem(product, activeGrams, 1, selectedPrep);
    showToast(`Added ${product.name} (${formatWeight(activeGrams)} · ${selectedPrep}) to cart.`);
    setOverlayOpen(false);
  };

  const handleConfirmOverlayAdd = (prepChoice) => {
    const choice = prepChoice || selectedPrep;
    if (!choice) {
      showToast('Please select Chamdi nikal ke or Bhuna Hua Chicken.', 'error');
      return;
    }
    if (useCustom && !isCustomValid) {
      showToast(`Custom weight must be between ${minCustom}g and ${maxCustom}g.`, 'error');
      return;
    }
    setSelectedPrep(choice);
    addItem(product, activeGrams, 1, choice);
    showToast(`Added ${product.name} (${formatWeight(activeGrams)} · ${choice}) to cart.`);
    setOverlayOpen(false);
  };

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-[18px] bg-white border border-gray-200/80 shadow-[0_2px_12px_rgba(0,0,0,0.06)] hover:shadow-[0_12px_28px_rgba(220,0,0,0.09)] hover:border-[#f5bfb2] transition-all duration-200">
      {/* Product Photo + Hover-to-Play 360° Video */}
      <Link
        to={`/product/${product.slug}`}
        className="relative block aspect-[4/3] overflow-hidden bg-white"
      >
        <HoverVideoMedia
          image={media.image}
          video={media.video}
          alt={product.name}
          isStudio={media.isStudio}
          badgePosition="bottom-right"
          showBadge={Boolean(media.video)}
        />

        {/* Top-Left Crimson Pill Badge */}
        {product.badge && (
          <span className="absolute top-3 left-3 z-10 rounded-full bg-[#DC0000] px-2.5 py-0.5 text-[10px] font-bold text-white shadow-sm">
            {product.badge}
          </span>
        )}

        {/* Top-Right Heart / Favourite Button */}
        <button
          type="button"
          onClick={handleToggleFav}
          aria-label={fav ? `Remove ${product.name} from favourites` : `Add ${product.name} to favourites`}
          className={`absolute top-3 right-3 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/95 shadow-sm transition-transform hover:scale-110 active:scale-95 cursor-pointer ${
            fav ? 'text-[#DC0000]' : 'text-gray-400 hover:text-[#DC0000]'
          }`}
        >
          <Heart className={`h-4.5 w-4.5 ${fav ? 'fill-[#DC0000]' : ''}`} />
        </button>

        {/* Bottom-Left Rate per KG */}
        <span className="absolute bottom-2.5 left-3 z-10 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-bold text-[#1f2937] shadow-xs">
          {formatINR(product.pricePerKg)}/KG
        </span>

        {/* Bottom-Right Indian Non-Veg Symbol (hidden when 360° pill occupies corner) */}
        {!media.video && (
          <span
            title="Fresh Non-Veg"
            className="absolute bottom-2.5 right-3 z-10 inline-flex h-5 w-5 items-center justify-center rounded-[4px] border border-[#9b3d1e] bg-white shadow-xs"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-[#9b3d1e]" />
          </span>
        )}

        {!product.isAvailable && (
          <div className="absolute inset-0 bg-white/75 flex items-center justify-center">
            <span className="rounded-full bg-[#1f2937] px-3.5 py-1 text-[11px] font-bold text-white">
              Out of Stock
            </span>
          </div>
        )}
      </Link>

      {/* Card Content (ABIS Pro clean 2-column title & price split) */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <Link to={`/product/${product.slug}`}>
              <h3 className="text-[16px] font-extrabold leading-snug text-[#1f2937] group-hover:text-[#DC0000] transition-colors line-clamp-1">
                {product.name}
              </h3>
            </Link>
            <p className="mt-0.5 text-[12px] text-gray-500 line-clamp-1">
              {product.shortDescription || product.servesHint || 'Fresh cut'}
            </p>
          </div>

          <div className="text-right shrink-0">
            <span className="block text-[19px] font-extrabold leading-none text-[#DC0000]">
              {formatINR(totalPrice)}
            </span>
            <span className="mt-1 block text-[10px] font-semibold text-[#1E8E3E]">
              Fresh Cut
            </span>
          </div>
        </div>

        {/* Weight Selector + Compulsory Option Indicator */}
        <div className="mt-3.5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setOverlayOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-[#f9fafb] px-3 py-1.5 text-[12px] font-semibold text-[#1f2937] hover:border-[#EE3E42] transition-colors cursor-pointer"
          >
            <Scale className="h-3.5 w-3.5 text-[#DC0000]" />
            <span>{useCustom && isCustomValid ? formatWeight(activeGrams) : formatWeight(selectedWeight)}</span>
            <ChevronDown className="h-3.5 w-3.5 text-gray-500" />
          </button>

          <button
            type="button"
            disabled={!product.isAvailable || !isCustomValid}
            onClick={handleAddClick}
            className="inline-flex items-center gap-1 rounded-full bg-[#EE3E42] px-5 py-2 text-[12px] font-bold text-white shadow-sm hover:bg-[#DC0000] active:scale-95 transition-all duration-150 cursor-pointer whitespace-nowrap disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            {!product.isAvailable ? 'Out' : 'ADD'}
            {product.isAvailable && <Plus className="h-3.5 w-3.5" strokeWidth={2.8} />}
          </button>
        </div>

        {/* Selected Preparation Status Line */}
        <button
          type="button"
          onClick={() => setOverlayOpen(true)}
          className="mt-2.5 flex items-center justify-between rounded-[10px] bg-[#FFF0EA] px-2.5 py-1.5 text-[11px] font-semibold text-[#1f2937] hover:bg-[#fde4da] transition-colors cursor-pointer text-left"
        >
          <span className="truncate">
            {selectedPrep ? (
              <>
                Style: <strong className="text-[#DC0000]">{selectedPrep}</strong>
              </>
            ) : (
              <span className="text-[#DC0000]">Select: Chamdi nikal ke / Bhuna Hua Chicken *</span>
            )}
          </span>
          <ChevronDown className="h-3.5 w-3.5 text-[#DC0000] shrink-0 ml-1" />
        </button>
      </div>

      {/* ABIS Pro-Style In-Card Variant & Compulsory Preparation Overlay */}
      {overlayOpen && (
        <div className="absolute inset-0 z-20 flex flex-col justify-between bg-white/98 backdrop-blur-xs p-4 animate-fade-in overflow-y-auto">
          <div>
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-gray-100">
              <h4 className="text-[14px] font-extrabold text-[#1f2937] truncate">{product.name}</h4>
              <button
                type="button"
                onClick={() => setOverlayOpen(false)}
                aria-label="Close options"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-[#FFF0EA] hover:text-[#DC0000] cursor-pointer shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Step 1: Weight */}
            <div className="mt-2.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                1. Weight ({formatINR(totalPrice)})
              </p>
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
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#DC0000] border-[#DC0000] text-white'
                          : 'bg-white border-gray-200 text-gray-700 hover:border-[#EE3E42]'
                      }`}
                    >
                      {formatWeight(g)}
                    </button>
                  );
                })}
                {product.allowCustomWeight && (
                  <button
                    type="button"
                    onClick={() => setUseCustom(true)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold border transition-colors cursor-pointer ${
                      useCustom
                        ? 'bg-[#DC0000] border-[#DC0000] text-white'
                        : 'bg-[#FFF0EA] border-[#f5cfc0] text-[#DC0000]'
                    }`}
                  >
                    Custom
                  </button>
                )}
              </div>

              {useCustom && (
                <div className="mt-2 flex items-center gap-2">
                  <input
                    type="number"
                    min={minCustom}
                    max={maxCustom}
                    step={50}
                    value={customGrams}
                    onChange={(e) => setCustomGrams(e.target.value)}
                    className="w-24 rounded-full border border-gray-300 px-3 py-1 text-xs outline-none focus:border-[#EE3E42]"
                    placeholder="Grams"
                  />
                  <span className="text-[11px] text-gray-500">
                    {isCustomValid ? 'grams' : `${minCustom}g–${maxCustom}g`}
                  </span>
                </div>
              )}
            </div>

            {/* Step 2: Compulsory Preparation Option */}
            <div className="mt-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#DC0000] mb-1.5">
                2. Choose Option (Compulsory) *
              </p>
              <div className="space-y-1.5">
                {PREP_STYLE_OPTIONS.map((option) => {
                  const active = selectedPrep === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setSelectedPrep(option)}
                      className={`w-full flex items-center justify-between rounded-[12px] border px-3 py-2 text-[12px] font-bold transition-all cursor-pointer ${
                        active
                          ? 'bg-[#FFF0EA] border-[#DC0000] text-[#DC0000]'
                          : 'bg-white border-gray-200 text-[#1f2937] hover:border-[#EE3E42]'
                      }`}
                    >
                      <span>{option}</span>
                      {active ? (
                        <span className="inline-flex h-4.5 w-4.5 items-center justify-center rounded-full bg-[#DC0000] text-white">
                          <Check className="h-3 w-3" strokeWidth={3} />
                        </span>
                      ) : (
                        <span className="h-4.5 w-4.5 rounded-full border border-gray-300" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={!selectedPrep || !isCustomValid}
            onClick={() => handleConfirmOverlayAdd(selectedPrep)}
            className="mt-3 w-full rounded-full bg-[#EE3E42] py-2.5 text-[12px] font-bold text-white shadow-sm hover:bg-[#DC0000] transition-colors cursor-pointer disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            {selectedPrep
              ? `ADD TO CART · ${formatINR(totalPrice)}`
              : 'Select Option to Add'}
          </button>
        </div>
      )}
    </article>
  );
}
