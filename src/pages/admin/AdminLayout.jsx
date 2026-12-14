import React, { useCallback, useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Drumstick,
  Tags,
  ClipboardList,
  Truck,
  Settings,
  ArrowLeft,
  ShieldCheck,
  Bell,
  Phone,
  MapPin,
  CheckCircle2,
  MessageCircle,
  LogOut,
} from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { formatDateTime } from '../../lib/format';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/ui/Toast';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';

const NAV = [
  { to: '/admin', end: true, icon: LayoutDashboard, label: 'Overview' },
  { to: '/admin/products', icon: Drumstick, label: 'Products & Pricing' },
  { to: '/admin/categories', icon: Tags, label: 'Categories' },
  { to: '/admin/orders', icon: ClipboardList, label: 'Orders' },
  { to: '/admin/delivery', icon: Truck, label: 'Delivery & PINs' },
  { to: '/admin/settings', icon: Settings, label: 'Settings & Enquiries' },
];

export function AdminLayout() {
  const navigate = useNavigate();
  const { admin, adminLoading, isAdmin, adminLogout } = useAuth();
  const { showToast } = useToast();

  const [alerts, setAlerts] = useState({
    newEnquiriesCount: 0,
    pendingOrdersCount: 0,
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
            title: fresh.length > 1 ? `${fresh.length} New Delivery Inquiries` : 'New Delivery Inquiry',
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
      // Quietly retry on next interval if transient
    }
  }, [showToast]);

  useEffect(() => {
    if (!admin || !isAdmin) return;
    pollNotifications();
    const timer = setInterval(pollNotifications, 20000);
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
      <div className="min-h-screen flex items-center justify-center bg-[#fbf9f6] text-[#234386]">
        Checking admin permissions...
      </div>
    );
  }

  if (!admin || !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fbf9f6] px-4">
        <div className="max-w-md w-full rounded-[8px] bg-white p-8 border border-black/10 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#234386]/10 text-[#234386]">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <h1 className="font-display text-[36px] text-[#234386] leading-none">
            Admin Access Required
          </h1>
          <p className="text-sm text-black/65">
            Please sign in through the dedicated Admin Login portal to access this dashboard.
          </p>
          <div className="flex flex-col gap-2 pt-2">
            <Button to="/admin/login">Go to Admin Login</Button>
            <Button to="/" variant="outlineIndigo" size="sm">
              Return to Storefront
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fbf9f6] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-[#234386] text-white shrink-0 flex flex-col">
        <div className="p-6 border-b border-white/15 flex items-start justify-between gap-2">
          <div className="min-w-0">
            <span className="eyebrow-label text-[#ffc400] !text-[10px]">Admin Console</span>
            <h1 className="font-display text-[30px] leading-none tracking-[0.05em] mt-1">
              Lucky Chicken
            </h1>
            <p className="text-xs text-white/65 mt-1 truncate">{admin.email}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setActiveInquiry(null);
                setModalOpen(true);
              }}
              aria-label="View delivery inquiry alerts"
              className="relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
            >
              <Bell className="h-4.5 w-4.5" />
              {alerts.totalAlerts > 0 && (
                <span className="absolute -top-1 -right-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#ed7328] px-1 text-[10px] font-bold text-white">
                  {alerts.totalAlerts}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                adminLogout();
                showToast('Signed out of Admin Console.', 'info');
                navigate('/admin/login');
              }}
              aria-label="Sign out admin"
              className="lg:hidden inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#ffc400] hover:bg-white/20 transition-colors cursor-pointer"
            >
              <LogOut className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>

        <nav className="flex-1 px-4 py-3 lg:p-4 flex lg:flex-col gap-1.5 overflow-x-auto no-scrollbar">
          {NAV.map((item) => {
            const Icon = item.icon;
            const badge =
              item.to === '/admin/orders'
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
                  `flex items-center justify-between gap-2 rounded-[8px] px-3.5 py-2.5 text-sm whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-white text-[#234386] font-semibold'
                      : 'text-white/80 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {badge > 0 && (
                  <span className="rounded-full bg-[#ed7328] px-2 py-0.5 text-[10px] font-bold text-white">
                    {badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/15 hidden lg:flex flex-col gap-3">
          <button
            type="button"
            onClick={() => {
              adminLogout();
              showToast('Signed out of Admin Console.', 'info');
              navigate('/admin/login');
            }}
            className="flex items-center gap-2 text-xs font-nav tracking-[0.14em] text-[#ffc400] hover:text-white cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Sign Out Admin
          </button>
          <Link
            to="/"
            className="flex items-center gap-2 text-xs font-nav tracking-[0.14em] text-white/80 hover:text-[#ffc400]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Storefront
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-full overflow-x-hidden">
        <Outlet />
      </main>

      {/* Pop-up Modal for Delivery Inquiries & Alerts */}
      <Modal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setActiveInquiry(null);
        }}
        eyebrow="Live Notifications"
        title={activeInquiry ? 'Delivery Inquiry Details' : 'New Delivery Inquiries'}
        size="md"
      >
        {activeInquiry ? (
          <div className="space-y-4">
            <div className="rounded-[8px] bg-white border border-black/10 p-4 space-y-2 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-display text-[26px] text-[#234386] leading-none">
                  {activeInquiry.name}
                </span>
                <span className="rounded-[16px] bg-[#ffc400]/30 px-2.5 py-0.5 font-nav text-[10px] tracking-[0.14em] text-[#234386]">
                  {activeInquiry.subject}
                </span>
              </div>
              <p className="text-xs text-black/50">{formatDateTime(activeInquiry.createdAt)}</p>
              <div className="flex flex-wrap gap-4 pt-1 text-xs text-[#234386]">
                <a href={`tel:${activeInquiry.mobile}`} className="inline-flex items-center gap-1 hover:underline">
                  <Phone className="h-3.5 w-3.5" />
                  {activeInquiry.mobile}
                </a>
                {activeInquiry.pincode && (
                  <span className="inline-flex items-center gap-1 font-semibold">
                    <MapPin className="h-3.5 w-3.5 text-[#ed7328]" />
                    PIN: {activeInquiry.pincode}
                  </span>
                )}
              </div>
              <p className="pt-2 border-t border-black/8 text-black/80 leading-relaxed">
                {activeInquiry.message}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <a
                href={`https://wa.me/91${String(activeInquiry.mobile || '').replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(
                  `Hello ${activeInquiry.name}, regarding your Lucky Chicken inquiry${activeInquiry.pincode ? ` for PIN ${activeInquiry.pincode}` : ''}:`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-[32px] border border-[#ed7328] px-4 py-2 font-nav text-[10px] font-medium tracking-[0.14em] text-[#ed7328] hover:bg-[#ed7328]/10"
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
                  variant="outlineIndigo"
                  onClick={() => handleUpdateInquiryStatus(activeInquiry._id, 'Closed')}
                >
                  Close
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="rounded-[8px] bg-white p-3 border border-black/10">
                <span className="block font-display text-[32px] leading-none text-[#ed7328]">
                  {alerts.newEnquiriesCount}
                </span>
                <span className="font-nav text-[10px] tracking-[0.14em] text-black/55">
                  New Inquiries
                </span>
              </div>
              <div className="rounded-[8px] bg-white p-3 border border-black/10">
                <span className="block font-display text-[32px] leading-none text-[#234386]">
                  {alerts.pendingOrdersCount}
                </span>
                <span className="font-nav text-[10px] tracking-[0.14em] text-black/55">
                  New Orders
                </span>
              </div>
            </div>

            {alerts.latestEnquiries.length === 0 ? (
              <p className="text-sm text-center text-black/60 py-4">
                All caught up! No new delivery inquiries right now.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {alerts.latestEnquiries.map((enq) => (
                  <button
                    key={enq._id}
                    type="button"
                    onClick={() => setActiveInquiry(enq)}
                    className="w-full text-left rounded-[8px] bg-white border border-black/10 p-3.5 hover:border-[#234386] transition-colors cursor-pointer"
                  >
                    <div className="flex justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#234386]">
                        {enq.name} {enq.pincode ? `· PIN ${enq.pincode}` : ''}
                      </span>
                      <span className="text-[#ed7328] font-medium">{enq.subject}</span>
                    </div>
                    <p className="text-xs text-black/65 line-clamp-1 mt-1">{enq.message}</p>
                  </button>
                ))}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-black/10">
              <Button
                to="/admin/settings"
                size="sm"
                variant="outlineIndigo"
                onClick={() => setModalOpen(false)}
              >
                All Enquiries
              </Button>
              <Button
                to="/admin/orders"
                size="sm"
                onClick={() => setModalOpen(false)}
              >
                View Orders
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
