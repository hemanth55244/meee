import { Mailbox } from 'lucide-react';
import { useSite, useLetters, sortNewest } from '@/hooks/useApi';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/empty-state';

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
}

export default function Letters() {
  const { data: site } = useSite();
  const { data: letters, isLoading } = useLetters();

  const sorted = sortNewest(letters);

  return (
    <div>
      <PageHeader
        eyebrow={site?.letters.eyebrow}
        title={site?.letters.title ?? 'sealed letters'}
        subtitle={site?.letters.subtitle}
        align="center"
      />

      {isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2">
          {[0, 1, 2].map((i) => (
            <Card key={i} className="glass border-transparent">
              <CardContent className="p-6">
                <Skeleton className="mb-3 h-6 w-40 rounded-full" />
                <Skeleton className="h-16 w-full rounded-xl" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : sorted.length === 0 ? (
        <EmptyState
          icon={Mailbox}
          title="no letters yet"
          description="some words are worth waiting for. one will show up here, sealed until its day comes."
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          {sorted.map((letter) => (
            <Card key={letter._id} className="glass border-transparent">
              <CardContent className="flex h-full flex-col gap-4 p-6">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-script text-3xl text-aurora-champagne">{letter.title}</h3>
                  <Badge
                    className={
                      letter.unlocked
                        ? 'border-aurora-rose/30 bg-aurora-rose/10 text-aurora-rose'
                        : 'border-white/10 bg-white/5 text-muted-foreground'
                    }
                  >
                    {letter.unlocked ? site?.letters.unlocked : site?.letters.locked}
                  </Badge>
                </div>

                <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">
                  {letter.unlocked
                    ? `readable since ${formatDate(letter.unlockDate)}`
                    : `sealed until ${formatDate(letter.unlockDate)}`}
                </p>

                {letter.unlocked ? (
                  <p className="whitespace-pre-wrap font-serif text-lg italic leading-relaxed text-foreground/90">
                    {letter.body}
                  </p>
                ) : (
                  <div className="rounded-xl border border-white/10 bg-white/[0.03] px-5 py-10 text-center">
                    <p className="font-script text-2xl text-muted-foreground/70">{'\u2766'}</p>
                    <p className="mt-2 text-sm text-muted-foreground">
                      this one is still waiting for the right moment.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
