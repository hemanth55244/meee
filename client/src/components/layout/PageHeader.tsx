import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  align = 'left',
  children
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
  children?: ReactNode;
}) {
  return (
    <div
      className={cn(
        'mb-10 flex flex-col gap-1.5',
        align === 'center' && 'items-center text-center'
      )}
    >
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h1 className={cn('script-title', align === 'left' ? 'text-left' : '')}>{title}</h1>
      {subtitle && (
        <p className="max-w-xl font-serif italic text-muted-foreground">{subtitle}</p>
      )}
      {children && <div className="mt-2">{children}</div>}
    </div>
  );
}
