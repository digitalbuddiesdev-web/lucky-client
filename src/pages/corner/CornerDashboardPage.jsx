import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Store,
  Clock,
  CheckCircle2,
  XCircle,
  Scale,
  Phone,
  LogOut,
  RefreshCw,
  Truck,
  ChefHat,
  ArrowLeft,
  Send,
  IndianRupee,
  Search,
  MessageCircle,
  MapPin,
  PackageCheck,
  Receipt,
} from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { formatDateTime, formatINR } from '../../lib/format';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/ui/Toast';
import { Button } from '../../components/ui/Button';
import { StatusBadge } from '../../components/shop/StatusBadge';
import { OrderBillModal } from '../../components/shop/OrderBillModal';

function CountdownPill({ expiresAt }) {
  const [remainingMs, setRemainingMs] = useState(() =>
    expiresAt ? Math.max(0, new Date(expiresAt).getTime() - Date.now()) : 0
  );

  useEffect(() => {
    const tick = () => {
      if (!expiresAt) return;
      setRemainingMs(Math.max(0, new Date(expiresAt).getTime() - Date.now()));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [expiresAt]);

  const secs = Math.ceil(remainingMs / 1000);
  const mins = Math.floor(secs / 60);
  const rem = secs % 60;
  const label = `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  const urgent = secs <= 30;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold ${
        secs === 0
          ? 'bg-gray-200 text-gray-700'
          : urgent
            ? 'bg-[#DC0000] text-white animate-pulse'
            : 'bg-[#FFF0EA] text-[#DC0000] border border-[#f5cfc0]'
      }`}
    >
      <Clock className="h-3.5 w-3.5" />
      {secs === 0 ? 'SLA Elapsed' : `${label} left`}
    </span>
  );
}

const CRM_STAGES = [
  { id: 'pending', label: 'Awaiting Corner Approval', color: 'bg-[#DC0000]' },
  { id: 'awaiting', label: 'Sent to Customer', color: 'bg-amber-600' },
  { id: 'confirmed', label: 'Order Confirmed', color: 'bg-blue-600' },
  { id: 'preparing', label: 'Preparing Your Order', color: 'bg-orange-600' },
  { id: 'outForDelivery', label: 'Out for Delivery', color: 'bg-indigo-600' },
  { id: 'delivered', label: 'Delivered', color: 'bg-[#1E8E3E]' },
  { id: 'billing', label: 'Generated Bills', color: 'bg-[#111827]' },
];

export function CornerDashboardPage() {
  const navigate = useNavigate();
  const { corner, cornerLoading, isCorner, cornerLogout } = useAuth();
  const { showToast } = useToast();

  const [data, setData] = useState({
    pendingApproval: [],
    awaitingCustomer: [],
    orderConfirmed: [],
    preparing: [],
    outForDelivery: [],
    delivered: [],
    stats: {
      pendingCount: 0,
      awaitingCustomerCount: 0,
      confirmedCount: 0,
      preparingCount: 0,
      outForDeliveryCount: 0,
      deliveredCount: 0,
      completedToday: 0,
      rejectedToday: 0,
    },
  });
  const [loading, setLoading] = useState(true);
  const [quoteDrafts, setQuoteDrafts] = useState({});
  const [riderDrafts, setRiderDrafts] = useState({});
  const [busyId, setBusyId] = useState(null);
  const [tab, setTab] = useState('pending');
  const [search, setSearch] = useState('');
  const [billModal, setBillModal] = useState({ open: false, order: null, animate: false });

  const fetchOrders = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const res = await apiRequest('/api/corner/orders');
        setData(res);
      } catch (err) {
        if (!silent) showToast(err.message || 'Could not load Chicken Corner CRM.', 'error');
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    if (!isCorner) return;
    fetchOrders(false);
    const id = setInterval(() => fetchOrders(true), 3000);
    return () => clearInterval(id);
  }, [isCorner, fetchOrders]);

  const filterList = useCallback(
    (list) => {
      const q = search.trim().toLowerCase();
      if (!q) return list || [];
      return (list || []).filter((o) => {
        const hay = [
          o.orderId,
          o.customer?.fullName,
          o.customer?.mobile,
          o.deliveryAddress?.area,
          o.deliveryAddress?.pincode,
          ...(o.items || []).map((i) => i.name),
        ]
          .join(' ')
          .toLowerCase();
        return hay.includes(q);
      });
    },
    [search]
  );

  const stageMap = useMemo(() => {
    const billedAll = [
      ...(data.awaitingCustomer || []),
      ...(data.orderConfirmed || []),
      ...(data.preparing || []),
      ...(data.outForDelivery || []),
      ...(data.delivered || []),
    ].filter((o) => o.cornerQuote?.amount > 0);

    return {
      pending: filterList(data.pendingApproval),
      awaiting: filterList(data.awaitingCustomer),
      confirmed: filterList(data.orderConfirmed),
      preparing: filterList(data.preparing),
      outForDelivery: filterList(data.outForDelivery),
      delivered: filterList(data.delivered),
      billing: filterList(billedAll),
    };
  }, [data, filterList]);

  if (cornerLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FFF0EA] text-[#DC0000] font-bold">
        Loading Chicken Corner CRM...
      </div>
    );
  }

  if (!corner || !isCorner) {
    return (
      <div className="min-h-screen bg-[#FFF0EA] flex items-center justify-center px-4">
        <div className="max-w-md w-full rounded-[22px] bg-white p-8 border border-[#f5d8cc] text-center space-y-4 shadow-md">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FFF0EA] text-[#DC0000]">
            <Store className="h-7 w-7" />
          </div>
          <h1 className="text-[26px] font-extrabold text-[#1f2937]">Chicken Corner Login Required</h1>
          <p className="text-sm text-gray-600">
            Sign in with your Chicken Corner staff account to manage orders across the 5-stage fulfillment CRM.
          </p>
          <div className="flex flex-col gap-2 pt-2">
            <Button to="/corner/login">Go to Corner Login</Button>
            <Button to="/" variant="secondary" size="sm">
              Back to Storefront
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const getDraft = (order) => {
    const defaultTotal =
      order.items?.map((i) => i.weightRangeLabel || i.weightLabel).join(', ') || '';
    return (
      quoteDrafts[order._id] || {
        totalWeight: defaultTotal,
        afterCutWeight: '',
        amount: '',
      }
    );
  };

  const updateDraft = (order, field, value) => {
    setQuoteDrafts((prev) => ({
      ...prev,
      [order._id]: {
        ...getDraft(order),
        [field]: value,
      },
    }));
  };

  const handleSendQuote = async (e, order) => {
    e.preventDefault();
    const draft = getDraft(order);
    if (!draft.totalWeight.trim() || !draft.afterCutWeight.trim() || !Number(draft.amount)) {
      showToast('Please fill Total Customer Weight, After Cut Weight, and Amount (₹).', 'error');
      return;
    }

    setBusyId(order._id);
    try {
      const res = await apiRequest(`/api/corner/orders/${order._id}/quote`, {
        method: 'POST',
        body: {
          totalWeight: draft.totalWeight.trim(),
          afterCutWeight: draft.afterCutWeight.trim(),
          amount: Number(draft.amount),
        },
      });
      showToast(`Quote approved & bill generated for ${order.orderId}!`);
      setBillModal({ open: true, order: res.order, animate: true });
      await fetchOrders(true);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleReject = async (order) => {
    const reason = window.prompt(
      `Reason for declining ${order.orderId} (shown to customer):`,
      'Requested live bird weight is currently unavailable in stock.'
    );
    if (reason === null) return;
    setBusyId(order._id);
    try {
      await apiRequest(`/api/corner/orders/${order._id}/reject`, {
        method: 'POST',
        body: { reason },
      });
      showToast(`Declined ${order.orderId}.`, 'info');
      await fetchOrders(true);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleStage = async (order, nextStatus) => {
    const rider = riderDrafts[order._id] || {};
    setBusyId(order._id);
    try {
      await apiRequest(`/api/corner/orders/${order._id}/stage`, {
        method: 'PUT',
        body: {
          status: nextStatus,
          deliveryPartnerName: rider.name ?? order.deliveryPartner?.name,
          deliveryPartnerPhone: rider.phone ?? order.deliveryPartner?.phone,
        },
      });
      showToast(`${order.orderId} moved to "${nextStatus}".`);
      await fetchOrders(true);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusyId(null);
    }
  };

  const activeOrders = stageMap[tab] || [];

  return (
    <div className="min-h-screen bg-[#f5f5f7]">
      {/* Executive Chicken Corner CRM Header */}
      <header className="sticky top-0 z-30 bg-[#111827] text-white shadow-md border-b border-white/10">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#DC0000]">
              <Store className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-[17px] sm:text-[19px] font-extrabold leading-tight flex items-center gap-2">
                Chicken Corner CRM
                <span className="rounded-full bg-[#1E8E3E] px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wider">
                  Live 3s
                </span>
              </h1>
              <p className="text-[11px] text-gray-400">
                5-Stage Order Pipeline · Signed in as {corner.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fetchOrders(false)}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/20 px-3 py-1.5 text-xs font-bold cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </button>
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1 rounded-full bg-white/10 hover:bg-white/20 px-3 py-1.5 text-xs font-bold"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Store
            </Link>
            <button
              type="button"
              onClick={() => {
                cornerLogout();
                navigate('/corner/login');
              }}
              className="inline-flex items-center gap-1 rounded-full bg-[#DC0000] hover:bg-[#b80000] text-white px-3.5 py-1.5 text-xs font-extrabold cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1320px] px-4 sm:px-6 py-6 space-y-6">
        {/* 5-Stage Pipeline KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {[
            { id: 'pending', label: 'Awaiting Corner Approval', value: data.stats.pendingCount || 0, cls: 'text-[#DC0000] border-[#f5cfc0]' },
            { id: 'confirmed', label: 'Order Confirmed', value: data.stats.confirmedCount || 0, cls: 'text-blue-700 border-blue-200' },
            { id: 'preparing', label: 'Preparing Your Order', value: data.stats.preparingCount || 0, cls: 'text-orange-700 border-orange-200' },
            { id: 'outForDelivery', label: 'Out for Delivery', value: data.stats.outForDeliveryCount || 0, cls: 'text-indigo-700 border-indigo-200' },
            { id: 'delivered', label: 'Delivered', value: data.stats.deliveredCount || 0, cls: 'text-[#1E8E3E] border-green-200' },
          ].map((kpi) => (
            <button
              key={kpi.id}
              type="button"
              onClick={() => setTab(kpi.id)}
              className={`text-left rounded-[16px] bg-white border-2 p-4 shadow-xs transition-all cursor-pointer ${
                tab === kpi.id ? `${kpi.cls} ring-2 ring-black/5` : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <p className="text-[10.5px] font-bold uppercase tracking-wider text-gray-500 leading-snug">
                {kpi.label}
              </p>
              <p className={`text-[28px] font-extrabold leading-none mt-1.5 ${kpi.cls.split(' ')[0]}`}>
                {kpi.value}
              </p>
            </button>
          ))}
        </div>

        {/* CRM Stage Tabs + Search Toolbar */}
        <div className="rounded-[18px] bg-white border border-gray-200 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 shadow-xs">
          <div className="flex flex-wrap gap-2">
            {CRM_STAGES.map((stage) => {
              const count = (stageMap[stage.id] || []).length;
              const active = tab === stage.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setTab(stage.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold transition-colors cursor-pointer ${
                    active
                      ? `${stage.color} text-white shadow-xs`
                      : 'bg-[#f5f5f7] text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <span>{stage.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                      active ? 'bg-white/25 text-white' : 'bg-white text-gray-700'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Order ID, name, mobile..."
              className="w-full rounded-full border border-gray-200 bg-[#f9fafb] pl-9 pr-4 py-2 text-xs outline-none focus:bg-white focus:border-[#DC0000]"
            />
          </div>
        </div>

        {/* Stage Content */}
        {loading ? (
          <div className="rounded-[18px] bg-white p-10 text-center text-sm text-gray-500">
            Loading live CRM pipeline...
          </div>
        ) : activeOrders.length === 0 ? (
          <div className="rounded-[22px] bg-white border border-gray-200 p-12 text-center space-y-2">
            <PackageCheck className="h-10 w-10 text-[#1E8E3E] mx-auto" />
            <h2 className="text-[18px] font-extrabold text-[#1f2937]">
              No Orders in &ldquo;{CRM_STAGES.find((s) => s.id === tab)?.label}&rdquo;
            </h2>
            <p className="text-xs text-gray-500">
              Orders update automatically every 3 seconds as customers order and confirm quotes.
            </p>
          </div>
        ) : tab === 'pending' ? (
          /* STAGE 1: AWAITING CORNER APPROVAL (2-Min Quote Form) */
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {activeOrders.map((order) => {
              const draft = getDraft(order);
              return (
                <form
                  key={order._id}
                  onSubmit={(e) => handleSendQuote(e, order)}
                  className="rounded-[22px] bg-white border-2 border-[#f5cfc0] p-5 sm:p-6 shadow-sm space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-gray-100">
                    <div>
                      <span className="text-[18px] font-extrabold text-[#1f2937]">
                        {order.orderId}
                      </span>
                      <p className="text-xs text-gray-600 mt-0.5 font-semibold">
                        {order.customer?.fullName} · {order.customer?.mobile}
                      </p>
                      <p className="text-[11px] text-gray-400">
                        {order.deliveryAddress?.area}, PIN {order.deliveryAddress?.pincode} ·{' '}
                        {formatDateTime(order.createdAt)}
                      </p>
                    </div>
                    <CountdownPill expiresAt={order.approvalExpiresAt} />
                  </div>

                  {/* Customer Requested Items */}
                  <div className="space-y-2">
                    {order.items.map((item, i) => (
                      <div
                        key={i}
                        className="rounded-[14px] bg-[#FFF0EA]/70 border border-[#f5d8cc] p-3.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[15px] font-extrabold text-[#1f2937]">{item.name}</p>
                          <span className="rounded-full bg-[#DC0000] px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                            Qty: {item.quantity}
                          </span>
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] font-bold">
                          <span className="rounded-full bg-white px-2.5 py-0.5 text-[#DC0000] border border-[#f5cfc0]">
                            Requested: {item.weightRangeLabel || item.weightLabel}
                          </span>
                          <span className="rounded-full bg-[#1f2937] px-2.5 py-0.5 text-white">
                            {item.prepStyle}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* 3 Counter Quote Inputs */}
                  <div className="pt-2 border-t border-gray-100 space-y-3">
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#DC0000]">
                      Check Stock &amp; Send Quote to Customer
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-bold text-gray-600 mb-1">
                          Total Customer Weight *
                        </label>
                        <div className="relative">
                          <Scale className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
                          <input
                            required
                            type="text"
                            value={draft.totalWeight}
                            onChange={(e) => updateDraft(order, 'totalWeight', e.target.value)}
                            placeholder="e.g. 2 KG"
                            className="editorial-input pl-8 !py-2 text-xs"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-gray-600 mb-1">
                          After Cut Weight *
                        </label>
                        <div className="relative">
                          <Scale className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#1E8E3E]" />
                          <input
                            required
                            type="text"
                            value={draft.afterCutWeight}
                            onChange={(e) => updateDraft(order, 'afterCutWeight', e.target.value)}
                            placeholder="e.g. 1.6 KG"
                            className="editorial-input pl-8 !py-2 text-xs"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-gray-600 mb-1">
                          Amount (₹) *
                        </label>
                        <div className="relative">
                          <IndianRupee className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#DC0000]" />
                          <input
                            required
                            type="number"
                            min="1"
                            value={draft.amount}
                            onChange={(e) => updateDraft(order, 'amount', e.target.value)}
                            placeholder="e.g. 640"
                            className="editorial-input pl-8 !py-2 text-xs"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2.5 pt-1">
                      <button
                        type="submit"
                        disabled={busyId === order._id}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#1E8E3E] hover:bg-[#157a33] py-2.5 px-4 text-xs font-extrabold text-white shadow-sm cursor-pointer disabled:opacity-50"
                      >
                        <Receipt className="h-3.5 w-3.5" />
                        {busyId === order._id ? 'Generating Bill...' : 'Approve & Generate Bill'}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === order._id}
                        onClick={() => handleReject(order)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-full bg-white border border-[#DC0000] hover:bg-[#FFF0EA] py-2.5 px-4 text-xs font-extrabold text-[#DC0000] cursor-pointer disabled:opacity-50"
                      >
                        <XCircle className="h-4 w-4" />
                        Not Available
                      </button>
                    </div>
                  </div>
                </form>
              );
            })}
          </div>
        ) : (
          /* STAGES 2–6: PROFESSIONAL CRM CARDS */
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {activeOrders.map((order) => {
              const rider = riderDrafts[order._id] || {
                name: order.deliveryPartner?.name || '',
                phone: order.deliveryPartner?.phone || '',
              };
              const waPhone = String(order.customer?.mobile || '').replace(/\D/g, '').slice(-10);
              return (
                <div
                  key={order._id}
                  className="rounded-[20px] bg-white border border-gray-200 p-5 shadow-xs space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    {/* Header Row */}
                    <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-gray-100">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[17px] font-extrabold text-[#1f2937]">
                            {order.orderId}
                          </span>
                          <StatusBadge status={order.status} />
                          {order.paymentMethod && (
                            <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-[10px] font-extrabold text-gray-700">
                              {order.paymentMethod} ({order.paymentStatus})
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-gray-400 mt-1">
                          {formatDateTime(order.createdAt)}
                        </p>
                      </div>

                      {/* Quick CRM Contact Actions */}
                      <div className="flex items-center gap-1.5">
                        <a
                          href={`tel:${order.customer?.mobile}`}
                          className="inline-flex items-center gap-1 rounded-full bg-[#FFF0EA] px-2.5 py-1 text-[11px] font-bold text-[#DC0000] hover:bg-[#DC0000] hover:text-white transition-colors"
                        >
                          <Phone className="h-3 w-3" />
                          Call
                        </a>
                        <a
                          href={`https://wa.me/91${waPhone}?text=${encodeURIComponent(
                            `Hello ${order.customer?.fullName}, update for your Lucky Chicken order ${order.orderId}: currently ${order.status}.`
                          )}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-full bg-[#dcf5e8] px-2.5 py-1 text-[11px] font-bold text-[#1E8E3E] hover:bg-[#1E8E3E] hover:text-white transition-colors"
                        >
                          <MessageCircle className="h-3 w-3" />
                          WhatsApp
                        </a>
                      </div>
                    </div>

                    {/* Customer & Address */}
                    <div className="rounded-[12px] bg-[#f9fafb] p-3 text-xs space-y-1">
                      <p className="font-extrabold text-[#1f2937]">
                        {order.customer?.fullName} · {order.customer?.mobile}
                      </p>
                      <p className="text-gray-600 flex items-start gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-[#DC0000] shrink-0 mt-0.5" />
                        <span>
                          {order.deliveryAddress?.area}, {order.deliveryAddress?.city} — PIN{' '}
                          {order.deliveryAddress?.pincode}
                        </span>
                      </p>
                      {order.deliveryAddress?.instructions && (
                        <p className="text-[11px] text-amber-800 italic">
                          Note: {order.deliveryAddress.instructions}
                        </p>
                      )}
                    </div>

                    {/* Items & Confirmed Weight */}
                    <div className="space-y-1.5">
                      {order.items.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] bg-[#FFF0EA]/55 border border-[#f5d8cc] px-3 py-2 text-xs"
                        >
                          <span className="font-bold text-[#1f2937]">
                            {item.name} × {item.quantity} ({item.weightRangeLabel || item.weightLabel})
                          </span>
                          <span className="rounded-full bg-[#1f2937] px-2 py-0.5 text-[10px] font-bold text-white">
                            {item.prepStyle}
                          </span>
                        </div>
                      ))}

                      {order.cornerQuote?.totalWeight && (
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] bg-[#dcf5e8]/60 border border-green-200 px-3 py-2 text-xs">
                          <span className="font-bold text-[#1E8E3E]">
                            Weight: {order.cornerQuote.totalWeight} → After Cut{' '}
                            {order.cornerQuote.afterCutWeight}
                            {order.cornerQuote.amount ? ` · Bill ${formatINR(order.cornerQuote.amount)}` : ''}
                          </span>
                          <button
                            type="button"
                            onClick={() => setBillModal({ open: true, order, animate: false })}
                            className="inline-flex items-center gap-1 rounded-full bg-[#111827] hover:bg-black px-2.5 py-1 text-[10.5px] font-extrabold text-white cursor-pointer"
                          >
                            <Receipt className="h-3 w-3" />
                            View / Print Bill
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Stage Transition Action Bar */}
                  <div className="pt-3 border-t border-gray-100 space-y-2.5">
                    {tab === 'awaiting' && (
                      <span className="block text-center rounded-full bg-amber-50 border border-amber-200 py-2 text-xs font-bold text-amber-800 animate-pulse">
                        Waiting for Customer Approve / Reject...
                      </span>
                    )}

                    {tab === 'confirmed' && (
                      <button
                        type="button"
                        disabled={busyId === order._id}
                        onClick={() => handleStage(order, 'Preparing Your Order')}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-orange-600 hover:bg-orange-700 py-2.5 px-4 text-xs font-extrabold text-white cursor-pointer disabled:opacity-50"
                      >
                        <ChefHat className="h-4 w-4" />
                        Start Preparing Order
                      </button>
                    )}

                    {tab === 'preparing' && (
                      <div className="space-y-2">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={rider.name}
                            onChange={(e) =>
                              setRiderDrafts((p) => ({
                                ...p,
                                [order._id]: { ...rider, name: e.target.value },
                              }))
                            }
                            placeholder="Delivery Partner Name (Optional)"
                            className="editorial-input !py-1.5 text-xs"
                          />
                          <input
                            type="tel"
                            value={rider.phone}
                            onChange={(e) =>
                              setRiderDrafts((p) => ({
                                ...p,
                                [order._id]: { ...rider, phone: e.target.value },
                              }))
                            }
                            placeholder="Partner Mobile (Optional)"
                            className="editorial-input !py-1.5 text-xs"
                          />
                        </div>
                        <button
                          type="button"
                          disabled={busyId === order._id}
                          onClick={() => handleStage(order, 'Out for Delivery')}
                          className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-indigo-600 hover:bg-indigo-700 py-2.5 px-4 text-xs font-extrabold text-white cursor-pointer disabled:opacity-50"
                        >
                          <Truck className="h-4 w-4" />
                          Dispatch — Mark Out for Delivery
                        </button>
                      </div>
                    )}

                    {tab === 'outForDelivery' && (
                      <div className="space-y-2">
                        {order.deliveryPartner?.name && (
                          <p className="text-xs text-gray-600">
                            Rider: <strong>{order.deliveryPartner.name}</strong>{' '}
                            {order.deliveryPartner.phone ? `(${order.deliveryPartner.phone})` : ''}
                          </p>
                        )}
                        <button
                          type="button"
                          disabled={busyId === order._id}
                          onClick={() => handleStage(order, 'Delivered')}
                          className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#1E8E3E] hover:bg-[#157a33] py-2.5 px-4 text-xs font-extrabold text-white cursor-pointer disabled:opacity-50"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          Confirm Delivered
                        </button>
                      </div>
                    )}

                    {tab === 'delivered' && (
                      <div className="flex items-center justify-between text-xs font-bold text-[#1E8E3E]">
                        <span className="inline-flex items-center gap-1.5">
                          <CheckCircle2 className="h-4 w-4" />
                          Delivered Successfully
                        </span>
                        <span className="text-gray-400 font-normal">
                          {formatDateTime(order.updatedAt)}
                        </span>
                      </div>
                    )}
                    {tab === 'billing' && (
                      <button
                        type="button"
                        onClick={() => setBillModal({ open: true, order, animate: true })}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#111827] hover:bg-black py-2.5 px-4 text-xs font-extrabold text-white cursor-pointer"
                      >
                        <Receipt className="h-4 w-4" />
                        Open / Print Generated Bill ({formatINR(order.cornerQuote?.amount || 0)})
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <OrderBillModal
        open={billModal.open}
        order={billModal.order}
        animate={billModal.animate}
        onClose={() => setBillModal({ open: false, order: null, animate: false })}
      />
    </div>
  );
}
