import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  Truck,
  MapPin,
  AlertCircle,
  RefreshCw,
  Copy,
  Phone,
  Clock,
  XCircle,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { formatDateTime, formatINR } from '../lib/format';
import { useToast } from '../components/ui/Toast';
import { Button } from '../components/ui/Button';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { OrderStatusStepper, StatusBadge } from '../components/shop/StatusBadge';

export function TrackOrderPage() {
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();

  const [orderId, setOrderId] = useState(searchParams.get('orderId') || '');
  const [mobile, setMobile] = useState('');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const performLookup = useCallback(async (id, phone, { silent = false } = {}) => {
    const cleanId = String(id || '').trim().toUpperCase();
    if (!cleanId) {
      if (!silent) setError('Please enter your Order ID.');
      return;
    }
    if (!silent) {
      setLoading(true);
      setError('');
    }
    try {
      const qs = new URLSearchParams({ orderId: cleanId });
      if (phone && phone.trim()) qs.set('mobile', phone.trim());
      const receiptToken = sessionStorage.getItem(`lc_receipt_${cleanId}`);
      if (receiptToken) qs.set('receiptToken', receiptToken);

      const data = await apiRequest(`/api/orders/track?${qs.toString()}`);
      setOrder(data.order);
    } catch (err) {
      if (!silent) {
        setOrder(null);
        setError(err.message);
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const initialId = searchParams.get('orderId');
    if (initialId) performLookup(initialId, '');
  }, [searchParams, performLookup]);

  // Auto-refresh active orders every 15s
  useEffect(() => {
    if (!autoRefresh || !order) return;
    if (['Delivered', 'Cancelled'].includes(order.status)) return;
    const timer = setInterval(() => {
      performLookup(order.orderId, mobile, { silent: true });
    }, 15000);
    return () => clearInterval(timer);
  }, [autoRefresh, order, mobile, performLookup]);

  const handleSubmit = (e) => {
    e.preventDefault();
    performLookup(orderId, mobile);
  };

  const handleCopyId = async () => {
    if (!order) return;
    try {
      await navigator.clipboard.writeText(order.orderId);
      showToast(`Copied ${order.orderId} to clipboard.`, 'info');
    } catch {
      showToast('Could not copy automatically. Select and copy the Order ID.', 'warning');
    }
  };

  const handleConfirmCancel = async () => {
    if (!order) return;
    setCancelling(true);
    try {
      const receiptToken = sessionStorage.getItem(`lc_receipt_${order.orderId}`) || '';
      const data = await apiRequest(`/api/orders/${order.orderId}/cancel`, {
        method: 'POST',
        headers: receiptToken ? { 'x-receipt-token': receiptToken } : {},
        body: { mobile: mobile || undefined },
      });
      setOrder(data.order);
      setCancelModalOpen(false);
      showToast(data.message, 'warning', { title: 'Order Cancelled' });
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="bg-[#fbf9f6] paper-grain min-h-[75vh] py-12 sm:py-16">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 space-y-8">
        <div className="text-center">
          <p className="eyebrow-label text-[#ed7328]">Live Status & Delivery Tracking</p>
          <h1 className="font-display text-[48px] sm:text-[56px] text-[#234386] leading-none mt-1">
            Track Your Order
          </h1>
          <p className="font-script text-[28px] text-[#234386]/80 mt-2">
            From our fresh butcher counter straight to your door.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-[8px] bg-white p-6 sm:p-7 border border-black/10 shadow-[-14px_10px_49px_0px_rgba(0,0,0,0.06)] space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#234386] mb-1.5">
                Order ID *
              </label>
              <input
                required
                type="text"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value.toUpperCase())}
                placeholder="e.g. LC-2026-A1B2C3"
                className="editorial-input"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#234386] mb-1.5">
                Mobile Number (For full address)
              </label>
              <input
                type="tel"
                maxLength={10}
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="10-digit mobile number"
                className="editorial-input"
              />
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            <Search className="h-4 w-4" />
            {loading ? 'Searching...' : 'Check Order Status'}
          </Button>

          {error && (
            <div className="flex items-start gap-2 rounded-[8px] border border-[#ed7328]/40 bg-[#ed7328]/10 p-3.5 text-sm">
              <AlertCircle className="h-4.5 w-4.5 text-[#ed7328] shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
        </form>

        {order && (
          <div className="rounded-[8px] bg-white p-6 sm:p-8 border border-black/10 shadow-[-14px_10px_49px_0px_rgba(0,0,0,0.08)] space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-black/10">
              <div>
                <span className="eyebrow-label text-black/45 !text-[10px]">Order ID</span>
                <div className="flex items-center gap-2 mt-0.5">
                  <h2 className="font-display text-[32px] text-[#234386] leading-none">
                    {order.orderId}
                  </h2>
                  <button
                    type="button"
                    onClick={handleCopyId}
                    title="Copy Order ID"
                    className="p-1.5 rounded-full text-black/40 hover:text-[#234386] hover:bg-[#fbf9f6] cursor-pointer"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                </div>
                <p className="text-xs text-black/55 mt-1">{formatDateTime(order.createdAt)}</p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <StatusBadge status={order.status} />
                {!['Delivered', 'Cancelled'].includes(order.status) && (
                  <label className="inline-flex items-center gap-1.5 text-[11px] text-black/55 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoRefresh}
                      onChange={(e) => setAutoRefresh(e.target.checked)}
                      className="accent-[#234386]"
                    />
                    <RefreshCw className="h-3 w-3" />
                    Auto-refresh (15s)
                  </label>
                )}
              </div>
            </div>

            <OrderStatusStepper status={order.status} />

            {/* Delivery Partner Info */}
            {order.deliveryPartner?.name && (
              <div className="rounded-[8px] bg-[#a2d3a6]/20 border border-[#a2d3a6] p-4 flex flex-wrap items-center justify-between gap-3 text-sm">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-white flex items-center justify-center text-[#234386] border border-[#a2d3a6]">
                    <Truck className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-nav text-[10px] tracking-[0.14em] text-[#234386]/70">
                      Delivery Partner
                    </p>
                    <p className="font-semibold text-[#234386]">{order.deliveryPartner.name}</p>
                  </div>
                </div>
                {order.deliveryPartner.phone && !order.isMasked ? (
                  <a
                    href={`tel:${order.deliveryPartner.phone}`}
                    className="inline-flex items-center gap-1.5 rounded-[32px] bg-[#234386] px-4 py-2 font-nav text-[11px] tracking-[0.12em] text-white"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    Call {order.deliveryPartner.phone}
                  </a>
                ) : (
                  <span className="text-xs text-black/60">
                    Contact: {order.deliveryPartner.phone}
                  </span>
                )}
              </div>
            )}

            {/* Tracking Note */}
            {order.trackingNote && (
              <div className="rounded-[8px] bg-[#ffc400]/15 border border-[#ffc400]/60 px-4 py-3 text-xs text-[#234386]">
                <strong>Update:</strong> {order.trackingNote}
              </div>
            )}

            {/* Masked Privacy Prompt */}
            {order.isMasked && (
              <div className="rounded-[8px] bg-[#6aa8dc]/12 border border-[#6aa8dc]/45 px-4 py-3 text-xs text-[#234386]">
                Showing a privacy-safe tracking summary. Enter your 10-digit mobile number above to
                view your full delivery address or cancel an eligible order.
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-black/10 text-sm">
              <div>
                <h3 className="font-nav text-[10px] tracking-[0.15em] text-[#ed7328] mb-1.5 flex items-center gap-1.5">
                  <Truck className="h-3.5 w-3.5" />
                  Items Ordered ({order.totalQuantity})
                </h3>
                <ul className="space-y-1.5">
                  {order.items.map((item, idx) => (
                    <li key={idx} className="flex justify-between gap-2 text-xs">
                      <span>
                        {item.name} ({item.weightLabel} × {item.quantity}
                        {item.prepStyle ? ` · ${item.prepStyle}` : ''})
                      </span>
                      <span className="font-semibold text-[#234386]">
                        {formatINR(item.lineTotal)}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 pt-2 border-t border-black/8 flex justify-between font-semibold text-[#234386]">
                  <span>Total ({order.paymentMethod})</span>
                  <span>{formatINR(order.totalAmount)}</span>
                </p>
              </div>

              <div>
                <h3 className="font-nav text-[10px] tracking-[0.15em] text-[#ed7328] mb-1.5 flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" />
                  Delivery Details
                </h3>
                <p className="font-medium text-[#234386]">{order.customer.fullName}</p>
                <p className="text-xs text-black/60">Mobile: {order.customer.mobile}</p>
                <p className="text-xs text-black/70 mt-1">
                  {order.deliveryAddress.houseStreet}, {order.deliveryAddress.area},{' '}
                  {order.deliveryAddress.city} — {order.deliveryAddress.pincode}
                </p>
                {order.estimatedDeliveryTime && (
                  <p className="text-xs text-[#234386] font-medium mt-2">
                    Est. Delivery: {order.estimatedDeliveryTime}
                  </p>
                )}
              </div>
            </div>

            {/* Timestamped Status Timeline */}
            {order.statusHistory?.length > 0 && (
              <div className="pt-4 border-t border-black/10">
                <h3 className="font-nav text-[10px] tracking-[0.15em] text-[#ed7328] mb-3 flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  Order Timeline
                </h3>
                <ol className="relative border-l border-[#234386]/25 ml-2 space-y-3 pl-5">
                  {[...order.statusHistory].reverse().map((entry, idx) => (
                    <li key={idx} className="relative">
                      <span
                        className={`absolute -left-[25px] top-1 h-2.5 w-2.5 rounded-full ${
                          idx === 0 ? 'bg-[#ed7328] ring-4 ring-[#ed7328]/20' : 'bg-[#234386]/45'
                        }`}
                      />
                      <p className="text-xs font-semibold text-[#234386]">{entry.status}</p>
                      {entry.note && <p className="text-xs text-black/65">{entry.note}</p>}
                      <p className="text-[10px] text-black/45 mt-0.5">
                        {formatDateTime(entry.updatedAt)}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {/* Cancel Button (Only eligible orders & authorized callers) */}
            {order.canCancel && (
              <div className="pt-4 border-t border-black/10 flex justify-end">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setCancelModalOpen(true)}
                >
                  <XCircle className="h-4 w-4" />
                  Cancel Order
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      <ConfirmModal
        open={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        onConfirm={handleConfirmCancel}
        loading={cancelling}
        title="Cancel This Order?"
        message={`Are you sure you want to cancel order ${order?.orderId}? This cannot be undone.`}
        confirmLabel="Yes, Cancel Order"
      />
    </div>
  );
}
