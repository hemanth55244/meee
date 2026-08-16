import { useEffect, useRef, useState } from 'react';
import { Send, MessageCircleHeart } from 'lucide-react';
import { useSite, useMessages, useChatGenerate } from '@/hooks/useApi';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { cn } from '@/lib/utils';
import { useToastStore } from '@/stores/useToastStore';

export default function Chat() {
  const { data: site } = useSite();
  const { data: messages = [], isLoading } = useMessages();
  const chat = useChatGenerate();
  const pushToast = useToastStore((s) => s.push);
  const scrollRef = useRef<HTMLDivElement>(null);

  const [input, setInput] = useState('');

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, chat.isPending]);

  const send = async () => {
    const text = input.trim();
    if (!text || chat.isPending) return;
    setInput('');
    try {
      await chat.mutateAsync(text);
    } catch {
      pushToast('error', 'the answer got lost on the way \u2014 ask again?');
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="chapter four"
        title={site?.chat.title ?? 'ask me anything'}
        subtitle={site?.chat.desc}
        align="center"
        children={
          <p className="text-xs uppercase tracking-[0.3em] text-primary/60">{site?.chat.status}</p>
        }
      />

      <Card className="glass border-transparent">
        <CardContent className="flex h-[62vh] min-h-[26rem] flex-col p-4">
          <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto pr-2">
            {isLoading ? (
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className={cn('flex', i % 2 ? 'justify-end' : 'justify-start')}>
                    <Skeleton className="h-10 w-40 rounded-2xl rounded-bl-sm" />
                  </div>
                ))}
              </div>
            ) : messages.length === 0 ? (
              <div className="flex h-full items-center justify-center">
                <EmptyState
                  icon={MessageCircleHeart}
                  title="no conversation yet"
                  description="say hi \u2014 this tiny me is listening."
                />
              </div>
            ) : (
              messages.map((m) => (
                <div
                  key={m._id}
                  className={cn('msg-in flex', m.role === 'user' ? 'justify-end' : 'justify-start')}
                >
                  <div
                    className={cn(
                      'max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed',
                      m.role === 'user'
                        ? 'rounded-br-sm bg-primary/20 text-foreground'
                        : 'rounded-bl-sm border border-white/10 bg-white/[0.04] text-foreground/90'
                    )}
                  >
                    {m.content}
                  </div>
                </div>
              ))
            )}
            {chat.isPending && (
              <div className="flex justify-start">
                <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-white/10 bg-white/[0.04] px-4 py-3">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-aurora-rose" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-aurora-mauve [animation-delay:120ms]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-aurora-blue [animation-delay:240ms]" />
                </div>
              </div>
            )}
          </div>

          <div className="mt-3 flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && send()}
              placeholder={site?.chat.placeholder}
              className="flex-1 rounded-full bg-white/5"
            />
            <Button
              onClick={send}
              disabled={!input.trim() || chat.isPending}
              className="rounded-full"
            >
              <Send className={chat.isPending ? 'h-4 w-4 animate-pulse' : 'h-4 w-4'} />
            </Button>
          </div>

          <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
            <MessageCircleHeart className="h-3.5 w-3.5 text-aurora-rose" />
            replies are written fresh, one at a time, just for you
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
