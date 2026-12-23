import React, { useState } from 'react';
import {
  ChefHat,
  Building2,
  PartyPopper,
  Scale,
  Calendar,
  MapPin,
  Send,
  Phone,
  MessageCircle,
  CheckCircle2,
  Truck,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { PREP_STYLE_OPTIONS } from '../lib/constants';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { useToast } from '../components/ui/Toast';
import { Button } from '../components/ui/Button';

const BULK_TYPES = [
  'Party / Function',
  'Hotel / Restaurant',
  'Wedding / Catering',
  'Dhaba / Cloud Kitchen',
  'Regular Wholesale Supply',
];

const BULK_ITEMS = [
  'Cockerel (Live Bird)',
  'Hyderabadi (Live Bird)',
  'Layer (Live Bird)',
  'Broiler (Live Bird)',
  'Parent (Live Bird)',
  'Broiler Dressed',
  'Boneless',
  'Leg',
  'Wings',
  'Lollipop',
  'Layer Chicken Dressed',
];

const QUICK_QTY = ['10 KG', '20 KG', '35 KG', '50 KG', '100+ KG'];

export function BulkOrderPage() {
  const { user } = useAuth();
  const { settings } = useStore();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: user?.name || '',
    mobile: user?.mobile || '',
    email: user?.email || '',
    orderType: 'Party / Function',
    businessOrEvent: '',
    quantityKg: '20 KG',
    prepStyle: 'Chamdi nikal ke ( Without Skin)',
    requiredDate: '',
    pincode: '',
    area: '',
    notes: '',
  });
  const [selectedItems, setSelectedItems] = useState(['Broiler Dressed']);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const toggleItem = (item) => {
    setSelectedItems((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const whatsappUrl = `https://wa.me/${String(settings.whatsapp || '').replace(/\D/g, '')}?text=${encodeURIComponent(
    `Hello Lucky Chicken! I want to book a Bulk Chicken Order (${form.orderType}, approx. ${form.quantityKg}).`
  )}`;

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
    if (selectedItems.length === 0) {
      showToast('Please select at least one chicken category or cut.', 'error');
      return;
    }

    const structuredMessage = [
      `Order For: ${form.orderType}`,
      form.businessOrEvent ? `Hotel / Event: ${form.businessOrEvent}` : null,
      `Items: ${selectedItems.join(', ')}`,
      `Preparation Style: ${form.prepStyle}`,
      `Quantity: ${form.quantityKg}`,
      form.requiredDate ? `Required Date: ${form.requiredDate}` : null,
      form.area ? `Delivery Area: ${form.area}` : null,
      form.notes ? `Notes: ${form.notes}` : null,
    ]
      .filter(Boolean)
      .join(' | ');

    setSubmitting(true);
    try {
      await apiRequest('/api/enquiries', {
        method: 'POST',
        body: {
          name: form.name,
          mobile: digits,
          email: form.email,
          pincode: form.pincode.trim(),
          subject: 'Bulk / Party Order',
          message: structuredMessage,
        },
      });
      setSubmitted(true);
      showToast('Bulk order inquiry sent! Our team will call you shortly with wholesale rates.');
    } catch (err) {
      showToast(err.message || 'Unable to submit bulk inquiry. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white min-h-screen pb-16">
      {/* Warm Peach Header */}
      <section className="bg-peach-dots border-b border-[#f5d8cc] py-8 sm:py-11">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#f5cfc0] px-3 py-1 text-[11px] font-extrabold text-[#DC0000]">
              <ChefHat className="h-3.5 w-3.5" />
              Party · Hotel · Restaurant · Catering
            </span>
            <h1 className="font-display-hero text-[30px] sm:text-[42px] font-extrabold text-[#1f2937] leading-tight">
              Bulk Chicken <span className="text-[#DC0000]">Order Inquiry</span>
            </h1>
            <p className="text-[14px] text-gray-600">
              Book fresh Live Bird or Dressed Meat in bulk for weddings, parties, hotels, and daily
              restaurant supply at special wholesale per-KG rates.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="rounded-[16px] bg-white border border-[#f5d8cc] px-4 py-3 flex items-center gap-2.5 shadow-xs">
              <Building2 className="h-5 w-5 text-[#DC0000]" />
              <div>
                <p className="text-[12px] font-extrabold text-[#1f2937]">Hotels &amp; Caterers</p>
                <p className="text-[11px] text-gray-500">Daily fresh supply</p>
              </div>
            </div>
            <div className="rounded-[16px] bg-white border border-[#f5d8cc] px-4 py-3 flex items-center gap-2.5 shadow-xs">
              <PartyPopper className="h-5 w-5 text-[#1E8E3E]" />
              <div>
                <p className="text-[12px] font-extrabold text-[#1f2937]">Party &amp; Events</p>
                <p className="text-[11px] text-gray-500">10 KG to 500+ KG</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-9">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Bulk Inquiry Form */}
          <div className="lg:col-span-8">
            {submitted ? (
              <div className="rounded-[22px] bg-[#FFF0EA] border border-[#f5d8cc] p-8 sm:p-10 text-center space-y-4">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white text-[#1E8E3E] shadow-sm">
                  <CheckCircle2 className="h-9 w-9" />
                </div>
                <h2 className="text-[24px] font-extrabold text-[#1f2937]">
                  Bulk Order Inquiry Received!
                </h2>
                <p className="text-[14px] text-gray-600 max-w-md mx-auto">
                  Thank you, <strong>{form.name}</strong>. Our wholesale team has received your
                  request for <strong>{form.quantityKg}</strong> ({form.orderType}) and will call
                  you on <strong>{form.mobile}</strong> shortly.
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <Button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setForm((prev) => ({ ...prev, businessOrEvent: '', notes: '' }));
                    }}
                  >
                    Submit Another Inquiry
                  </Button>
                  <Button href={whatsappUrl} target="_blank" rel="noreferrer" variant="secondary">
                    <MessageCircle className="h-4 w-4" />
                    Chat on WhatsApp
                  </Button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="rounded-[22px] bg-white border border-gray-200 p-6 sm:p-8 shadow-[0_6px_24px_rgba(0,0,0,0.05)] space-y-6"
              >
                <div>
                  <h2 className="text-[20px] font-extrabold text-[#1f2937]">
                    Book Your Bulk Requirement
                  </h2>
                  <p className="text-[12.5px] text-gray-500 mt-0.5">
                    Fill in the details below and get a quick callback with today&rsquo;s wholesale rate.
                  </p>
                </div>

                {/* 1. Order Type Pills */}
                <div>
                  <label className="block text-[12px] font-extrabold text-[#1f2937] mb-2">
                    Booking For *
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {BULK_TYPES.map((type) => {
                      const active = form.orderType === type;
                      return (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setForm({ ...form, orderType: type })}
                          className={`rounded-full px-4 py-1.5 text-[12px] font-bold border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#DC0000] border-[#DC0000] text-white'
                              : 'bg-white border-gray-200 text-gray-700 hover:border-[#EE3E42]'
                          }`}
                        >
                          {type}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Contact Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[12px] font-bold text-[#1f2937] mb-1.5">
                      Your Name *
                    </label>
                    <input
                      required
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Full name"
                      className="editorial-input"
                    />
                  </div>

                  <div>
                    <label className="block text-[12px] font-bold text-[#1f2937] mb-1.5">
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
                      placeholder="10-digit mobile number"
                      className="editorial-input"
                    />
                  </div>

                  <div>
                    <label className="block text-[12px] font-bold text-[#1f2937] mb-1.5">
                      Hotel / Restaurant / Event Name (Optional)
                    </label>
                    <input
                      type="text"
                      value={form.businessOrEvent}
                      onChange={(e) => setForm({ ...form, businessOrEvent: e.target.value })}
                      placeholder="e.g. Royal Palace Hotel / Wedding"
                      className="editorial-input"
                    />
                  </div>

                  <div>
                    <label className="block text-[12px] font-bold text-[#1f2937] mb-1.5">
                      Required Date *
                    </label>
                    <div className="relative">
                      <Calendar className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        required
                        type="date"
                        value={form.requiredDate}
                        onChange={(e) => setForm({ ...form, requiredDate: e.target.value })}
                        className="editorial-input pl-10"
                      />
                    </div>
                  </div>
                </div>

                {/* 3. Select Chicken Categories / Cuts */}
                <div>
                  <label className="block text-[12px] font-extrabold text-[#1f2937] mb-2">
                    Select Required Chicken Items *
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {BULK_ITEMS.map((item) => {
                      const active = selectedItems.includes(item);
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => toggleItem(item)}
                          className={`rounded-full px-3.5 py-1.5 text-[12px] font-bold border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#FFF0EA] border-[#DC0000] text-[#DC0000]'
                              : 'bg-white border-gray-200 text-gray-700 hover:border-[#EE3E42]'
                          }`}
                        >
                          {active ? '✓ ' : '+ '}
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 4. Preparation Style + Quantity */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[12px] font-extrabold text-[#1f2937] mb-2">
                      Preparation Option *
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {[...PREP_STYLE_OPTIONS, 'Mixed / Custom'].map((opt) => {
                        const active = form.prepStyle === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setForm({ ...form, prepStyle: opt })}
                            className={`rounded-full px-3 py-1.5 text-[12px] font-bold border transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#DC0000] border-[#DC0000] text-white'
                                : 'bg-white border-gray-200 text-gray-700 hover:border-[#EE3E42]'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[12px] font-extrabold text-[#1f2937] mb-2">
                      Estimated Quantity (KG) *
                    </label>
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {QUICK_QTY.map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => setForm({ ...form, quantityKg: q })}
                          className={`rounded-full px-3 py-1 text-[11px] font-bold border cursor-pointer ${
                            form.quantityKg === q
                              ? 'bg-[#EE3E42] border-[#EE3E42] text-white'
                              : 'bg-[#f9fafb] border-gray-200 text-gray-700'
                          }`}
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                    <div className="relative">
                      <Scale className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        required
                        type="text"
                        value={form.quantityKg}
                        onChange={(e) => setForm({ ...form, quantityKg: e.target.value })}
                        placeholder="e.g. 25 KG"
                        className="editorial-input pl-10 !py-2 text-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* 5. Location & Notes */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[12px] font-bold text-[#1f2937] mb-1.5">
                      Delivery Area / Venue
                    </label>
                    <input
                      type="text"
                      value={form.area}
                      onChange={(e) => setForm({ ...form, area: e.target.value })}
                      placeholder="e.g. Civil Lines, Nagpur"
                      className="editorial-input"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-bold text-[#1f2937] mb-1.5">
                      PIN Code (Optional)
                    </label>
                    <div className="relative">
                      <MapPin className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={form.pincode}
                        onChange={(e) =>
                          setForm({ ...form, pincode: e.target.value.replace(/\D/g, '').slice(0, 6) })
                        }
                        placeholder="6-digit PIN"
                        className="editorial-input pl-10"
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[12px] font-bold text-[#1f2937] mb-1.5">
                      Special Cut or Delivery Instructions (Optional)
                    </label>
                    <textarea
                      rows={3}
                      value={form.notes}
                      onChange={(e) => setForm({ ...form, notes: e.target.value })}
                      placeholder="e.g. Need delivery by 7 AM, medium curry pieces, separate packing..."
                      className="editorial-input"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Button type="submit" size="lg" disabled={submitting} className="w-full sm:w-auto">
                    <Send className="h-4 w-4" />
                    {submitting ? 'Submitting Inquiry...' : 'Submit Bulk Order Inquiry'}
                  </Button>
                  <Button
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    variant="secondary"
                    size="lg"
                    className="w-full sm:w-auto"
                  >
                    <MessageCircle className="h-4 w-4" />
                    WhatsApp Bulk Desk
                  </Button>
                </div>
              </form>
            )}
          </div>

          {/* Right Info Sidebar */}
          <div className="lg:col-span-4 space-y-5">
            <div className="rounded-[22px] bg-[#FFF0EA] border border-[#f5d8cc] p-6 space-y-4">
              <h3 className="text-[18px] font-extrabold text-[#1f2937]">
                Why Book Bulk With Lucky Chicken?
              </h3>
              <ul className="space-y-3 text-[13px] text-gray-700">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4.5 w-4.5 text-[#1E8E3E] shrink-0 mt-0.5" />
                  <span>Direct wholesale rates for hotels, restaurants, and events.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4.5 w-4.5 text-[#1E8E3E] shrink-0 mt-0.5" />
                  <span>Live Bird (Cockerel, Hyderabadi, Layer, Broiler, Parent) &amp; Dressed Meat available fresh daily.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4.5 w-4.5 text-[#1E8E3E] shrink-0 mt-0.5" />
                  <span>Custom preparation: Chamdi nikal ke or Bhuna Hua Chicken.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Truck className="h-4.5 w-4.5 text-[#DC0000] shrink-0 mt-0.5" />
                  <span>Scheduled early-morning or venue delivery on time.</span>
                </li>
              </ul>
            </div>

            <div className="rounded-[22px] bg-white border border-gray-200 p-6 space-y-3 shadow-xs">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#DC0000]">
                Direct Bulk Desk
              </p>
              <p className="text-[14px] font-bold text-[#1f2937]">Need an urgent quote today?</p>
              <a
                href={`tel:${settings.phone}`}
                className="inline-flex items-center gap-2 text-[16px] font-extrabold text-[#DC0000] hover:underline"
              >
                <Phone className="h-4.5 w-4.5" />
                {settings.phone}
              </a>
              <p className="text-[12px] text-gray-500">{settings.operatingHours}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
