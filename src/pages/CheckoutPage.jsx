import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Truck,
  CreditCard,
  Banknote,
  Smartphone,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { formatINR, resolveImageUrl } from '../lib/format';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { useToast } from '../components/ui/Toast';
import { Button } from '../components/ui/Button';
import { DeliveryInquiryModal } from '../components/shop/DeliveryInquiryModal';

export function CheckoutPage() {
  const navigate = useNavigate();
  const { items, hasLiveBird, subtotal, deliveryCharge, totalAmount, clearCart } = useCart();
  const { user, loading: authLoading } = useAuth();
  const { settings, savedPincode, updatePincode } = useStore();
  const { showToast } = useToast();

  // Require customer login before accessing checkout
  useEffect(() => {
    if (!authLoading && !user) {
      showToast('Please sign in or create an account to place your order.', 'info');
      navigate('/auth?redirect=/checkout', { replace: true });
    }
  }, [authLoading, user, navigate, showToast]);

  const [paymentConfig, setPaymentConfig] = useState({
    razorpayEnabled: false,
    upiId: settings.upiId,
    upiDisplayName: settings.upiDisplayName,
  });

  const [form, setForm] = useState({
    fullName: user?.name || '',
    mobile: user?.mobile || '',
    email: user?.email || '',
    houseStreet: '',
    area: '',
    city: 'Nagpur',
    state: 'Maharashtra',
    pincode: savedPincode || '',
    instructions: '',
  });

  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [upiReference, setUpiReference] = useState('');
  const [pinStatus, setPinStatus] = useState(null);
  const [serverQuote, setServerQuote] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [inquiryOpen, setInquiryOpen] = useState(false);

  useEffect(() => {
    apiRequest('/api/payments/config')
      .then((d) => setPaymentConfig(d))
      .catch(() => {});
  }, []);

  // Pre-fill from logged-in user's default address
  useEffect(() => {
    if (user) {
      const def = user.savedAddresses?.find((a) => a.isDefault) || user.savedAddresses?.[0];
      setForm((prev) => ({
        ...prev,
        fullName: prev.fullName || def?.fullName || user.name || '',
        mobile: prev.mobile || def?.mobile || user.mobile || '',
        email: prev.email || user.email || '',
        houseStreet: prev.houseStreet || def?.houseStreet || '',
        area: prev.area || def?.area || '',
        city: prev.city || def?.city || 'Nagpur',
        state: prev.state || def?.state || 'Maharashtra',
        pincode: prev.pincode || def?.pincode || savedPincode || '',
      }));
    }
  }, [user, savedPincode]);

  // Fetch authoritative server quote whenever items change
  useEffect(() => {
    if (authLoading || !user) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#FFF0EA]/40">
        <div className="h-8 w-8 rounded-full border-2 border-[#f5d8cc] border-t-[#DC0000] animate-spin" />
      </div>
    );
  }

  if (items.length === 0) {
      setServerQuote(null);
      return;
    }
    apiRequest('/api/orders/quote', {
      method: 'POST',
      body: {
        items: items.map((i) => ({
          productId: i.productId,
          weightGrams: i.weightGrams,
          weightRangeLabel: i.weightRangeLabel || '',
          expectedDressedLabel: i.expectedDressedLabel || '',
          prepStyle: i.prepStyle,
          quantity: i.quantity,
        })),
      },
    })
      .then((quote) => setServerQuote(quote))
      .catch((err) => {
        setServerQuote(null);
        showToast(err.message || 'Could not verify latest prices from server.', 'error');
      });
  }, [items]);

  // Auto-check PIN code when 6 digits
  useEffect(() => {
    const pin = String(form.pincode || '').replace(/\D/g, '');
    if (pin.length !== 6) {
      setPinStatus(null);
      return;
    }
    apiRequest(`/api/delivery/check?pincode=${pin}`)
      .then((res) => {
        setPinStatus(res);
        if (res.serviceable) updatePincode(pin);
      })
      .catch((err) => {
        setPinStatus({
          serviceable: false,
          message: err.message || 'Unable to verify PIN code right now.',
        });
      });
  }, [form.pincode]);

  const applySavedAddress = (addr) => {
    setForm((prev) => ({
      ...prev,
      fullName: addr.fullName,
      mobile: addr.mobile,
      houseStreet: addr.houseStreet,
      area: addr.area,
      city: addr.city,
      state: addr.state,
      pincode: addr.pincode,
    }));
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (items.length === 0) return;

    if (!pinStatus?.serviceable) {
      showToast(
        pinStatus?.message || 'Please enter a serviceable 6-digit delivery PIN code.',
        'error'
      );
      return;
    }

    const payload = {
      items: items.map((i) => ({
        productId: i.productId,
        weightGrams: i.weightGrams,
        weightRangeLabel: i.weightRangeLabel || '',
        expectedDressedLabel: i.expectedDressedLabel || '',
        prepStyle: i.prepStyle,
        quantity: i.quantity,
      })),
      customer: {
        fullName: form.fullName,
        mobile: form.mobile,
        email: form.email,
      },
      deliveryAddress: {
        houseStreet: form.houseStreet,
        area: form.area,
        city: form.city,
        state: form.state,
        pincode: form.pincode,
        instructions: form.instructions,
      },
    };

    setSubmitting(true);
    try {
      if (paymentMethod === 'RAZORPAY') {
        const orderRes = await apiRequest('/api/payments/razorpay/create-order', {
          method: 'POST',
          body: payload,
        });

        if (!window.Razorpay) {
          await new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.onload = resolve;
            script.onerror = () => reject(new Error('Failed to load Razorpay checkout SDK.'));
            document.body.appendChild(script);
          });
        }

        const rzp = new window.Razorpay({
          key: orderRes.keyId,
          amount: orderRes.amount,
          currency: orderRes.currency,
          name: 'Lucky Chicken',
          description: `Order ${orderRes.orderId}`,
          order_id: orderRes.razorpayOrderId,
          prefill: {
            name: form.fullName,
            email: form.email,
            contact: form.mobile,
          },
          theme: { color: '#234386' },
          handler: async (response) => {
            try {
              const verified = await apiRequest('/api/payments/razorpay/verify', {
                method: 'POST',
                body: {
                  orderId: orderRes.orderId,
                  ...response,
                },
              });
              clearCart();
              navigate(`/order-approval/${verified.order.orderId}`);
            } catch (err) {
              showToast(err.message, 'error');
            }
          },
        });
        rzp.open();
        setSubmitting(false);
        return;
      }

      const data = await apiRequest('/api/orders', {
        method: 'POST',
        body: {
          ...payload,
          paymentMethod,
          upiReference: paymentMethod === 'UPI' ? upiReference : '',
        },
      });
      clearCart();
      if (data.receiptToken) {
        sessionStorage.setItem(`lc_receipt_${data.order.orderId}`, data.receiptToken);
      }
      showToast(`Order ${data.order.orderId} sent to Chicken Corner for 2-minute approval!`);
      navigate(`/order-approval/${data.order.orderId}`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#FFF0EA]/40">
        <div className="h-8 w-8 rounded-full border-2 border-[#f5d8cc] border-t-[#DC0000] animate-spin" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="bg-[#fbf9f6] min-h-[65vh] flex flex-col items-center justify-center px-4 text-center">
        <h1 className="font-display text-[44px] text-[#234386]">Your Basket Is Empty</h1>
        <p className="text-sm text-black/65 mt-2 max-w-sm">
          Add fresh chicken cuts to your cart before proceeding to checkout.
        </p>
        <Button to="/shop" className="mt-6">
          Shop Fresh Chicken
        </Button>
      </div>
    );
  }

  const displaySubtotal = serverQuote?.subtotal ?? subtotal;
  const displayDelivery = serverQuote?.deliveryCharge ?? deliveryCharge;
  const displayTotal = serverQuote?.totalAmount ?? totalAmount;

  return (
    <div className="bg-[#fbf9f6] paper-grain py-12 sm:py-16">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <p className="eyebrow-label text-[#ed7328]">Doorstep Delivery Checkout</p>
          <h1 className="font-display text-[48px] text-[#234386] leading-none mt-1">
            Review & Place Your Order
          </h1>
          {!user && (
            <p className="mt-2 text-sm text-black/65">
              Checking out as a guest. Have an account?{' '}
              <Link to="/auth" className="text-[#234386] font-semibold underline">
                Sign in
              </Link>{' '}
              for saved addresses & order history.
            </p>
          )}
        </div>

        <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Form */}
          <div className="lg:col-span-7 space-y-6">
            {/* Saved Addresses */}
            {user?.savedAddresses?.length > 0 && (
              <div className="rounded-[8px] bg-white p-6 border border-black/10">
                <h2 className="font-display text-[26px] text-[#234386] mb-3">Saved Addresses</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {user.savedAddresses.map((addr) => (
                    <button
                      key={addr._id}
                      type="button"
                      onClick={() => applySavedAddress(addr)}
                      className="text-left rounded-[8px] border border-black/15 p-3.5 hover:border-[#234386] transition-colors cursor-pointer bg-[#fbf9f6]"
                    >
                      <span className="font-nav text-[10px] tracking-[0.15em] text-[#ed7328]">
                        {addr.label}
                      </span>
                      <p className="text-xs font-semibold text-[#234386] mt-0.5">{addr.fullName}</p>
                      <p className="text-xs text-black/65 mt-0.5">
                        {addr.houseStreet}, {addr.area}, {addr.city} - {addr.pincode}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Contact Info */}
            <div className="rounded-[8px] bg-white p-6 sm:p-7 border border-black/10 space-y-4">
              <h2 className="font-display text-[28px] text-[#234386]">1. Customer Details</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#234386] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className="editorial-input"
                    placeholder="e.g. Rahul Sharma"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#234386] mb-1.5">
                    Mobile Number *
                  </label>
                  <input
                    required
                    type="tel"
                    maxLength={10}
                    value={form.mobile}
                    onChange={(e) =>
                      setForm({ ...form, mobile: e.target.value.replace(/\D/g, '').slice(0, 10) })
                    }
                    className="editorial-input"
                    placeholder="10-digit mobile number"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#234386] mb-1.5">
                    Email Address (Optional)
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="editorial-input"
                    placeholder="you@example.com"
                  />
                </div>
              </div>
            </div>

            {/* Address */}
            <div className="rounded-[8px] bg-white p-6 sm:p-7 border border-black/10 space-y-4">
              <h2 className="font-display text-[28px] text-[#234386] flex items-center gap-2">
                <MapPin className="h-5 w-5 text-[#ed7328]" />
                2. Delivery Address
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#234386] mb-1.5">
                    House Number & Street *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.houseStreet}
                    onChange={(e) => setForm({ ...form, houseStreet: e.target.value })}
                    className="editorial-input"
                    placeholder="Flat 204, Green Residency, Main Road"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#234386] mb-1.5">
                    Area / Locality *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.area}
                    onChange={(e) => setForm({ ...form, area: e.target.value })}
                    className="editorial-input"
                    placeholder="e.g. Shivaji Nagar"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#234386] mb-1.5">
                    PIN Code *
                  </label>
                  <input
                    required
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={form.pincode}
                    onChange={(e) =>
                      setForm({ ...form, pincode: e.target.value.replace(/\D/g, '').slice(0, 6) })
                    }
                    className="editorial-input"
                    placeholder="e.g. 411005"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#234386] mb-1.5">City *</label>
                  <input
                    required
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="editorial-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#234386] mb-1.5">State *</label>
                  <input
                    required
                    type="text"
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                    className="editorial-input"
                  />
                </div>
                <div className="sm:col-span-2">
                  {pinStatus && (
                    <div
                      className={`rounded-[8px] px-4 py-3 text-xs ${
                        pinStatus.serviceable
                          ? 'bg-[#a2d3a6]/25 text-[#234386] border border-[#a2d3a6]'
                          : 'bg-[#ed7328]/10 text-black border border-[#ed7328]/40'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        {pinStatus.serviceable ? (
                          <CheckCircle2 className="h-4 w-4 text-[#234386] shrink-0 mt-0.5" />
                        ) : (
                          <AlertCircle className="h-4 w-4 text-[#ed7328] shrink-0 mt-0.5" />
                        )}
                        <div className="flex-1">
                          <span>{pinStatus.message}</span>
                          {!pinStatus.serviceable && /^[0-9]{6}$/.test(form.pincode) && (
                            <div className="mt-2">
                              <button
                                type="button"
                                onClick={() => setInquiryOpen(true)}
                                className="inline-flex items-center rounded-[32px] bg-[#234386] px-3.5 py-1 font-nav text-[10px] font-medium tracking-[0.14em] text-white hover:bg-[#1a3369] cursor-pointer"
                              >
                                Request Delivery in {form.pincode}
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#234386] mb-1.5">
                    Delivery Instructions (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={form.instructions}
                    onChange={(e) => setForm({ ...form, instructions: e.target.value })}
                    className="editorial-input"
                    placeholder="Landmark, gate code, preferred cut packing note..."
                  />
                </div>
              </div>
            </div>

            {/* Payment Method (hidden for Live Bird orders — amount & confirmation provided by Chicken Corner) */}
            {!hasLiveBird && (
            <div className="rounded-[8px] bg-white p-6 sm:p-7 border border-black/10 space-y-4">
              <h2 className="font-display text-[28px] text-[#234386]">3. Payment Method</h2>

              <div className="space-y-3">
                {[
                  {
                    id: 'COD',
                    icon: Banknote,
                    title: 'Cash on Delivery (COD)',
                    desc: 'Pay in cash or via UPI scanner when your fresh order arrives.',
                    disabled: false,
                  },
                  {
                    id: 'UPI',
                    icon: Smartphone,
                    title: 'UPI Payment',
                    desc: `Pay to ${paymentConfig.upiId || settings.upiId} (${paymentConfig.upiDisplayName || settings.businessName}).`,
                    disabled: false,
                  },
                  {
                    id: 'RAZORPAY',
                    icon: CreditCard,
                    title: 'Online Payment (Razorpay)',
                    desc: paymentConfig.razorpayEnabled
                      ? 'Cards, NetBanking, Wallets & UPI — server-side verified.'
                      : 'Configurable gateway — will activate once Razorpay credentials are added.',
                    disabled: !paymentConfig.razorpayEnabled,
                  },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = paymentMethod === opt.id;
                  return (
                    <label
                      key={opt.id}
                      className={`flex items-start gap-3.5 rounded-[8px] border p-4 transition-colors ${
                        opt.disabled
                          ? 'opacity-55 cursor-not-allowed border-black/10 bg-[#fbf9f6]'
                          : active
                            ? 'border-[#234386] bg-[#234386]/5 cursor-pointer'
                            : 'border-black/15 hover:border-[#234386]/50 cursor-pointer'
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        disabled={opt.disabled}
                        checked={active}
                        onChange={() => setPaymentMethod(opt.id)}
                        className="mt-1 accent-[#234386]"
                      />
                      <Icon className="h-5 w-5 text-[#234386] shrink-0 mt-0.5" />
                      <div>
                        <span className="block text-sm font-semibold text-[#234386]">
                          {opt.title}
                        </span>
                        <span className="block text-xs text-black/65 mt-0.5">{opt.desc}</span>
                      </div>
                    </label>
                  );
                })}
              </div>

              {paymentMethod === 'UPI' && (
                <div className="rounded-[8px] bg-[#fbf9f6] p-4 border border-[#234386]/15 space-y-2">
                  <p className="text-xs text-[#234386]">
                    Send <strong>{formatINR(displayTotal)}</strong> to UPI ID:{' '}
                    <strong className="select-all">
                      {paymentConfig.upiId || settings.upiId}
                    </strong>
                  </p>
                  <input
                    type="text"
                    value={upiReference}
                    onChange={(e) => setUpiReference(e.target.value)}
                    placeholder="Enter UPI Transaction / UTR Reference (optional)"
                    className="editorial-input !py-2 text-xs"
                  />
                </div>
              )}
            </div>
            )}
          </div>

          {/* Right Order Summary */}
          <div className="lg:col-span-5">
            <div className="sticky top-28 rounded-[8px] bg-white p-6 sm:p-7 border border-black/10 shadow-[-14px_10px_49px_0px_rgba(0,0,0,0.08)] space-y-5">
              <div className="flex items-center justify-between border-b border-black/10 pb-3">
                <h2 className="font-display text-[28px] text-[#234386]">Order Summary</h2>
                <span className="font-nav text-[10px] tracking-[0.14em] text-black/50">
                  {items.length} item{items.length > 1 ? 's' : ''}
                </span>
              </div>

              <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
                {items.map((item) => (
                  <div key={item.key} className="flex items-center gap-3 text-sm">
                    <img
                      src={resolveImageUrl(item.image)}
                      alt={item.name}
                      className="h-14 w-14 rounded-[8px] object-cover shrink-0 bg-[#fbf9f6]"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-[#1f2937] truncate">{item.name}</p>
                      <p className="text-xs text-black/55">
                        {item.weightRangeLabel || item.weightLabel} × {item.quantity}
                        {!item.isLiveBird ? ` (${formatINR(item.pricePerKg)}/KG)` : ''}
                      </p>
                      {item.prepStyle && (
                        <span className="mt-1 inline-block rounded-full bg-[#FFF0EA] border border-[#f5cfc0] px-2 py-0.5 text-[10px] font-bold text-[#DC0000]">
                          {item.prepStyle}
                        </span>
                      )}
                    </div>
                    {!item.isLiveBird && (
                      <span className="font-semibold text-[#234386]">
                        {formatINR(item.lineTotal)}
                      </span>
                    )}
                  </div>
                ))}
              </div>

              {hasLiveBird ? (
                <div className="rounded-[14px] bg-[#FFF0EA] border border-[#f5d8cc] p-4 text-xs text-gray-700 leading-relaxed">
                  <strong className="text-[#DC0000] block mb-1">
                    Amount Provided by Chicken Corner
                  </strong>
                  Our counter will verify live bird stock within <strong>2 minutes</strong> and send
                  you the exact Total Weight, After-Cut Weight, and Final Amount to approve.
                </div>
              ) : (
                <div className="border-t border-black/10 pt-4 space-y-2 text-sm">
                  <div className="flex justify-between text-black/70">
                    <span>Subtotal</span>
                    <span>{formatINR(displaySubtotal)}</span>
                  </div>
                  <div className="flex justify-between text-black/70">
                    <span className="inline-flex items-center gap-1.5">
                      <Truck className="h-4 w-4 text-[#ed7328]" />
                      Delivery Charge
                    </span>
                    <span className={displayDelivery === 0 ? 'text-[#234386] font-semibold' : ''}>
                      {displayDelivery === 0 ? 'FREE' : formatINR(displayDelivery)}
                    </span>
                  </div>
                  <div className="flex justify-between text-lg font-semibold text-[#234386] pt-3 border-t border-black/10">
                    <span>Final Payable</span>
                    <span>{formatINR(displayTotal)}</span>
                  </div>
                </div>
              )}

              <Button type="submit" className="w-full" size="lg" disabled={submitting}>
                {submitting
                  ? 'Sending Request...'
                  : hasLiveBird
                    ? 'Send Request to Chicken Corner'
                    : `Confirm Order · ${formatINR(displayTotal)}`}
              </Button>

              <p className="text-[11px] text-center text-black/50 flex items-center justify-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[#234386]" />
                All prices verified securely on our server before order confirmation.
              </p>
            </div>
          </div>
        </form>
      </div>

      <DeliveryInquiryModal
        open={inquiryOpen}
        onClose={() => setInquiryOpen(false)}
        defaultPincode={form.pincode}
        defaultSubject="Delivery Area Request"
      />
    </div>
  );
}
