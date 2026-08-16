import { create } from 'zustand';

// Entry-gate state. Deliberately NOT persisted: the server keeps the
// unlock cookie (HttpOnly), and on reload we re-verify it via
// /api/unlock/verify. The token only ever lives in memory here.
interface EntryState {
  token: string | null;
  unlocked: boolean;
  setUnlocked: (token: string | null) => void;
  clear: () => void;
}

export const useEntryStore = create<EntryState>((set) => ({
  token: null,
  unlocked: false,
  setUnlocked: (token) => set({ token, unlocked: true }),
  clear: () => set({ token: null, unlocked: false })
}));
