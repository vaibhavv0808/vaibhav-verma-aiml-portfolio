import React, { useMemo } from 'react';

interface MapleLeavesProps {
  /** Number of drifting leaves on desktop; automatically reduced on narrow screens */
  count?: number;
  intensity?: 'intro' | 'ambient';
}

interface LeafSpec {
  id: number;
  leftPercent: number;
  topPercent: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
  rotationDeg: number;
  color: string;
  opacity: number;
  hideOnMobile: boolean;
}

const LEAF_COLORS = ['#FF7926', '#E56318', '#FF934C', '#C95212'];

export const MapleLeaves: React.FC<MapleLeavesProps> = ({
  count = 7,
  intensity = 'ambient',
}) => {
  const leaves = useMemo<LeafSpec[]>(() => {
    const items: LeafSpec[] = [];
    for (let i = 0; i < count; i++) {
      // Golden-ratio quasirandom scatter avoids clustering along top or center edges
      const phi1 = (i * 0.61803398875 + 0.11) % 1;
      const phi2 = (i * 0.38196601125 + 0.23) % 1;
      const phi3 = (i * 0.75487766624 + 0.07) % 1;
      // Keep leaves slightly biased toward left/right edges so hero text stays clean
      const edgeLeft = phi1 < 0.5 ? 4 + phi1 * 48 : 66 + (phi1 - 0.5) * 60;
      items.push({
        id: i,
        leftPercent: Math.min(95, Math.max(4, edgeLeft)),
        topPercent: 12 + phi2 * 74,
        sizePx: intensity === 'intro' ? 13 + phi3 * 12 : 11 + phi3 * 9,
        durationSec: intensity === 'intro' ? 14 + phi2 * 10 : 20 + phi2 * 12,
        delaySec: -(phi3 * 18),
        rotationDeg: Math.round(phi1 * 320 - 160),
        color: LEAF_COLORS[i % LEAF_COLORS.length],
        opacity: intensity === 'intro' ? 0.68 : 0.48,
        hideOnMobile: i % 2 === 1,
      });
    }
    return items;
  }, [count, intensity]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden z-[6]"
    >
      {leaves.map((leaf) => (
        <span
          key={leaf.id}
          className={`animate-leaf-drift absolute ${leaf.hideOnMobile ? 'hidden sm:block' : 'block'}`}
          style={{
            left: `${leaf.leftPercent}%`,
            top: `${leaf.topPercent}%`,
            width: `${leaf.sizePx}px`,
            height: `${leaf.sizePx}px`,
            opacity: leaf.opacity,
            transform: `rotate(${leaf.rotationDeg}deg)`,
            animationDuration: `${leaf.durationSec}s`,
            animationDelay: `${leaf.delaySec}s`,
          }}
        >
          <svg
            viewBox="0 0 32 32"
            className="w-full h-full"
            fill={leaf.color}
          >
            <path d="M16 3 C15 7.5 13 9.5 12.2 10.5 C10 8.8 7.5 8 5.2 8.8 C6.8 11 7.2 13.4 7.6 14.5 C5 14.2 3.2 15 2.4 16.4 C5 17.5 7.2 19.2 9.2 21.2 L12.5 19.6 C13 21.6 14.2 23.2 15.3 24.4 L15.2 29.6 L16.8 29.6 L16.7 24.4 C17.8 23.2 19 21.6 19.5 19.6 L22.8 21.2 C24.8 19.2 27 17.5 29.6 16.4 C28.8 15 27 14.2 24.4 14.5 C24.8 13.4 25.2 11 26.8 8.8 C24.5 8 22 8.8 19.8 10.5 C19 9.5 17 7.5 16 3 Z" />
          </svg>
        </span>
      ))}
    </div>
  );
};
