import React from 'react';
import { ArrowRight, Github, Linkedin } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolioData';

interface HeroSectionProps {
  revealed: boolean;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ revealed }) => {
  const { owner, contactConfig } = PORTFOLIO_DATA;

  return (
    <section
      id="home"
      aria-label="Introduction"
      className="relative min-h-[92vh] sm:min-h-screen flex items-center pt-20 pb-12 sm:pt-24 sm:pb-16 px-5 sm:px-8"
    >
      {/* Localized dark gradient protects left-column readability without dimming the sun or Mount Fuji */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(16,16,16,0.72) 0%, rgba(16,16,16,0.34) 44%, rgba(16,16,16,0.06) 72%, transparent 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="sm:hidden pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(16,16,16,0.3) 0%, rgba(16,16,16,0.58) 52%, rgba(16,16,16,0.76) 100%)',
        }}
      />

      <div className="relative max-w-[1200px] mx-auto w-full">
        <div className="max-w-xl">
          <div
            className={`hero-reveal flex items-center gap-3 mb-4 sm:mb-5 ${
              revealed ? 'is-visible' : ''
            }`}
            style={{ transitionDelay: '50ms' }}
          >
            <span className="h-[1.5px] w-8 bg-[#FF7926]" aria-hidden="true" />
            <span className="font-mono text-xs tracking-[0.2em] text-[#FF7926]">
              {owner.greeting}
            </span>
          </div>

          <h1
            className={`hero-reveal font-serif-editorial font-medium text-[#F5F2EB] leading-[0.94] tracking-[-0.02em] text-balance ${
              revealed ? 'is-visible' : ''
            }`}
            style={{
              fontSize: 'clamp(3.2rem, 7.6vw, 6.2rem)',
              transitionDelay: '130ms',
            }}
          >
            {owner.firstName}
            <br />
            {owner.lastName}
            <span className="text-[#FF7926]">.</span>
          </h1>

          <p
            className={`hero-reveal mt-4 sm:mt-5 text-base sm:text-lg font-medium tracking-[0.01em] text-[#F5F2EB] ${
              revealed ? 'is-visible' : ''
            }`}
            style={{ transitionDelay: '210ms' }}
          >
            {owner.identity}
          </p>

          <p
            className={`hero-reveal mt-2 text-[15px] leading-relaxed text-[#CFCAC0] max-w-md ${
              revealed ? 'is-visible' : ''
            }`}
            style={{ transitionDelay: '280ms' }}
          >
            &ldquo;{owner.supportingStatement}&rdquo;
          </p>

          <p
            className={`hero-reveal mt-1.5 font-serif-editorial italic text-lg text-[#B4AFA6] ${
              revealed ? 'is-visible' : ''
            }`}
            style={{ transitionDelay: '340ms' }}
          >
            {owner.signatureStatement}
          </p>

          <div
            className={`hero-reveal mt-6 sm:mt-8 flex flex-wrap items-center gap-3 ${
              revealed ? 'is-visible' : ''
            }`}
            style={{ transitionDelay: '410ms' }}
          >
            <a
              href="#projects"
              className="group inline-flex items-center gap-2 bg-[#FF7926] hover:bg-[#FF8C42] text-[#101010] font-semibold text-sm px-5 py-2.5 rounded-[4px] transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
            >
              <span>View Projects</span>
              <ArrowRight
                className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </a>

            <div className="flex items-center gap-2">
              <a
                href={contactConfig.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Vaibhav Verma on GitHub"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-3.5 border border-[#382A20]/90 hover:border-[#FF7926]/80 bg-[#101010]/65 text-[#F5F2EB] hover:text-[#FF7926] text-sm rounded-[4px] transition-colors whitespace-nowrap shrink-0"
              >
                <Github className="w-4 h-4" aria-hidden="true" />
                <span>GitHub</span>
              </a>
              <a
                href={contactConfig.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Vaibhav Verma on LinkedIn"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-3.5 border border-[#382A20]/90 hover:border-[#FF7926]/80 bg-[#101010]/65 text-[#F5F2EB] hover:text-[#FF7926] text-sm rounded-[4px] transition-colors whitespace-nowrap shrink-0"
              >
                <Linkedin className="w-4 h-4" aria-hidden="true" />
                <span>LinkedIn</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      <div
        className={`hidden sm:flex flex-col items-center gap-1.5 absolute bottom-6 left-1/2 -translate-x-1/2 hero-reveal ${
          revealed ? 'is-visible' : ''
        }`}
        style={{ transitionDelay: '560ms' }}
        aria-hidden="true"
      >
        <span className="font-mono text-[10px] tracking-[0.22em] text-[#A6A6A6]/80 uppercase">
          Scroll
        </span>
        <span className="w-px h-6 bg-gradient-to-b from-[#FF7926] to-transparent" />
      </div>
    </section>
  );
};
