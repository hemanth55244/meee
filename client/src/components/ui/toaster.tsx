import { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { useToastStore, type ToastItem, type ToastKind } from '@/stores/useToastStore';
import { cn } from '@/lib/utils';

const STYLES: Record<ToastKind, { icon: typeof CheckCircle2; bar: string; iconColor: string }> = {
  success: { icon: CheckCircle2, bar: 'bg-emerald-400', iconColor: 'text-emerald-300' },
  error: { icon: AlertCircle, bar: 'bg-rose-400', iconColor: 'text-rose-300' },
  info: { icon: Info, bar: 'bg-aurora-mauve', iconColor: 'text-aurora-mauve' }
};

function ToastCard({ toast }: { toast: ToastItem }) {
  const [leaving, setLeaving] = useState(false);
  const dismiss = useToastStore((s) => s.dismiss);

  useEffect(() => {
    const t = setTimeout(() => setLeaving(true), 2800);
    return () => clearTimeout(t);
  }, []);

  const { icon: Icon, bar, iconColor } = STYLES[toast.kind];

  return (
    <div
      role="status"
      className={cn(
        'pointer-events-auto relative w-full overflow-hidden rounded-xl border border-white/10 bg-card/95 text-card-foreground shadow-2xl shadow-black/50 backdrop-blur-md',
        leaving ? 'animate-toast-out' : 'animate-toast-in'
      )}
      onClick={() => dismiss(toast.id)}
    >
      <div className="flex items-start gap-3 px-4 py-3">
        <span className={cn('mt-0.5 shrink-0', iconColor)}>
          <Icon className="h-5 w-5" />
        </span>
        <p className="text-sm font-medium leading-snug">{toast.message}</p>
      </div>
      <div className={cn('h-1 w-full opacity-80', bar)} />
    </div>
  );
}

export function Toaster() {
  const toasts = useToastStore((s) => s.toasts);
  if (toasts.length === 0) return null;
  return (
    <div className="pointer-events-none fixed bottom-24 left-1/2 z-[60] flex w-full max-w-sm -translate-x-1/2 flex-col gap-2 px-4 lg:bottom-8 lg:left-auto lg:right-6 lg:translate-x-0 lg:max-w-sm">
      {toasts.map((t) => (
        <ToastCard key={t.id} toast={t} />
      ))}
    </div>
  );
}
