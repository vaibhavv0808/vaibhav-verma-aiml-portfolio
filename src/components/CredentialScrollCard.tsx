import React from 'react';
import { Award } from 'lucide-react';
import { CredentialItem } from '../data/portfolioData';

interface CredentialScrollCardProps {
  item: CredentialItem;
  onOpen: () => void;
}

const SpiralEmblem: React.FC<{ side: 'left' | 'right' }> = ({ side }) => (
  <svg
    viewBox="0 0 64 64"
    aria-hidden="true"
    className={`w-6 h-6 sm:w-7 sm:h-7 opacity-90 shrink-0 ${
      side === 'right' ? 'scale-x-[-1]' : ''
    }`}
  >
    <path
      d="M32 32 m-2 0 a2 2 0 1 1 4 0 a5 5 0 1 1 -10 0 a9 9 0 1 1 18 0 a13 13 0 1 1 -26 0 a17 17 0 1 1 34 0"
      fill="none"
      stroke="#2B0B0E"
      strokeWidth="5.5"
      strokeLinecap="round"
      transform="translate(0, 1.5)"
    />
    <path
      d="M32 32 m-2 0 a2 2 0 1 1 4 0 a5 5 0 1 1 -10 0 a9 9 0 1 1 18 0 a13 13 0 1 1 -26 0 a17 17 0 1 1 34 0"
      fill="none"
      stroke="#A83A42"
      strokeWidth="3"
      strokeLinecap="round"
    />
  </svg>
);

/**
 * Compact closed horizontal Naruto-inspired crimson credential scroll.
 * Never exposes the certificate image before opening.
 */
export const CredentialScrollCard: React.FC<CredentialScrollCardProps> = ({
  item,
  onOpen,
}) => {
  const isFeatured = item.group === 'featured';

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Unseal ${item.scrollCode} — ${item.scrollLabel} (${item.title})`}
      className="group relative w-full text-left cursor-pointer focus-visible:outline-offset-4 transition-transform duration-200 ease-out hover:-translate-y-1"
    >
      {/* Compact grounded contact shadow */}
      <div
        aria-hidden="true"
        className="pointer-events-none mx-auto -mb-2 h-3 w-[88%] rounded-full opacity-65 blur-sm transition-opacity duration-200 group-hover:opacity-90"
        style={{
          background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.85) 0%, transparent 72%)',
        }}
      />

      {/* Compact Horizontal Cylindrical Scroll Body */}
      <div className="relative flex items-center w-full h-[64px] sm:h-[68px]">
        {/* Left Carbon-Black Metallic End Ferrule */}
        <div
          aria-hidden="true"
          className="relative w-2.5 h-[62%] rounded-l-[5px] shrink-0 border-y border-l border-[#3A3532]"
          style={{
            background:
              'linear-gradient(180deg, #0D0C0C 0%, #3E3A37 26%, #171717 58%, #0A0909 100%)',
          }}
        >
          <span className="absolute inset-y-1 right-0 w-[1.5px] bg-[#6E5440]/60" />
        </div>

        {/* Main Scroll Cylinder */}
        <div
          className={`relative flex-1 h-full flex items-stretch overflow-hidden rounded-[5px] transition-shadow duration-200 ${
            isFeatured
              ? 'ring-1 ring-[#FF7926]/60 shadow-[0_8px_20px_rgba(0,0,0,0.72),0_0_16px_rgba(112,31,37,0.4)]'
              : 'ring-1 ring-[#382A20]/90 shadow-[0_8px_18px_rgba(0,0,0,0.68)] group-hover:ring-[#A84048]/85'
          }`}
        >
          {/* Left Deep-Crimson Spiral Cuff */}
          <div
            className="relative w-8 sm:w-9 lg:w-7 flex items-center justify-center overflow-hidden shrink-0 border-r border-[#171717]"
            style={{
              background:
                'linear-gradient(180deg, #3A1014 0%, #8C2830 24%, #701F25 50%, #421419 82%, #24090C 100%)',
            }}
          >
            <SpiralEmblem side="left" />
          </div>

          {/* Left Carbon Collar */}
          <div
            aria-hidden="true"
            className="w-1.5 shrink-0 border-r border-[#3B261C]"
            style={{
              background:
                'linear-gradient(180deg, #0D0D0D 0%, #2C2927 25%, #171717 55%, #090909 100%)',
            }}
          />

          {/* Center Burnished Brown Leather Body */}
          <div
            className="relative flex-1 min-w-0 flex items-center justify-between px-2.5 sm:px-3 overflow-hidden"
            style={{
              background:
                'linear-gradient(180deg, #3D2418 0%, #966447 22%, #795039 50%, #4E3122 80%, #2A1910 100%)',
            }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[34%] opacity-25"
              style={{
                background:
                  'linear-gradient(180deg, rgba(255,230,208,0.45) 0%, rgba(255,230,208,0) 100%)',
              }}
            />

            <div className="relative z-10 min-w-0 pr-2">
              <div className="flex items-center gap-1">
                <span className="font-mono text-[10px] tracking-[0.12em] text-[#E6CDB6]/90 tabular-nums leading-none">
                  {item.scrollCode}
                </span>
                {isFeatured && (
                  <Award className="w-2.5 h-2.5 text-[#FF9A57] shrink-0" aria-hidden="true" />
                )}
              </div>
              <p className="mt-0.5 font-serif-editorial text-[16px] lg:text-[15.5px] leading-tight text-[#F5F2EB] whitespace-nowrap truncate drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
                {item.scrollLabel}
              </p>
            </div>

            {/* Compact Dark Leather Strap + Metallic Buckle */}
            <div
              aria-hidden="true"
              className="relative z-10 flex items-center justify-center w-6 h-full shrink-0 border-x border-[#1E130D]"
              style={{
                background:
                  'linear-gradient(180deg, #16110E 0%, #3F2A1E 24%, #2B1C14 55%, #120D0A 100%)',
              }}
            >
              <div
                className="relative w-5 h-5 rounded-[2px] border-[2px] border-[#8A7057] shadow-[0_1px_4px_rgba(0,0,0,0.85)] transition-transform duration-200 group-hover:scale-105"
                style={{
                  background:
                    'linear-gradient(135deg, rgba(25,20,17,0.85) 0%, rgba(12,10,8,0.92) 100%)',
                }}
              >
                <span className="absolute left-1/2 -translate-x-1/2 top-0.5 bottom-0.5 w-[1.5px] bg-[#A88B6D] rounded-full" />
              </div>
            </div>
          </div>

          {/* Right Carbon Collar */}
          <div
            aria-hidden="true"
            className="w-1.5 shrink-0 border-l border-[#3B261C]"
            style={{
              background:
                'linear-gradient(180deg, #0D0D0D 0%, #2C2927 25%, #171717 55%, #090909 100%)',
            }}
          />

          {/* Right Deep-Crimson Spiral Cuff */}
          <div
            className="relative w-8 sm:w-9 lg:w-7 flex items-center justify-center overflow-hidden shrink-0 border-l border-[#171717]"
            style={{
              background:
                'linear-gradient(180deg, #3A1014 0%, #8C2830 24%, #701F25 50%, #421419 82%, #24090C 100%)',
            }}
          >
            <SpiralEmblem side="right" />
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-3 bg-gradient-to-t from-black/50 to-transparent"
          />
        </div>

        {/* Right Carbon-Black Metallic End Ferrule */}
        <div
          aria-hidden="true"
          className="relative w-2.5 h-[62%] rounded-r-[5px] shrink-0 border-y border-r border-[#3A3532]"
          style={{
            background:
              'linear-gradient(180deg, #0D0C0C 0%, #3E3A37 26%, #171717 58%, #0A0909 100%)',
          }}
        >
          <span className="absolute inset-y-1 left-0 w-[1.5px] bg-[#6E5440]/60" />
        </div>
      </div>

      {/* Minimal caption row */}
      <div className="mt-1.5 px-1 flex items-center justify-between gap-2 text-[11px] drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
        <span className="text-[#CFCAC0] group-hover:text-[#F5F2EB] transition-colors truncate">
          {item.issuer}
        </span>
        <span className="font-mono tracking-[0.08em] uppercase text-[#E09BA0] group-hover:text-[#FF7926] transition-colors whitespace-nowrap shrink-0">
          {isFeatured ? 'Top 100' : 'Unseal'}
        </span>
      </div>
    </button>
  );
};
