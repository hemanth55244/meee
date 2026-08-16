import { Link, NavLink } from 'react-router-dom';
import { Moon, Heart, Home, Images, Sparkles, MessageCircleHeart, PenLine } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { useAppStore, type Mood } from '@/stores/useAppStore';

const links = [
  { to: '/app', label: 'Home', icon: Home, end: true },
  { to: '/app/story', label: 'Story', icon: Heart, end: false },
  { to: '/app/photos', label: 'Photos', icon: Images, end: false },
  { to: '/app/magic', label: 'Magic', icon: Sparkles, end: false },
  { to: '/app/chat', label: 'Chat', icon: MessageCircleHeart, end: false }
];

const moodLabels: Record<Mood, string> = {
  rose: 'Rose',
  mauve: 'Mauve',
  blue: 'Blue',
  champagne: 'Champagne'
};

export function Navbar() {
  const { mood, setMood } = useAppStore();

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-4 pt-4">
      <nav className="glass mx-auto flex max-w-5xl items-center justify-between gap-3 rounded-full px-4 py-2.5">
        <Link to="/app" className="flex shrink-0 items-center gap-2 text-sm font-bold tracking-wide">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/15 text-primary">
            <Heart className="h-4 w-4" />
          </span>
          <span className="hidden font-script text-2xl leading-none sm:inline">Mehuu</span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold transition-colors',
                  isActive
                    ? 'bg-primary/20 text-primary'
                    : 'text-muted-foreground hover:bg-white/5 hover:text-foreground'
                )
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Select value={mood} onValueChange={(v) => setMood(v as Mood)}>
            <SelectTrigger className="h-8 w-[9.5rem] gap-2 rounded-full border-primary/20 text-xs">
              <Moon className="h-3.5 w-3.5 text-primary" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(moodLabels) as Mood[]).map((m) => (
                <SelectItem key={m} value={m}>
                  {moodLabels[m]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <NavLink
            to="/app/magic"
            className="hidden h-8 items-center rounded-full bg-gradient-to-r from-aurora-rose via-aurora-mauve to-aurora-blue px-4 text-xs font-bold text-background shadow-lg shadow-aurora-rose/30 sm:flex"
          >
            <PenLine className="mr-1.5 h-3.5 w-3.5" />
            Little Things
          </NavLink>
        </div>
      </nav>
    </header>
  );
}
