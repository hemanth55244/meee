import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Client-only state that does not belong on the server:
// the chosen "mood" (aurora color drift) and whether the user has
// unlocked the secret/hidden layer of the site.
export type Mood = 'rose' | 'mauve' | 'blue' | 'champagne';

interface AppState {
  mood: Mood;
  unlocked: boolean;
  setMood: (mood: Mood) => void;
  unlock: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      mood: 'rose',
      unlocked: false,
      setMood: (mood) => set({ mood }),
      unlock: () => set({ unlocked: true })
    }),
    {
      name: 'mehuu.prefs',
      partialize: (s) => ({ mood: s.mood, unlocked: s.unlocked })
    }
  )
);

export const moodHues: Record<Mood, { rose: string; blue: string; champagne: string }> = {
  rose: { rose: '#ff9ec4', blue: '#8ec5ff', champagne: '#ffd9a0' },
  mauve: { rose: '#c8a2ff', blue: '#8ec5ff', champagne: '#ffd9a0' },
  blue: { rose: '#ff9ec4', blue: '#9fd8ff', champagne: '#c9d8ff' },
  champagne: { rose: '#ffd9a0', blue: '#8ec5ff', champagne: '#fff3d6' }
};
