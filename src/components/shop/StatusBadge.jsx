import React from 'react';
import { Check, XCircle } from 'lucide-react';
import { ORDER_STATUS_STEPS } from '../../lib/constants';

export function StatusBadge({ status }) {
  const styles = {
    'Order Placed': 'bg-[#ffc400]/25 text-[#234386] border-[#ffc400]/60',
    'Order Confirmed': 'bg-[#6aa8dc]/20 text-[#234386] border-[#6aa8dc]/50',
    'Preparing Your Order': 'bg-[#ed7328]/15 text-[#234386] border-[#ed7328]/45',
    'Out for Delivery': 'bg-[#234386]/15 text-[#234386] border-[#234386]/40',
    Delivered: 'bg-[#a2d3a6]/35 text-[#234386] border-[#a2d3a6]',
    Cancelled: 'bg-black/10 text-black/70 border-black/25',
  };

  return (
    <span
      className={`inline-flex items-center rounded-[16px] border px-3 py-1 font-nav text-[10px] font-medium tracking-[0.14em] uppercase ${
        styles[status] || styles['Order Placed']
      }`}
    >
      {status}
    </span>
  );
}

export function OrderStatusStepper({ status }) {
  if (status === 'Cancelled') {
    return (
      <div className="flex items-center gap-3 rounded-[8px] border border-[#ed7328]/40 bg-[#ed7328]/8 px-5 py-4 text-sm text-black">
        <XCircle className="h-5 w-5 text-[#ed7328] shrink-0" />
        <span>This order has been cancelled. If you have questions, please contact Lucky Chicken support.</span>
      </div>
    );
  }

  const activeIdx = ORDER_STATUS_STEPS.indexOf(status);

  return (
    <div className="relative py-2">
      <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
        {ORDER_STATUS_STEPS.map((step, idx) => {
          const isCompleted = idx <= activeIdx;
          const isCurrent = idx === activeIdx;
          return (
            <div key={step} className="flex sm:flex-col items-center sm:text-center gap-3 sm:gap-2">
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 transition-all ${
                  isCompleted
                    ? 'bg-[#234386] border-[#234386] text-white'
                    : 'bg-white border-black/20 text-black/40'
                } ${isCurrent ? 'ring-4 ring-[#ffc400]/45' : ''}`}
              >
                {isCompleted ? <Check className="h-4 w-4" strokeWidth={2.5} /> : idx + 1}
              </div>
              <span
                className={`font-nav text-[10px] tracking-[0.12em] uppercase leading-snug ${
                  isCompleted ? 'text-[#234386] font-semibold' : 'text-black/45'
                }`}
              >
                {step}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
