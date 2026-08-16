import { useState } from 'react';
import { BookOpenText } from 'lucide-react';
import { useSite, useTerms, useCreateTerm, sortNewest } from '@/hooks/useApi';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { EmptyState } from '@/components/ui/empty-state';
import { useToastStore } from '@/stores/useToastStore';

export default function Dictionary() {
  const { data: site } = useSite();
  const { data: terms, isLoading } = useTerms();
  const create = useCreateTerm();
  const pushToast = useToastStore((s) => s.push);

  const [term, setTerm] = useState('');
  const [meaning, setMeaning] = useState('');

  const sorted = sortNewest(terms);

  const submit = async () => {
    if (!term.trim() || !meaning.trim()) return;
    try {
      await create.mutateAsync({ term: term.trim(), roughMeaning: meaning.trim() });
      setTerm('');
      setMeaning('');
      pushToast('success', 'added to our dictionary.');
    } catch {
      pushToast('error', 'could not add that word \u2014 try again?');
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow={site?.dictionary.eyebrow}
        title={site?.dictionary.title ?? 'our language'}
        subtitle={site?.dictionary.subtitle}
        align="center"
      />

      <Card className="glass border-transparent">
        <CardContent className="flex flex-col gap-4 px-8 py-10">
          <div>
            <Label className="mb-1.5 block text-xs uppercase tracking-widest text-muted-foreground">
              {site?.dictionary.termLabel}
            </Label>
            <Input
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder={site?.dictionary.termPlaceholder}
            />
          </div>
          <div>
            <Label className="mb-1.5 block text-xs uppercase tracking-widest text-muted-foreground">
              {site?.dictionary.meaningLabel}
            </Label>
            <Textarea
              value={meaning}
              onChange={(e) => setMeaning(e.target.value)}
              placeholder={site?.dictionary.meaningPlaceholder}
              rows={2}
            />
          </div>
          <Button
            onClick={submit}
            disabled={create.isPending || !term.trim() || !meaning.trim()}
            variant="aurora"
            className="rounded-full"
          >
            {create.isPending ? 'defining...' : site?.dictionary.buttonLabel ?? 'define it'}
          </Button>
        </CardContent>
      </Card>

      <div className="mt-8">
        {isLoading ? (
          <div className="space-y-3">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-24 w-full rounded-xl" />
            ))}
          </div>
        ) : sorted.length === 0 ? (
          <EmptyState
            icon={BookOpenText}
            title="an empty dictionary"
            description="every couple has words only they understand. start the first entry."
          />
        ) : (
          <ul className="flex flex-col gap-3">
            {sorted.map((entry) => (
              <li key={entry._id}>
                <Card className="glass border-transparent">
                  <CardContent className="flex flex-col gap-2 px-6 py-5">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="font-script text-3xl text-aurora-champagne">{entry.term}</h3>
                      <span className="text-xs uppercase tracking-[0.25em] text-muted-foreground">
                        {entry.roughMeaning}
                      </span>
                    </div>
                    {entry.aiDefinition && (
                      <p className="font-serif text-base italic leading-relaxed text-foreground/90">
                        {entry.aiDefinition}
                      </p>
                    )}
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
