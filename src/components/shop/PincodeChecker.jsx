import React, { useState } from 'react';
import { MapPin, CheckCircle2, AlertCircle, Truck, Send } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { useStore } from '../../context/StoreContext';
import { Button } from '../ui/Button';
import { DeliveryInquiryModal } from './DeliveryInquiryModal';

export function PincodeChecker({ compact = false }) {
  const { savedPincode, updatePincode } = useStore();
  const [pincode, setPincode] = useState(savedPincode || '');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [inquiryOpen, setInquiryOpen] = useState(false);

  const handleCheck = async (e) => {
    e.preventDefault();
    const cleaned = pincode.replace(/\D/g, '').slice(0, 6);
    if (cleaned.length !== 6) {
      setResult({ serviceable: false, message: 'Please enter a valid 6-digit PIN code.' });
      return;
    }
    setLoading(true);
    try {
      const data = await apiRequest(`/api/delivery/check?pincode=${cleaned}`);
      setResult(data);
      if (data.serviceable) updatePincode(cleaned);
    } catch (err) {
      setResult({ serviceable: false, message: err.message });
    } finally {
      setLoading(false);
    }
  };

  const canRequestArea = result && !result.serviceable && /^[0-9]{6}$/.test(result.pincode || '');

  return (
    <div
      className={
        compact
          ? ''
          : 'rounded-[8px] bg-white p-6 sm:p-8 shadow-[-14px_10px_49px_0px_rgba(0,0,0,0.09)]'
      }
    >
      {!compact && (
        <div className="mb-4">
          <p className="eyebrow-label text-[#ed7328] flex items-center gap-2">
            <Truck className="h-4 w-4" />
            Doorstep Delivery Check
          </p>
          <h3 className="font-display text-[32px] text-[#234386] mt-1">
            Do We Deliver to Your Area?
          </h3>
        </div>
      )}

      <form onSubmit={handleCheck} className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#234386]/60" />
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={pincode}
            onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="Enter 6-digit PIN code (e.g. 440012)"
            className="editorial-input pl-10"
          />
        </div>
        <Button type="submit" size="sm" disabled={loading} className="sm:px-7 py-3.5">
          {loading ? 'Checking...' : 'Check Availability'}
        </Button>
      </form>

      {result && (
        <div
          className={`mt-3 rounded-[8px] px-4 py-3 text-sm ${
            result.serviceable
              ? 'bg-[#a2d3a6]/25 text-[#234386] border border-[#a2d3a6]'
              : 'bg-[#ed7328]/10 text-[#000000] border border-[#ed7328]/40'
          }`}
        >
          <div className="flex items-start gap-2.5">
            {result.serviceable ? (
              <CheckCircle2 className="h-4.5 w-4.5 text-[#234386] shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="h-4.5 w-4.5 text-[#ed7328] shrink-0 mt-0.5" />
            )}
            <div className="flex-1">
              <span>{result.message}</span>
              {canRequestArea && (
                <div className="mt-2.5">
                  <button
                    type="button"
                    onClick={() => setInquiryOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-[32px] bg-[#234386] px-4 py-1.5 font-nav text-[10px] font-medium tracking-[0.14em] text-white hover:bg-[#1a3369] transition-colors cursor-pointer"
                  >
                    <Send className="h-3 w-3" />
                    Request Delivery in {result.pincode}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <DeliveryInquiryModal
        open={inquiryOpen}
        onClose={() => setInquiryOpen(false)}
        defaultPincode={result?.pincode || pincode}
        defaultSubject="Delivery Area Request"
      />
    </div>
  );
}
