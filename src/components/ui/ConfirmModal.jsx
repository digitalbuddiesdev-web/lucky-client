import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Modal } from './Modal';
import { Button } from './Button';

export function ConfirmModal({
  open,
  onClose,
  onConfirm,
  title = 'Please Confirm',
  message = 'Are you sure you want to continue?',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  loading = false,
}) {
  return (
    <Modal open={open} onClose={onClose} title={title} eyebrow="Confirm Action" size="sm">
      <div className="space-y-5">
        <div className="flex items-start gap-3 rounded-[8px] bg-[#ed7328]/10 border border-[#ed7328]/35 p-4 text-sm text-black/80">
          <AlertTriangle className="h-5 w-5 text-[#ed7328] shrink-0 mt-0.5" />
          <p className="leading-relaxed">{message}</p>
        </div>

        <div className="flex flex-wrap justify-end gap-3">
          <Button type="button" variant="outlineIndigo" size="sm" onClick={onClose} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button type="button" size="sm" onClick={onConfirm} disabled={loading}>
            {loading ? 'Processing...' : confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
