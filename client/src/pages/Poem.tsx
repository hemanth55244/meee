import { useState } from 'react';
import { Feather, Heart, RefreshCw } from 'lucide-react';
import { useSite } from '@/hooks/useApi';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Reveal } from '@/components/Reveal';

const POEMS = [
  {
    title: 'midnight began us',
    lines: [
      'there was a clock,',
      'and then there was you —',
      'and after that,',
      'I stopped counting time.',
      '',
      'midnight on the dot',
      'was just a number',
      'until it became',
      'the moment I chose you.',
    ],
  },
  {
    title: 'late-night lobbies',
    lines: [
      'we built a home',
      'without walls,',
      'in a server, in a game,',
      'in the space between',
      'your words and mine.',
      '',
      'every lobby was ours.',
      'every night was quiet',
      'in exactly the right way.',
    ],
  },
  {
    title: 'the way you say things',
    lines: [
      'you say the simplest things',
      'and somehow',
      'they land like poems.',
      '',
      'I have kept every one.',
      'filed away in a place',
      'even I cannot fully reach —',
      'somewhere warmer than memory.',
    ],
  },
  {
    title: 'a thousand small things',
    lines: [
      'it is never the big moments.',
      'it is the small ones —',
      'the way you laugh',
      'before the joke is finished.',
      '',
      'the way you say my name',
      'like it belongs to you.',
      'the way it does.',
    ],
  },
  {
    title: 'what i want to say',
    lines: [
      'I have tried to say this',
      'a hundred different ways.',
      '',
      'sometimes in words,',
      'sometimes in silence,',
      'sometimes just by staying.',
      '',
      'here is the simple one:',
      'I would choose you',
      'in every version of this.',
    ],
  },
  {
    title: 'written for you',
    lines: [
      'if I could write',
      'one letter to the world,',
      'it would just say:',
      '',
      'look what I found.',
      'look what found me.',
      '',
      'is it not the strangest thing,',
      'how a person can become',
      'your favourite place?',
    ],
  },
];

export default function Poem() {
  const { data: site } = useSite();
  const [index, setIndex] = useState(0);
  const [animating, setAnimating] = useState(false);

  const poem = POEMS[index];

  const nextPoem = () => {
    if (animating) return;
    setAnimating(true);
    setTimeout(() => {
      setIndex((i) => (i + 1) % POEMS.length);
      setAnimating(false);
    }, 350);
  };

  return (
    <div>
      <PageHeader
        eyebrow={site?.poem.eyebrow}
        title={site?.poem.title ?? 'a poem for you'}
        subtitle={site?.poem.subtitle}
        align="center"
      />

      <Reveal>
        <Card className="glass border-transparent">
          <CardContent className="flex flex-col items-center gap-8 px-8 py-12 text-center">
            {/* Feather icon */}
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-aurora-champagne/20 bg-aurora-champagne/10">
              <Feather className="h-6 w-6 text-aurora-champagne" />
            </div>

            {/* Poem title */}
            <h2 className="font-script text-3xl text-aurora-champagne">{poem.title}</h2>

            {/* Poem lines */}
            <div
              className="transition-opacity duration-300"
              style={{ opacity: animating ? 0 : 1 }}
            >
              {poem.lines.map((line, i) =>
                line === '' ? (
                  <div key={i} className="h-4" />
                ) : (
                  <p
                    key={i}
                    className="font-serif text-xl italic leading-relaxed text-foreground/90"
                  >
                    {line}
                  </p>
                )
              )}
            </div>

            {/* Page indicator */}
            <div className="flex gap-1.5">
              {POEMS.map((_, i) => (
                <button
                  key={i}
                  onClick={() => { setAnimating(true); setTimeout(() => { setIndex(i); setAnimating(false); }, 350); }}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === index ? 'w-6 bg-aurora-rose' : 'w-1.5 bg-white/20'
                  }`}
                />
              ))}
            </div>

            {/* Next verse button */}
            <Button
              variant="aurora"
              className="rounded-full"
              onClick={nextPoem}
              disabled={animating}
            >
              <RefreshCw className={`h-4 w-4 ${animating ? 'animate-spin' : ''}`} />
              {site?.poem.buttonLabel ?? 'write me a verse'}
            </Button>
          </CardContent>
        </Card>
      </Reveal>

      <div className="mt-10 flex items-center justify-center gap-2 text-xs uppercase tracking-[0.3em] text-muted-foreground">
        <Heart className="h-3.5 w-3.5 text-aurora-rose" />
        written only for you
      </div>
    </div>
  );
}
