import { useMemo } from 'react';
import { Star } from 'lucide-react';
import type { Memory } from '@/lib/api';
import { cn } from '@/lib/utils';

// Constellation map: memories become stars positioned on a 100x100 sky
// (x/y come from the API). Stars are real <button>s so they're keyboard
// accessible; connecting lines are drawn beneath them in SVG.

interface ConstellationMapProps {
  memories: Memory[];
  onSelect: (memory: Memory) => void;
  className?: string;
}

export function ConstellationMap({ memories, onSelect, className }: ConstellationMapProps) {
  const lines = useMemo(() => {
    const sorted = [...memories].sort((a, b) => a.position - b.position);
    const segments: Array<[Memory, Memory]> = [];
    for (let i = 0; i < sorted.length - 1; i++) {
      segments.push([sorted[i], sorted[i + 1]]);
    }
    return segments;
  }, [memories]);

  return (
    <div
      className={cn(
        'relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-[#13112a] via-[#0c0a1f] to-[#080614] shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_24px_60px_rgba(0,0,0,0.4)] sm:aspect-[16/9]',
        className
      )}
    >
      {/* faint starfield backdrop */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            'radial-gradient(1.5px 1.5px at 20% 30%, rgba(255,255,255,0.5), transparent),' +
            'radial-gradient(1px 1px at 70% 15%, rgba(255,255,255,0.4), transparent),' +
            'radial-gradient(1.5px 1.5px at 85% 60%, rgba(255,255,255,0.35), transparent),' +
            'radial-gradient(1px 1px at 40% 80%, rgba(255,255,255,0.4), transparent),' +
            'radial-gradient(1.5px 1.5px at 10% 70%, rgba(255,255,255,0.35), transparent)'
        }}
      />

      <svg
        aria-hidden
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        {lines.map(([a, b], i) => (
          <line
            key={i}
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="0.35"
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>

      {/* stars */}
      {memories.map((m) => {
        const isGlow = m.glow;
        return (
          <button
            key={m._id}
            type="button"
            onClick={() => onSelect(m)}
            aria-label={`Open memory: ${m.title}`}
            title={m.title}
            style={{ left: `${m.x}%`, top: `${m.y}%` }}
            className={cn(
              'group absolute -translate-x-1/2 -translate-y-1/2 rounded-full',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-[#0c0a1f]',
              isGlow ? 'star-twinkle' : 'transition-transform duration-300 hover:scale-125'
            )}
          >
            <Star
              className={cn(
                'transition-colors',
                isGlow
                  ? 'h-8 w-8 fill-aurora-rose text-aurora-rose drop-shadow-[0_0_10px_rgba(255,94,138,0.9)]'
                  : 'h-5 w-5 text-white/80 drop-shadow-[0_0_6px_rgba(255,255,255,0.35)] group-hover:text-aurora-champagne'
              )}
            />
            <span
              className={cn(
                'absolute left-1/2 top-full mt-1.5 -translate-x-1/2 whitespace-nowrap rounded-full px-2.5 py-1 text-xs',
                'bg-background/90 text-foreground opacity-0 shadow-lg backdrop-blur transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100'
              )}
            >
              {m.title}
            </span>
          </button>
        );
      })}
    </div>
  );
}
