import React from 'react';
import { ChevronDown } from 'lucide-react';

export function ScrollIndicator({ targetId = 'promise' }) {
  const handleScroll = () => {
    const el = document.getElementById(targetId);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <button
      type="button"
      onClick={handleScroll}
      aria-label="Scroll down"
      className="group inline-flex h-12 w-12 items-center justify-center rounded-full border-[1.5px] border-[#234386] text-[#234386] transition-transform hover:translate-y-1 cursor-pointer"
    >
      <ChevronDown className="h-5 w-5" strokeWidth={1.6} />
    </button>
  );
}
