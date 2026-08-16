import { useState } from 'react';
import { Sparkles, Wand2 } from 'lucide-react';
import { useSite, useMemories } from '@/hooks/useApi';
import { useRewriteMemory } from '@/hooks/useApi';
import { Reveal } from '@/components/Reveal';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function Story() {
  const { data: site } = useSite();
  const { data: memories, isLoading } = useMemories();
  const rewrite = useRewriteMemory();

  const [selected, setSelected] = useState<string>('');
  const [result, setResult] = useState<string>('');

  const options = site?.storyGen.options ?? [];
  const sorted = memories ? [...memories].sort((a, b) => a.position - b.position) : [];

  const handleRewrite = async () => {
    if (!selected) return;
    setResult('');
    const res = await rewrite.mutateAsync(selected);
    setResult(res.text);
  };

  return (
    <div className="mx-auto max-w-3xl px-5 pt-40">
      <Reveal>
        <p className="eyebrow mb-4">{site?.story.eyebrow}</p>
        <h1 className="script-title mb-5">{site?.story.title}</h1>
        <p className="mx-auto max-w-xl text-center font-serif italic text-muted-foreground">
          {site?.story.subtitle}
        </p>
      </Reveal>

      <div className="mt-16 space-y-10">
        {isLoading &&
          Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="glass h-40 rounded-2xl" />
          ))}

        {sorted.map((m, i) => {
          const isGlow = m.glow;
          return (
            <Reveal key={m._id} delay={i * 100}>
              <div className={`relative rounded-2xl border p-8 ${isGlow ? 'border-aurora-rose/40 bg-aurora-rose/5' : 'border-white/8 bg-white/[0.03]'}`}>
                {isGlow && (
                  <Badge className="absolute -top-3 left-8 bg-aurora-rose text-background">
                    <Sparkles className="mr-1 h-3 w-3" />
                    {site?.story.glowText}
                  </Badge>
                )}
                <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">{m.date}</p>
                <h3 className="mt-2 font-script text-3xl text-aurora-champagne">{m.title}</h3>
                <p className="mt-3 font-serif italic leading-relaxed text-foreground/85">{m.text}</p>
              </div>
            </Reveal>
          );
        })}
      </div>

      <Reveal className="mt-24">
        <Card className="glass border-transparent">
          <CardContent className="flex flex-col gap-5 p-8">
            <div>
              <h2 className="font-script text-3xl text-aurora-champagne">{site?.storyGen.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{site?.storyGen.desc}</p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Select value={selected} onValueChange={setSelected}>
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder={site?.storyGen.fieldLabel ?? 'choose a memory'} />
                </SelectTrigger>
                <SelectContent>
                  {options.map((opt) => (
                    <SelectItem key={opt} value={opt}>
                      {opt}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                variant="aurora"
                onClick={handleRewrite}
                disabled={!selected || rewrite.isPending}
              >
                <Wand2 className="h-4 w-4" />
                {rewrite.isPending ? 'rewriting...' : site?.storyGen.buttonLabel}
              </Button>
            </div>

            {rewrite.isPending && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Sparkles className="h-4 w-4 animate-pulse text-aurora-rose" />
                your memory is being told again...
              </div>
            )}

            <Textarea
              value={result}
              readOnly
              rows={7}
              placeholder={site?.storyGen.placeholder}
              className="resize-none font-serif italic"
            />
          </CardContent>
        </Card>
      </Reveal>
    </div>
  );
}
