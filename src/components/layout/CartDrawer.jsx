import React, { useEffect } from 'react';
import { X, Trash2, Plus, Minus, ShoppingBag, Truck, ArrowRight } from 'lucide-react';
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
        className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
        onClick={() => setIsOpen(false)}
      />

      {/* Drawer */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#fbf9f6] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-black/10 bg-white px-6 py-4">
          <div>
            <p className="eyebrow-label text-[#ed7328] !text-[10px]">Your Basket</p>
            <h2 className="font-display text-[28px] leading-none text-[#234386] mt-0.5">
              Fresh Cuts Cart
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Close cart"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-black/10 text-black hover:border-[#234386] hover:text-[#234386] transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free Delivery Progress */}
        {items.length > 0 && freeDeliveryThreshold > 0 && (
          <div className="bg-[#234386]/5 px-6 py-3 border-b border-[#234386]/10">
            <div className="flex items-center gap-2 text-xs text-[#234386] font-medium mb-1.5">
              <Truck className="h-4 w-4 text-[#ed7328]" />
              {amountForFreeDelivery > 0 ? (
                <span>
                  Add <strong>{formatINR(amountForFreeDelivery)}</strong> more for{' '}
                  <strong>Free Doorstep Delivery</strong>
                </span>
              ) : (
                <span>You have unlocked Free Doorstep Delivery!</span>
              )}
            </div>
            <div className="h-1.5 w-full rounded-full bg-white overflow-hidden">
              <div
                className="h-full rounded-full bg-[#ed7328] transition-all duration-300"
                style={{ width: `${freeProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-white border border-black/10 text-[#234386]">
                <ShoppingBag className="h-9 w-9" strokeWidth={1.4} />
              </div>
              <h3 className="font-display text-[28px] text-[#234386]">Your basket is empty</h3>
              <p className="mt-2 max-w-[260px] text-sm text-black/65">
                Explore our fresh whole chicken, curry cuts, boneless fillets, and special cuts.
              </p>
              <Button to="/shop" className="mt-6" size="sm" onClick={() => setIsOpen(false)}>
                Shop Fresh Chicken
              </Button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.key}
                className="rounded-[8px] bg-white p-4 border border-black/8 shadow-sm"
              >
                <div className="flex gap-3.5">
                  <img
                    src={resolveImageUrl(item.image)}
                    alt={item.name}
                    className="h-20 w-20 rounded-[8px] object-cover shrink-0 bg-[#fbf9f6]"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-display text-[20px] leading-tight text-[#234386] truncate">
                        {item.name}
                      </h4>
                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        aria-label={`Remove ${item.name}`}
                        className="text-black/35 hover:text-[#ed7328] transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="text-xs text-black/55 mt-0.5">
                      {formatINR(item.pricePerKg)} / KG
                    </p>

                    {/* Change Weight */}
                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                      <select
                        value={item.weightGrams}
                        onChange={(e) => updateWeight(item.key, Number(e.target.value))}
                        aria-label={`Select weight for ${item.name}`}
                        className="rounded-[8px] border border-black/20 bg-[#fbf9f6] px-2.5 py-1 text-xs font-medium text-[#234386] outline-none focus:border-[#234386]"
                      >
                        {!item.availableWeightsGrams?.includes(item.weightGrams) && (
                          <option value={item.weightGrams}>{formatWeight(item.weightGrams)}</option>
                        )}
                        {(item.availableWeightsGrams || [250, 500, 750, 1000, 1500, 2000, 3000]).map(
                          (g) => (
                            <option key={g} value={g}>
                              {formatWeight(g)}
                            </option>
                          )
                        )}
                      </select>

                      {/* Qty */}
                      <div className="inline-flex items-center rounded-[32px] border border-black/15 bg-[#fbf9f6]">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, item.quantity - 1)}
                          className="p-1.5 text-[#234386] hover:text-[#ed7328] cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-7 text-center text-xs font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, item.quantity + 1)}
                          className="p-1.5 text-[#234386] hover:text-[#ed7328] cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between text-xs pt-2 border-t border-black/5">
                      <span className="text-black/55">
                        {item.weightLabel} × {item.quantity}
                      </span>
                      <span className="font-semibold text-[#234386] text-sm">
                        {formatINR(item.lineTotal)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Totals */}
        {items.length > 0 && (
          <div className="border-t border-black/10 bg-white px-6 py-5 space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-black/70">
                <span>Subtotal</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-black/70">
                <span>Delivery Charges ({settings.estimatedDeliveryTime})</span>
                <span className={deliveryCharge === 0 ? 'font-semibold text-[#234386]' : ''}>
                  {deliveryCharge === 0 ? 'FREE' : formatINR(deliveryCharge)}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#234386] pt-2 border-t border-black/10">
                <span>Total Payable</span>
                <span className="text-lg">{formatINR(totalAmount)}</span>
              </div>
            </div>
            <Button
              to="/checkout"
              className="w-full"
              size="md"
              onClick={() => setIsOpen(false)}
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </aside>
    </div>
  );
}
