import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  api,
  type Memory,
  type Photo,
  type Reason,
  type MoodEntry,
  type ChatRecord,
  type Letter,
  type MailboxNote,
  type Term,
  type Streak,
  type Compliment,
  type MoodHistoryPoint
} from '@/lib/api';

export function useSite() {
  return useQuery({ queryKey: ['site'], queryFn: api.getSite, staleTime: Infinity });
}

export function useMemories() {
  return useQuery({ queryKey: ['memories'], queryFn: api.getMemories });
}

export function usePhotos() {
  return useQuery({ queryKey: ['photos'], queryFn: api.getPhotos });
}

export function useReasons() {
  return useQuery({ queryKey: ['reasons'], queryFn: api.getReasons });
}

export function useMoods() {
  return useQuery({ queryKey: ['moods'], queryFn: api.getMoods });
}

export function useAiStatus() {
  return useQuery({ queryKey: ['ai-status'], queryFn: api.aiStatus, staleTime: Infinity, retry: false });
}

export function useGenerateReason() {
  return useMutation({ mutationFn: api.generateReason });
}

export function useRewriteMemory() {
  return useMutation({ mutationFn: api.rewriteMemory });
}

export function useChat() {
  return useMutation({ mutationFn: api.chat });
}

// Server-owned conversation history (MongoDB), refreshed after each reply.
export function useMessages() {
  return useQuery({ queryKey: ['messages'], queryFn: api.getMessages });
}

export function useChatGenerate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (message: string) => api.chatGenerate(message),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['messages'] })
  });
}

export function useMoodReply() {
  return useMutation({ mutationFn: ({ mood, note }: { mood: string; note?: string }) => api.moodReply(mood, note) });
}

export function useCreateMood() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ mood, note }: { mood: string; note: string }) => api.createMood(mood, note),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['moods'] })
  });
}

export function useUploadPhoto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ file, caption }: { file: File; caption: string }) => api.uploadPhoto(file, caption),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['photos'] })
  });
}

// ---- time-locked letters ----
export function useLetters() {
  return useQuery({ queryKey: ['letters'], queryFn: api.getLetters });
}

// ---- reciprocal mailbox ----
export function useMailbox() {
  return useQuery({ queryKey: ['mailbox'], queryFn: api.getMailbox });
}

export function useLeaveNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (text: string) => api.leaveNote(text),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['mailbox'] })
  });
}

// ---- our language dictionary ----
export function useTerms() {
  return useQuery({ queryKey: ['terms'], queryFn: api.getTerms });
}

export function useCreateTerm() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ term, roughMeaning }: { term: string; roughMeaning: string }) =>
      api.createTerm(term, roughMeaning),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['terms'] })
  });
}

// ---- ritual tracker + compliment jar ----
export function useStreak() {
  return useQuery({ queryKey: ['streak'], queryFn: api.getStreak });
}

export function useRecordVisit() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.recordVisit(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['streak'] });
      qc.invalidateQueries({ queryKey: ['compliment'] });
    }
  });
}

export function useCompliment() {
  return useQuery({ queryKey: ['compliment'], queryFn: api.getCompliment });
}

// ---- mood journal history ----
export function useMoodHistory() {
  return useQuery({ queryKey: ['mood-history'], queryFn: api.getMoodHistory });
}

// ---- spin-the-wheel date idea ----
export function useDateIdea() {
  return useMutation({ mutationFn: (category: string) => api.dateIdea(category) });
}

// ---- admin edit mode ----
export function useAdminVerify() {
  return useQuery({ queryKey: ['admin-verify'], queryFn: api.adminVerify, retry: false });
}

export function useAdminLogin() {
  return useMutation({ mutationFn: (code: string) => api.adminLogin(code) });
}

export function useAdminCreateMemory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Memory>) => api.adminCreateMemory(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['memories'] })
  });
}

export function useAdminDeleteMemory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.adminDeleteMemory(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['memories'] })
  });
}

export function useAdminCreatePhoto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Photo>) => api.adminCreatePhoto(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['photos'] })
  });
}

export function useAdminDeletePhoto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.adminDeletePhoto(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['photos'] })
  });
}

export function useAdminCreateReason() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (text: string) => api.adminCreateReason(text),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['reasons'] })
  });
}

export function useAdminDeleteReason() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.adminDeleteReason(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['reasons'] })
  });
}

export function useAdminCreateLetter() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { title: string; body: string; unlockDate: string; position?: number }) =>
      api.adminCreateLetter(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['letters'] })
  });
}

export function useAdminDeleteLetter() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.adminDeleteLetter(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['letters'] })
  });
}

export function sortByPosition<T extends { position: number }>(items: T[] | undefined): T[] {
  return items ? [...items].sort((a, b) => a.position - b.position) : [];
}

export function sortNewest<T extends { createdAt: string }>(items: T[] | undefined): T[] {
  return items ? [...items].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)) : [];
}

export type {
  Memory,
  Photo,
  Reason,
  MoodEntry,
  ChatRecord,
  Letter,
  MailboxNote,
  Term,
  Streak,
  Compliment,
  MoodHistoryPoint
};
