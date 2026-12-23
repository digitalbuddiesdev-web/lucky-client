import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

const TYPE_STYLES = {
  success: {
    border: 'border-green-200',
    icon: CheckCircle2,
    iconColor: 'text-[#1E8E3E]',
    bar: 'bg-[#1E8E3E]',
  },
  error: {
    border: 'border-[#f5cfc0]',
    icon: AlertCircle,
    iconColor: 'text-[#DC0000]',
    bar: 'bg-[#DC0000]',
  },
  warning: {
    border: 'border-amber-300',
    icon: AlertTriangle,
    iconColor: 'text-amber-600',
    bar: 'bg-amber-500',
  },
  info: {
    border: 'border-[#f5cfc0]',
    icon: Info,
    iconColor: 'text-[#DC0000]',
    bar: 'bg-[#EE3E42]',
  },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());

  const dismiss = useCallback((id) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'success', options = {}) => {
      const id = Date.now() + Math.random();
      const duration = options.duration ?? (options.action ? 7000 : 3800);
      setToasts((prev) => [
        ...prev.slice(-4),
        {
          id,
          message,
          title: options.title || '',
          type: TYPE_STYLES[type] ? type : 'success',
          action: options.action || null,
        },
      ]);
      if (duration > 0) {
        const timer = setTimeout(() => dismiss(id), duration);
        timersRef.current.set(id, timer);
      }
      return id;
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ showToast, dismiss }}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="fixed bottom-20 md:bottom-5 left-4 sm:left-5 z-[70] flex flex-col gap-2.5 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
      >
        {toasts.map((t) => {
          const style = TYPE_STYLES[t.type] || TYPE_STYLES.success;
          const Icon = style.icon;
          return (
            <div
              key={t.id}
              className={`pointer-events-auto relative overflow-hidden flex items-start gap-3 rounded-[10px] px-4 py-3.5 text-sm shadow-lg border bg-white animate-scale-in ${style.border}`}
            >
              <span className={`absolute left-0 top-0 bottom-0 w-1 ${style.bar}`} />
              <Icon className={`h-5 w-5 shrink-0 mt-0.5 ml-1 ${style.iconColor}`} />
              <div className="flex-1 min-w-0">
                {t.title && (
                  <p className="font-nav text-[10px] font-semibold tracking-[0.14em] text-[#234386] mb-0.5">
                    {t.title}
                  </p>
                )}
                <p className="leading-snug text-black/85 text-[13px]">{t.message}</p>
                {t.action && (
                  <button
                    type="button"
                    onClick={() => {
                      t.action.onClick?.();
                      dismiss(t.id);
                    }}
                    className="mt-2 inline-flex items-center rounded-[32px] bg-[#234386] px-3 py-1 font-nav text-[10px] font-medium tracking-[0.14em] text-white hover:bg-[#1a3369] transition-colors cursor-pointer"
                  >
                    {t.action.label}
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                className="text-black/40 hover:text-black cursor-pointer shrink-0"
                aria-label="Close notification"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
}
