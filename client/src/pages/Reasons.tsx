import { useEffect, useState } from 'react';
import { Sparkles, RefreshCw } from 'lucide-react';
import { useSite, useReasons, useGenerateReason } from '@/hooks/useApi';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { useToastStore } from '@/stores/useToastStore';

export default function Reasons() {
  const { data: site } = useSite();
  const { data: reasons, isLoading } = useReasons();
  const generate = useGenerateReason();
  const pushToast = useToastStore((s) => s.push);
  const [reason, setReason] = useState('');

  useEffect(() => {
    if (!reason && reasons?.length) {
      const r = reasons[Math.floor(Math.random() * reasons.length)];
      setReason(r.text);
    }
  }, [reasons, reason]);

  const next = async () => {
    if (reasons?.length) {
      const others = reasons.filter((r) => r.text !== reason);
      if (others.length) {
        setReason(others[Math.floor(Math.random() * others.length)].text);
        return;
      }
    }
    try {
      const res = await generate.mutateAsync();
      setReason(res.text);
    } catch {
      pushToast('error', 'the reasons took a coffee break \u2014 try again?');
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow={site?.magic.eyebrow}
        title={site?.reasons.title ?? 'a thousand reasons'}
        subtitle={site?.reasons.desc}
        align="center"
      />

      {isLoading ? (
        <div className="glass rounded-2xl border border-white/10 p-10">
          <Skeleton className="mx-auto mb-6 h-7 w-7 rounded-full" />
          <Skeleton className="mx-auto mb-6 h-20 w-full max-w-lg rounded-xl" />
          <Skeleton className="mx-auto h-12 w-48 rounded-full" />
        </div>
      ) : !reasons?.length && !reason ? (
        <EmptyState
          icon={Sparkles}
          title="no reasons yet"
          description="press the button and the first one will appear \u2014 there are always more."
        />
      ) : (
        <Card className="glass border-transparent text-center">
          <CardContent className="flex flex-col items-center gap-6 px-8 py-12">
            <Sparkles className="h-7 w-7 text-aurora-rose" />
            <div className="flex min-h-32 items-center justify-center">
              {generate.isPending ? (
                <Skeleton className="h-20 w-full max-w-lg" />
              ) : (
                <p className="mx-auto max-w-xl font-serif text-2xl italic leading-relaxed text-aurora-champagne">
                  {reason}
                </p>
              )}
            </div>
            <Button
              variant="aurora"
              size="lg"
              onClick={next}
              disabled={generate.isPending}
              className="rounded-full"
            >
              <RefreshCw className={`h-4 w-4 ${generate.isPending ? 'animate-spin' : ''}`} />
              {generate.isPending ? 'thinking...' : site?.reasons.buttonLabel ?? 'one more reason'}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
