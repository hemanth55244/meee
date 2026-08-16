import { Link } from 'react-router-dom';
import { ArrowDown } from 'lucide-react';
import { NAV_SECTIONS } from '@/lib/nav';
import { useSite, useMemories, useReasons } from '@/hooks/useApi';
import { Reveal } from '@/components/Reveal';
import { Card, CardContent } from '@/components/ui/card';
import { useAppStore } from '@/stores/useAppStore';
import { Button } from '@/components/ui/button';

export default function Home() {
  const { data: site } = useSite();
  const { data: memories } = useMemories();
  const { data: reasons } = useReasons();
  const unlocked = useAppStore((s) => s.unlocked);

  const glowMemory = memories?.find((m) => m.glow);
  const memoryCount = memories?.length ?? 0;
  const reasonCount = reasons?.length ?? 0;

  const cards = NAV_SECTIONS.filter((s) => s.to !== '/app').map((s) => {
    const desc = {
      '/app/memories': `${memoryCount} moments kept forever`,
      '/app/photos': 'little heartbeats, tap to keep',
      '/app/chat': 'a tiny me, built just for you',
      '/app/letters': 'words written now, meant for later',
      '/app/mailbox': 'you write to me, i write back',
      '/app/reasons': `${reasonCount} reasons and counting`,
      '/app/mood': 'tell me how you feel, the sky listens',
      '/app/dictionary': 'the words only we understand',
      '/app/wheel': 'let the wheel pick our night',
      '/app/streak': 'how many days you have come back',
      '/app/compliment': 'a fresh one, every few visits',
      '/app/poem': 'a verse for you, freshly written',
      '/app/translate': 'say it in every language of love'
    }[s.to];
    return { to: s.to, icon: s.icon, title: s.label, desc };
  });

  return (
    <div>
      <section className="flex min-h-[62vh] flex-col items-center justify-center text-center">
        <Reveal>
          <p className="eyebrow mb-6">{site?.hero.halo}</p>
        </Reveal>
        <Reveal delay={120}>
          <h1 className="script-title mb-6">{site?.hero.title}</h1>
        </Reveal>
        <Reveal delay={240}>
          <p className="mx-auto max-w-2xl font-serif text-xl italic leading-relaxed text-muted-foreground">
            {site?.hero.subtitle}
          </p>
        </Reveal>
        <Reveal delay={360}>
          <p className="mt-6 text-sm uppercase tracking-[0.35em] text-primary/70">
            {site?.hero.date}
          </p>
        </Reveal>
        <Reveal delay={480} className="mt-10">
          <Link to="/app/memories">
            <Button variant="aurora" size="lg" className="rounded-full">
              {site?.hero.cta ?? 'come inside'}
              <ArrowDown className="h-4 w-4" />
            </Button>
          </Link>
        </Reveal>
      </section>

      <section className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(({ to, icon: Icon, title, desc }, i) => (
          <Reveal key={to} delay={i * 90}>
            <Link to={to} className="block h-full">
              <Card className="glass h-full border-transparent transition-transform duration-300 hover:-translate-y-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <CardContent className="flex flex-col items-start gap-3 p-6">
                  <Icon className="h-6 w-6 text-aurora-rose" />
                  <h3 className="font-script text-3xl text-aurora-champagne">{title}</h3>
                  <p className="text-sm text-muted-foreground">{desc}</p>
                </CardContent>
              </Card>
            </Link>
          </Reveal>
        ))}
      </section>

      {glowMemory && (
        <Reveal className="mt-20">
          <Card className="glass border-transparent text-center">
            <CardContent className="px-8 py-16">
              <p className="eyebrow mb-4">{site?.story.eyebrow}</p>
              <p className="mx-auto max-w-2xl font-serif text-2xl italic leading-snug text-aurora-champagne">
                {glowMemory.glowText || glowMemory.text}
              </p>
              <p className="mt-6 text-sm uppercase tracking-[0.3em] text-muted-foreground">
                {glowMemory.date}
              </p>
            </CardContent>
          </Card>
        </Reveal>
      )}

      {unlocked && (
        <Reveal className="mt-16 text-center">
          <Link
            to="/app/secret"
            className="text-xs uppercase tracking-[0.4em] text-primary/50 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
          >
            secret page available
          </Link>
        </Reveal>
      )}
    </div>
  );
}
