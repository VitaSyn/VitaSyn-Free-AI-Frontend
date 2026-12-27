import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { ToastContext, type ToastKind } from './toastContextBase';

interface ToastItem {
  id: number;
  message: string;
  kind: ToastKind;
}

const ToastCard: React.FC<{ toast: ToastItem; onDismiss: (id: number) => void }> = ({
  toast,
  onDismiss,
}) => {
  useEffect(() => {
    const timeoutId = window.setTimeout(() => onDismiss(toast.id), 4500);
    return () => window.clearTimeout(timeoutId);
  }, [onDismiss, toast.id]);

  const Icon = toast.kind === 'error'
    ? AlertCircle
    : toast.kind === 'success'
      ? CheckCircle2
      : Info;

  return (
    <div
      role={toast.kind === 'error' ? 'alert' : 'status'}
      aria-atomic="true"
      className="flex items-start gap-3 rounded-2xl border border-blue-100 bg-white p-4 text-slate-800 shadow-xl ring-1 ring-slate-900/5"
    >
      <Icon
        className={`mt-0.5 h-5 w-5 shrink-0 ${
          toast.kind === 'error' ? 'text-slate-700' : 'text-blue-700'
        }`}
      />
      <p className="min-w-0 flex-1 text-sm leading-5">{toast.message}</p>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        className="-mr-1 -mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-blue-50 hover:text-blue-700"
        aria-label="Dismiss notification"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(0);

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const notify = useCallback((message: string, kind: ToastKind = 'info') => {
    const content = message.trim();
    if (!content) return;
    const id = nextId.current++;
    setToasts((current) => [...current, { id, message: content, kind }].slice(-4));
  }, []);

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      <div
        aria-label="Notifications"
        className="pointer-events-none fixed right-3 top-3 z-[120] flex w-[calc(100%-1.5rem)] max-w-sm flex-col gap-2 sm:right-5 sm:top-5 sm:w-full"
      >
        {toasts.map((toast) => (
          <div key={toast.id} className="pointer-events-auto">
            <ToastCard toast={toast} onDismiss={dismiss} />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

