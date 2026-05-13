'use client';

import { useEffect } from 'react';
import { CheckCircle, XCircle, Clock, X } from 'lucide-react';

export interface ToastData {
  id: string;
  type: 'success' | 'error' | 'pending';
  message: string;
  txHash?: string;
  duration?: number;
}

interface ToastProps {
  toast: ToastData;
  onDismiss: (id: string) => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(toast.id), toast.duration ?? 6000);
    return () => clearTimeout(timer);
  }, [toast, onDismiss]);

  const icons = {
    success: <CheckCircle size={16} />,
    error: <XCircle size={16} />,
    pending: <Clock size={16} className="animate-spin" />,
  };

  return (
    <div className={`toast toast-${toast.type}`}>
      <div className="flex items-start gap-3">
        <span className="mt-0.5">{icons[toast.type]}</span>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-xs uppercase tracking-wider mb-1">
            {toast.type === 'success' ? 'Success' : toast.type === 'error' ? 'Error' : 'Pending'}
          </p>
          <p className="text-xs opacity-80 break-words">{toast.message}</p>
          {toast.txHash && (
            <a
              href={`https://testnet.arcscan.app/tx/${toast.txHash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs underline mt-1 block opacity-70 hover:opacity-100 truncate"
            >
              View on ArcScan →
            </a>
          )}
        </div>
        <button onClick={() => onDismiss(toast.id)} className="opacity-50 hover:opacity-100 ml-1">
          <X size={14} />
        </button>
      </div>
    </div>
  );
}

interface ToastContainerProps {
  toasts: ToastData[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3">
      {toasts.map((t) => (
        <Toast key={t.id} toast={t} onDismiss={onDismiss} />
      ))}
    </div>
  );
}
