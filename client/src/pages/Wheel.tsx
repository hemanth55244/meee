import { useState, useRef } from 'react';
import { Disc3, Heart } from 'lucide-react';
import { useSite, useDateIdea } from '@/hooks/useApi';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const SEGMENTS = [
  { label: 'Movie Night',   emoji: '🎬', color: '#ff9ec4', dark: '#c4607a', activity: 'movie night' },
  { label: 'Cook Together', emoji: '🍳', color: '#ffd9a0', dark: '#b8883a', activity: 'food' },
  { label: 'Stargazing',    emoji: '🌟', color: '#c8a2ff', dark: '#7b4fc2', activity: 'stars' },
  { label: 'Game Night',    emoji: '🎮', color: '#9fd8ff', dark: '#3a7fb8', activity: 'game' },
  { label: 'Surprise Date', emoji: '🎁', color: '#ffb38a', dark: '#c46a30', activity: 'surprise' },
  { label: 'Nature Walk',   emoji: '🌿', color: '#b7e6a5', dark: '#4a9a30', activity: 'adventure' },
  { label: 'Dance Party',   emoji: '💃', color: '#8ed1c4', dark: '#2e8a7a', activity: 'dance' },
  { label: 'Nostalgia',     emoji: '📷', color: '#e6a5d8', dark: '#9a3e80', activity: 'nostalgia' },
  { label: 'Cozy Night',    emoji: '🕯️', color: '#f7c59f', dark: '#c47830', activity: 'cozy' },
  { label: 'Picnic',        emoji: '🧺', color: '#a8e6cf', dark: '#2e8a5a', activity: 'picnic' },
] as const;

const FALLBACKS: Record<string, string> = {
  'movie night':   'Pick a movie neither of you has seen, turn off the lights, make popcorn, and hold hands the whole way through.',
  food:            'Cook something completely new together — the messier the better. Eat it straight from the pan.',
  stars:           'Find the darkest spot you can, lie down outside, and count stars until you lose track of time.',
  game:            'A long night of your favourite game with real stakes — loser gives the winner a kiss for every point.',
  surprise:        'One of you closes their eyes. The other leads them somewhere. No questions allowed until you arrive.',
  adventure:       'Pick a direction and walk for 20 minutes. Whatever you find there — that is the plan.',
  dance:           'Clear some floor space, put on your favourite songs, and dance badly together until you are both laughing.',
  nostalgia:       'Dig up old photos or videos from when you first met. Tell each other what you were thinking back then.',
  cozy:            'Candles, warm blankets, slow music, nowhere to be. Just the two of you and the whole evening.',
  picnic:          'Pack simple snacks, find a patch of grass or a rooftop, spread out a blanket and eat slowly.',
};

const N = SEGMENTS.length;
const ANGLE = 360 / N;
const R = 160; // radius of wheel SVG viewBox 0 0 400 400, centre 200,200

function polarToXY(angleDeg: number, r: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: 200 + r * Math.cos(rad), y: 200 + r * Math.sin(rad) };
}

function segmentPath(index: number) {
  const start = index * ANGLE;
  const end = start + ANGLE;
  const p1 = polarToXY(start, R);
  const p2 = polarToXY(end, R);
  const largeArc = ANGLE > 180 ? 1 : 0;
  return `M200,200 L${p1.x},${p1.y} A${R},${R} 0 ${largeArc},1 ${p2.x},${p2.y} Z`;
}

export default function Wheel() {
  const { data: site } = useSite();
  const dateIdea = useDateIdea();

  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState('');
  const [landed, setLanded] = useState<(typeof SEGMENTS)[number] | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const wheelRef = useRef<SVGSVGElement>(null);

  const spin = () => {
    if (spinning) return;
    setSpinning(true);
    setIsTransitioning(true);
    setResult('');
    setLanded(null);

    const target = Math.floor(Math.random() * N);
    const extra = (Math.floor(Math.random() * 5) + 6) * 360;
    // We want segment `target` under the top pointer (12 o'clock = 0°).
    // Segment `target` starts at target*ANGLE. Its centre is at target*ANGLE + ANGLE/2.
    // After rotation, that centre should be at 0° (top). So we need to rotate by
    // -(target*ANGLE + ANGLE/2), but we add extra full spins for drama.
    const finalRot = rotation + extra - (target * ANGLE + ANGLE / 2) - (rotation % 360);

    setRotation(finalRot);

    window.setTimeout(async () => {
      setSpinning(false);
      setIsTransitioning(false);
      const seg = SEGMENTS[target];
      setLanded(seg);
      try {
        const res = await dateIdea.mutateAsync(seg.activity);
        setResult(res.text);
      } catch {
        setResult(FALLBACKS[seg.activity] || FALLBACKS.cozy);
      }
    }, 4800);
  };

  return (
    <div>
      <PageHeader
        eyebrow={site?.wheel.eyebrow}
        title={site?.wheel.title ?? 'spin a date'}
        subtitle={site?.wheel.subtitle}
        align="center"
      />

      <div className="flex flex-col items-center gap-8">
        {/* Wheel */}
        <div className="relative flex items-center justify-center">
          {/* Pointer arrow at top */}
          <div className="absolute top-0 left-1/2 z-20 -translate-x-1/2 -translate-y-1">
            <div
              style={{
                width: 0,
                height: 0,
                borderLeft: '12px solid transparent',
                borderRight: '12px solid transparent',
                borderTop: '22px solid #ff4d8d',
                filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.5))'
              }}
            />
          </div>

          {/* SVG Wheel */}
          <div
            className="relative rounded-full shadow-2xl"
            style={{
              width: 320,
              height: 320,
              transform: `rotate(${rotation}deg)`,
              transition: isTransitioning
                ? 'transform 4.6s cubic-bezier(0.17, 0.67, 0.12, 1)'
                : 'none',
              boxShadow: '0 0 40px rgba(255,77,141,0.3), 0 0 80px rgba(200,162,255,0.2)'
            }}
          >
            <svg
              ref={wheelRef}
              viewBox="0 0 400 400"
              width="320"
              height="320"
              style={{ display: 'block', borderRadius: '50%' }}
            >
              {SEGMENTS.map((seg, i) => {
                const midAngle = i * ANGLE + ANGLE / 2;
                const textR = R * 0.68;
                const textPos = polarToXY(midAngle, textR);
                const emojiR = R * 0.88;
                const emojiPos = polarToXY(midAngle, emojiR);
                const textRad = ((midAngle - 90) * Math.PI) / 180;
                const rotateDeg = midAngle;

                return (
                  <g key={seg.label}>
                    {/* Segment */}
                    <path
                      d={segmentPath(i)}
                      fill={seg.color}
                      stroke="rgba(0,0,0,0.15)"
                      strokeWidth="1.5"
                    />
                    {/* Emoji near rim */}
                    <text
                      x={emojiPos.x}
                      y={emojiPos.y}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fontSize="18"
                      transform={`rotate(${rotateDeg}, ${emojiPos.x}, ${emojiPos.y})`}
                    >
                      {seg.emoji}
                    </text>
                    {/* Label */}
                    <text
                      x={textPos.x}
                      y={textPos.y}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fontSize="11"
                      fontWeight="700"
                      fill={seg.dark}
                      fontFamily="system-ui, sans-serif"
                      transform={`rotate(${rotateDeg}, ${textPos.x}, ${textPos.y})`}
                      style={{ letterSpacing: '0.02em' }}
                    >
                      {seg.label}
                    </text>
                  </g>
                );
              })}
              {/* Centre circle */}
              <circle cx="200" cy="200" r="34" fill="#1a1025" stroke="rgba(255,255,255,0.15)" strokeWidth="2" />
              <text x="200" y="204" textAnchor="middle" dominantBaseline="middle" fontSize="13" fontWeight="600" fill="#f5d9b5" fontFamily="serif" fontStyle="italic">
                spin
              </text>
            </svg>
          </div>
        </div>

        {/* Spin Button */}
        <Button
          onClick={spin}
          disabled={spinning}
          variant="aurora"
          size="lg"
          className="rounded-full px-8 text-base"
        >
          <Disc3 className={`h-5 w-5 ${spinning ? 'animate-spin' : ''}`} />
          {spinning ? 'spinning...' : site?.wheel.spinLabel ?? 'spin the wheel'}
        </Button>

        {/* Landed label */}
        {landed && !spinning && (
          <div className="flex items-center gap-2 text-sm uppercase tracking-[0.25em] text-muted-foreground">
            <Heart className="h-3.5 w-3.5 text-aurora-rose" />
            <span>
              landed on{' '}
              <span className="text-aurora-rose font-semibold">
                {landed.emoji} {landed.label}
              </span>
            </span>
          </div>
        )}

        {/* Result card */}
        {result && (
          <Card className="glass w-full max-w-xl border-transparent animate-in fade-in slide-in-from-bottom-4 duration-500">
            <CardContent className="px-8 py-8 text-center">
              <p className="font-serif text-xl italic leading-relaxed text-foreground/90">
                {result}
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
