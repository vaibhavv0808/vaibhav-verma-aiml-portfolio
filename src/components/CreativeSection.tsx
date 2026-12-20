import React from 'react';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import { RevealBlock } from './RevealBlock';

/**
 * Compact two-category creative section (Art & Sketching, Poetry)
 * without attributing fabricated artwork or poems to the owner.
 */
export const CreativeSection: React.FC = () => {
  return (
    <section
      id="beyond-code"
      aria-labelledby="beyond-heading"
      className="relative scroll-mt-16 py-9 sm:py-12 lg:py-14 px-5 sm:px-8 border-t border-[#382A20]/50"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(16,16,16,0.7) 0%, rgba(16,16,16,0.58) 50%, rgba(16,16,16,0.72) 100%)',
        }}
      />

      <div className="relative z-10 max-w-[1200px] mx-auto">
        <RevealBlock className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <span className="h-px w-6 bg-[#FF7926]" aria-hidden="true" />
              <span className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#FF7926]">
                07 · Creative Practice
              </span>
            </div>
            <h2
              id="beyond-heading"
              className="font-serif-editorial text-3xl sm:text-[2.4rem] text-[#F5F2EB] leading-[1.08]"
            >
              Beyond the Code
            </h2>
          </div>
          <p className="text-sm text-[#B5AFA5] max-w-sm">
            Quiet interests outside software and AI that shape how I observe and think.
          </p>
        </RevealBlock>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10">
          {PORTFOLIO_DATA.beyondCode.map((item, idx) => (
            <RevealBlock key={item.id} delayMs={idx * 70}>
              <article className="h-full flex items-start gap-4 pt-4 border-t border-[#382A20]/80 hover:border-[#FF7926]/65 transition-colors duration-200">
                <span
                  aria-hidden="true"
                  className="w-10 h-10 flex items-center justify-center border border-[#382A20] text-[#FF7926] font-serif-editorial text-2xl shrink-0"
                >
                  {item.jpMotif}
                </span>

                <div className="min-w-0">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="font-serif-editorial text-2xl text-[#F5F2EB] leading-snug">
                      {item.title}
                    </h3>
                    <span className="font-mono text-[11px] tabular-nums text-[#A6A6A6]">
                      0{idx + 1}
                    </span>
                  </div>

                  <p className="mt-1.5 text-[14px] leading-[1.6] text-[#CFCAC0]">
                    {item.description}
                  </p>

                  {item.entries.length > 0 ? (
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      {item.entries.map((entry) => (
                        <span key={entry.id} className="text-xs text-[#F5F2EB]">
                          {entry.title}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-2 font-mono text-[11px] text-[#A6A6A6]">
                      Archive open for future works.
                    </p>
                  )}
                </div>
              </article>
            </RevealBlock>
          ))}
        </div>
      </div>
    </section>
  );
};
