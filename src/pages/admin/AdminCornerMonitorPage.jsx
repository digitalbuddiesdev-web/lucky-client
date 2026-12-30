import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  CheckCircle2,
  XCircle,
  Clock,
  ExternalLink,
  RefreshCw,
  Scale,
} from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { formatDateTime, formatINR } from '../../lib/format';
import { useToast } from '../../components/ui/Toast';
import { ErrorBanner } from '../../components/ui/ErrorBanner';

function LiveTimer({ expiresAt }) {
  const [secs, setSecs] = useState(() =>
    expiresAt ? Math.max(0, Math.ceil((new Date(expiresAt).getTime() - Date.now()) / 1000)) : 0
  );

  useEffect(() => {
    const id = setInterval(() => {
      if (!expiresAt) return;
      setSecs(Math.max(0, Math.ceil((new Date(expiresAt).getTime() - Date.now()) / 1000)));
    }, 1000);
    return () => clearInterval(id);
  }, [expiresAt]);

  const mins = Math.floor(secs / 60);
  const rem = secs % 60;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-extrabold ${
        secs <= 30 ? 'bg-[#DC0000] text-white animate-pulse' : 'bg-[#FFF0EA] text-[#DC0000]'
      }`}
    >
      <Clock className="h-3 w-3" />
      {String(mins).padStart(2, '0')}:{String(rem).padStart(2, '0')}
    </span>
  );
}

export function AdminCornerMonitorPage() {
  const { showToast } = useToast();
  const [data, setData] = useState({
    pendingApproval: [],
    approvalLogs: [],
    stats: { pendingCount: 0, approvedToday: 0, timedOutToday: 0, rejectedToday: 0 },
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [weightDrafts, setWeightDrafts] = useState({});
  const [busyId, setBusyId] = useState(null);

  const loadMonitor = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await apiRequest('/api/admin/corner-monitor');
      setData(res);
      setError('');
    } catch (err) {
      if (!silent) setError(err.message || 'Could not load Chicken Corner monitor.');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMonitor(false);
    const id = setInterval(() => loadMonitor(true), 4000);
    return () => clearInterval(id);
  }, [loadMonitor]);

  const handleOverride = async (order, action) => {
    let reason = '';
    if (action === 'reject') {
      const input = window.prompt(
        `Reason for declining ${order.orderId}:`,
        'Requested live bird weight unavailable.'
      );
      if (input === null) return;
      reason = input;
    }
    setBusyId(order._id);
    try {
      await apiRequest(`/api/admin/corner-monitor/${order._id}/override`, {
        method: 'POST',
        body: {
          action,
          confirmedWeight: weightDrafts[order._id] || '',
          reason,
        },
      });
      showToast(
        action === 'approve'
          ? `Super Admin approved ${order.orderId}!`
          : `Super Admin declined ${order.orderId}.`
      );
      await loadMonitor(true);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#DC0000]">
            Shop Counter Live Watch
          </p>
          <h2 className="text-[26px] sm:text-[32px] font-extrabold text-[#1f2937] leading-tight mt-0.5">
            Shop Counter Live Orders
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            See orders waiting at the shop counter right now. You can also approve or decline them directly from here.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => loadMonitor(false)}
            className="inline-flex items-center gap-1.5 rounded-full bg-white border border-gray-200 px-3.5 py-2 text-xs font-bold text-[#1f2937] hover:border-[#DC0000] cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
          <Link
            to="/corner"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#111827] px-4 py-2 text-xs font-bold text-white hover:bg-[#DC0000] transition-colors"
          >
            Open Corner View
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {error && <ErrorBanner message={error} onRetry={() => loadMonitor(false)} />}

      {/* Corner SLA Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Waiting Approval Now', value: data.stats.pendingCount, cls: 'text-[#DC0000]' },
          { label: 'Approved Today', value: data.stats.approvedToday, cls: 'text-[#1E8E3E]' },
          { label: 'Auto-Cancelled (2m)', value: data.stats.timedOutToday, cls: 'text-amber-600' },
          { label: 'Declined Today', value: data.stats.rejectedToday, cls: 'text-gray-600' },
        ].map((s) => (
          <div key={s.label} className="rounded-[18px] bg-white border border-gray-200 p-4 shadow-xs">
            <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">{s.label}</p>
            <p className={`text-[30px] font-extrabold leading-none mt-1.5 ${s.cls}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Live Pending Queue with Super Admin Override */}
      <div className="rounded-[20px] bg-white border border-gray-200 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-[18px] font-extrabold text-[#1f2937] flex items-center gap-2">
            <Activity className="h-5 w-5 text-[#DC0000]" />
            Pending 2-Minute Approvals ({data.pendingApproval.length})
          </h3>
          <span className="text-[11px] font-semibold text-gray-400">Auto-updates every 4s</span>
        </div>

        {loading ? (
          <p className="text-sm text-gray-500 py-4">Loading live approvals...</p>
        ) : data.pendingApproval.length === 0 ? (
          <p className="text-sm text-gray-500 py-4">
            No orders are waiting for Chicken Corner approval right now.
          </p>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {data.pendingApproval.map((order) => (
              <div
                key={order._id}
                className="rounded-[16px] border-2 border-[#f5cfc0] bg-[#FFF0EA]/40 p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[16px] font-extrabold text-[#1f2937]">
                      {order.orderId}
                    </span>
                    <span className="ml-2 text-[14px] font-extrabold text-[#1E8E3E]">
                      {formatINR(order.totalAmount)}
                    </span>
                    <p className="text-xs text-gray-600">
                      {order.customer?.fullName} · {order.customer?.mobile}
                    </p>
                  </div>
                  <LiveTimer expiresAt={order.approvalExpiresAt} />
                </div>

                <div className="space-y-1.5 text-xs">
                  {order.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between rounded-[10px] bg-white px-3 py-2 border border-[#f5d8cc]"
                    >
                      <span>
                        <strong>{item.name}</strong> ({item.weightRangeLabel || item.weightLabel} ·{' '}
                        {item.prepStyle}) × {item.quantity}
                      </span>
                      <span className="font-bold text-[#DC0000]">{formatINR(item.lineTotal)}</span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <div className="relative flex-1 min-w-[160px]">
                    <Scale className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
                    <input
                      type="text"
                      value={weightDrafts[order._id] || ''}
                      onChange={(e) =>
                        setWeightDrafts((p) => ({ ...p, [order._id]: e.target.value }))
                      }
                      placeholder="Optional weight (e.g. 1.5 KG)"
                      className="editorial-input pl-8 !py-1.5 text-xs"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={busyId === order._id}
                    onClick={() => handleOverride(order, 'approve')}
                    className="inline-flex items-center gap-1 rounded-full bg-[#1E8E3E] hover:bg-[#157a33] px-3.5 py-2 text-xs font-bold text-white cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Approve
                  </button>
                  <button
                    type="button"
                    disabled={busyId === order._id}
                    onClick={() => handleOverride(order, 'reject')}
                    className="inline-flex items-center gap-1 rounded-full bg-white border border-[#DC0000] px-3.5 py-2 text-xs font-bold text-[#DC0000] cursor-pointer"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Decline
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Corner Approval Audit History */}
      <div className="rounded-[20px] bg-white border border-gray-200 p-5 sm:p-6 shadow-xs space-y-4">
        <h3 className="text-[18px] font-extrabold text-[#1f2937]">
          Recent Corner Approval Decisions
        </h3>

        {data.approvalLogs.length === 0 ? (
          <p className="text-sm text-gray-500">No approval decisions logged yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-200 text-[10px] font-bold uppercase tracking-wider text-gray-500">
                  <th className="pb-2.5 pr-3">Order ID</th>
                  <th className="pb-2.5 pr-3">Items</th>
                  <th className="pb-2.5 pr-3">Amount</th>
                  <th className="pb-2.5 pr-3">Decision</th>
                  <th className="pb-2.5">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.approvalLogs.map((order) => (
                  <tr key={order._id}>
                    <td className="py-3 pr-3 font-bold text-[#1f2937] whitespace-nowrap">
                      {order.orderId}
                      <span className="block text-[10px] font-normal text-gray-400">
                        {formatDateTime(order.updatedAt)}
                      </span>
                    </td>
                    <td className="py-3 pr-3 text-gray-700 max-w-xs">
                      {order.items
                        .map((i) => `${i.name} (${i.weightRangeLabel || i.weightLabel})`)
                        .join(', ')}
                    </td>
                    <td className="py-3 pr-3 font-extrabold text-[#1f2937] whitespace-nowrap">
                      {formatINR(order.totalAmount)}
                    </td>
                    <td className="py-3 pr-3 whitespace-nowrap">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                          order.approvalStatus === 'Approved'
                            ? 'bg-[#dcf5e8] text-[#1E8E3E]'
                            : order.approvalStatus === 'Timed Out'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-[#FFF0EA] text-[#DC0000]'
                        }`}
                      >
                        {order.approvalStatus}
                      </span>
                    </td>
                    <td className="py-3 text-gray-600">
                      {order.approvalStatus === 'Approved'
                        ? `${order.cornerConfirmedWeight ? `Weighed: ${order.cornerConfirmedWeight} · ` : ''}By ${order.cornerApprovedBy || 'Corner'}`
                        : order.cornerRejectionReason || 'Timed out after 2 minutes'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
