import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

export interface ToastData {
  id: number;
  message: string;
}

// A single cute toast: bounces in, holds ~2.5s, fades out.
export function Toast({ toast }: { toast: ToastData }) {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const hold = setTimeout(() => setLeaving(true), 2500);
    return () => clearTimeout(hold);
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'pointer-events-none rounded-full border border-aurora-rose/30 bg-card/90 px-5 py-2.5 text-sm font-semibold text-foreground shadow-xl shadow-black/40 backdrop-blur-md',
        leaving ? 'animate-toast-out' : 'animate-toast-in'
      )}
    >
      {toast.message}
    </div>
  );
}

export function ToastStack({ toasts }: { toasts: ToastData[] }) {
  return (
    <div className="pointer-events-none fixed left-1/2 top-20 z-50 flex -translate-x-1/2 flex-col items-center gap-2">
      {toasts.map((t) => (
        <Toast key={t.id} toast={t} />
      ))}
    </div>
  );
}
