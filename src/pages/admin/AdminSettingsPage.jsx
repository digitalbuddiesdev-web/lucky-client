import React, { useEffect, useState } from 'react';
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
        <p className="eyebrow-label text-[#ed7328]">Business Configuration</p>
        <h2 className="font-display text-[42px] text-[#234386] leading-none mt-1">
          Contact Info, Payments & Enquiries
        </h2>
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

      {/* Customer Enquiries */}
      <div className="rounded-[8px] bg-white p-6 border border-black/10 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-[28px] text-[#234386]">Delivery Inquiries & Messages</h3>
          <span className="font-nav text-[10px] tracking-[0.14em] text-[#ed7328]">
            {enquiries.filter((e) => e.status === 'New').length} New
          </span>
        </div>
        {enquiries.length === 0 ? (
          <p className="text-sm text-black/55">No customer enquiries yet.</p>
        ) : (
          <div className="space-y-3">
            {enquiries.map((enq) => (
              <div key={enq._id} className="rounded-[8px] bg-[#fbf9f6] p-4 border border-black/10 text-xs space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-[#234386]">
                    {enq.name} · {enq.mobile}
                    {enq.pincode ? ` · PIN ${enq.pincode}` : ''} ({enq.subject})
                  </span>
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
                            prev.map((item) => (item._id === enq._id ? { ...item, status } : item))
                          );
                          showToast(`Inquiry marked as ${status}.`);
                        } catch (err) {
                          showToast(err.message, 'error');
                        }
                      }}
                      className="rounded-[6px] border border-black/20 bg-white px-2 py-1 text-[11px] font-medium text-[#234386]"
                    >
                      <option value="New">New</option>
                      <option value="Replied">Replied</option>
                      <option value="Closed">Closed</option>
                    </select>
                  </div>
                </div>
                <p className="text-black/75 leading-relaxed">{enq.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
