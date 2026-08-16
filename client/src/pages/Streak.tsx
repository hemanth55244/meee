import { useEffect } from 'react';
import { Flame, CalendarCheck } from 'lucide-react';
import { useSite, useStreak, useRecordVisit } from '@/hooks/useApi';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';

export default function Streak() {
  const { data: site } = useSite();
  const { data: streak, isLoading } = useStreak();
  const record = useRecordVisit();

  // Record this session once on mount so the server-side streak advances.
  useEffect(() => {
    record.mutate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <PageHeader
        eyebrow={site?.streak.eyebrow}
        title={site?.streak.title ?? 'our streak'}
        subtitle={site?.streak.subtitle}
        align="center"
      />

      {isLoading ? (
        <div className="mx-auto max-w-md">
          <Card className="glass border-transparent">
            <CardContent className="flex flex-col items-center gap-4 p-10">
              <Skeleton className="h-16 w-24 rounded-2xl" />
              <Skeleton className="h-4 w-40 rounded-full" />
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="mx-auto max-w-md">
          <Card className="glass border-transparent">
            <CardContent className="flex flex-col items-center gap-5 p-10 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full border border-aurora-rose/25 bg-aurora-rose/10">
                <Flame className="h-9 w-9 text-aurora-rose" />
              </div>
              <div>
                <p className="text-5xl font-bold tabular-nums text-aurora-champagne">{streak?.streak ?? 0}</p>
                <p className="mt-1 text-xs uppercase tracking-[0.3em] text-muted-foreground">
                  {site?.streak.daysLabel ?? 'day streak'}
                </p>
              </div>
              <Badge
                className={
                  streak?.visitedToday
                    ? 'border-aurora-rose/30 bg-aurora-rose/10 text-aurora-rose'
                    : 'border-white/10 bg-white/5 text-muted-foreground'
                }
              >
                <CalendarCheck className="mr-1.5 h-3.5 w-3.5" />
                {streak?.visitedToday
                  ? site?.streak.todayLabel ?? 'here today'
                  : site?.streak.notTodayLabel ?? 'come back to keep it alive'}
              </Badge>
              {streak?.lastVisit && (
                  <p className="text-xs text-muted-foreground">
                    {'last visit \u2014 '}
                    {streak.lastVisit}
                  </p>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
