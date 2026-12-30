import React, { useCallback, useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Drumstick,
  Tags,
  ClipboardList,
  Truck,
  Settings,
  ShieldCheck,
  Bell,
  Phone,
  MapPin,
  CheckCircle2,
  MessageCircle,
  LogOut,
  Store,
  Globe,
  ExternalLink,
  Activity,
} from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { formatDateTime } from '../../lib/format';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/ui/Toast';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';

const NAV = [
  { to: '/admin', end: true, icon: LayoutDashboard, label: 'Home Summary' },
  { to: '/admin/corner-monitor', icon: Activity, label: 'Shop Counter Live' },
  { to: '/admin/orders', icon: ClipboardList, label: 'Customer Orders & Bills' },
  { to: '/admin/products', icon: Drumstick, label: 'Chicken Items & Rates' },
  { to: '/admin/categories', icon: Tags, label: 'Categories' },
  { to: '/admin/delivery', icon: Truck, label: 'Delivery Areas & PINs' },
  { to: '/admin/settings', icon: Settings, label: 'Shop Info & Messages' },
];

export function AdminLayout() {
  const navigate = useNavigate();
  const { admin, adminLoading, isAdmin, adminLogout } = useAuth();
  const { showToast } = useToast();

  const [alerts, setAlerts] = useState({
    newEnquiriesCount: 0,
    pendingOrdersCount: 0,
    awaitingApprovalCount: 0,
    totalAlerts: 0,
    latestEnquiries: [],
  });
  const [modalOpen, setModalOpen] = useState(false);
  const [activeInquiry, setActiveInquiry] = useState(null);
  const seenIdsRef = useRef(new Set());
  const initializedRef = useRef(false);

  const pollNotifications = useCallback(async () => {
    try {
      const data = await apiRequest('/api/admin/notifications');
      setAlerts(data);

      const incoming = data.latestEnquiries || [];
      if (!initializedRef.current) {
        incoming.forEach((e) => seenIdsRef.current.add(e._id));
        initializedRef.current = true;
        return;
      }

      const fresh = incoming.filter((e) => !seenIdsRef.current.has(e._id));
      if (fresh.length > 0) {
        fresh.forEach((e) => seenIdsRef.current.add(e._id));
        const newest = fresh[0];
        showToast(
          `${newest.name}${newest.pincode ? ` (PIN ${newest.pincode})` : ''} — ${newest.subject}`,
          'info',
          {
            title: fresh.length > 1 ? `${fresh.length} New CRM Inquiries` : 'New CRM Inquiry',
            duration: 9000,
            action: {
              label: 'View Inquiry',
              onClick: () => {
                setActiveInquiry(newest);
                setModalOpen(true);
              },
            },
          }
        );
      }
    } catch {
      // Quietly retry on next interval
    }
  }, [showToast]);

  useEffect(() => {
    if (!admin || !isAdmin) return;
    pollNotifications();
    const timer = setInterval(pollNotifications, 15000);
    return () => clearInterval(timer);
  }, [admin, isAdmin, pollNotifications]);

  const handleUpdateInquiryStatus = async (id, status) => {
    try {
      await apiRequest(`/api/admin/enquiries/${id}`, {
        method: 'PUT',
        body: { status },
      });
      showToast(`Inquiry marked as ${status}.`, 'success');
      if (activeInquiry?._id === id) setActiveInquiry(null);
      await pollNotifications();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (adminLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f5f5f7] text-[#DC0000] font-bold">
        Checking Super Admin permissions...
      </div>
    );
  }

  if (!admin || !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FFF0EA] px-4">
        <div className="max-w-md w-full rounded-[24px] bg-white p-8 border border-[#f5d8cc] text-center space-y-4 shadow-lg">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#DC0000] text-white">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <h1 className="text-[26px] font-extrabold text-[#1f2937] leading-tight">
            Super Admin Access Required
          </h1>
          <p className="text-sm text-gray-600">
            Sign in through the Super Admin portal to manage Parent Website, Chicken Corner, Orders, and CRM.
          </p>
          <div className="flex flex-col gap-2 pt-2">
            <Button to="/admin/login">Go to Super Admin Login</Button>
            <Button to="/" variant="secondary" size="sm">
              Return to Parent Website
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f5f7] flex flex-col lg:flex-row">
      {/* Executive Dark-Slate & Crimson Super Panel Sidebar */}
      <aside className="w-full lg:w-[272px] bg-[#111827] text-white shrink-0 flex flex-col border-b lg:border-b-0 lg:border-r border-white/10">
        <div className="p-5 border-b border-white/10 flex items-start justify-between gap-2">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#DC0000] px-2.5 py-0.5 text-[9.5px] font-extrabold uppercase tracking-widest text-white">
              <ShieldCheck className="h-3 w-3" />
              Super Panel
            </span>
            <h1 className="text-[22px] font-extrabold tracking-tight mt-1.5 leading-none text-white">
              Lucky Chicken
            </h1>
            <p className="text-[11px] text-gray-400 mt-1 truncate">{admin.email}</p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setActiveInquiry(null);
                setModalOpen(true);
              }}
              aria-label="View live alerts"
              className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white hover:bg-[#DC0000] transition-colors cursor-pointer"
            >
              <Bell className="h-4 w-4" />
              {alerts.totalAlerts > 0 && (
                <span className="absolute -top-1 -right-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#EE3E42] px-1 text-[10px] font-extrabold text-white">
                  {alerts.totalAlerts}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                adminLogout();
                showToast('Signed out of Super Admin Panel.', 'info');
                navigate('/admin/login');
              }}
              aria-label="Sign out Super Admin"
              className="lg:hidden inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-gray-300 hover:bg-[#DC0000] hover:text-white transition-colors cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-3 lg:p-3.5 flex lg:flex-col gap-1.5 overflow-x-auto no-scrollbar">
          {NAV.map((item) => {
            const Icon = item.icon;
            const badge =
              item.to === '/admin/corner-monitor'
                ? alerts.awaitingApprovalCount
                : item.to === '/admin/orders'
                  ? alerts.pendingOrdersCount
                  : item.to === '/admin/settings'
                    ? alerts.newEnquiriesCount
                    : 0;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center justify-between gap-2 rounded-[12px] px-3.5 py-2.5 text-[13px] whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-[#DC0000] text-white font-bold shadow-sm'
                      : 'text-gray-300 hover:bg-white/10 hover:text-white font-medium'
                  }`
                }
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {badge > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                      item.to === '/admin/corner-monitor'
                        ? 'bg-white text-[#DC0000] animate-pulse'
                        : 'bg-[#EE3E42] text-white'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Cross-Portal Quick Launchers */}
        <div className="p-4 border-t border-white/10 hidden lg:flex flex-col gap-2">
          <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500 px-1 mb-0.5">
            Live Portals
          </p>
          <Link
            to="/"
            target="_blank"
            className="flex items-center justify-between rounded-[10px] bg-white/5 hover:bg-white/10 px-3 py-2 text-xs font-semibold text-gray-200 transition-colors"
          >
            <span className="flex items-center gap-2">
              <Globe className="h-3.5 w-3.5 text-[#EE3E42]" />
              Parent Website
            </span>
            <ExternalLink className="h-3 w-3 text-gray-400" />
          </Link>
          <Link
            to="/corner"
            target="_blank"
            className="flex items-center justify-between rounded-[10px] bg-white/5 hover:bg-white/10 px-3 py-2 text-xs font-semibold text-gray-200 transition-colors"
          >
            <span className="flex items-center gap-2">
              <Store className="h-3.5 w-3.5 text-[#1E8E3E]" />
              Chicken Corner
            </span>
            <ExternalLink className="h-3 w-3 text-gray-400" />
          </Link>

          <button
            type="button"
            onClick={() => {
              adminLogout();
              showToast('Signed out of Super Admin Panel.', 'info');
              navigate('/admin/login');
            }}
            className="mt-2 flex items-center gap-2 px-2 py-1.5 text-xs font-bold text-gray-400 hover:text-white cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out Super Admin
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-7 lg:p-9 max-w-full overflow-x-clip">
        <Outlet />
      </main>

      {/* Live Alerts Modal */}
      <Modal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setActiveInquiry(null);
        }}
        eyebrow="Super Admin Live Alerts"
        title={activeInquiry ? 'Customer Inquiry Details' : 'Live Notifications'}
        size="md"
      >
        {activeInquiry ? (
          <div className="space-y-4">
            <div className="rounded-[14px] bg-white border border-gray-200 p-4 space-y-2 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[18px] font-extrabold text-[#1f2937]">
                  {activeInquiry.name}
                </span>
                <span className="rounded-full bg-[#FFF0EA] px-3 py-0.5 text-[11px] font-bold text-[#DC0000]">
                  {activeInquiry.subject}
                </span>
              </div>
              <p className="text-xs text-gray-400">{formatDateTime(activeInquiry.createdAt)}</p>
              <div className="flex flex-wrap gap-4 pt-1 text-xs text-[#1f2937]">
                <a href={`tel:${activeInquiry.mobile}`} className="inline-flex items-center gap-1 font-bold hover:text-[#DC0000]">
                  <Phone className="h-3.5 w-3.5" />
                  {activeInquiry.mobile}
                </a>
                {activeInquiry.pincode && (
                  <span className="inline-flex items-center gap-1 font-semibold">
                    <MapPin className="h-3.5 w-3.5 text-[#DC0000]" />
                    PIN: {activeInquiry.pincode}
                  </span>
                )}
              </div>
              <p className="pt-2 border-t border-gray-100 text-gray-700 leading-relaxed">
                {activeInquiry.message}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <a
                href={`https://wa.me/91${String(activeInquiry.mobile || '').replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(
                  `Hello ${activeInquiry.name}, regarding your Lucky Chicken ${activeInquiry.subject}:`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#1E8E3E] px-4 py-2 text-xs font-bold text-[#1E8E3E] hover:bg-[#1E8E3E] hover:text-white transition-colors"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Reply on WhatsApp
              </a>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={() => handleUpdateInquiryStatus(activeInquiry._id, 'Replied')}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Mark Replied
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => handleUpdateInquiryStatus(activeInquiry._id, 'Closed')}
                >
                  Close
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-[14px] bg-[#FFF0EA] p-3 border border-[#f5d8cc]">
                <span className="block text-[26px] font-extrabold leading-none text-[#DC0000]">
                  {alerts.awaitingApprovalCount || 0}
                </span>
                <span className="text-[10px] font-bold text-gray-600 mt-1 block">
                  Corner Waiting
                </span>
              </div>
              <div className="rounded-[14px] bg-white p-3 border border-gray-200">
                <span className="block text-[26px] font-extrabold leading-none text-[#1f2937]">
                  {alerts.pendingOrdersCount}
                </span>
                <span className="text-[10px] font-bold text-gray-500 mt-1 block">
                  New Orders
                </span>
              </div>
              <div className="rounded-[14px] bg-white p-3 border border-gray-200">
                <span className="block text-[26px] font-extrabold leading-none text-[#1E8E3E]">
                  {alerts.newEnquiriesCount}
                </span>
                <span className="text-[10px] font-bold text-gray-500 mt-1 block">
                  CRM Inquiries
                </span>
              </div>
            </div>

            {alerts.latestEnquiries.length === 0 ? (
              <p className="text-sm text-center text-gray-500 py-4">
                All caught up! No unread CRM inquiries right now.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                {alerts.latestEnquiries.map((enq) => (
                  <button
                    key={enq._id}
                    type="button"
                    onClick={() => setActiveInquiry(enq)}
                    className="w-full text-left rounded-[12px] bg-white border border-gray-200 p-3.5 hover:border-[#DC0000] transition-colors cursor-pointer"
                  >
                    <div className="flex justify-between gap-2 text-xs">
                      <span className="font-bold text-[#1f2937]">
                        {enq.name} {enq.pincode ? `· PIN ${enq.pincode}` : ''}
                      </span>
                      <span className="text-[#DC0000] font-bold">{enq.subject}</span>
                    </div>
                    <p className="text-xs text-gray-500 line-clamp-1 mt-1">{enq.message}</p>
                  </button>
                ))}
              </div>
            )}

            <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-gray-100">
              <Button
                to="/admin/corner-monitor"
                size="sm"
                variant="secondary"
                onClick={() => setModalOpen(false)}
              >
                Corner Live Feed
              </Button>
              <Button
                to="/admin/orders"
                size="sm"
                onClick={() => setModalOpen(false)}
              >
                All Orders
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
