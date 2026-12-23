import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export function Modal({
  open,
  onClose,
  title,
  eyebrow,
  size = 'md',
  children,
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const widths = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-[2px] animate-fade-in"
        onClick={onClose}
      />
      <div
        className={`relative z-10 w-full ${widths[size] || widths.md} max-h-[90vh] overflow-y-auto rounded-[12px] bg-white border border-gray-200 shadow-2xl animate-scale-in`}
      >
        {(title || eyebrow) && (
          <div className="flex items-start justify-between gap-3 border-b border-gray-100 bg-white px-4 sm:px-6 py-4 rounded-t-[12px]">
            <div className="min-w-0">
              {eyebrow && (
                <p className="eyebrow-label text-[#DC0000] !text-[10px] mb-0.5">{eyebrow}</p>
              )}
              {title && (
                <h2 className="font-display text-[22px] sm:text-[26px] leading-tight text-[#1f2937]">
                  {title}
                </h2>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="inline-flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full border border-gray-200 text-gray-500 hover:border-[#DC0000] hover:text-[#DC0000] transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
        <div className="p-4 sm:p-6">{children}</div>
      </div>
    </div>
  );
}
