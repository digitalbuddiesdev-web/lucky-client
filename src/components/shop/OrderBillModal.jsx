import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Printer,
  MessageCircle,
  X,
  Receipt,
  Scale,
  MapPin,
  Phone,
  Sparkles,
} from 'lucide-react';
import { formatDateTime, formatINR } from '../../lib/format';

export function OrderBillModal({ order, open, animate = false, onClose }) {
  const [phase, setPhase] = useState(animate ? 'generating' : 'ready');

  useEffect(() => {
    if (!open) return;
    if (!animate) {
      setPhase('ready');
      return;
    }
    setPhase('generating');
    const t = setTimeout(() => setPhase('ready'), 1400);
    return () => clearTimeout(t);
  }, [open, animate, order?._id]);

  if (!open || !order) return null;

  const billAmount = Number(order.cornerQuote?.amount || order.totalAmount || 0);
  const totalWeight =
    order.cornerQuote?.totalWeight ||
    (order.items || []).map((i) => i.weightRangeLabel || i.weightLabel).join(', ');
  const afterCutWeight = order.cornerQuote?.afterCutWeight || 'Confirmed at counter';
  const waPhone = String(order.customer?.mobile || '').replace(/\D/g, '').slice(-10);

  const waBillText = [
    `*LUCKY CHICKEN — ORDER BILL*`,
    `Order ID: ${order.orderId}`,
    `Customer: ${order.customer?.fullName || 'Customer'}`,
    `Items: ${(order.items || []).map((i) => `${i.name} (${i.prepStyle})`).join(', ')}`,
    `Total Weight: ${totalWeight}`,
    `After Cut Weight: ${afterCutWeight}`,
    `*Total Amount: ₹${billAmount}*`,
    `Thank you for ordering fresh from Lucky Chicken, Nagpur!`,
  ].join('\n');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/55 backdrop-blur-[2px] animate-fade-in"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-md rounded-[24px] bg-white border border-[#f5d8cc] shadow-2xl overflow-hidden animate-scale-in">
        {phase === 'generating' ? (
          /* ─── BILL GENERATION ANIMATION ────────────────────────────────── */
          <div className="p-8 sm:p-10 text-center space-y-5 bg-gradient-to-b from-[#FFF0EA] to-white">
            <div className="relative mx-auto flex h-24 w-24 items-center justify-center">
              <span className="absolute inset-0 rounded-full bg-[#DC0000]/15 animate-ping" />
              <span className="absolute inset-2 rounded-full border-4 border-[#DC0000] border-t-transparent animate-spin" />
              <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-white text-[#DC0000] shadow-md">
                <Receipt className="h-8 w-8 animate-bounce" />
              </div>
            </div>

            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#DC0000]">
                Chicken Corner Billing
              </p>
              <h3 className="text-[22px] font-extrabold text-[#1f2937] mt-1">
                Generating Customer Bill...
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                Saving weight ({totalWeight} → {afterCutWeight}) &amp; amount ({formatINR(billAmount)})
              </p>
            </div>

            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#fde4da]">
              <div className="h-full rounded-full bg-gradient-to-r from-[#DC0000] to-[#1E8E3E] animate-login-progress" />
            </div>
          </div>
        ) : (
          /* ─── GENERATED RECEIPT / BILL ─────────────────────────────────── */
          <div className="flex flex-col max-h-[90vh]">
            {/* Top Success Banner */}
            <div className="bg-gradient-to-r from-[#1E8E3E] to-[#157a33] px-5 py-4 text-white flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/20">
                  <CheckCircle2 className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-white/85 flex items-center gap-1">
                    <Sparkles className="h-3 w-3" />
                    Bill Generated
                  </p>
                  <h3 className="text-[16px] font-extrabold leading-tight">
                    Lucky Chicken — Counter Bill
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close bill"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/15 hover:bg-white/25 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Receipt Body */}
            <div className="p-5 overflow-y-auto space-y-4 text-xs">
              {/* Shop & Order Meta */}
              <div className="flex items-start justify-between gap-2 pb-3 border-b border-dashed border-gray-300">
                <div>
                  <p className="text-[15px] font-extrabold text-[#DC0000]">LUCKY CHICKEN</p>
                  <p className="text-[11px] text-gray-500">Nagpur · +91 90211 22131</p>
                </div>
                <div className="text-right">
                  <p className="font-extrabold text-[#1f2937]">{order.orderId}</p>
                  <p className="text-[10.5px] text-gray-500">
                    {formatDateTime(order.cornerQuote?.sentAt || order.updatedAt || order.createdAt)}
                  </p>
                </div>
              </div>

              {/* Customer Details */}
              <div className="rounded-[12px] bg-[#f9fafb] border border-gray-200 p-3 space-y-1">
                <p className="font-extrabold text-[#1f2937] text-[13px]">
                  {order.customer?.fullName || 'Customer'}
                </p>
                {order.customer?.mobile && (
                  <p className="text-gray-600 flex items-center gap-1.5">
                    <Phone className="h-3 w-3 text-[#DC0000]" />
                    {order.customer.mobile}
                  </p>
                )}
                {order.deliveryAddress?.area && (
                  <p className="text-gray-600 flex items-start gap-1.5">
                    <MapPin className="h-3 w-3 text-[#DC0000] shrink-0 mt-0.5" />
                    <span>
                      {order.deliveryAddress.area}, {order.deliveryAddress.city} — PIN{' '}
                      {order.deliveryAddress.pincode}
                    </span>
                  </p>
                )}
              </div>

              {/* Items */}
              <div className="space-y-2">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-gray-500">
                  Order Items
                </p>
                {(order.items || []).map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-2 rounded-[10px] bg-[#FFF0EA]/60 border border-[#f5d8cc] px-3 py-2"
                  >
                    <div>
                      <p className="font-extrabold text-[#1f2937]">{item.name}</p>
                      <p className="text-[11px] text-gray-600">{item.prepStyle}</p>
                    </div>
                    <span className="font-bold text-[#DC0000] shrink-0">
                      {item.weightRangeLabel || item.weightLabel}
                    </span>
                  </div>
                ))}
              </div>

              {/* Weight & Amount Summary */}
              <div className="rounded-[14px] border-2 border-dashed border-[#f5cfc0] bg-[#FFF8F5] p-3.5 space-y-2">
                <div className="flex items-center justify-between text-gray-700">
                  <span className="flex items-center gap-1.5 font-semibold">
                    <Scale className="h-3.5 w-3.5 text-[#DC0000]" />
                    Total Weight
                  </span>
                  <span className="font-extrabold text-[#1f2937]">{totalWeight}</span>
                </div>
                <div className="flex items-center justify-between text-gray-700">
                  <span className="flex items-center gap-1.5 font-semibold">
                    <Scale className="h-3.5 w-3.5 text-[#1E8E3E]" />
                    After Cut Weight
                  </span>
                  <span className="font-extrabold text-[#1E8E3E]">{afterCutWeight}</span>
                </div>
                <div className="pt-2 mt-1 border-t border-dashed border-[#f5cfc0] flex items-center justify-between">
                  <span className="text-[13px] font-extrabold text-[#1f2937]">Final Bill Amount</span>
                  <span className="text-[22px] font-extrabold text-[#DC0000] leading-none">
                    {formatINR(billAmount)}
                  </span>
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="border-t border-gray-200 bg-[#f9fafb] px-5 py-3.5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#1f2937] hover:bg-black py-2.5 px-4 text-xs font-extrabold text-white cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" />
                Print Bill
              </button>
              {waPhone && (
                <a
                  href={`https://wa.me/91${waPhone}?text=${encodeURIComponent(waBillText)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#1E8E3E] hover:bg-[#157a33] py-2.5 px-4 text-xs font-extrabold text-white"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp Bill
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
