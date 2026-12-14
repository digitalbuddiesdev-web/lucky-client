import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

export function ErrorBanner({ message, onRetry, className = '' }) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className={`flex flex-wrap items-center justify-between gap-3 rounded-[8px] border border-[#ed7328]/45 bg-[#ed7328]/10 px-4 py-3.5 text-sm text-black ${className}`}
    >
      <div className="flex items-start gap-2.5 flex-1 min-w-[200px]">
        <AlertCircle className="h-4.5 w-4.5 text-[#ed7328] shrink-0 mt-0.5" />
        <span className="leading-snug">{message}</span>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 rounded-[32px] border border-[#ed7328] bg-white px-3.5 py-1.5 font-nav text-[10px] font-medium tracking-[0.14em] text-[#ed7328] hover:bg-[#ed7328] hover:text-white transition-colors cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </button>
      )}
    </div>
  );
}
