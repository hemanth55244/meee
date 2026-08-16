import { useState } from 'react';
import { Heart, Star } from 'lucide-react';
import { useSite, useMemories, useRewriteMemory } from '@/hooks/useApi';
import { Reveal } from '@/components/Reveal';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { EmptyState } from '@/components/ui/empty-state';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ConstellationMap } from '@/components/memories/ConstellationMap';
import { MemoryDialog } from '@/components/memories/MemoryDialog';
import { useToastStore } from '@/stores/useToastStore';
import type { Memory } from '@/lib/api';

function RewriteCard() {
  const { data: site } = useSite();
  const rewrite = useRewriteMemory();
  const pushToast = useToastStore((s) => s.push);
  const [selected, setSelected] = useState<string>('');
  const [result, setResult] = useState<string>('');

  const options = site?.storyGen.options ?? [];

  const handleRewrite = async () => {
    if (!selected) return;
    setResult('');
    try {
      const res = await rewrite.mutateAsync(selected);
      setResult(res.text);
    } catch {
      pushToast('error', 'the words got shy for a second \u2014 try again?');
    }
  };

  return (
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
            <Star className={rewrite.isPending ? 'h-4 w-4 animate-pulse' : 'h-4 w-4'} />
            {rewrite.isPending ? 'rewriting...' : site?.storyGen.buttonLabel}
          </Button>
        </div>

        {rewrite.isPending && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Star className="h-4 w-4 animate-pulse text-aurora-rose" />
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
  );
}

export default function Memories() {
  const { data: site } = useSite();
  const { data: memories, isLoading } = useMemories();
  const [selected, setSelected] = useState<Memory | null>(null);
  const sorted = memories ? [...memories].sort((a, b) => a.position - b.position) : [];

  return (
    <div>
      <PageHeader
        eyebrow={site?.story.eyebrow}
        title={site?.story.title ?? 'our story'}
        subtitle={site?.story.subtitle}
      />

      <p className="mb-6 text-center text-xs uppercase tracking-[0.3em] text-muted-foreground">
        {site?.story.hint ?? 'each star is a memory \u2014 tap to open it'}
      </p>

      {isLoading ? (
        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-3xl border border-white/10 bg-[#0c0a1f]">
          {Array.from({ length: 7 }).map((_, i) => (
            <Skeleton
              key={i}
              className="absolute h-6 w-6 rounded-full"
              style={{
                left: `${12 + ((i * 29) % 76)}%`,
                top: `${18 + ((i * 41) % 64)}%`
              }}
            />
          ))}
        </div>
      ) : sorted.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="no memories yet"
          description="the story starts the moment you two say so. it will live here, as stars."
        />
      ) : (
        <Reveal>
          <ConstellationMap memories={sorted} onSelect={setSelected} />
        </Reveal>
      )}

      {sorted.length > 0 && (
        <p className="mt-4 flex items-center justify-center gap-2 text-center text-sm text-muted-foreground">
          <Star className="h-4 w-4 fill-aurora-rose text-aurora-rose" />
          the bright one is the memory that glows
        </p>
      )}

      <div className="mt-20">
        <Reveal>
          <RewriteCard />
        </Reveal>
      </div>

      <MemoryDialog
        memory={selected}
        onOpenChange={(open) => !open && setSelected(null)}
        glowLabel={site?.story.glowText}
      />
    </div>
  );
}
