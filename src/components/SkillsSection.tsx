import React from 'react';
import { Database, Github } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import { RevealBlock } from './RevealBlock';

function SkillIcon({
  iconKey,
}: {
  iconKey: 'python' | 'c' | 'cpp' | 'java' | 'github' | 'database';
}) {
  switch (iconKey) {
    case 'python':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.65" aria-hidden="true">
          <path d="M12 3c-3.2 0-3 1.4-3 1.4v2h6v1H7.2S4 7 4 10.5s2.5 3.4 2.5 3.4h1.7v-2s-.1-2.5 2.5-2.5h4.2s2.4 0 2.4-2.3V5.2S17.7 3 12 3Z" />
          <path d="M12 21c3.2 0 3-1.4 3-1.4v-2H9v-1h7.8S20 17 20 13.5s-2.5-3.4-2.5-3.4h-1.7v2s.1 2.5-2.5 2.5H9.1S6.7 14.6 6.7 16.9v1.9S6.3 21 12 21Z" />
          <circle cx="10" cy="5.5" r="0.6" fill="currentColor" stroke="none" />
          <circle cx="14" cy="18.5" r="0.6" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'c':
      return (
        <span
          className="inline-flex items-center justify-center w-6 h-6 rounded-[4px] border border-[#FF7926]/70 font-mono text-[11px] font-bold leading-none"
          aria-hidden="true"
        >
          C
        </span>
      );
    case 'cpp':
      return (
        <span
          className="inline-flex items-center justify-center px-1 h-6 rounded-[4px] border border-[#FF7926]/70 font-mono text-[10px] font-bold leading-none tracking-tight"
          aria-hidden="true"
        >
          ++
        </span>
      );
    case 'java':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 10h11v4a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5v-4Z" />
          <path d="M16 11h2a2 2 0 0 1 0 4h-2" />
          <path d="M8 6c0-1 1-1.5 1-2.5" />
          <path d="M12 6c0-1 1-1.5 1-2.5" />
          <line x1="4" y1="21" x2="18" y2="21" />
        </svg>
      );
    case 'github':
      return <Github className="w-5 h-5" aria-hidden="true" />;
    case 'database':
      return <Database className="w-5 h-5" aria-hidden="true" />;
  }
}

export const SkillsSection: React.FC = () => {
  const flatSkills = PORTFOLIO_DATA.skillGroups.flatMap((group) => group.items);

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="relative scroll-mt-16 py-9 sm:py-12 lg:py-14 px-5 sm:px-8 border-t border-[#382A20]/50"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(16,16,16,0.72) 0%, rgba(16,16,16,0.6) 50%, rgba(16,16,16,0.74) 100%)',
        }}
      />

      <div className="relative z-10 max-w-[1200px] mx-auto">
        <RevealBlock className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <span className="h-px w-6 bg-[#FF7926]" aria-hidden="true" />
              <span className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#FF7926]">
                04 · Foundations &amp; Tools
              </span>
            </div>
            <h2
              id="skills-heading"
              className="font-serif-editorial text-3xl sm:text-[2.4rem] text-[#F5F2EB] leading-[1.08]"
            >
              Technical Arsenal
            </h2>
          </div>
          <p className="text-sm text-[#B5AFA5] max-w-sm">
            Languages, version control, and foundational database concepts.
          </p>
        </RevealBlock>

        <RevealBlock delayMs={60}>
          <ul className="grid grid-cols-2 sm:grid-cols-3 lg:flex lg:flex-wrap lg:items-center gap-x-6 gap-y-4 pt-5 pb-1 border-t border-[#382A20]/75 lg:justify-between">
            {flatSkills.map((skill, idx) => (
              <li
                key={skill.name}
                className="group flex items-center gap-3 min-w-0 lg:flex-1 lg:justify-center lg:relative"
              >
                {idx > 0 && (
                  <span
                    aria-hidden="true"
                    className="hidden lg:block absolute -left-3 h-6 w-px bg-[#382A20]/80"
                  />
                )}
                <span className="inline-flex items-center justify-center w-9 h-9 text-[#FF7926] group-hover:scale-110 group-hover:text-[#FF9A57] transition-transform duration-200 shrink-0">
                  <SkillIcon iconKey={skill.iconKey} />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#F5F2EB] group-hover:text-[#FF9A57] transition-colors whitespace-nowrap">
                    {skill.name}
                  </p>
                  {skill.note && (
                    <p className="text-[11px] text-[#A6A6A6] leading-tight">
                      {skill.note}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </RevealBlock>
      </div>
    </section>
  );
};
