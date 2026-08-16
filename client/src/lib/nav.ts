import {
  Home,
  Heart,
  Images,
  MessageCircleHeart,
  Sparkles,
  Moon,
  Feather,
  Languages,
  Mailbox,
  Inbox,
  BookOpenText,
  Disc3,
  Flame,
  Gift
} from 'lucide-react';

// Single source of truth for every section route. Used by the sidebar,
// mobile drawer, and any "section" cards. Labels + icons, never icons alone.
export const NAV_SECTIONS = [
  { to: '/app', label: 'Home', icon: Home, end: true },
  { to: '/app/memories', label: 'Memories', icon: Heart, end: false },
  { to: '/app/photos', label: 'Photo Vault', icon: Images, end: false },
  { to: '/app/chat', label: 'Ask Us Anything', icon: MessageCircleHeart, end: false },
  { to: '/app/letters', label: 'Sealed Letters', icon: Mailbox, end: false },
  { to: '/app/mailbox', label: 'Mailbox', icon: Inbox, end: false },
  { to: '/app/reasons', label: 'Reasons', icon: Sparkles, end: false },
  { to: '/app/mood', label: 'Mood', icon: Moon, end: false },
  { to: '/app/dictionary', label: 'Our Language', icon: BookOpenText, end: false },
  { to: '/app/wheel', label: 'Date Wheel', icon: Disc3, end: false },
  { to: '/app/streak', label: 'Our Streak', icon: Flame, end: false },
  { to: '/app/compliment', label: 'Compliment Jar', icon: Gift, end: false },
  { to: '/app/poem', label: 'Poem', icon: Feather, end: false },
  { to: '/app/translate', label: 'Translate', icon: Languages, end: false }
] as const;
