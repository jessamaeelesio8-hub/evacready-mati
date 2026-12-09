import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';
import { cn } from '../utils/format';

export type ToastVariant = 'success' | 'error' | 'warning' | 'info';

interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  toast: (title: string, opts?: { description?: string; variant?: ToastVariant }) => void;
  success: (title: string, description?: string) => void;
  error: (title: string, description?: string) => void;
  info: (title: string, description?: string) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

const VARIANT_STYLES: Record<ToastVariant, string> = {
  success: 'border-success/30 bg-surface text-ink',
  error: 'border-emergency/30 bg-surface text-ink',
  warning: 'border-warning/40 bg-surface text-ink',
  info: 'border-info/30 bg-surface text-ink',
};

const VARIANT_ICON = {
  success: <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />,
  error: <XCircle className="h-4 w-4 shrink-0 text-emergency" />,
  warning: <AlertTriangle className="h-4 w-4 shrink-0 text-warning" />,
  info: <Info className="h-4 w-4 shrink-0 text-info" />,
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setItems((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    (title: string, opts?: { description?: string; variant?: ToastVariant }) => {
      const id = crypto.randomUUID();
      const variant = opts?.variant ?? 'info';
      setItems((prev) => [...prev.slice(-3), { id, title, description: opts?.description, variant }]);
      window.setTimeout(() => dismiss(id), 4500);
    },
    [dismiss],
  );

  const success = useCallback((title: string, description?: string) => toast(title, { description, variant: 'success' }), [toast]);
  const error = useCallback((title: string, description?: string) => toast(title, { description, variant: 'error' }), [toast]);
  const info = useCallback((title: string, description?: string) => toast(title, { description, variant: 'info' }), [toast]);

  return (
    <ToastContext.Provider value={{ toast, success, error, info }}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed right-3 bottom-20 z-[1200] flex w-[calc(100vw-24px)] max-w-sm flex-col gap-2 md:right-5 md:bottom-5"
      >
        {items.map((item) => (
          <div
            key={item.id}
            role="status"
            className={cn(
              'pointer-events-auto flex items-start gap-2.5 rounded-card border p-3.5 shadow-[var(--shadow-pop)]',
              VARIANT_STYLES[item.variant],
            )}
          >
            <div className="mt-0.5">{VARIANT_ICON[item.variant]}</div>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold leading-5 text-ink">{item.title}</p>
              {item.description && <p className="mt-0.5 text-[12px] leading-4 text-muted">{item.description}</p>}
            </div>
            <button
              type="button"
              onClick={() => dismiss(item.id)}
              className="rounded p-0.5 text-muted hover:bg-field hover:text-ink"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
}
