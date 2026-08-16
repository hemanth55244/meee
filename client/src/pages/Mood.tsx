import { useState } from 'react';
import { Moon, TrendingUp } from 'lucide-react';
import { useSite, useMoodReply, useCreateMood, useMoods, useMoodHistory, sortNewest } from '@/hooks/useApi';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/empty-state';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { moodHues, useAppStore } from '@/stores/useAppStore';
import { useToastStore } from '@/stores/useToastStore';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';

const MOODS = [
  { value: 'happy', label: 'Happy', emoji: 'glad' },
  { value: 'missing', label: 'Missing you', emoji: 'gentle' },
  { value: 'tired', label: 'Tired', emoji: 'warm' },
  { value: 'sad', label: 'A little low', emoji: 'soft' },
  { value: 'grateful', label: 'Grateful', emoji: 'full' }
];

// Each feeling tint the aurora a specific colour (valid Mood keys).
const MOOD_TO_AURORA: Record<string, import('@/stores/useAppStore').Mood> = {
  happy: 'rose',
  missing: 'mauve',
  tired: 'champagne',
  sad: 'blue',
  grateful: 'champagne'
};

const CHART_COLORS: Record<string, string> = {
  happy: '#ff9ec4',
  missing: '#c8a2ff',
  tired: '#ffd9a0',
  sad: '#8ec5ff',
  grateful: '#b7e6a5'
};

function MoodChart() {
  const { data: history, isLoading } = useMoodHistory();

  if (isLoading) {
    return <Skeleton className="h-64 w-full rounded-xl" />;
  }

  if (!history || history.length === 0) {
    return (
      <EmptyState
        icon={TrendingUp}
        title="not enough moments yet"
        description="log a few moods and a little map of your sky will grow here."
      />
    );
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={history} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <defs>
            {MOODS.map((m) => (
              <linearGradient key={m.value} id={`mood-${m.value}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={CHART_COLORS[m.value]} stopOpacity={0.6} />
                <stop offset="95%" stopColor={CHART_COLORS[m.value]} stopOpacity={0.05} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
          <XAxis
            dataKey="date"
            stroke="rgba(255,255,255,0.4)"
            tick={{ fill: 'rgba(255,255,255,0.55)', fontSize: 11 }}
            tickFormatter={(d) => d.slice(5)}
          />
          <YAxis allowDecimals={false} stroke="rgba(255,255,255,0.4)" tick={{ fill: 'rgba(255,255,255,0.55)', fontSize: 11 }} />
          <Tooltip
            contentStyle={{
              background: 'rgba(15,12,28,0.9)',
              border: '1px solid rgba(255,255,255,0.15)',
              borderRadius: 12,
              fontSize: 12
            }}
            labelStyle={{ color: 'rgba(255,255,255,0.8)', fontWeight: 700 }}
          />
          <Legend wrapperStyle={{ fontSize: 12, color: 'rgba(255,255,255,0.6)' }} />
          {MOODS.map((m) => (
            <Area
              key={m.value}
              type="monotone"
              dataKey={m.value}
              name={m.label}
              stroke={CHART_COLORS[m.value]}
              fill={`url(#mood-${m.value})`}
              strokeWidth={2}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export default function Mood() {
  const { data: site } = useSite();
  const { data: moods, isLoading } = useMoods();
  const reply = useMoodReply();
  const create = useCreateMood();
  const setMood = useAppStore((s) => s.setMood);
  const pushToast = useToastStore((s) => s.push);
  const hue = moodHues[useAppStore((s) => s.mood)].rose;

  const [mood, setLocalMood] = useState('happy');
  const [note, setNote] = useState('');
  const [replyText, setReplyText] = useState('');

  const history = sortNewest(moods);
  const busy = reply.isPending || create.isPending;

  const submit = async () => {
    setReplyText('');
    setMood(MOOD_TO_AURORA[mood] ?? 'rose');
    try {
      const [replyRes] = await Promise.all([
        reply.mutateAsync({ mood, note }),
        create.mutateAsync({ mood, note: note.trim() })
      ]);
      setReplyText(replyRes.text);
      setNote('');
      pushToast('success', 'saved \u2014 the sky is glowing in your colour now.');
    } catch {
      pushToast('error', 'could not save that mood \u2014 try again?');
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow={site?.magic.eyebrow}
        title="how are you feeling, mehuu?"
        subtitle="tell me, and the page will glow in your mood. the sky changes colour for you."
        align="center"
      />

      {isLoading ? (
        <div className="glass rounded-2xl border border-white/10 p-10">
          <Skeleton className="mb-4 h-8 w-64 rounded-full" />
          <Skeleton className="mb-4 h-10 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
        </div>
      ) : (
        <Card className="glass border-transparent">
          <CardContent className="flex flex-col gap-5 px-8 py-10">
            <div className="flex flex-col gap-3 sm:flex-row">
              <Select value={mood} onValueChange={setLocalMood}>
                <SelectTrigger className="flex-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MOODS.map((m) => (
                    <SelectItem key={m.value} value={m.value}>
                      {m.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button onClick={submit} disabled={busy} className="rounded-full">
                {busy ? 'glowing...' : 'let it glow'}
              </Button>
            </div>

            <Textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="anything you want to say about it (optional)"
              rows={3}
            />

            {replyText && (
              <div className="rounded-xl border border-aurora-rose/25 bg-aurora-rose/8 p-5">
                <p className="text-sm uppercase tracking-[0.25em]" style={{ color: hue }}>
                  and i would say...
                </p>
                <p className="mt-2 font-serif text-lg italic text-foreground/90">{replyText}</p>
              </div>
            )}

            {history.length === 0 ? (
              <div className="mt-2">
                <EmptyState
                  icon={Moon}
                  title="no moods logged yet"
                  description="the first one sets the sky's colour. go on."
                />
              </div>
            ) : (
              <div className="mt-2 flex flex-wrap gap-2">
                {history.slice(0, 6).map((entry) => {
                  const meta = MOODS.find((m) => m.value === entry.mood);
                  return (
                    <Badge key={entry._id} className="border-white/10 bg-white/5 text-muted-foreground">
                      {meta?.label ?? entry.mood}
                      {entry.note ? ` \u00b7 ${entry.note}` : ''}
                    </Badge>
                  );
                })}
              </div>
            )}

            <div className="mt-6 border-t border-white/10 pt-6">
              <div className="mb-4 flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-aurora-rose" />
                <p className="text-xs font-bold uppercase tracking-[0.25em] text-muted-foreground">
                  your sky over time
                </p>
              </div>
              <MoodChart />
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
