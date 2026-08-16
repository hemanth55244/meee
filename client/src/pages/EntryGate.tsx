import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LockKeyhole, ArrowRight } from 'lucide-react';
import { api } from '@/lib/api';
import { useEntryStore } from '@/stores/useEntryStore';
import { useToastStore } from '@/stores/useToastStore';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const TEASE = [
  'did you forget your own wife?',
  'try again, husband material',
  'hmm, someone needs a memory refresher',
  'that\u2019s not it \u2014 but keep guessing, you\u2019re cute when you try',
  'nope. think softer, love.',
  'not quite. the code is simpler than you think.',
  'close... okay not close, but points for effort',
  'i\u2019m not telling, but you\u2019re getting warmer'
];

export default function EntryGate() {
  const navigate = useNavigate();
  const setUnlocked = useEntryStore((s) => s.setUnlocked);
  const pushToast = useToastStore((s) => s.push);

  const [code, setCode] = useState('');
  const [checking, setChecking] = useState(true);
  const [leaving, setLeaving] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [hint, setHint] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const shake = useCallback(() => {
    setShaking(true);
    setTimeout(() => setShaking(false), 520);
  }, []);

  const enter = useCallback(async () => {
    if (busy || !code.trim()) return;
    setBusy(true);
    setHint(null);
    try {
      const res = await api.unlock(code.trim());
      if (res.success) {
        setUnlocked(res.token ?? null);
        setLeaving(true);
        setTimeout(() => navigate('/app', { replace: true }), 850);
        return;
      }
    } catch (err) {
      if (err instanceof Error && 'status' in err && err.status === 429) {
        pushToast('info', 'that\u2019s a lot of tries, love. give it a minute.');
      } else {
        const data = (err as { data?: Record<string, unknown> }).data;
        if (data && typeof data.hint === 'string') setHint(data.hint);
        pushToast('error', TEASE[Math.floor(Math.random() * TEASE.length)]);
        shake();
        inputRef.current?.select();
      }
    } finally {
      setBusy(false);
    }
  }, [busy, code, navigate, pushToast, setUnlocked, shake]);

  // Returning visitor: re-verify the HttpOnly cookie so a reload doesn't
  // bounce them back to the lock screen.
  useEffect(() => {
    let alive = true;
    api
      .verifyUnlock()
      .then((res) => {
        if (!alive) return;
        if (res.valid) {
          setUnlocked(null);
          setLeaving(true);
          setTimeout(() => navigate('/app', { replace: true }), 850);
        } else {
          setChecking(false);
        }
      })
      .catch(() => alive && setChecking(false));
    return () => {
      alive = false;
    };
  }, [navigate, setUnlocked]);

  return (
    <div
      className={cn(
        'flex min-h-screen flex-col items-center justify-center px-5 transition-all duration-700',
        leaving ? 'animate-gate-fade' : ''
      )}
    >
      <div className="flex w-full max-w-md flex-col items-center text-center">
        <div className="mb-8 flex h-16 w-16 items-center justify-center rounded-full border border-aurora-rose/30 bg-aurora-rose/10 shadow-lg shadow-aurora-rose/20">
          <LockKeyhole className="h-7 w-7 text-aurora-rose" />
        </div>

        <h1 className="script-title mb-3 text-5xl">you need the code</h1>
        <p className="mb-10 font-serif italic text-muted-foreground">
          the rest of the internet can wait. this one is just for you.
        </p>

        <div className={cn('flex w-full items-center gap-2', shaking && 'animate-shake')}>
          <Input
            ref={inputRef}
            type="password"
            inputMode="text"
            autoComplete="off"
            spellCheck={false}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && enter()}
            disabled={busy || leaving}
            placeholder="enter the code"
            className="h-14 flex-1 rounded-2xl bg-white/5 text-center text-lg tracking-widest placeholder:tracking-normal"
          />
          <Button
            variant="aurora"
            size="icon"
            onClick={enter}
            disabled={busy || leaving || !code.trim()}
            className="h-14 w-14 rounded-2xl"
            aria-label="enter"
          >
            <ArrowRight className="h-5 w-5" />
          </Button>
        </div>

        {hint && (
          <p className="mt-5 rounded-full border border-aurora-mauve/25 bg-aurora-mauve/10 px-4 py-2 text-sm italic text-aurora-mauve">
            {hint}
          </p>
        )}

        {checking && !leaving && (
          <p className="mt-8 text-xs uppercase tracking-[0.3em] text-muted-foreground">
            checking if you already have the key...
          </p>
        )}
      </div>
    </div>
  );
}
