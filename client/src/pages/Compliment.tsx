import { useState } from 'react';
import { Gift, Sparkles } from 'lucide-react';
import { useSite, useStreak, useCompliment } from '@/hooks/useApi';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/empty-state';
import { useToastStore } from '@/stores/useToastStore';

export default function Compliment() {
  const { data: site } = useSite();
  const { data: streak } = useStreak();
  const { data: compliment, isLoading, refetch, isFetching } = useCompliment();
  const pushToast = useToastStore((s) => s.push);

  const [shown, setShown] = useState(false);

  const open = async () => {
    try {
      await refetch();
      setShown(true);
    } catch {
      pushToast('error', 'the jar would not open \u2014 try again?');
    }
  };

  const remaining = compliment ? Math.max(0, compliment.nextAt) : streak?.jarNeeded ?? 0;

  return (
    <div>
      <PageHeader
        eyebrow={site?.compliments.eyebrow ?? 'a small ritual'}
        title={site?.compliments.title ?? 'the compliment jar'}
        subtitle={site?.compliments.desc}
        align="center"
      />

      {isLoading ? (
        <div className="mx-auto max-w-md">
          <Card className="glass border-transparent">
            <CardContent className="p-10">
              <Skeleton className="mb-4 h-24 w-24 rounded-full" />
              <Skeleton className="h-6 w-40 rounded-full" />
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="mx-auto max-w-md">
          <Card className="glass border-transparent">
            <CardContent className="flex flex-col items-center gap-6 p-10 text-center">
              <div className="flex h-24 w-24 items-center justify-center rounded-full border border-aurora-champagne/25 bg-aurora-champagne/10">
                <Gift className="h-10 w-10 text-aurora-champagne" />
              </div>

              {!shown ? (
                <Button onClick={open} disabled={isFetching} variant="aurora" className="rounded-full">
                  <Sparkles className="h-4 w-4" />
                  {isFetching ? 'reaching in...' : site?.compliments.openLabel ?? 'reach into the jar'}
                </Button>
              ) : (
                <EmptyState
                  icon={Sparkles}
                  title={compliment?.fresh ? site?.compliments.fresh ?? 'a brand new one, just for you' : 'a little reminder'}
                  description={compliment?.text}
                />
              )}

              {!shown && (
                <div className="flex items-center gap-2">
                  <Badge className="border-white/10 bg-white/5 text-muted-foreground">
                    {remaining} {site?.compliments.nextLabel ?? 'visits until a brand new one'}
                  </Badge>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
