// Deterministic star positions for the constellation/memory map.
// Uses a golden-angle (phyllotaxis) spiral so N memories spread across the
// map without overlapping, and the same index always lands in the same spot.

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5)); // ~2.39996 rad

const clamp = (v, min = 4, max = 96) => Math.min(max, Math.max(min, v));

// Returns { x, y } in 0-100 coordinates for the i-th of n memories.
// A stable per-memory jitter is folded in so a memory's position is unique
// even when two memories share a position index (e.g. after re-sorting).
export function starPosition(i, n, salt = 0) {
  if (n <= 1) return { x: 50, y: 50 };
  const radius = 10 + (i / Math.max(1, n - 1)) * 34;
  const theta = i * GOLDEN_ANGLE + salt;
  const x = clamp(50 + radius * Math.cos(theta));
  const y = clamp(50 + radius * Math.sin(theta));
  return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
}
