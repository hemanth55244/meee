import { Sparkles } from 'lucide-react';
import type { Memory } from '@/lib/api';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog';

interface MemoryDialogProps {
  memory: Memory | null;
  onOpenChange: (open: boolean) => void;
  glowLabel?: string;
}

// Full story for a selected memory star. Radix Dialog handles focus
// trapping, Escape-to-close, and aria roles.
export function MemoryDialog({ memory, onOpenChange, glowLabel }: MemoryDialogProps) {
  return (
    <Dialog open={Boolean(memory)} onOpenChange={(o) => !o && onOpenChange(false)}>
      <DialogContent className="max-w-2xl border-white/10 bg-card/95 backdrop-blur-2xl">
        {memory && (
          <>
            <DialogHeader>
              <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
                {memory.date}
              </p>
              <DialogTitle className="font-script text-4xl text-aurora-champagne">
                {memory.title}
              </DialogTitle>
              <DialogDescription asChild>
                <span className="sr-only">
                  Story of {memory.title}, dated {memory.date}
                </span>
              </DialogDescription>
            </DialogHeader>

            {memory.imageUrl && (
              <img
                src={memory.imageUrl}
                alt={memory.title}
                className="max-h-64 w-full rounded-xl object-cover"
              />
            )}

            <p className="font-serif text-lg italic leading-relaxed text-foreground/90">
              {memory.text}
            </p>

            {memory.glow && (
              <p className="flex items-center gap-2 text-sm font-semibold text-aurora-rose">
                <Sparkles className="h-4 w-4" />
                {memory.glowText || glowLabel || 'a little glow'}
              </p>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
