import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LockKeyhole, Heart, Unlock } from 'lucide-react';
import { useSite } from '@/hooks/useApi';
import { Reveal } from '@/components/Reveal';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { secretStore, api } from '@/lib/api';
import { useAppStore } from '@/stores/useAppStore';

export default function Secret() {
  const { data: site } = useSite();
  const unlocked = useAppStore((s) => s.unlocked);
  const unlock = useAppStore((s) => s.unlock);

  const [code, setCode] = useState(secretStore.get());
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');
  const [revealed, setRevealed] = useState(false);

  const verify = async () => {
    setError('');
    setChecking(true);
    secretStore.set(code.trim());
    try {
      await api.verifySecret();
      unlock();
      setRevealed(true);
    } catch {
      setError('that\u2019s not quite it.');
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    if (unlocked && !revealed) setRevealed(true);
  }, [unlocked, revealed]);

  if (!unlocked && !revealed) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-5">
        <Reveal className="w-full text-center">
          <LockKeyhole className="mx-auto mb-6 h-10 w-10 text-aurora-mauve" />
          <h1 className="script-title mb-4 text-4xl">a secret page</h1>
          <p className="mb-8 font-serif italic text-muted-foreground">
            only for the one who knows the word.
          </p>
          <Card className="glass border-transparent">
            <CardContent className="flex flex-col gap-4 p-6">
              <div>
                <Label className="mb-1.5 block text-xs uppercase tracking-widest text-muted-foreground">
                  secret code
                </Label>
                <Input
                  type="password"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && verify()}
                  placeholder="..."
                />
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
              <Button variant="aurora" onClick={verify} disabled={checking || !code.trim()} className="rounded-full">
                <Unlock className="h-4 w-4" />
                {checking ? 'unlocking...' : 'open'}
              </Button>
            </CardContent>
          </Card>
        </Reveal>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-5">
      <Reveal className="text-center">
        <p className="eyebrow mb-4">{site?.finale.eyebrow}</p>
        <h1 className="script-title mb-8">{site?.finale.line}</h1>
        <p className="font-serif text-xl italic leading-relaxed text-foreground/90">
          you found it. this is the part of the internet that is only ever yours.
        </p>
      </Reveal>

      <Reveal delay={150} className="mt-12">
        <Card className="glass border-transparent text-center">
          <CardContent className="flex flex-col items-center gap-5 px-8 py-16">
            <Heart className="h-8 w-8 text-aurora-rose" />
            <p className="font-script text-4xl text-aurora-champagne">{site?.finale.reboot}</p>
            <p className="max-w-md text-sm text-muted-foreground">
              one page down, a whole universe of them to go. every version of me in every life will find you.
            </p>
            <Link to="/app">
              <Button variant="outline" className="rounded-full border-primary/40 text-primary">
                back to the beginning
              </Button>
            </Link>
            <div className="mt-4">
              <Link
                to="/app/admin"
                className="rounded text-xs uppercase tracking-[0.4em] text-muted-foreground/50 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                the editor
              </Link>
            </div>
          </CardContent>
        </Card>
      </Reveal>
    </div>
  );
}
