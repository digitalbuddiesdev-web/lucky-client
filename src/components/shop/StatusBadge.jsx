import React from 'react';
import { Check, XCircle } from 'lucide-react';
import { ORDER_STATUS_STEPS } from '../../lib/constants';

export function StatusBadge({ status }) {
  const styles = {
    'Awaiting Corner Approval': 'bg-[#FFF0EA] text-[#DC0000] border-[#f5cfc0] animate-pulse',
    'Awaiting Customer Confirmation': 'bg-amber-50 text-amber-800 border-amber-300 animate-pulse',
    'Order Placed': 'bg-amber-50 text-amber-800 border-amber-200',
    'Order Confirmed': 'bg-blue-50 text-blue-800 border-blue-200',
    'Preparing Your Order': 'bg-orange-50 text-orange-800 border-orange-200',
    'Out for Delivery': 'bg-indigo-50 text-indigo-800 border-indigo-200',
    Delivered: 'bg-[#dcf5e8] text-[#1E8E3E] border-green-200',
    Cancelled: 'bg-gray-100 text-gray-600 border-gray-300',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-[10.5px] font-extrabold tracking-wide uppercase ${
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
      <div className="flex items-center gap-3 rounded-[14px] border border-[#f5cfc0] bg-[#FFF0EA] px-5 py-4 text-sm text-[#1f2937]">
        <XCircle className="h-5 w-5 text-[#DC0000] shrink-0" />
        <span>
          This order has been cancelled. If you have questions, please contact Lucky Chicken support.
        </span>
      </div>
    );
  }

  const normalizedStatus = status === 'Order Placed' ? 'Awaiting Corner Approval' : status;
  const activeIdx = Math.max(0, ORDER_STATUS_STEPS.indexOf(normalizedStatus));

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
                    ? 'bg-[#DC0000] border-[#DC0000] text-white'
                    : 'bg-white border-gray-200 text-gray-400'
                } ${isCurrent ? 'ring-4 ring-[#FFF0EA]' : ''}`}
              >
                {isCompleted ? <Check className="h-4 w-4" strokeWidth={2.5} /> : idx + 1}
              </div>
              <span
                className={`text-[10.5px] tracking-wide uppercase leading-snug ${
                  isCompleted ? 'text-[#1f2937] font-extrabold' : 'text-gray-400 font-semibold'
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
