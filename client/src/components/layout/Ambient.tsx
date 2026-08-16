import { useMemo } from 'react';
import { moodHues, useAppStore, type Mood } from '@/stores/useAppStore';

function Blob({
  className,
  color,
  drift
}: {
  className: string;
  color: string;
  drift: string;
}) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute rounded-full blur-[110px] opacity-40 ${className}`}
      style={{
        background: color,
        animation: `${drift} 26s ease-in-out infinite alternate`
      }}
    />
  );
}

export function Ambient({ mood }: { mood: Mood }) {
  const hues = moodHues[mood];
  const sparks = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        left: `${(i * 61) % 100}%`,
        delay: `${(i * 0.9) % 12}s`,
        duration: `${14 + ((i * 3) % 10)}s`,
        sway: `${((i % 5) - 2) * 60}px`,
        size: 2 + (i % 3)
      })),
    []
  );

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-background">
      <Blob className="-top-40 left-[8%] h-[42rem] w-[42rem]" color={hues.rose} drift="drift-1" />
      <Blob className="top-[30%] -right-40 h-[48rem] w-[48rem]" color={hues.blue} drift="drift-2" />
      <Blob className="-bottom-48 left-[30%] h-[40rem] w-[40rem]" color={hues.champagne} drift="drift-3" />

      <div
        aria-hidden
        className="absolute left-1/2 top-[46%] h-[46rem] w-[46rem] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          background:
            'radial-gradient(circle, hsla(266, 84%, 75%, 0.14) 0%, transparent 62%)',
          animation: 'halo-pulse 7s ease-in-out infinite'
        }}
      />

      {sparks.map((s, i) => (
        <span
          key={i}
          aria-hidden
          className="absolute bottom-[-10px] rounded-full"
          style={
            {
              left: s.left,
              width: s.size,
              height: s.size,
              background: [hues.rose, hues.blue, hues.champagne][i % 3],
              opacity: 0,
              boxShadow: '0 0 8px 2px rgba(255,255,255,0.35)',
              '--sway': s.sway,
              animation: `float-up ${s.duration} linear ${s.delay} infinite`
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

export default function AmbientBackground() {
  const mood = useAppStore((s) => s.mood);
  return <Ambient mood={mood} />;
}
