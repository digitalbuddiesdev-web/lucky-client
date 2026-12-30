import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  CalendarDays,
  IndianRupee,
  Clock,
  CheckCircle2,
  Users,
  Globe,
  Store,
  ShieldCheck,
  ArrowRight,
  Activity,
} from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { formatDateTime, formatINR, formatWeight } from '../../lib/format';
import { StatusBadge } from '../../components/shop/StatusBadge';
import { ErrorBanner } from '../../components/ui/ErrorBanner';

export function AdminOverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOverview = async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/api/admin/overview');
      setData(res);
    } catch (err) {
      if (!silent) setError(err.message || 'Could not load overview metrics.');
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview(false);
    const id = setInterval(() => loadOverview(true), 10000);
    return () => clearInterval(id);
  }, []);

  if (loading) return <div className="text-[#DC0000] font-bold">Loading Super Admin Overview...</div>;
  if (error) return <ErrorBanner message={error} onRetry={() => loadOverview(false)} />;
  if (!data) return <div className="text-[#DC0000]">Could not load overview metrics.</div>;

  const { stats, bestSellers, recentOrders } = data;

  const kpis = [
    { label: 'Total Sales (₹)', hint: 'All money earned', value: formatINR(stats.totalRevenue), icon: IndianRupee, accent: 'text-[#1E8E3E]' },
    { label: 'All Orders', hint: 'Total orders received', value: stats.totalOrders, icon: ShoppingBag, accent: 'text-[#1f2937]' },
    { label: "Today's Orders", hint: 'Orders placed today', value: stats.todaysOrders, icon: CalendarDays, accent: 'text-[#DC0000]' },
    { label: 'Running Orders', hint: 'Being cut or delivered', value: stats.pendingOrders, icon: Clock, accent: 'text-[#DC0000]' },
    { label: 'Completed Orders', hint: 'Delivered to customers', value: stats.completedOrders, icon: CheckCircle2, accent: 'text-[#1E8E3E]' },
    { label: 'Total Customers', hint: 'Registered buyers', value: stats.totalCustomers, icon: Users, accent: 'text-[#1f2937]' },
  ];

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#DC0000]">
            Lucky Chicken Admin · Updates Automatically
          </p>
          <h2 className="text-[28px] sm:text-[34px] font-extrabold text-[#1f2937] leading-tight mt-0.5">
            Shop Summary
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            See today&apos;s sales, live orders, shop counter status, and customer messages in one simple view.
          </p>
        </div>

        {stats.awaitingApproval > 0 && (
          <Link
            to="/admin/corner-monitor"
            className="inline-flex items-center gap-2 rounded-full bg-[#DC0000] px-4 py-2 text-xs font-extrabold text-white shadow-md animate-pulse"
          >
            <Activity className="h-4 w-4" />
            {stats.awaitingApproval} Order{stats.awaitingApproval > 1 ? 's' : ''} Waiting at Shop Counter →
          </Link>
        )}
      </div>

      {/* 3-Portal Live Status Cards (Plain Language) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* 1. Customer Website */}
        <div className="rounded-[20px] bg-white border border-gray-200 p-5 shadow-xs flex flex-col justify-between space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF0EA] px-2.5 py-0.5 text-[10px] font-extrabold text-[#DC0000]">
                <Globe className="h-3 w-3" />
                1. Customer Website
              </span>
              <h3 className="text-[18px] font-extrabold text-[#1f2937] mt-1.5">
                Menu &amp; Delivery Areas
              </h3>
            </div>
            <span className="h-2.5 w-2.5 rounded-full bg-[#1E8E3E] mt-1" title="Live" />
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-[12px] bg-[#f9fafb] p-2.5">
              <span className="block text-[20px] font-extrabold text-[#1f2937]">
                {stats.activeProducts ?? 0}
              </span>
              <span className="text-[10px] font-semibold text-gray-500">Chicken Items</span>
            </div>
            <div className="rounded-[12px] bg-[#f9fafb] p-2.5">
              <span className="block text-[20px] font-extrabold text-[#1f2937]">
                {stats.activeCategories ?? 0}
              </span>
              <span className="text-[10px] font-semibold text-gray-500">Categories</span>
            </div>
            <div className="rounded-[12px] bg-[#f9fafb] p-2.5">
              <span className="block text-[20px] font-extrabold text-[#1f2937]">
                {stats.activeZones ?? 0}
              </span>
              <span className="text-[10px] font-semibold text-gray-500">Nagpur PINs</span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-xs font-bold">
            <Link to="/admin/products" className="text-[#DC0000] hover:underline">
              Edit Chicken Items →
            </Link>
            <Link to="/" target="_blank" className="text-gray-500 hover:text-[#1f2937]">
              Open Website ↗
            </Link>
          </div>
        </div>

        {/* 2. Shop Counter (Chicken Corner) */}
        <div className="rounded-[20px] bg-white border-2 border-[#f5cfc0] p-5 shadow-xs flex flex-col justify-between space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#DC0000] px-2.5 py-0.5 text-[10px] font-extrabold text-white">
                <Store className="h-3 w-3" />
                2. Shop Counter
              </span>
              <h3 className="text-[18px] font-extrabold text-[#1f2937] mt-1.5">
                2-Min Weight &amp; Bill Desk
              </h3>
            </div>
            <span className="text-[10px] font-bold text-gray-500">Live</span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-[12px] bg-[#FFF0EA] p-2.5">
              <span className="block text-[20px] font-extrabold text-[#DC0000]">
                {stats.awaitingApproval ?? 0}
              </span>
              <span className="text-[10px] font-semibold text-gray-600">Waiting Now</span>
            </div>
            <div className="rounded-[12px] bg-[#dcf5e8]/60 p-2.5">
              <span className="block text-[20px] font-extrabold text-[#1E8E3E]">
                {stats.approvedToday ?? 0}
              </span>
              <span className="text-[10px] font-semibold text-gray-600">Approved Today</span>
            </div>
            <div className="rounded-[12px] bg-[#f9fafb] p-2.5">
              <span className="block text-[20px] font-extrabold text-gray-700">
                {stats.declinedOrTimedOutToday ?? 0}
              </span>
              <span className="text-[10px] font-semibold text-gray-500">Missed / No</span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-xs font-bold">
            <Link to="/admin/corner-monitor" className="text-[#DC0000] hover:underline">
              Check Waiting Orders →
            </Link>
            <Link to="/corner" target="_blank" className="text-gray-500 hover:text-[#1f2937]">
              Open Shop Counter ↗
            </Link>
          </div>
        </div>

        {/* 3. Customer Messages & Party Orders */}
        <div className="rounded-[20px] bg-white border border-gray-200 p-5 shadow-xs flex flex-col justify-between space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#111827] px-2.5 py-0.5 text-[10px] font-extrabold text-white">
                <ShieldCheck className="h-3 w-3" />
                3. Messages &amp; Party Orders
              </span>
              <h3 className="text-[18px] font-extrabold text-[#1f2937] mt-1.5">
                Bulk &amp; Customer Requests
              </h3>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-center">
            <div className="rounded-[12px] bg-[#FFF0EA] p-2.5">
              <span className="block text-[20px] font-extrabold text-[#DC0000]">
                {stats.newEnquiries ?? 0}
              </span>
              <span className="text-[10px] font-semibold text-gray-600">New Messages</span>
            </div>
            <div className="rounded-[12px] bg-[#f9fafb] p-2.5">
              <span className="block text-[20px] font-extrabold text-[#1f2937]">
                {stats.bulkEnquiries ?? 0}
              </span>
              <span className="text-[10px] font-semibold text-gray-500">Party / Hotel Orders</span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-xs font-bold">
            <Link to="/admin/settings" className="text-[#DC0000] hover:underline">
              Read Messages →
            </Link>
            <Link to="/admin/orders" className="text-gray-500 hover:text-[#1f2937]">
              View Bills →
            </Link>
          </div>
        </div>
      </div>

      {/* Financial & Order KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-[18px] bg-white p-4 sm:p-5 border border-gray-200 flex items-center justify-between shadow-xs"
            >
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                  {kpi.label}
                </p>
                <p className={`text-[24px] sm:text-[30px] font-extrabold leading-none mt-1.5 ${kpi.accent}`}>
                  {kpi.value}
                </p>
                <p className="text-[11px] text-gray-400 mt-1">{kpi.hint}</p>
              </div>
              <div className="h-10 w-10 sm:h-11 sm:w-11 rounded-full bg-[#FFF0EA] flex items-center justify-center text-[#DC0000] shrink-0">
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Best Sellers */}
        <div className="lg:col-span-5 rounded-[20px] bg-white p-6 border border-gray-200 shadow-xs">
          <h3 className="text-[20px] font-extrabold text-[#1f2937] mb-4">Best-Selling Cuts</h3>
          {bestSellers.length === 0 ? (
            <p className="text-sm text-gray-500">Sales rankings will appear once orders arrive.</p>
          ) : (
            <div className="space-y-2.5">
              {bestSellers.map((item) => (
                <div
                  key={item._id}
                  className="flex items-center justify-between rounded-[14px] bg-[#f9fafb] p-3.5 text-sm"
                >
                  <div>
                    <p className="font-bold text-[#1f2937]">{item._id}</p>
                    <p className="text-xs text-gray-500">
                      {item.totalQuantity} packs · {formatWeight(item.totalWeightGrams)}
                    </p>
                  </div>
                  <span className="font-extrabold text-[#1E8E3E]">
                    {formatINR(item.totalRevenue)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Orders */}
        <div className="lg:col-span-7 rounded-[20px] bg-white p-6 border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[20px] font-extrabold text-[#1f2937]">Recent Orders</h3>
            <Link
              to="/admin/orders"
              className="inline-flex items-center gap-1 text-xs font-extrabold text-[#DC0000] hover:underline"
            >
              View All
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <p className="text-sm text-gray-500">No orders placed yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-gray-200 text-[10px] font-bold uppercase tracking-wider text-gray-500">
                    <th className="pb-2.5 pr-3">Order ID</th>
                    <th className="pb-2.5 pr-3">Customer</th>
                    <th className="pb-2.5 pr-3">Amount</th>
                    <th className="pb-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {recentOrders.map((order) => (
                    <tr key={order._id}>
                      <td className="py-3 pr-3 font-bold text-[#1f2937] whitespace-nowrap">
                        {order.orderId}
                        <span className="block text-[10px] font-normal text-gray-400">
                          {formatDateTime(order.createdAt)}
                        </span>
                      </td>
                      <td className="py-3 pr-3">
                        <span className="font-semibold text-[#1f2937]">{order.customer.fullName}</span>
                        <span className="block text-[10px] text-gray-500">
                          {order.customer.mobile}
                        </span>
                      </td>
                      <td className="py-3 pr-3 font-extrabold text-[#DC0000]">
                        {formatINR(order.totalAmount)}
                      </td>
                      <td className="py-3">
                        <StatusBadge status={order.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
