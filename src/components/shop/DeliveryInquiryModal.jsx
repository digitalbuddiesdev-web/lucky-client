import React, { useEffect, useState } from 'react';
import { Send, MapPin } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../ui/Toast';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';

const INQUIRY_TYPES = [
  'Delivery Area Request',
  'Bulk / Party Order',
  'Custom Cut Request',
  'Order Enquiry',
];

export function DeliveryInquiryModal({
  open,
  onClose,
  defaultPincode = '',
  defaultSubject = 'Delivery Area Request',
}) {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: '',
    mobile: '',
    email: '',
    pincode: defaultPincode || '',
    subject: defaultSubject,
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setForm((prev) => ({
        name: prev.name || user?.name || '',
        mobile: prev.mobile || user?.mobile || '',
        email: prev.email || user?.email || '',
        pincode: defaultPincode || prev.pincode || '',
        subject: defaultSubject || prev.subject || 'Delivery Area Request',
        message:
          defaultPincode && !prev.message
            ? `Please start fresh chicken doorstep delivery in PIN code ${defaultPincode}.`
            : prev.message,
      }));
    }
  }, [open, defaultPincode, defaultSubject, user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const digits = form.mobile.replace(/\D/g, '');
    if (digits.length !== 10) {
      showToast('Please enter a valid 10-digit mobile number.', 'error');
      return;
    }
    if (form.pincode && !/^[0-9]{6}$/.test(form.pincode.trim())) {
      showToast('PIN code must be 6 digits.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest('/api/enquiries', {
        method: 'POST',
        body: { ...form, mobile: digits },
      });
      showToast(res.message, 'success', {
        title: 'Inquiry Received',
      });
      setForm({
        name: user?.name || '',
        mobile: user?.mobile || '',
        email: user?.email || '',
        pincode: '',
        subject: defaultSubject,
        message: '',
      });
      onClose?.();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      eyebrow="Delivery & Support"
      title="New Delivery Inquiry"
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-xs leading-relaxed text-black/65">
          Request doorstep delivery in your PIN code, ask about bulk or party orders, or tell us
          your preferred chicken cut. Our team reviews every inquiry right away.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-medium text-[#234386] mb-1">Full Name *</label>
            <input
              required
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="editorial-input !py-2.5 text-sm"
              placeholder="Your name"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#234386] mb-1">
              Mobile Number *
            </label>
            <input
              required
              type="tel"
              maxLength={10}
              value={form.mobile}
              onChange={(e) =>
                setForm({ ...form, mobile: e.target.value.replace(/\D/g, '').slice(0, 10) })
              }
              className="editorial-input !py-2.5 text-sm"
              placeholder="10-digit mobile"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#234386] mb-1">
              PIN Code {form.subject === 'Delivery Area Request' ? '*' : '(Optional)'}
            </label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#234386]/50" />
              <input
                required={form.subject === 'Delivery Area Request'}
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={form.pincode}
                onChange={(e) =>
                  setForm({ ...form, pincode: e.target.value.replace(/\D/g, '').slice(0, 6) })
                }
                className="editorial-input pl-9 !py-2.5 text-sm"
                placeholder="e.g. 440012"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#234386] mb-1">Inquiry Type</label>
            <select
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              className="editorial-input !py-2.5 text-sm"
            >
              {INQUIRY_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#234386] mb-1">
              Email (Optional)
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="editorial-input !py-2.5 text-sm"
              placeholder="you@example.com"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#234386] mb-1">Message *</label>
            <textarea
              required
              rows={3}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="editorial-input text-sm"
              placeholder="Tell us your area, preferred cut, or delivery request..."
            />
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-3 pt-2 border-t border-black/10">
          <Button type="button" variant="outlineIndigo" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" size="sm" disabled={submitting}>
            <Send className="h-3.5 w-3.5" />
            {submitting ? 'Sending...' : 'Send Inquiry'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
