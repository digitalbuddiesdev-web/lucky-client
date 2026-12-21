import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { CheckCircle2, MapPin, Truck, Phone } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { formatDateTime, formatINR } from '../lib/format';
import { useStore } from '../context/StoreContext';
import { Button } from '../components/ui/Button';
import { ErrorBanner } from '../components/ui/ErrorBanner';
import { OrderStatusStepper, StatusBadge } from '../components/shop/StatusBadge';

export function OrderConfirmationPage() {
  const { orderId } = useParams();
  const { settings } = useStore();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOrder = async () => {
    setLoading(true);
    setError('');
    try {
      const receiptToken = sessionStorage.getItem(`lc_receipt_${orderId}`) || '';
      const qs = receiptToken ? `?receiptToken=${encodeURIComponent(receiptToken)}` : '';
      const d = await apiRequest(`/api/orders/${orderId}${qs}`);
      setOrder(d.order);
    } catch (err) {
      setOrder(null);
      if (err.status !== 404) {
        setError(err.message || 'Unable to load order details.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrder();
  }, [orderId]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center text-[#234386]">
        Loading your order confirmation...
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 space-y-6">
        <ErrorBanner message={error} onRetry={loadOrder} />
        <div className="text-center">
          <Button to="/track-order" variant="outlineIndigo">
            Track Order
          </Button>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-[42px] text-[#234386]">Order Not Found</h1>
        <Button to="/shop" className="mt-6">
          Return to Shop
        </Button>
      </div>
    );
  }

  return (
    <div className="bg-[#fbf9f6] paper-grain py-14 sm:py-18">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 space-y-6">
        <div className="rounded-[8px] bg-white p-7 sm:p-10 border border-black/10 shadow-[-14px_10px_49px_0px_rgba(0,0,0,0.08)]">
          <div className="text-center pb-6 border-b border-black/10">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#a2d3a6]/35 text-[#234386]">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <p className="eyebrow-label text-[#ed7328]">Thank You for Ordering</p>
            <h1 className="font-display text-[44px] sm:text-[52px] text-[#234386] leading-none mt-1">
              Order Confirmed!
            </h1>
            <p className="font-script text-[26px] text-[#234386]/80 mt-1">
              Fresh chicken is being prepared for your doorstep.
            </p>
            <div className="mt-4 inline-flex flex-wrap items-center justify-center gap-3">
              <span className="rounded-[32px] bg-[#234386] px-4 py-1.5 font-nav text-xs tracking-[0.14em] text-white">
                {order.orderId}
              </span>
              <StatusBadge status={order.status} />
            </div>
            <p className="text-xs text-black/55 mt-3">
              Placed on {formatDateTime(order.createdAt)} · Est. delivery:{' '}
              {order.estimatedDeliveryTime || settings.estimatedDeliveryTime}
            </p>
          </div>

          <div className="py-6 border-b border-black/10">
            <OrderStatusStepper status={order.status} />
          </div>

          {/* Items */}
          <div className="py-6 border-b border-black/10 space-y-3">
            <h2 className="font-display text-[26px] text-[#234386]">Ordered Cuts</h2>
            {order.items.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between text-sm">
                <div>
                  <span className="font-medium text-[#234386]">{item.name}</span>
                  <span className="block text-xs text-black/55">
                    {item.weightLabel} × {item.quantity} ({formatINR(item.pricePerKg)}/KG)
                    {item.prepStyle ? ` · ${item.prepStyle}` : ''}
                  </span>
                </div>
                <span className="font-semibold text-[#234386]">{formatINR(item.lineTotal)}</span>
              </div>
            ))}

            <div className="pt-3 mt-3 border-t border-black/8 space-y-1 text-sm">
              <div className="flex justify-between text-black/70">
                <span>Subtotal</span>
                <span>{formatINR(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-black/70">
                <span>Delivery Charges</span>
                <span>{order.deliveryCharge === 0 ? 'FREE' : formatINR(order.deliveryCharge)}</span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#234386] pt-2">
                <span>Total Amount ({order.paymentMethod})</span>
                <span>{formatINR(order.totalAmount)}</span>
              </div>
            </div>
          </div>

          {/* Delivery Details */}
          <div className="py-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <h3 className="eyebrow-label text-[#ed7328] !text-[10px] mb-1.5 flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" />
                Delivery Address
              </h3>
              <p className="font-medium text-[#234386]">{order.customer.fullName}</p>
              <p className="text-black/70">
                {order.deliveryAddress.houseStreet}, {order.deliveryAddress.area},{' '}
                {order.deliveryAddress.city}, {order.deliveryAddress.state} —{' '}
                {order.deliveryAddress.pincode}
              </p>
              {order.deliveryAddress.instructions && (
                <p className="text-xs text-black/55 mt-1">
                  Note: {order.deliveryAddress.instructions}
                </p>
              )}
            </div>
            <div>
              <h3 className="eyebrow-label text-[#ed7328] !text-[10px] mb-1.5 flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5" />
                Contact & Payment
              </h3>
              <p className="text-black/75">Mobile: {order.customer.mobile}</p>
              {order.customer.email && (
                <p className="text-black/75">Email: {order.customer.email}</p>
              )}
              <p className="text-black/75 mt-1">
                Payment: <strong>{order.paymentMethod}</strong> ({order.paymentStatus})
              </p>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap justify-center gap-4">
            <Button to={`/track-order?orderId=${order.orderId}`} size="md">
              <Truck className="h-4 w-4" />
              Track Order
            </Button>
            <Button to="/shop" variant="secondary" size="md">
              Continue Shopping
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
