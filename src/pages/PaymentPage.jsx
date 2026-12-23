import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Banknote,
  Smartphone,
  CreditCard,
  Wallet,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Scale,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { formatINR } from '../lib/format';
import { useToast } from '../components/ui/Toast';
import { Button } from '../components/ui/Button';

const DEMO_PAYMENT_OPTIONS = [
  {
    id: 'COD',
    title: 'Cash on Delivery (COD)',
    subtitle: 'Pay cash or scan UPI at your doorstep when your fresh chicken arrives.',
    icon: Banknote,
  },
  {
    id: 'UPI',
    title: 'UPI Pay (PhonePe / GPay / Paytm)',
    subtitle: 'Instant demo UPI confirmation — enter any UPI ID or tap Pay.',
    icon: Smartphone,
  },
  {
    id: 'CARD',
    title: 'Card Pay (Credit / Debit Card)',
    subtitle: 'Demo card checkout — no real money is charged.',
    icon: CreditCard,
  },
  {
    id: 'WALLET',
    title: 'Wallets / Net Banking',
    subtitle: 'Paytm Wallet, Amazon Pay, or Demo Net Banking.',
    icon: Wallet,
  },
];

export function PaymentPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [method, setMethod] = useState('COD');
  const [upiId, setUpiId] = useState('customer@upi');
  const [cardLast4, setCardLast4] = useState('4242');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const receiptToken = sessionStorage.getItem(`lc_receipt_${orderId}`) || '';
    const qs = receiptToken ? `?receiptToken=${encodeURIComponent(receiptToken)}` : '';
    apiRequest(`/api/orders/${orderId}${qs}`)
      .then((res) => setOrder(res.order))
      .catch((err) => showToast(err.message || 'Could not load order details.', 'error'))
      .finally(() => setLoading(false));
  }, [orderId, showToast]);

  const handleCompletePayment = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const receiptToken = sessionStorage.getItem(`lc_receipt_${orderId}`) || '';
      const res = await apiRequest(`/api/orders/${orderId}/complete-payment`, {
        method: 'POST',
        headers: receiptToken ? { 'x-receipt-token': receiptToken } : {},
        body: {
          paymentMethod: method,
          upiReference:
            method === 'UPI'
              ? `DEMO-UPI-${upiId || 'OK'}`
              : method === 'CARD'
                ? `DEMO-CARD-${cardLast4 || '4242'}`
                : '',
        },
      });
      showToast(res.message);
      navigate(`/track-order?orderId=${encodeURIComponent(orderId)}`, { replace: true });
    } catch (err) {
      showToast(err.message || 'Could not complete payment.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[65vh] flex items-center justify-center bg-peach-dots">
        <div className="h-8 w-8 rounded-full border-2 border-[#f5d8cc] border-t-[#DC0000] animate-spin" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-[65vh] flex flex-col items-center justify-center px-4 text-center">
        <h1 className="text-[26px] font-extrabold text-[#1f2937]">Order Not Found</h1>
        <Button to="/shop" className="mt-4">
          Back to Products
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-[82vh] bg-peach-dots py-8 sm:py-12 px-4">
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="text-center space-y-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#dcf5e8] px-3.5 py-1 text-[11px] font-extrabold text-[#1E8E3E]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Quote Approved · Order {order.orderId}
          </span>
          <h1 className="text-[28px] sm:text-[34px] font-extrabold text-[#1f2937] leading-tight">
            Select Payment Method
          </h1>
          <p className="text-xs sm:text-sm text-gray-600">
            Demo Checkout — choose how you would like to pay and track your live order immediately.
          </p>
        </div>

        {/* Approved Quote & Amount Summary */}
        <div className="rounded-[22px] bg-white border border-[#f5d8cc] p-5 sm:p-6 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-gray-100">
            <div className="flex items-center gap-2 text-xs font-bold text-[#1f2937]">
              <Scale className="h-4 w-4 text-[#DC0000]" />
              <span>
                {order.cornerQuote?.totalWeight
                  ? `Total: ${order.cornerQuote.totalWeight} · After Cut: ${order.cornerQuote.afterCutWeight}`
                  : order.items.map((i) => `${i.name} (${i.weightLabel})`).join(', ')}
              </span>
            </div>
            <span className="rounded-full bg-[#FFF0EA] px-3 py-0.5 text-[11px] font-extrabold text-[#DC0000]">
              Demo Payment
            </span>
          </div>

          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>Chicken Amount</span>
            <span className="font-bold text-[#1f2937]">{formatINR(order.subtotal)}</span>
          </div>
          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>Delivery Charge</span>
            <span className={order.deliveryCharge === 0 ? 'font-bold text-[#1E8E3E]' : 'font-bold'}>
              {order.deliveryCharge === 0 ? 'FREE' : formatINR(order.deliveryCharge)}
            </span>
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-dashed border-gray-200">
            <span className="text-[15px] font-extrabold text-[#1f2937]">Total Payable</span>
            <span className="text-[24px] font-extrabold text-[#DC0000]">
              {formatINR(order.totalAmount)}
            </span>
          </div>
        </div>

        {/* Payment Method Selection Form */}
        <form
          onSubmit={handleCompletePayment}
          className="rounded-[24px] bg-white border border-[#f5d8cc] p-6 sm:p-7 shadow-[0_12px_36px_rgba(220,0,0,0.08)] space-y-5"
        >
          <div className="space-y-3">
            {DEMO_PAYMENT_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const active = method === opt.id;
              return (
                <label
                  key={opt.id}
                  className={`flex items-start gap-3.5 rounded-[16px] border-2 p-4 transition-all cursor-pointer ${
                    active
                      ? 'border-[#DC0000] bg-[#FFF0EA]/60 shadow-xs'
                      : 'border-gray-200 hover:border-[#EE3E42]'
                  }`}
                >
                  <input
                    type="radio"
                    name="demoPaymentMethod"
                    checked={active}
                    onChange={() => setMethod(opt.id)}
                    className="mt-1 accent-[#DC0000]"
                  />
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white border border-[#f5d8cc] text-[#DC0000]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="flex-1 min-w-0">
                    <span className="block text-[14px] font-extrabold text-[#1f2937]">
                      {opt.title}
                    </span>
                    <span className="block text-xs text-gray-500 mt-0.5">{opt.subtitle}</span>
                  </div>
                </label>
              );
            })}
          </div>

          {method === 'UPI' && (
            <div className="rounded-[14px] bg-[#f9fafb] border border-gray-200 p-4 space-y-2">
              <label className="block text-xs font-bold text-[#1f2937]">
                Enter Demo UPI ID
              </label>
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="yourname@upi"
                className="editorial-input !py-2 text-sm"
              />
            </div>
          )}

          {method === 'CARD' && (
            <div className="rounded-[14px] bg-[#f9fafb] border border-gray-200 p-4 space-y-2.5">
              <p className="text-[11px] font-bold text-[#DC0000]">
                Demo Card Mode — No real card charge will be made
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  maxLength={19}
                  defaultValue="4242 •••• •••• 4242"
                  onChange={(e) => setCardLast4(e.target.value.replace(/\D/g, '').slice(-4) || '4242')}
                  placeholder="Card Number"
                  className="editorial-input !py-2 text-xs"
                />
                <input
                  type="text"
                  defaultValue="12/28"
                  placeholder="MM/YY"
                  className="editorial-input !py-2 text-xs"
                />
              </div>
            </div>
          )}

          <Button type="submit" size="lg" className="w-full" disabled={submitting}>
            {submitting
              ? 'Confirming Payment...'
              : method === 'COD'
                ? `Confirm Cash on Delivery (${formatINR(order.totalAmount)})`
                : `Pay ${formatINR(order.totalAmount)} & Track Order`}
            <ArrowRight className="h-4 w-4" />
          </Button>

          <p className="text-[11px] text-center text-gray-500 flex items-center justify-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[#1E8E3E]" />
            After confirmation, you will be redirected directly to Live Order Tracking.
          </p>
        </form>
      </div>
    </div>
  );
}
