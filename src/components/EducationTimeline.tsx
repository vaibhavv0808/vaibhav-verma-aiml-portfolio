import React from 'react';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import { RevealBlock } from './RevealBlock';

export const EducationTimeline: React.FC = () => {
  return (
    <section
      id="education"
      aria-labelledby="education-heading"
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
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          <RevealBlock className="lg:col-span-4">
            <div className="flex items-center gap-2.5 mb-2">
              <span className="h-px w-6 bg-[#FF7926]" aria-hidden="true" />
              <span className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#FF7926]">
                05 · Academic Path
              </span>
            </div>
            <h2
              id="education-heading"
              className="font-serif-editorial text-3xl sm:text-[2.4rem] text-[#F5F2EB] leading-[1.08]"
            >
              Education
            </h2>
          </RevealBlock>

          <div className="lg:col-span-8">
            <div className="relative pl-6 sm:pl-8">
              <span
                aria-hidden="true"
                className="absolute left-[5px] top-2 bottom-2 w-px bg-gradient-to-b from-[#FF7926] via-[#382A20] to-transparent"
              />

              {PORTFOLIO_DATA.education.map((entry, idx) => (
                <RevealBlock key={entry.institution} delayMs={idx * 80}>
                  <article className="relative pb-1">
                    <span
                      aria-hidden="true"
                      className="absolute -left-[24px] sm:-left-[32px] top-2 w-2.5 h-2.5 rotate-45 bg-[#101010] border border-[#FF7926]"
                    />

                    <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
                      <h3 className="font-serif-editorial text-2xl sm:text-[1.75rem] text-[#F5F2EB] leading-snug">
                        {entry.degree} — {entry.field}
                      </h3>
                      <span className="font-mono text-xs tabular-nums text-[#FF7926] whitespace-nowrap shrink-0">
                        Class of {entry.expectedGraduation}
                      </span>
                    </div>

                    <p className="mt-1 text-sm sm:text-[15px] text-[#CFCAC0]">
                      {entry.institution}
                    </p>

                    <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono text-[#A6A6A6]">
                      <span>University: {entry.affiliation}</span>
                      <span aria-hidden="true" className="text-[#382A20]">·</span>
                      <span>{entry.semester}</span>
                    </div>
                  </article>
                </RevealBlock>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
