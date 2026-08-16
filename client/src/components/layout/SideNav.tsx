import { useEffect, useRef, useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Heart, Menu, Moon, X, LockKeyhole } from 'lucide-react';
import { NAV_SECTIONS } from '@/lib/nav';
import { cn } from '@/lib/utils';
import { useAppStore, type Mood } from '@/stores/useAppStore';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';

const moodLabels: Record<Mood, string> = {
  rose: 'Rose',
  mauve: 'Mauve',
  blue: 'Blue',
  champagne: 'Champagne'
};

function MoodPicker({ compact }: { compact?: boolean }) {
  const { mood, setMood } = useAppStore();
  return (
    <Select value={mood} onValueChange={(v) => setMood(v as Mood)}>
      <SelectTrigger
        className={cn(
          'gap-2 rounded-full border-primary/20 text-xs',
          compact ? 'h-8 w-auto px-3' : 'h-9 w-full'
        )}
      >
        <Moon className="h-3.5 w-3.5 shrink-0 text-primary" />
        <span className="truncate">
          <SelectValue />
        </span>
      </SelectTrigger>
      <SelectContent>
        {(Object.keys(moodLabels) as Mood[]).map((m) => (
          <SelectItem key={m} value={m}>
            {moodLabels[m]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function Brand() {
  return (
    <Link to="/app" className="flex items-center gap-2.5" aria-label="for mehuu — home">
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-aurora-rose to-aurora-mauve text-background shadow-lg shadow-aurora-rose/30">
        <Heart className="h-4 w-4" />
      </span>
      <span className="font-script text-3xl leading-none text-aurora-champagne">Mehuu</span>
    </Link>
  );
}

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const unlocked = useAppStore((s) => s.unlocked);
  const sections = unlocked
    ? [...NAV_SECTIONS, { to: '/app/secret', label: 'Secret Page', icon: LockKeyhole, end: false } as const]
    : NAV_SECTIONS;

  return (
    <nav aria-label="Primary" className="flex flex-col gap-1">
      {sections.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
              isActive
                ? 'bg-gradient-to-r from-aurora-rose/25 to-aurora-mauve/20 text-foreground shadow-inner'
                : 'text-muted-foreground hover:bg-white/5 hover:text-foreground'
            )
          }
        >
          {({ isActive }) => (
            <>
              <Icon
                className={cn(
                  'h-5 w-5 shrink-0 transition-colors',
                  isActive ? 'text-aurora-rose' : 'text-muted-foreground group-hover:text-foreground'
                )}
              />
              <span>{label}</span>
              {isActive && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-aurora-rose" />}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

// Desktop: fixed left sidebar. Mobile: top bar + slide-out drawer.
export function SideNav() {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLElement>(null);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Trap focus inside the drawer while it's open.
  useEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    const focusables = () =>
      Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null);
    const first = () => focusables()[0];
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      const f = focusables();
      if (f.length === 0) return;
      if (e.shiftKey && document.activeElement === f[0]) {
        e.preventDefault();
        f[f.length - 1].focus();
      } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) {
        e.preventDefault();
        f[0].focus();
      }
    };
    dialog.addEventListener('keydown', onKeyDown);
    const timeout = window.setTimeout(() => first()?.focus(), 50);
    return () => {
      dialog.removeEventListener('keydown', onKeyDown);
      window.clearTimeout(timeout);
    };
  }, [open]);

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-white/10 bg-background/60 px-4 py-6 backdrop-blur-2xl lg:flex">
        <div className="mb-8 px-1">
          <Brand />
        </div>
        <div className="flex-1 overflow-y-auto">
          <NavList />
        </div>
        <div className="mt-6 space-y-3 border-t border-white/10 pt-4">
          <p className="px-1 text-[11px] font-bold uppercase tracking-[0.25em] text-muted-foreground">
            aurora mood
          </p>
          <MoodPicker />
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-background/60 backdrop-blur-2xl lg:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <Brand />
          <div className="flex items-center gap-2">
            <MoodPicker compact />
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              aria-expanded={open}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-foreground transition-colors hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      <div
        className={cn(
          'fixed inset-0 z-50 lg:hidden',
          open ? 'pointer-events-auto' : 'pointer-events-none'
        )}
        aria-hidden={!open}
      >
        <div
          className={cn(
            'absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300',
            open ? 'opacity-100' : 'opacity-0'
          )}
          onClick={() => setOpen(false)}
        />
        <aside
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className={cn(
            'absolute inset-y-0 left-0 flex w-72 max-w-[82vw] flex-col border-r border-white/10 bg-background/95 px-4 py-6 shadow-2xl backdrop-blur-2xl transition-[transform,visibility] duration-300',
            open ? 'translate-x-0 visible' : '-translate-x-full invisible'
          )}
        >
          <div className="mb-6 flex items-center justify-between px-1">
            <Brand />
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-foreground transition-colors hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto">
            <NavList onNavigate={() => setOpen(false)} />
          </div>
          <div className="mt-6 space-y-3 border-t border-white/10 pt-4">
            <p className="px-1 text-[11px] font-bold uppercase tracking-[0.25em] text-muted-foreground">
              aurora mood
            </p>
            <MoodPicker />
          </div>
        </aside>
      </div>
    </>
  );
}
