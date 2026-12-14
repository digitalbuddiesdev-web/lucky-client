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
        className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div
        className={`relative z-10 w-full ${widths[size] || widths.md} max-h-[90vh] overflow-y-auto rounded-[8px] bg-[#fbf9f6] border border-black/10 shadow-[-14px_18px_54px_0px_rgba(0,0,0,0.2)]`}
      >
        {(title || eyebrow) && (
          <div className="flex items-start justify-between gap-4 border-b border-black/10 bg-white px-6 py-4 rounded-t-[8px]">
            <div>
              {eyebrow && (
                <p className="eyebrow-label text-[#ed7328] !text-[10px] mb-0.5">{eyebrow}</p>
              )}
              {title && (
                <h2 className="font-display text-[30px] leading-none text-[#234386]">{title}</h2>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-black/10 text-black/60 hover:border-[#234386] hover:text-[#234386] transition-colors cursor-pointer"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>
        )}
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
