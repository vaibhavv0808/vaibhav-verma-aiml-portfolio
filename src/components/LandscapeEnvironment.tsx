import React, { useEffect, useState } from 'react';
import { assetUrl } from '../utils/assetUrl';
import { MapleLeaves } from './MapleLeaves';

interface LandscapeEnvironmentProps {
  landscapeImagePath: string;
  opacity?: number;
}

/**
 * Fullscreen background using the exact supplied Japanese landscape artwork
 * (Mount Fuji, orange sun, misty mountains, glowing pagoda, pines, maple leaves).
 * Adds restrained parallax, slow animated mist, floating maple leaves, and
 * localized dark scrims preserving text readability without muddying the artwork.
 */
export const LandscapeEnvironment: React.FC<LandscapeEnvironmentProps> = ({
  landscapeImagePath,
  opacity = 1,
}) => {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        setScrollY(Math.min(window.scrollY, 2600));
        rafId = 0;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const parallaxY = -(scrollY * 0.04);
  const scale = 1.03 + Math.min(scrollY * 0.000025, 0.055);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 overflow-hidden bg-[#0A0908] pointer-events-none"
      style={{
        opacity,
        transition: 'opacity 320ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      {/* Exact supplied Japanese landscape with restrained cinematic depth parallax */}
      <div
        className="absolute inset-0 will-change-transform"
        style={{
          transform: `translate3d(0, ${parallaxY}px, 0) scale(${scale})`,
        }}
      >
        <img
          src={assetUrl(landscapeImagePath)}
          alt=""
          className="w-full h-full object-cover object-[62%_42%] select-none"
          draggable={false}
        />
      </div>

      {/* Subtle animated mist drifting gently across mountain ridge */}
      <div
        className="animate-mist-slow absolute inset-x-[-12%] bottom-[8%] h-[40vh] opacity-35"
        style={{
          background:
            'radial-gradient(ellipse 68% 46% at 48% 60%, rgba(232,226,216,0.16) 0%, rgba(232,226,216,0.03) 56%, transparent 100%)',
        }}
      />

      {/* Localized left/bottom dark scrims preserving orange sun, Fuji & pagoda clarity */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(16,16,16,0.82) 0%, rgba(16,16,16,0.48) 34%, rgba(16,16,16,0.06) 62%, rgba(16,16,16,0.22) 100%)',
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(16,16,16,0.34) 0%, rgba(16,16,16,0.02) 24%, rgba(16,16,16,0.18) 68%, rgba(16,16,16,0.74) 100%)',
        }}
      />

      {/* Occasional drifting orange maple leaves */}
      <MapleLeaves count={7} intensity="ambient" />
    </div>
  );
};
