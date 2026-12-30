import React, { useEffect, useState } from 'react';
import { Phone, MessageCircle } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { formatDateTime } from '../../lib/format';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../components/ui/Toast';
import { Button } from '../../components/ui/Button';
import { ErrorBanner } from '../../components/ui/ErrorBanner';

export function AdminSettingsPage() {
  const { showToast } = useToast();
  const { refreshSettings } = useStore();
  const [form, setForm] = useState(null);
  const [enquiries, setEnquiries] = useState([]);
  const [enquiryFilter, setEnquiryFilter] = useState('All');
  const [loadError, setLoadError] = useState('');

  const loadSettings = async () => {
    setLoadError('');
    try {
      const [sRes, eRes] = await Promise.all([
        apiRequest('/api/admin/settings'),
        apiRequest('/api/admin/enquiries'),
      ]);
      setForm(sRes.settings);
      setEnquiries(eRes.enquiries || []);
    } catch (err) {
      setLoadError(err.message || 'Failed to load store settings.');
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  if (loadError) return <ErrorBanner message={loadError} onRetry={loadSettings} />;
  if (!form) return <div className="text-[#234386]">Loading settings...</div>;

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/api/admin/settings', { method: 'PUT', body: form });
      await refreshSettings();
      showToast('Business settings saved.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#DC0000]">
          Shop Details
        </p>
        <h2 className="text-[26px] sm:text-[34px] font-extrabold text-[#1f2937] leading-tight mt-0.5">
          Shop Info &amp; Customer Messages
        </h2>
        <p className="text-xs sm:text-sm text-gray-500 mt-1">
          Update your phone number, WhatsApp, shop address, and reply to party or bulk messages.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-[8px] bg-white p-6 sm:p-7 border border-black/10 space-y-5"
      >
        <h3 className="font-display text-[28px] text-[#234386]">Contact & Store Details</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#234386] mb-1">Business Phone</label>
            <input
              value={form.phone || ''}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="editorial-input"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#234386] mb-1">
              WhatsApp Number (with country code)
            </label>
            <input
              value={form.whatsapp || ''}
              onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
              className="editorial-input"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#234386] mb-1">Business Email</label>
            <input
              value={form.email || ''}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="editorial-input"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#234386] mb-1">
              Operating Hours
            </label>
            <input
              value={form.operatingHours || ''}
              onChange={(e) => setForm({ ...form, operatingHours: e.target.value })}
              className="editorial-input"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#234386] mb-1">
              Business Address
            </label>
            <input
              value={form.address || ''}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="editorial-input"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#234386] mb-1">
              Google Maps Embed URL
            </label>
            <input
              value={form.mapsEmbedUrl || ''}
              onChange={(e) => setForm({ ...form, mapsEmbedUrl: e.target.value })}
              className="editorial-input"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#234386] mb-1">
              Top Announcement Banner Text
            </label>
            <input
              value={form.announcementText || ''}
              onChange={(e) => setForm({ ...form, announcementText: e.target.value })}
              className="editorial-input"
            />
          </div>
        </div>

        <h3 className="font-display text-[28px] text-[#234386] pt-4 border-t border-black/10">
          Payment Configuration
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#234386] mb-1">UPI ID</label>
            <input
              value={form.upiId || ''}
              onChange={(e) => setForm({ ...form, upiId: e.target.value })}
              className="editorial-input"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#234386] mb-1">
              UPI Display Name
            </label>
            <input
              value={form.upiDisplayName || ''}
              onChange={(e) => setForm({ ...form, upiDisplayName: e.target.value })}
              className="editorial-input"
            />
          </div>
        </div>
        <label className="inline-flex items-center gap-2 text-xs font-medium text-[#234386] cursor-pointer">
          <input
            type="checkbox"
            checked={Boolean(form.razorpayEnabled)}
            onChange={(e) => setForm({ ...form, razorpayEnabled: e.target.checked })}
            className="accent-[#234386]"
          />
          Enable Razorpay online payment gateway (requires RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET in server .env)
        </label>

        <div>
          <Button type="submit" size="md">
            Save Settings
          </Button>
        </div>
      </form>

      {/* CRM — Customer Enquiries & Bulk Orders */}
      <div className="rounded-[12px] bg-white p-5 sm:p-6 border border-black/10 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-[24px] sm:text-[28px] text-[#234386]">
              CRM: Bulk Orders &amp; Customer Enquiries
            </h3>
            <p className="text-xs text-black/55 mt-0.5">
              All Bulk / Party Orders, Delivery Area Requests, and Contact messages sync here live.
            </p>
          </div>
          <span className="rounded-full bg-[#FFF0EA] px-3 py-1 text-[11px] font-bold text-[#DC0000]">
            {enquiries.filter((e) => e.status === 'New').length} New
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {['All', 'New', 'Bulk / Party Order', 'Delivery Area Request'].map((tab) => {
            const active = enquiryFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setEnquiryFilter(tab)}
                className={`rounded-full px-3.5 py-1 text-xs font-bold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#DC0000] border-[#DC0000] text-white'
                    : 'bg-white border-gray-200 text-gray-700 hover:border-[#DC0000]'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {(() => {
          const filtered = enquiries.filter((enq) => {
            if (enquiryFilter === 'All') return true;
            if (enquiryFilter === 'New') return (enq.status || 'New') === 'New';
            return enq.subject === enquiryFilter;
          });
          if (filtered.length === 0) {
            return <p className="text-sm text-black/55 py-3">No matching customer enquiries.</p>;
          }
          return (
            <div className="space-y-3">
              {filtered.map((enq) => (
                <div
                  key={enq._id}
                  className="rounded-[12px] bg-[#fbf9f6] p-4 border border-black/10 text-xs space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-[#1f2937] text-sm">
                        {enq.name} · {enq.mobile}
                      </span>
                      {enq.pincode && (
                        <span className="rounded-full bg-white border border-gray-200 px-2 py-0.5 text-[10px] font-bold text-gray-700">
                          PIN {enq.pincode}
                        </span>
                      )}
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          enq.subject === 'Bulk / Party Order'
                            ? 'bg-[#DC0000] text-white'
                            : 'bg-[#FFF0EA] text-[#DC0000]'
                        }`}
                      >
                        {enq.subject}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-black/45">{formatDateTime(enq.createdAt)}</span>
                      <select
                        value={enq.status || 'New'}
                        onChange={async (e) => {
                          const status = e.target.value;
                          try {
                            await apiRequest(`/api/admin/enquiries/${enq._id}`, {
                              method: 'PUT',
                              body: { status },
                            });
                            setEnquiries((prev) =>
                              prev.map((item) =>
                                item._id === enq._id ? { ...item, status } : item
                              )
                            );
                            showToast(`Inquiry marked as ${status}.`);
                          } catch (err) {
                            showToast(err.message, 'error');
                          }
                        }}
                        className="rounded-[6px] border border-black/20 bg-white px-2 py-1 text-[11px] font-medium text-[#1f2937]"
                      >
                        <option value="New">New</option>
                        <option value="Replied">Replied</option>
                        <option value="Closed">Closed</option>
                      </select>
                    </div>
                  </div>
                  <p className="text-black/80 leading-relaxed">{enq.message}</p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <a
                      href={`tel:${enq.mobile}`}
                      className="inline-flex items-center gap-1 rounded-full bg-white border border-gray-200 px-3 py-1 text-[11px] font-bold text-[#1f2937] hover:border-[#DC0000] hover:text-[#DC0000]"
                    >
                      <Phone className="h-3 w-3" />
                      Call
                    </a>
                    <a
                      href={`https://wa.me/91${String(enq.mobile || '').replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(
                        `Hello ${enq.name}, thank you for contacting Lucky Chicken regarding your ${enq.subject}.`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full bg-white border border-[#1E8E3E] px-3 py-1 text-[11px] font-bold text-[#1E8E3E] hover:bg-[#1E8E3E] hover:text-white transition-colors"
                    >
                      <MessageCircle className="h-3 w-3" />
                      WhatsApp Reply
                    </a>
                  </div>
                </div>
              ))}
            </div>
          );
        })()}
      </div>
    </div>
  );
}
