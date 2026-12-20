import React from 'react';
import { BrainCircuit, Globe, Sparkles } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import { RevealBlock } from './RevealBlock';

function ExplorationIcon({ number }: { number: string }) {
  switch (number) {
    case '01':
      return <Sparkles className="w-4 h-4 text-[#FF7926] shrink-0" aria-hidden="true" />;
    case '02':
      return <BrainCircuit className="w-4 h-4 text-[#FF7926] shrink-0" aria-hidden="true" />;
    default:
      return <Globe className="w-4 h-4 text-[#FF7926] shrink-0" aria-hidden="true" />;
  }
}

export const ResearchSection: React.FC = () => {
  return (
    <section
      id="exploration"
      aria-labelledby="exploration-heading"
      className="relative scroll-mt-16 py-9 sm:py-12 lg:py-14 px-5 sm:px-8 border-t border-[#382A20]/50"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(16,16,16,0.7) 0%, rgba(16,16,16,0.56) 50%, rgba(16,16,16,0.72) 100%)',
        }}
      />

      <div className="relative z-10 max-w-[1200px] mx-auto">
        <RevealBlock className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6 sm:mb-8">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <span className="h-px w-6 bg-[#FF7926]" aria-hidden="true" />
              <span className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#FF7926]">
                02 · Research &amp; Exploration
              </span>
            </div>
            <h2
              id="exploration-heading"
              className="font-serif-editorial text-3xl sm:text-[2.4rem] text-[#F5F2EB] leading-[1.08] text-balance"
            >
              Exploring Intelligence
            </h2>
          </div>
          <p className="text-sm text-[#B5AFA5] max-w-sm">
            Core topics studied with questions first, not claims.
          </p>
        </RevealBlock>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          {PORTFOLIO_DATA.explorationInterests.map((item, idx) => (
            <RevealBlock key={item.title} delayMs={idx * 60}>
              <article className="h-full flex flex-col justify-between pt-4 border-t border-[#382A20]/85 hover:border-[#FF7926]/75 transition-colors duration-200">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <ExplorationIcon number={item.number} />
                      <span className="font-mono text-xs tabular-nums text-[#FF7926]">
                        {item.number}
                      </span>
                    </div>
                    <span className="text-xs text-[#A6A6A6]">{item.subtitle}</span>
                  </div>

                  <h3 className="font-serif-editorial text-2xl leading-snug text-[#F5F2EB]">
                    {item.title}
                  </h3>

                  <p className="mt-2 text-[14px] leading-[1.6] text-[#CFCAC0]">
                    {item.description}
                  </p>
                </div>

                <p className="mt-3 text-xs text-[#A6A6A6] flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  {item.focusAreas.map((area, areaIdx) => (
                    <React.Fragment key={area}>
                      <span>{area}</span>
                      {areaIdx < item.focusAreas.length - 1 && (
                        <span aria-hidden="true" className="text-[#FF7926]/70">
                          ·
                        </span>
                      )}
                    </React.Fragment>
                  ))}
                </p>
              </article>
            </RevealBlock>
          ))}
        </div>
      </div>
    </section>
  );
};
