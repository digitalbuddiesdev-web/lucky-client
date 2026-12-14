import React, { useEffect } from 'react';
import { X, Plus, Minus, ShoppingBag, Truck, Info } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useStore } from '../../context/StoreContext';
import { formatINR, formatWeight, resolveImageUrl } from '../../lib/format';
import { Button } from '../ui/Button';

export function CartDrawer() {
  const {
    items,
    isOpen,
    setIsOpen,
    subtotal,
    deliveryCharge,
    totalAmount,
    amountForFreeDelivery,
    freeDeliveryThreshold,
    updateQuantity,
    updateWeight,
    removeItem,
  } = useCart();
  const { settings } = useStore();

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, setIsOpen]);

  if (!isOpen) return null;

  const freeProgress =
    freeDeliveryThreshold > 0
      ? Math.min(100, Math.round((subtotal / freeDeliveryThreshold) * 100))
      : 100;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-[1px] animate-fade-in"
        onClick={() => setIsOpen(false)}
      />

      {/* Slide-over Drawer (~420px Licious Order Summary) */}
      <aside className="relative z-10 flex h-full w-full max-w-[420px] flex-col bg-[#f7f7f7] shadow-2xl animate-slide-in-right">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 bg-white px-5 py-4">
          <h2 className="text-[18px] font-extrabold text-[#1f2937]">Order Summary</h2>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Close cart"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-[#FDF2F4] hover:text-[#D11243] cursor-pointer"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Free Delivery Progress */}
        {items.length > 0 && freeDeliveryThreshold > 0 && (
          <div className="bg-[#FDF2F4] border-b border-[#f8dce2] px-5 py-2.5">
            <div className="flex items-center gap-2 text-[12px] font-medium text-[#1f2937] mb-1.5">
              <Truck className="h-4 w-4 text-[#D11243] shrink-0" />
              {amountForFreeDelivery > 0 ? (
                <span>
                  Add <strong className="text-[#D11243]">{formatINR(amountForFreeDelivery)}</strong>{' '}
                  more for <strong>Free Delivery</strong>
                </span>
              ) : (
                <span className="text-[#1d9b5e] font-semibold">
                  You unlocked Free Doorstep Delivery!
                </span>
              )}
            </div>
            <div className="h-1.5 w-full rounded-full bg-white overflow-hidden">
              <div
                className="h-full rounded-full bg-[#1d9b5e] transition-all duration-300"
                style={{ width: `${freeProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12 bg-white rounded-[12px] border border-gray-200 px-6">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#FDF2F4] text-[#D11243]">
                <ShoppingBag className="h-8 w-8" strokeWidth={1.6} />
              </div>
              <h3 className="text-[18px] font-bold text-[#1f2937]">Your cart is empty</h3>
              <p className="mt-1.5 text-[13px] text-gray-500">
                Add fresh chicken cuts to enjoy doorstep delivery in {settings.estimatedDeliveryTime}.
              </p>
              <Button to="/shop" className="mt-5" size="sm" onClick={() => setIsOpen(false)}>
                Explore Chicken Cuts
              </Button>
            </div>
          ) : (
            <>
              <div className="rounded-[12px] bg-white border border-gray-200 divide-y divide-gray-100">
                {items.map((item, idx) => (
                  <div key={item.key} className="p-4 flex gap-3">
                    <span className="h-5 w-5 rounded-[4px] bg-[#f7f7f7] text-[11px] font-bold text-gray-600 flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-[13px] font-bold text-[#1f2937] leading-snug">
                          {item.name}
                        </h4>
                        <button
                          type="button"
                          onClick={() => removeItem(item.key)}
                          aria-label={`Remove ${item.name}`}
                          className="text-gray-400 hover:text-[#D11243] cursor-pointer shrink-0"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                        <select
                          value={item.weightGrams}
                          onChange={(e) => updateWeight(item.key, Number(e.target.value))}
                          aria-label={`Weight for ${item.name}`}
                          className="rounded-[6px] border border-gray-200 bg-[#f9fafb] px-2 py-1 text-[11px] font-semibold text-[#1f2937] outline-none focus:border-[#D11243]"
                        >
                          {!item.availableWeightsGrams?.includes(item.weightGrams) && (
                            <option value={item.weightGrams}>
                              {formatWeight(item.weightGrams)}
                            </option>
                          )}
                          {(
                            item.availableWeightsGrams || [250, 500, 750, 1000, 1500, 2000, 3000]
                          ).map((g) => (
                            <option key={g} value={g}>
                              {formatWeight(g)}
                            </option>
                          ))}
                        </select>

                        <span className="text-[13px] font-extrabold text-[#D11243]">
                          {formatINR(item.lineTotal)}
                        </span>
                      </div>

                      <div className="mt-2.5 flex items-center justify-between">
                        <span className="text-[11px] text-gray-500">
                          {formatINR(item.pricePerKg)} / KG
                        </span>
                        {/* Crimson-outlined stepper */}
                        <div className="inline-flex items-center rounded-[6px] border border-[#D11243] bg-white">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, item.quantity - 1)}
                            className="px-2 py-1 text-[#D11243] hover:bg-[#FDF2F4] cursor-pointer"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-7 text-center text-[12px] font-bold text-[#D11243]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, item.quantity + 1)}
                            className="px-2 py-1 text-[#D11243] hover:bg-[#FDF2F4] cursor-pointer"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    </div>

                    <img
                      src={resolveImageUrl(item.image)}
                      alt={item.name}
                      className="h-14 w-14 rounded-[8px] object-cover shrink-0 border border-gray-100"
                    />
                  </div>
                ))}
              </div>

              {/* Dashed Bill Details Box (Licious signature) */}
              <div className="rounded-[12px] bg-white border border-dashed border-gray-300 p-4 space-y-2 text-[13px]">
                <h3 className="text-[12px] font-bold uppercase tracking-wide text-[#1f2937] pb-1">
                  Bill Details
                </h3>
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>{formatINR(subtotal)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Delivery Charge</span>
                  <span className={deliveryCharge === 0 ? 'font-bold text-[#1d9b5e]' : ''}>
                    {deliveryCharge === 0 ? 'FREE' : formatINR(deliveryCharge)}
                  </span>
                </div>
                <div className="flex justify-between font-extrabold text-[15px] text-[#D11243] pt-2 border-t border-dashed border-gray-200">
                  <span>Total</span>
                  <span>{formatINR(totalAmount)}</span>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Sticky Footer CTA */}
        {items.length > 0 && (
          <div className="border-t border-gray-200 bg-white px-5 py-4 flex items-center justify-between gap-4">
            <div>
              <span className="flex items-center gap-1 text-[11px] text-gray-500">
                Total <Info className="h-3 w-3" />
              </span>
              <span className="text-[19px] font-extrabold text-[#1f2937]">
                {formatINR(totalAmount)}
              </span>
            </div>
            <Button
              to="/checkout"
              className="flex-1 max-w-[230px]"
              size="md"
              onClick={() => setIsOpen(false)}
            >
              Proceed to Checkout
            </Button>
          </div>
        )}
      </aside>
    </div>
  );
}
