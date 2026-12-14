import React, { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { ALL_ORDER_STATUSES } from '../../lib/constants';
import { formatDateTime, formatINR } from '../../lib/format';
import { useToast } from '../../components/ui/Toast';
import { StatusBadge } from '../../components/shop/StatusBadge';
import { ErrorBanner } from '../../components/ui/ErrorBanner';
import { Button } from '../../components/ui/Button';

export function AdminOrdersPage() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [expandedId, setExpandedId] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [partnerDrafts, setPartnerDrafts] = useState({});

  const loadOrders = async () => {
    setLoadError('');
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set('search', search.trim());
      if (statusFilter !== 'all') qs.set('status', statusFilter);
      const res = await apiRequest(`/api/admin/orders?${qs.toString()}`);
      setOrders(res.orders || []);
    } catch (err) {
      setLoadError(err.message || 'Failed to load orders.');
    }
  };

  useEffect(() => {
    loadOrders();
  }, [statusFilter]);

  const handleStatusChange = async (orderId, nextStatus) => {
    try {
      await apiRequest(`/api/admin/orders/${orderId}/status`, {
        method: 'PUT',
        body: { status: nextStatus },
      });
      showToast(`Order status updated to ${nextStatus}.`);
      await loadOrders();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleTrackingSave = async (order) => {
    const draft = partnerDrafts[order._id] || {
      name: order.deliveryPartner?.name || '',
      phone: order.deliveryPartner?.phone || '',
      note: order.trackingNote || '',
      paymentStatus: order.paymentStatus || 'Pending',
    };
    try {
      await apiRequest(`/api/admin/orders/${order._id}/status`, {
        method: 'PUT',
        body: {
          deliveryPartnerName: draft.name,
          deliveryPartnerPhone: draft.phone,
          trackingNote: draft.note,
          paymentStatus: draft.paymentStatus,
        },
      });
      showToast(`Tracking details saved for ${order.orderId}.`);
      await loadOrders();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow-label text-[#ed7328]">Fulfillment Queue</p>
        <h2 className="font-display text-[42px] text-[#234386] leading-none mt-1">
          Order Management
        </h2>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between bg-white p-4 rounded-[8px] border border-black/10">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadOrders();
          }}
          className="relative flex-1 max-w-md"
        >
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#234386]/60" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Order ID, mobile, or name..."
            className="editorial-input pl-10 !py-2 text-sm"
          />
        </form>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-[8px] border border-black/20 px-3 py-2 text-xs font-medium text-[#234386]"
        >
          <option value="all">All Statuses</option>
          {ALL_ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-4">
        {loadError && <ErrorBanner message={loadError} onRetry={loadOrders} />}
        {orders.length === 0 ? (
          <div className="rounded-[8px] bg-white p-10 text-center text-sm text-black/55 border border-black/10">
            No matching orders found.
          </div>
        ) : (
          orders.map((order) => {
            const expanded = expandedId === order._id;
            const handleTrackingSave = async (order) => {
    const draft = partnerDrafts[order._id] || {
      name: order.deliveryPartner?.name || '',
      phone: order.deliveryPartner?.phone || '',
      note: order.trackingNote || '',
      paymentStatus: order.paymentStatus || 'Pending',
    };
    try {
      await apiRequest(`/api/admin/orders/${order._id}/status`, {
        method: 'PUT',
        body: {
          deliveryPartnerName: draft.name,
          deliveryPartnerPhone: draft.phone,
          trackingNote: draft.note,
          paymentStatus: draft.paymentStatus,
        },
      });
      showToast(`Tracking details saved for ${order.orderId}.`);
      await loadOrders();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
              <div
                key={order._id}
                className="rounded-[8px] bg-white border border-black/10 overflow-hidden"
              >
                <div className="p-5 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-display text-[24px] text-[#234386] leading-none">
                        {order.orderId}
                      </span>
                      <StatusBadge status={order.status} />
                    </div>
                    <p className="text-xs text-black/60 mt-1">
                      {order.customer.fullName} · {order.customer.mobile} ·{' '}
                      {formatDateTime(order.createdAt)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-display text-[24px] text-[#234386]">
                      {formatINR(order.totalAmount)}
                    </span>
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order._id, e.target.value)}
                      className="rounded-[8px] border border-[#234386]/30 bg-[#fbf9f6] px-2.5 py-1.5 text-xs font-medium text-[#234386]"
                    >
                      {ALL_ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setExpandedId(expanded ? null : order._id)}
                      className="font-nav text-[10px] tracking-[0.14em] text-[#ed7328] hover:underline cursor-pointer"
                    >
                      {expanded ? 'Hide Details' : 'View Details'}
                    </button>
                  </div>
                </div>

                {expanded && (
                  <div className="border-t border-black/10 bg-[#fbf9f6] p-5 grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                    <div>
                      <h4 className="font-nav text-[10px] tracking-[0.15em] text-[#234386] mb-2">
                        Ordered Chicken Cuts
                      </h4>
                      <ul className="space-y-1.5">
                        {order.items.map((item, idx) => (
                          <li key={idx} className="flex justify-between">
                            <span>
                              {item.name} — <strong>{item.weightLabel}</strong> × {item.quantity} (
                              {formatINR(item.pricePerKg)}/KG)
                            </span>
                            <span className="font-semibold text-[#234386]">
                              {formatINR(item.lineTotal)}
                            </span>
                          </li>
                        ))}
                      </ul>
                      <p className="mt-3 pt-2 border-t border-black/10 flex justify-between">
                        <span>Subtotal / Delivery</span>
                        <span>
                          {formatINR(order.subtotal)} / {formatINR(order.deliveryCharge)}
                        </span>
                      </p>
                      <p className="mt-1 font-semibold text-[#234386]">
                        Payment: {order.paymentMethod} ({order.paymentStatus})
                        {order.upiReference ? ` · UTR: ${order.upiReference}` : ''}
                      </p>
                    </div>

                    <div>
                      <h4 className="font-nav text-[10px] tracking-[0.15em] text-[#234386] mb-2">
                        Delivery Address
                      </h4>
                      <p className="font-semibold text-[#234386]">{order.customer.fullName}</p>
                      <p className="text-black/75 mt-0.5">
                        {order.deliveryAddress.houseStreet}, {order.deliveryAddress.area},{' '}
                        {order.deliveryAddress.city}, {order.deliveryAddress.state} —{' '}
                        {order.deliveryAddress.pincode}
                      </p>
                      {order.deliveryAddress.instructions && (
                        <p className="mt-2 text-black/60 italic">
                          Instructions: {order.deliveryAddress.instructions}
                        </p>
                      )}

                      {/* Delivery Partner & Tracking Update */}
                      <div className="mt-4 pt-3 border-t border-black/10 space-y-2.5">
                        <h4 className="font-nav text-[10px] tracking-[0.15em] text-[#ed7328]">
                          Assign Partner & Tracking Note
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <input
                            placeholder="Partner Name"
                            value={
                              partnerDrafts[order._id]?.name ?? order.deliveryPartner?.name ?? ''
                            }
                            onChange={(e) =>
                              setPartnerDrafts((prev) => ({
                                ...prev,
                                [order._id]: {
                                  ...(prev[order._id] || {
                                    phone: order.deliveryPartner?.phone || '',
                                    note: order.trackingNote || '',
                                    paymentStatus: order.paymentStatus || 'Pending',
                                  }),
                                  name: e.target.value,
                                },
                              }))
                            }
                            className="editorial-input !py-1.5 text-xs"
                          />
                          <input
                            placeholder="Partner Phone"
                            value={
                              partnerDrafts[order._id]?.phone ?? order.deliveryPartner?.phone ?? ''
                            }
                            onChange={(e) =>
                              setPartnerDrafts((prev) => ({
                                ...prev,
                                [order._id]: {
                                  ...(prev[order._id] || {
                                    name: order.deliveryPartner?.name || '',
                                    note: order.trackingNote || '',
                                    paymentStatus: order.paymentStatus || 'Pending',
                                  }),
                                  phone: e.target.value,
                                },
                              }))
                            }
                            className="editorial-input !py-1.5 text-xs"
                          />
                        </div>
                        <input
                          placeholder="Live tracking note (e.g. Left kitchen, arriving in 20 mins)"
                          value={partnerDrafts[order._id]?.note ?? order.trackingNote ?? ''}
                          onChange={(e) =>
                            setPartnerDrafts((prev) => ({
                              ...prev,
                              [order._id]: {
                                ...(prev[order._id] || {
                                  name: order.deliveryPartner?.name || '',
                                  phone: order.deliveryPartner?.phone || '',
                                  paymentStatus: order.paymentStatus || 'Pending',
                                }),
                                note: e.target.value,
                              },
                            }))
                          }
                          className="editorial-input !py-1.5 text-xs"
                        />
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <select
                            value={
                              partnerDrafts[order._id]?.paymentStatus ?? order.paymentStatus ?? 'Pending'
                            }
                            onChange={(e) =>
                              setPartnerDrafts((prev) => ({
                                ...prev,
                                [order._id]: {
                                  ...(prev[order._id] || {
                                    name: order.deliveryPartner?.name || '',
                                    phone: order.deliveryPartner?.phone || '',
                                    note: order.trackingNote || '',
                                  }),
                                  paymentStatus: e.target.value,
                                },
                              }))
                            }
                            className="rounded-[6px] border border-black/20 bg-white px-2 py-1 text-xs text-[#234386]"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Awaiting Verification">Awaiting Verification</option>
                            <option value="Paid">Paid</option>
                            <option value="Failed">Failed</option>
                            <option value="Refunded">Refunded</option>
                          </select>
                          <Button type="button" size="sm" onClick={() => handleTrackingSave(order)}>
                            Save Tracking
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
