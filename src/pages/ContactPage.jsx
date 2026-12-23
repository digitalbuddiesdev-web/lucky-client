import React, { useState } from 'react';
import { Phone, Mail, MapPin, Clock, MessageCircle, Send } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useStore } from '../context/StoreContext';
import { useToast } from '../components/ui/Toast';
import { Button } from '../components/ui/Button';

export function ContactPage() {
  const { settings } = useStore();
  const { showToast } = useToast();
  const [form, setForm] = useState({
    name: '',
    mobile: '',
    email: '',
    subject: 'Order Enquiry',
    message: '',
  });
  const [sending, setSending] = useState(false);

  const whatsappUrl = `https://wa.me/${String(settings.whatsapp || '').replace(/\D/g, '')}?text=${encodeURIComponent(
    'Hello Lucky Chicken! I would like to enquire about fresh chicken delivery.'
  )}`;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await apiRequest('/api/enquiries', { method: 'POST', body: form });
      showToast(res.message);
      setForm({ name: '', mobile: '', email: '', subject: 'Order Enquiry', message: '' });
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-[#fbf9f6] paper-grain py-12 sm:py-16">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="max-w-2xl">
          <p className="eyebrow-label text-[#ed7328]">Customer Support</p>
          <h1 className="font-display text-[32px] sm:text-[48px] text-[#1f2937] leading-tight mt-1">
            Contact Lucky Chicken
          </h1>
          <p className="font-script text-[28px] text-[#234386]/80 mt-2">
            Bulk orders, custom cuts, or delivery questions — we are happy to help.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Contact Details + Map */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-[8px] bg-white p-6 border border-black/10 space-y-4">
              {[
                { icon: Phone, label: 'Phone', value: settings.phone, href: `tel:${settings.phone}` },
                { icon: Mail, label: 'Email', value: settings.email, href: `mailto:${settings.email}` },
                { icon: MapPin, label: 'Address', value: settings.address },
                { icon: Clock, label: 'Operating Hours', value: settings.operatingHours },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#fbf9f6] border border-[#234386]/15 text-[#234386]">
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                    <div>
                      <p className="font-nav text-[10px] tracking-[0.16em] text-[#ed7328]">
                        {item.label}
                      </p>
                      {item.href ? (
                        <a href={item.href} className="text-sm font-medium text-[#234386] hover:underline">
                          {item.value}
                        </a>
                      ) : (
                        <p className="text-sm text-black/80">{item.value}</p>
                      )}
                    </div>
                  </div>
                );
              })}

              <Button
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                variant="secondary"
                className="w-full mt-2"
                size="md"
              >
                <MessageCircle className="h-4 w-4" />
                Chat on WhatsApp
              </Button>
            </div>

            {settings.mapsEmbedUrl && (
              <div className="overflow-hidden rounded-[8px] border border-black/10 bg-white h-64">
                <iframe
                  title="Lucky Chicken Location"
                  src={settings.mapsEmbedUrl}
                  className="w-full h-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            )}
          </div>

          {/* Enquiry Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="rounded-[8px] bg-white p-7 sm:p-9 border border-black/10 shadow-[-14px_10px_49px_0px_rgba(0,0,0,0.07)] space-y-5"
            >
              <h2 className="font-display text-[32px] text-[#234386]">Send an Enquiry</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#234386] mb-1.5">
                    Your Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="editorial-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#234386] mb-1.5">
                    Mobile Number *
                  </label>
                  <input
                    required
                    type="tel"
                    value={form.mobile}
                    onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                    className="editorial-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#234386] mb-1.5">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="editorial-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#234386] mb-1.5">Subject</label>
                  <select
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    className="editorial-input"
                  >
                    <option>Order Enquiry</option>
                    <option>Bulk / Party Order</option>
                    <option>Delivery Area Request</option>
                    <option>Feedback / Support</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#234386] mb-1.5">
                    Message *
                  </label>
                  <textarea
                    required
                    rows={5}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Tell us how we can help..."
                    className="editorial-input"
                  />
                </div>
              </div>
              <Button type="submit" size="lg" disabled={sending} className="w-full sm:w-auto">
                <Send className="h-4 w-4" />
                {sending ? 'Sending...' : 'Send Message'}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
