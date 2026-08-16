import { useState } from 'react';
import { Inbox } from 'lucide-react';
import { useSite, useMailbox, useLeaveNote } from '@/hooks/useApi';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { EmptyState } from '@/components/ui/empty-state';
import { useToastStore } from '@/stores/useToastStore';
import { cn } from '@/lib/utils';

function timeOf(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export default function Mailbox() {
  const { data: site } = useSite();
  const { data: notes, isLoading } = useMailbox();
  const leave = useLeaveNote();
  const pushToast = useToastStore((s) => s.push);

  const [text, setText] = useState('');

  const submit = async () => {
    if (!text.trim()) return;
    try {
      await leave.mutateAsync(text.trim());
      setText('');
      pushToast('success', 'left in the mailbox for him.');
    } catch {
      pushToast('error', 'could not leave the note \u2014 try again?');
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow={site?.mailbox.eyebrow}
        title={site?.mailbox.title ?? 'a mailbox for us'}
        subtitle={site?.mailbox.subtitle}
        align="center"
      />

      <Card className="glass border-transparent">
        <CardContent className="flex flex-col gap-4 px-8 py-10">
          <div>
            <Label className="mb-1.5 block text-xs uppercase tracking-widest text-muted-foreground">
              {site?.mailbox.placeholder}
            </Label>
            <Textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={site?.mailbox.placeholder}
              rows={3}
            />
          </div>
          <Button
            onClick={submit}
            disabled={leave.isPending || !text.trim()}
            variant="aurora"
            className="rounded-full"
          >
            {leave.isPending ? 'leaving...' : site?.mailbox.buttonLabel ?? 'leave it'}
          </Button>
        </CardContent>
      </Card>

      <div className="mt-8">
        {isLoading ? (
          <div className="space-y-3">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-16 w-full rounded-xl" />
            ))}
          </div>
        ) : !notes || notes.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title="an empty mailbox"
            description="the first note is always the hardest to write. whenever you are ready."
          />
        ) : (
          <ul className="flex flex-col gap-3">
            {notes.map((note) => {
              const mine = note.from === 'mehuu';
              return (
                <li
                  key={note._id}
                  className={cn(
                    'flex',
                    mine ? 'justify-start' : 'justify-end'
                  )}
                >
                  <div
                    className={cn(
                      'max-w-[85%] rounded-2xl border px-5 py-3.5',
                      mine
                        ? 'border-aurora-rose/25 bg-aurora-rose/8'
                        : 'border-white/10 bg-white/[0.04]'
                    )}
                  >
                    <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                      {mine ? site?.mailbox.hers : site?.mailbox.yours}
                      {' \u00b7 '}
                      {timeOf(note.createdAt)}
                    </p>
                    <p className="whitespace-pre-wrap font-serif text-base italic leading-relaxed text-foreground/90">
                      {note.text}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
