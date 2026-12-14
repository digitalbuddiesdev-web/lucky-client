import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  CalendarDays,
  IndianRupee,
  Clock,
  CheckCircle2,
  Users,
} from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { formatDateTime, formatINR, formatWeight } from '../../lib/format';
import { StatusBadge } from '../../components/shop/StatusBadge';
import { ErrorBanner } from '../../components/ui/ErrorBanner';

export function AdminOverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOverview = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/api/admin/overview');
      setData(res);
    } catch (err) {
      setError(err.message || 'Could not load overview metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, []);

  if (loading) return <div className="text-[#234386]">Loading dashboard overview...</div>;
  if (error) return <ErrorBanner message={error} onRetry={loadOverview} />;
  if (!data) return <div className="text-[#ed7328]">Could not load overview metrics.</div>;

  const { stats, bestSellers, recentOrders } = data;

  const kpis = [
    { label: 'Total Orders', value: stats.totalOrders, icon: ShoppingBag },
    { label: "Today's Orders", value: stats.todaysOrders, icon: CalendarDays },
    { label: 'Total Revenue', value: formatINR(stats.totalRevenue), icon: IndianRupee },
    { label: 'Pending Orders', value: stats.pendingOrders, icon: Clock },
    { label: 'Completed Orders', value: stats.completedOrders, icon: CheckCircle2 },
    { label: 'Total Customers', value: stats.totalCustomers, icon: Users },
  ];

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow-label text-[#ed7328]">Business Snapshot</p>
        <h2 className="font-display text-[42px] text-[#234386] leading-none mt-1">
          Dashboard Overview
        </h2>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-[8px] bg-white p-5 border border-black/10 flex items-center justify-between"
            >
              <div>
                <p className="font-nav text-[10px] tracking-[0.16em] text-black/50">{kpi.label}</p>
                <p className="font-display text-[38px] leading-none text-[#234386] mt-1.5">
                  {kpi.value}
                </p>
              </div>
              <div className="h-12 w-12 rounded-full bg-[#fbf9f6] border border-[#234386]/15 flex items-center justify-center text-[#234386]">
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Best Sellers */}
        <div className="lg:col-span-5 rounded-[8px] bg-white p-6 border border-black/10">
          <h3 className="font-display text-[28px] text-[#234386] mb-4">Best-Selling Cuts</h3>
          {bestSellers.length === 0 ? (
            <p className="text-sm text-black/55">Sales rankings will appear once orders arrive.</p>
          ) : (
            <div className="space-y-3">
              {bestSellers.map((item) => (
                <div
                  key={item._id}
                  className="flex items-center justify-between rounded-[8px] bg-[#fbf9f6] p-3 text-sm"
                >
                  <div>
                    <p className="font-semibold text-[#234386]">{item._id}</p>
                    <p className="text-xs text-black/55">
                      {item.totalQuantity} packs · {formatWeight(item.totalWeightGrams)}
                    </p>
                  </div>
                  <span className="font-semibold text-[#234386]">
                    {formatINR(item.totalRevenue)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Orders */}
        <div className="lg:col-span-7 rounded-[8px] bg-white p-6 border border-black/10">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-[28px] text-[#234386]">Recent Orders</h3>
            <Link
              to="/admin/orders"
              className="font-nav text-[11px] tracking-[0.14em] text-[#ed7328] hover:underline"
            >
              View All →
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <p className="text-sm text-black/55">No orders placed yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-black/10 font-nav text-[10px] tracking-[0.14em] text-black/50">
                    <th className="pb-2 pr-3">Order ID</th>
                    <th className="pb-2 pr-3">Customer</th>
                    <th className="pb-2 pr-3">Total</th>
                    <th className="pb-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/5">
                  {recentOrders.map((order) => (
                    <tr key={order._id}>
                      <td className="py-3 pr-3 font-semibold text-[#234386] whitespace-nowrap">
                        {order.orderId}
                        <span className="block text-[10px] font-normal text-black/45">
                          {formatDateTime(order.createdAt)}
                        </span>
                      </td>
                      <td className="py-3 pr-3">
                        {order.customer.fullName}
                        <span className="block text-[10px] text-black/50">
                          {order.customer.mobile}
                        </span>
                      </td>
                      <td className="py-3 pr-3 font-semibold text-[#234386]">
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
