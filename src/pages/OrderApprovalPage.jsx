import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  XCircle,
  Store,
  Scale,
  Phone,
  ArrowRight,
  Sparkles,
  ShoppingBag,
  Clock,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { formatINR } from '../lib/format';
import { useStore } from '../context/StoreContext';
import { useToast } from '../components/ui/Toast';
import { Button } from '../components/ui/Button';

const TOTAL_SECONDS = 120; // 2-minute live approval window

const STORY_STAGES = [
  {
    id: 0,
    title: 'Order Sent to Lucky Chicken Center',
    subtitle: 'Your live bird / cut order just reached our shop counter.',
  },
  {
    id: 1,
    title: 'Shopkeeper Weighing & Cutting Fresh',
    subtitle: 'Checking exact weight & preparing your selected chicken style.',
  },
  {
    id: 2,
    title: 'Packing & Handing Fresh Chicken to You',
    subtitle: 'Hygienically sealed & ready for fast doorstep delivery!',
  },
];

function ChickenStoryAnimation({ stage }) {
  return (
    <div className="relative overflow-hidden rounded-[22px] bg-gradient-to-b from-[#FFF0EA] via-[#fff7f4] to-white border border-[#f5d8cc] p-4 sm:p-5">
      {/* Stage 0: Order Flying From Phone to Lucky Chicken Center */}
      {stage === 0 && (
        <div className="h-[156px] flex items-center justify-center animate-fade-in">
          <svg viewBox="0 0 320 130" className="w-full max-w-[310px] h-full" aria-hidden="true">
            {/* Ground */}
            <line x1="16" y1="112" x2="304" y2="112" stroke="#f2cfc0" strokeWidth="2" strokeLinecap="round" />

            {/* Customer Phone (Left) */}
            <g transform="translate(22, 34)">
              <rect x="0" y="0" width="44" height="72" rx="9" fill="#1f2937" />
              <rect x="4" y="8" width="36" height="54" rx="4" fill="#FFF0EA" />
              <circle cx="22" cy="30" r="10" fill="#DC0000" />
              <path d="M18 30 L21 33 L27 26" stroke="white" strokeWidth="2.2" fill="none" strokeLinecap="round" />
              <rect x="11" y="47" width="22" height="5" rx="2.5" fill="#EE3E42" />
            </g>

            {/* Dashed Path */}
            <path
              d="M 74 66 Q 140 24 202 64"
              fill="none"
              stroke="#EE3E42"
              strokeWidth="2.5"
              strokeDasharray="6 6"
              opacity="0.55"
            />

            {/* Flying Order Ticket */}
            <g className="animate-fly-to-shop">
              <g transform="translate(76, 46)">
                <rect x="0" y="0" width="30" height="24" rx="5" fill="#DC0000" />
                <line x1="6" y1="8" x2="24" y2="8" stroke="white" strokeWidth="2" strokeLinecap="round" />
                <line x1="6" y1="14" x2="18" y2="14" stroke="#ffe4d6" strokeWidth="2" strokeLinecap="round" />
              </g>
            </g>

            {/* Lucky Chicken Center Shopfront (Right) */}
            <g transform="translate(206, 22)">
              {/* Building */}
              <rect x="6" y="28" width="84" height="62" rx="6" fill="#ffffff" stroke="#e8c6b8" strokeWidth="2" />
              {/* Red-White Awning */}
              <path d="M 0 30 L 10 14 L 86 14 L 96 30 Z" fill="#DC0000" />
              <rect x="14" y="14" width="12" height="16" fill="#ffffff" opacity="0.9" />
              <rect x="42" y="14" width="12" height="16" fill="#ffffff" opacity="0.9" />
              <rect x="70" y="14" width="12" height="16" fill="#ffffff" opacity="0.9" />
              {/* Signboard */}
              <rect x="18" y="2" width="60" height="14" rx="7" fill="#DC0000" />
              <text x="48" y="11.5" textAnchor="middle" fill="white" fontSize="6.5" fontWeight="800">
                LUCKY CENTER
              </text>
              {/* Counter Window */}
              <rect x="16" y="42" width="38" height="28" rx="4" fill="#FFF0EA" stroke="#f2cfc0" />
              <circle cx="35" cy="54" r="7" fill="#f5b895" />
              <path d="M 24 70 Q 35 60 46 70" fill="#DC0000" />
              {/* Door */}
              <rect x="62" y="48" width="20" height="42" rx="3" fill="#fde4da" stroke="#e8c6b8" />
              <circle cx="77" cy="70" r="2" fill="#DC0000" />
            </g>
          </svg>
        </div>
      )}

      {/* Stage 1: Shopkeeper Weighing & Cutting Fresh Chicken */}
      {stage === 1 && (
        <div className="h-[156px] flex items-center justify-center animate-fade-in">
          <svg viewBox="0 0 320 130" className="w-full max-w-[310px] h-full" aria-hidden="true">
            {/* Counter Table */}
            <rect x="28" y="88" width="264" height="28" rx="8" fill="#ffffff" stroke="#e8c6b8" strokeWidth="2" />
            <rect x="28" y="88" width="264" height="8" rx="4" fill="#f5d8cc" />

            {/* Shopkeeper Character (Center-Left) */}
            <g transform="translate(88, 12)">
              {/* Chef Cap */}
              <path d="M 18 16 Q 28 2 38 16 Z" fill="#ffffff" stroke="#DC0000" strokeWidth="1.5" />
              {/* Head */}
              <circle cx="28" cy="26" r="12" fill="#f5b895" />
              {/* Eyes & Smile */}
              <circle cx="24" cy="25" r="1.5" fill="#1f2937" />
              <circle cx="32" cy="25" r="1.5" fill="#1f2937" />
              <path d="M 24 30 Q 28 33 32 30" stroke="#7c2d12" strokeWidth="1.6" fill="none" strokeLinecap="round" />
              {/* Red Apron Torso */}
              <path d="M 10 42 Q 28 36 46 42 L 50 76 L 6 76 Z" fill="#DC0000" />
              <rect x="20" y="46" width="16" height="10" rx="3" fill="#ffffff" opacity="0.25" />
            </g>

            {/* Chopping Block & Fresh Chicken Cut */}
            <g transform="translate(152, 66)">
              <rect x="0" y="12" width="64" height="12" rx="4" fill="#d99a6c" />
              {/* Chicken Piece */}
              <ellipse cx="32" cy="10" rx="18" ry="8" fill="#fde2d2" stroke="#e59877" strokeWidth="1.5" />
              <circle cx="50" cy="10" r="4" fill="#ffffff" stroke="#e59877" strokeWidth="1.2" />
            </g>

            {/* Animated Butcher Cleaver Chopping */}
            <g className="animate-chop">
              <g transform="translate(174, 30)">
                <rect x="14" y="16" width="22" height="16" rx="2" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.5" />
                <rect x="0" y="20" width="15" height="6" rx="3" fill="#7c2d12" />
                <circle cx="30" cy="21" r="1.8" fill="#ffffff" />
              </g>
            </g>

            {/* Digital Weighing Scale (Right) */}
            <g transform="translate(232, 54)">
              <rect x="0" y="18" width="44" height="18" rx="4" fill="#1f2937" />
              <rect x="6" y="23" width="32" height="8" rx="2" fill="#1E8E3E" />
              <text x="22" y="29" textAnchor="middle" fill="white" fontSize="6" fontWeight="800">
                EXACT KG
              </text>
              <rect x="4" y="12" width="36" height="4" rx="2" fill="#cbd5e1" />
            </g>
          </svg>
        </div>
      )}

      {/* Stage 2: Shopkeeper Handing Fresh Sealed Pack to Customer */}
      {stage === 2 && (
        <div className="h-[156px] flex items-center justify-center animate-fade-in">
          <svg viewBox="0 0 320 130" className="w-full max-w-[310px] h-full" aria-hidden="true">
            <line x1="20" y1="112" x2="300" y2="112" stroke="#f2cfc0" strokeWidth="2" strokeLinecap="round" />

            {/* Shopkeeper (Left) */}
            <g transform="translate(52, 22)">
              <path d="M 14 14 Q 24 0 34 14 Z" fill="#ffffff" stroke="#DC0000" strokeWidth="1.5" />
              <circle cx="24" cy="24" r="11" fill="#f5b895" />
              <path d="M 20 27 Q 24 30 28 27" stroke="#7c2d12" strokeWidth="1.6" fill="none" strokeLinecap="round" />
              <path d="M 8 38 Q 24 34 40 38 L 44 90 L 4 90 Z" fill="#DC0000" />
            </g>

            {/* Animated Fresh Lucky Chicken Pack Handed Over */}
            <g className="animate-handover">
              <g transform="translate(128, 48)">
                <path d="M 10 8 Q 20 -4 30 8" fill="none" stroke="#DC0000" strokeWidth="2.5" />
                <rect x="0" y="8" width="40" height="36" rx="7" fill="#EE3E42" />
                <circle cx="20" cy="26" r="10" fill="#ffffff" />
                <path d="M 15 26 L 19 30 L 26 22" stroke="#1E8E3E" strokeWidth="2.4" fill="none" strokeLinecap="round" />
              </g>
            </g>

            {/* Happy Customer (Right) */}
            <g transform="translate(218, 22)">
              <circle cx="24" cy="24" r="11" fill="#f5b895" />
              <path d="M 20 27 Q 24 31 28 27" stroke="#7c2d12" strokeWidth="1.6" fill="none" strokeLinecap="round" />
              <path d="M 8 38 Q 24 34 40 38 L 44 90 L 4 90 Z" fill="#1E8E3E" />
              {/* Sparkles */}
              <circle cx="48" cy="14" r="3" fill="#f59e0b" />
              <circle cx="0" cy="10" r="2.5" fill="#DC0000" />
            </g>
          </svg>
        </div>
      )}

      {/* 3-Step Story Indicator Dots */}
      <div className="mt-2 flex items-center justify-center gap-2">
        {STORY_STAGES.map((s) => (
          <span
            key={s.id}
            className={`h-2 rounded-full transition-all duration-300 ${
              stage === s.id ? 'w-7 bg-[#DC0000]' : 'w-2 bg-[#f0c7b8]'
            }`}
          />
        ))}
      </div>
      <p className="mt-2 text-[14px] font-extrabold text-[#1f2937]">{STORY_STAGES[stage].title}</p>
      <p className="text-[12px] text-gray-600 mt-0.5">{STORY_STAGES[stage].subtitle}</p>
    </div>
  );
}

export function OrderApprovalPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { settings } = useStore();
  const { showToast } = useToast();

  const [order, setOrder] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(TOTAL_SECONDS);
  const [storyStage, setStoryStage] = useState(0);
  const [error, setError] = useState('');
  const [showRejectBox, setShowRejectBox] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [deciding, setDeciding] = useState(false);

  // Poll order approval status every 2.5 seconds (backend auto-cancels at 2:00)
  useEffect(() => {
    let active = true;
    const receiptToken = sessionStorage.getItem(`lc_receipt_${orderId}`) || '';
    const qs = receiptToken ? `?receiptToken=${encodeURIComponent(receiptToken)}` : '';

    const checkStatus = async () => {
      try {
        const res = await apiRequest(`/api/orders/${orderId}${qs}`);
        if (!active) return;
        const ord = res.order;
        setOrder(ord);
        setError('');

        if (ord.approvalExpiresAt) {
          const left = Math.max(
            0,
            Math.ceil((new Date(ord.approvalExpiresAt).getTime() - Date.now()) / 1000)
          );
          setSecondsLeft(left);
        }
      } catch (err) {
        if (active) setError(err.message || 'Checking order status...');
      }
    };

    checkStatus();
    const pollId = setInterval(checkStatus, 2500);
    return () => {
      active = false;
      clearInterval(pollId);
    };
  }, [orderId]);

  // Smooth 1-second countdown ticker
  useEffect(() => {
    const id = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  // Cycle through the 3 visual animation scenes every 4.5 seconds while waiting
  useEffect(() => {
    const id = setInterval(() => {
      setStoryStage((s) => (s + 1) % STORY_STAGES.length);
    }, 4500);
    return () => clearInterval(id);
  }, []);

  const isAwaitingCustomer =
    order &&
    (order.status === 'Awaiting Customer Confirmation' || order.approvalStatus === 'Quoted');

  const isApproved =
    order &&
    (order.approvalStatus === 'Approved' ||
      ['Order Confirmed', 'Preparing Your Order', 'Out for Delivery', 'Delivered'].includes(
        order.status
      ));

  const isTimedOut =
    (order && order.approvalStatus === 'Timed Out') ||
    (!isApproved && !isAwaitingCustomer && secondsLeft === 0);

  const isRejected =
    order &&
    !isTimedOut &&
    !isAwaitingCustomer &&
    (order.approvalStatus === 'Rejected' ||
      order.approvalStatus === 'Customer Rejected' ||
      order.status === 'Cancelled');

  const handleCustomerDecision = async (decision) => {
    setDeciding(true);
    try {
      const receiptToken = sessionStorage.getItem(`lc_receipt_${orderId}`) || '';
      const res = await apiRequest(`/api/orders/${orderId}/customer-decision`, {
        method: 'POST',
        headers: receiptToken ? { 'x-receipt-token': receiptToken } : {},
        body: {
          decision,
          reason: decision === 'reject' ? rejectReason.trim() : '',
        },
      });
      setOrder(res.order);
      if (decision === 'approve') {
        showToast('Quote approved! Please choose your payment method.');
        navigate(`/payment/${orderId}`, { replace: true });
      } else {
        showToast('Order cancelled. Explore more fresh chicken options!', 'info');
        navigate('/shop', { replace: true });
      }
    } catch (err) {
      showToast(err.message || 'Could not submit your decision.', 'error');
    } finally {
      setDeciding(false);
    }
  };

  // Auto-redirect to Demo Payment or Order Confirmation if already approved
  useEffect(() => {
    if (!isApproved) return;
    const timer = setTimeout(() => {
      if (order?.status === 'Order Confirmed' && order?.paymentStatus === 'Pending') {
        navigate(`/payment/${orderId}`);
      } else {
        navigate(`/track-order?orderId=${encodeURIComponent(orderId)}`);
      }
    }, 2400);
    return () => clearTimeout(timer);
  }, [isApproved, navigate, orderId, order?.status, order?.paymentStatus]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formattedTime = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  const progress = Math.max(0, Math.min(1, secondsLeft / TOTAL_SECONDS));
  const circumference = 2 * Math.PI * 36;
  const dashOffset = circumference * (1 - progress);

  return (
    <div className="min-h-[82vh] bg-peach-dots flex items-center justify-center px-4 py-8 sm:py-10">
      <div className="w-full max-w-xl rounded-[28px] bg-white border border-[#f5d8cc] p-6 sm:p-8 shadow-[0_18px_50px_rgba(220,0,0,0.1)] text-center space-y-5 animate-scale-in">
        {/* STATE 1: CORNER SENT QUOTE — CUSTOMER APPROVE OR REJECT */}
        {isAwaitingCustomer ? (
          <div className="space-y-5 py-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#dcf5e8] px-3.5 py-1 text-[11px] font-extrabold text-[#1E8E3E]">
              <Store className="h-3.5 w-3.5" />
              Chicken Corner Verified Your Live Bird
            </span>
            <h1 className="text-[24px] sm:text-[28px] font-extrabold text-[#1f2937] leading-tight">
              Confirm Weight &amp; Final Price
            </h1>
            <p className="text-[13px] text-gray-600">
              Our counter checked live stock and weighed your chicken. Please review and approve to
              start cutting:
            </p>

            {/* Exact Quote Breakdown */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 text-center">
              <div className="rounded-[16px] bg-[#FFF0EA] border border-[#f5d8cc] p-3.5">
                <span className="block text-[10px] font-bold uppercase text-gray-500">
                  Total Weight
                </span>
                <span className="block text-[18px] sm:text-[20px] font-extrabold text-[#1f2937] mt-1">
                  {order.cornerQuote?.totalWeight || '—'}
                </span>
              </div>
              <div className="rounded-[16px] bg-[#dcf5e8]/60 border border-green-200 p-3.5">
                <span className="block text-[10px] font-bold uppercase text-gray-600">
                  After Cut Weight
                </span>
                <span className="block text-[18px] sm:text-[20px] font-extrabold text-[#1E8E3E] mt-1">
                  {order.cornerQuote?.afterCutWeight || '—'}
                </span>
              </div>
              <div className="rounded-[16px] bg-[#FFF0EA] border border-[#f5cfc0] p-3.5">
                <span className="block text-[10px] font-bold uppercase text-gray-500">
                  Final Amount
                </span>
                <span className="block text-[20px] sm:text-[22px] font-extrabold text-[#DC0000] mt-1">
                  {formatINR(order.cornerQuote?.amount || order.totalAmount)}
                </span>
              </div>
            </div>

            {showRejectBox ? (
              <div className="rounded-[18px] bg-[#f9fafb] border border-gray-200 p-4 text-left space-y-3">
                <label className="block text-xs font-extrabold text-[#1f2937]">
                  Why are you rejecting? (Message to Shop)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {['Price is high', 'Want smaller bird', 'Want bigger bird', 'Changed mind'].map(
                    (preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setRejectReason(preset)}
                        className={`rounded-full px-3 py-1 text-[11px] font-bold border cursor-pointer ${
                          rejectReason === preset
                            ? 'bg-[#DC0000] border-[#DC0000] text-white'
                            : 'bg-white border-gray-200 text-gray-700'
                        }`}
                      >
                        {preset}
                      </button>
                    )
                  )}
                </div>
                <textarea
                  rows={2}
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Write your message..."
                  className="editorial-input text-xs"
                />
                <div className="flex flex-wrap gap-2.5">
                  <Button
                    type="button"
                    size="md"
                    disabled={deciding}
                    onClick={() => handleCustomerDecision('reject')}
                    className="flex-1"
                  >
                    {deciding ? 'Cancelling...' : 'Submit & Explore Products'}
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="md"
                    onClick={() => setShowRejectBox(false)}
                  >
                    Back
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <button
                  type="button"
                  disabled={deciding}
                  onClick={() => handleCustomerDecision('approve')}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#1E8E3E] hover:bg-[#157a33] py-3.5 px-6 text-sm font-extrabold text-white shadow-md cursor-pointer disabled:opacity-50"
                >
                  <CheckCircle2 className="h-5 w-5" />
                  {deciding ? 'Confirming...' : 'Approve & Confirm Order'}
                </button>
                <button
                  type="button"
                  disabled={deciding}
                  onClick={() => setShowRejectBox(true)}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-white border-2 border-[#DC0000] hover:bg-[#FFF0EA] py-3.5 px-6 text-sm font-extrabold text-[#DC0000] cursor-pointer disabled:opacity-50"
                >
                  <XCircle className="h-5 w-5" />
                  Reject
                </button>
              </div>
            )}
          </div>
        ) : isApproved ? (
          <div className="space-y-4 py-2">
            <ChickenStoryAnimation stage={2} />
            <div className="mx-auto relative flex h-16 w-16 items-center justify-center rounded-full bg-[#dcf5e8] text-[#1E8E3E] animate-scale-in">
              <CheckCircle2 className="h-10 w-10" strokeWidth={2.3} />
              <Sparkles className="absolute -top-1 -right-1 h-5 w-5 text-[#1E8E3E] animate-pulse" />
            </div>
            <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#1E8E3E]">
              Approved by Lucky Chicken Corner
            </p>
            <h1 className="text-[26px] sm:text-[30px] font-extrabold text-[#1f2937] leading-tight">
              Your Fresh Chicken Is Being Prepared!
            </h1>
            {order.cornerConfirmedWeight && (
              <div className="inline-flex items-center gap-2 rounded-full bg-[#dcf5e8] px-4 py-1.5 text-xs font-extrabold text-[#1E8E3E]">
                <Scale className="h-4 w-4" />
                Confirmed Weight: {order.cornerConfirmedWeight}
              </div>
            )}
            <div className="pt-2">
              <Button to={`/order-confirmation/${orderId}`} size="lg" className="w-full">
                View Order Receipt
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ) : isTimedOut || isRejected ? (
          /* STATE 2: AUTO-CANCELLED AFTER 2 MINUTES OR DECLINED */
          <div className="space-y-4 py-4">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#FFF0EA] text-[#DC0000]">
              {isTimedOut ? <Clock className="h-11 w-11" /> : <XCircle className="h-11 w-11" />}
            </div>
            <span className="inline-block rounded-full bg-[#FFF0EA] px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#DC0000]">
              {isTimedOut ? '2-Minute Approval Timed Out' : 'Order Declined by Counter'}
            </span>
            <h1 className="text-[24px] sm:text-[28px] font-extrabold text-[#1f2937] leading-tight">
              Order Automatically Cancelled
            </h1>
            <p className="text-[13.5px] text-gray-600 max-w-md mx-auto">
              {isTimedOut
                ? 'Chicken Corner could not approve your order within 2 minutes, so it was automatically cancelled. No amount has been charged.'
                : order?.cornerRejectionReason ||
                  'The requested live bird weight is currently unavailable at the counter.'}
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-3">
              <Button to="/shop" size="lg" className="flex-1">
                <ShoppingBag className="h-4 w-4" />
                Explore More Options
              </Button>
              <Button
                href={`tel:${settings.phone}`}
                variant="secondary"
                size="lg"
                className="flex-1"
              >
                <Phone className="h-4 w-4" />
                Call Shop
              </Button>
            </div>
          </div>
        ) : (
          /* STATE 3: LIVE 2-MINUTE WAITING + 3-SCENE ANIMATION */
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-gray-100">
              <div className="text-left">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0EA] border border-[#f5cfc0] px-3 py-0.5 text-[10.5px] font-extrabold text-[#DC0000]">
                  <Store className="h-3 w-3" />
                  Order {orderId}
                </span>
                <h1 className="text-[19px] sm:text-[22px] font-extrabold text-[#1f2937] leading-tight mt-1">
                  Waiting for Chicken Corner Approval
                </h1>
              </div>

              {/* Compact Animated 2-Minute Circular Timer */}
              <div className="relative flex h-20 w-20 items-center justify-center shrink-0">
                <svg className="h-20 w-20 -rotate-90" viewBox="0 0 84 84">
                  <circle cx="42" cy="42" r="36" fill="white" stroke="#fde4da" strokeWidth="6" />
                  <circle
                    cx="42"
                    cy="42"
                    r="36"
                    fill="none"
                    stroke="#DC0000"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    className="transition-all duration-1000 ease-linear"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-[17px] font-extrabold text-[#DC0000] leading-none tabular-nums">
                    {formattedTime}
                  </span>
                  <span className="text-[8px] font-bold uppercase text-gray-500 mt-0.5">
                    2 Min SLA
                  </span>
                </div>
              </div>
            </div>

            {/* 3-Scene Animated Story (Order → Shopkeeper Cutting → Handing Fresh Pack) */}
            <ChickenStoryAnimation stage={storyStage} />

            {/* Ordered Items Summary */}
            {order?.items?.length > 0 && (
              <div className="rounded-[16px] bg-[#f9fafb] border border-gray-200 p-4 text-left space-y-2">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-gray-500">
                  Sent to Chicken Corner Counter
                </p>
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="font-bold text-[#1f2937]">{item.name}</span>
                      <span className="block text-[11px] text-gray-500">
                        {item.weightRangeLabel || item.weightLabel} · {item.prepStyle} ×{' '}
                        {item.quantity}
                      </span>
                    </div>
                    <span className="rounded-full bg-[#FFF0EA] px-2.5 py-0.5 text-[10px] font-extrabold text-[#DC0000]">
                      Quote Pending
                    </span>
                  </div>
                ))}
              </div>
            )}

            <p className="text-[11px] text-gray-400">
              If Chicken Corner does not approve within 2 minutes, this order will be automatically
              cancelled.
            </p>
            {error && <p className="text-xs text-gray-400">{error}</p>}
          </>
        )}
      </div>
    </div>
  );
}
