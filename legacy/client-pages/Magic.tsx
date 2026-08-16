import { useEffect, useState } from 'react';
import { Sparkles, RefreshCw } from 'lucide-react';
import { useSite, useReasons, useGenerateReason, useMoodReply, useCreateMood, useMoods, sortNewest } from '@/hooks/useApi';
import { Reveal } from '@/components/Reveal';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { moodHues, useAppStore } from '@/stores/useAppStore';

const MOODS = [
  { value: 'happy', label: 'Happy', emoji: 'glad' },
  { value: 'missing', label: 'Missing you', emoji: 'gentle' },
  { value: 'tired', label: 'Tired', emoji: 'warm' },
  { value: 'sad', label: 'A little low', emoji: 'soft' },
  { value: 'grateful', label: 'Grateful', emoji: 'full' }
];

function ReasonMachine() {
  const { data: site } = useSite();
  const { data: reasons } = useReasons();
  const generate = useGenerateReason();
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
    const res = await generate.mutateAsync();
    setReason(res.text);
  };

  return (
    <Card className="glass border-transparent text-center">
      <CardContent className="flex flex-col items-center gap-6 px-8 py-12">
        <Sparkles className="h-7 w-7 text-aurora-rose" />
        <div className="min-h-32 flex items-center justify-center">
          {generate.isPending ? (
            <Skeleton className="h-20 w-full max-w-lg" />
          ) : (
            <p className="mx-auto max-w-xl font-serif text-2xl italic leading-relaxed text-aurora-champagne">
              {reason}
            </p>
          )}
        </div>
        <Button variant="aurora" size="lg" onClick={next} disabled={generate.isPending} className="rounded-full">
          <RefreshCw className={`h-4 w-4 ${generate.isPending ? 'animate-spin' : ''}`} />
          {site?.reasons.buttonLabel ?? 'one more reason'}
        </Button>
      </CardContent>
    </Card>
  );
}

function MoodTracker() {
  const { data: moods } = useMoods();
  const reply = useMoodReply();
  const create = useCreateMood();
  const setMood = useAppStore((s) => s.setMood);

  const [mood, setLocalMood] = useState('happy');
  const [note, setNote] = useState('');
  const [replyText, setReplyText] = useState('');
  const [error, setError] = useState('');

  const history = sortNewest(moods);

  const submit = async () => {
    setError('');
    setReplyText('');
    setMood(mood as never);
    try {
      const [replyRes] = await Promise.all([
        reply.mutateAsync({ mood, note }),
        create.mutateAsync({ mood, note: note.trim() })
      ]);
      setReplyText(replyRes.text);
      setNote('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'could not save that mood.');
    }
  };

  return (
    <Card className="glass border-transparent">
      <CardContent className="flex flex-col gap-5 px-8 py-10">
        <div>
          <h3 className="font-script text-3xl text-aurora-champagne">how are you feeling, mehuu?</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            tell me, and the page will glow in your mood. the sky changes colour for you.
          </p>
        </div>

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
          <Button onClick={submit} disabled={reply.isPending || create.isPending} className="rounded-full">
            let it glow
          </Button>
        </div>

        <Textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="anything you want to say about it (optional)"
          rows={3}
        />

        {error && <p className="text-sm text-destructive">{error}</p>}

        {replyText && (
          <div className="rounded-xl border border-aurora-rose/25 bg-aurora-rose/8 p-5">
            <p className="text-sm uppercase tracking-[0.25em] text-aurora-rose">and i would say...</p>
            <p className="mt-2 font-serif text-lg italic text-foreground/90">{replyText}</p>
          </div>
        )}

        {history.length > 0 && (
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
      </CardContent>
    </Card>
  );
}

export default function Magic() {
  const { data: site } = useSite();
  const hue = moodHues[useAppStore((s) => s.mood)].rose;

  return (
    <div className="mx-auto max-w-3xl px-5 pt-40">
      <Reveal className="text-center">
        <p className="eyebrow mb-4">{site?.magic.eyebrow}</p>
        <h1 className="script-title mb-5">{site?.magic.title}</h1>
        <p className="mx-auto max-w-xl font-serif italic text-muted-foreground">{site?.magic.subtitle}</p>
      </Reveal>

      <div className="mt-14 space-y-14">
        <Reveal>
          <div className="mb-4 text-center text-xs uppercase tracking-[0.35em]" style={{ color: hue }}>
            {site?.reasons.title}
          </div>
          <p className="mb-8 text-center text-sm text-muted-foreground">{site?.reasons.desc}</p>
          <ReasonMachine />
        </Reveal>

        <Reveal>
          <MoodTracker />
        </Reveal>
      </div>
    </div>
  );
}
