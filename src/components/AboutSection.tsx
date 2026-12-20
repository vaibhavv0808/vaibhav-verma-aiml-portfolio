import React, { useState } from 'react';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import { assetUrl } from '../utils/assetUrl';
import { RevealBlock } from './RevealBlock';

export const AboutSection: React.FC = () => {
  const { owner, aboutParagraphs, education } = PORTFOLIO_DATA;
  const [imgError, setImgError] = useState(false);

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative scroll-mt-16 py-9 sm:py-12 lg:py-14 px-5 sm:px-8 border-t border-[#382A20]/50"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(16,16,16,0.74) 0%, rgba(16,16,16,0.66) 50%, rgba(16,16,16,0.76) 100%)',
        }}
      />

      <div className="relative z-10 max-w-[1200px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-[210px_minmax(0,1fr)] lg:grid-cols-[minmax(0,3fr)_minmax(0,7fr)] gap-6 md:gap-8 lg:gap-12 items-center">
          {/* Portrait column: above & centered on mobile (172px), left ~30% on desktop */}
          <RevealBlock className="flex justify-center md:justify-start">
            <figure className="w-full max-w-[172px] md:max-w-[210px] lg:max-w-full">
              <div className="relative aspect-square w-full overflow-hidden rounded-[4px] border border-[#382A20]/60 bg-[#161412]">
                {!imgError ? (
                  <img
                    src={assetUrl(owner.portraitPath)}
                    alt={owner.portraitAlt}
                    width={1254}
                    height={1254}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="block w-full h-full object-cover object-top"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-[#181512] p-6 text-center">
                    <span className="font-serif-editorial text-xl text-[#F5F2EB]">
                      {owner.name}
                    </span>
                  </div>
                )}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#101010]/55 to-transparent"
                />
              </div>

              <figcaption className="mt-2 text-center md:text-left flex flex-col sm:flex-row md:flex-col lg:flex-row lg:items-center lg:justify-between gap-0.5 text-xs text-[#CFCAC0] drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]">
                <span className="font-medium text-[#F5F2EB]">{owner.name}</span>
                <span>{owner.location}</span>
              </figcaption>
            </figure>
          </RevealBlock>

          {/* Editorial info column: below on mobile, right ~70% on desktop */}
          <RevealBlock delayMs={80} className="min-w-0">
            <div className="flex items-center gap-2.5 mb-2">
              <span className="h-px w-6 bg-[#FF7926]" aria-hidden="true" />
              <span className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#FF7926]">
                01 · About Me
              </span>
            </div>

            <h2
              id="about-heading"
              className="font-serif-editorial text-3xl sm:text-[2.3rem] leading-[1.08] text-[#F5F2EB] text-balance"
            >
              Curiosity first, foundations always.
            </h2>

            <div className="mt-3.5 space-y-2 text-[14px] sm:text-[15px] leading-[1.66] text-[#D8D3CA] max-w-[68ch]">
              {aboutParagraphs.map((paragraph, index) => (
                <p
                  key={index}
                  className={
                    index === aboutParagraphs.length - 1
                      ? 'font-serif-editorial italic text-lg sm:text-xl text-[#F5F2EB] pt-1'
                      : ''
                  }
                >
                  {paragraph}
                </p>
              ))}
            </div>

            <dl className="mt-4 pt-3.5 border-t border-[#382A20]/65 flex flex-wrap gap-x-8 gap-y-2.5 text-sm">
              <div>
                <dt className="font-mono text-[11px] tracking-[0.12em] uppercase text-[#A6A6A6]">
                  Program
                </dt>
                <dd className="mt-0.5 font-medium text-[#F5F2EB]">
                  {education[0].degree} CSE (AI &amp; ML)
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] tracking-[0.12em] uppercase text-[#A6A6A6]">
                  Institution
                </dt>
                <dd className="mt-0.5 font-medium text-[#F5F2EB]">
                  SISTec-R, Bhopal · {education[0].affiliation}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] tracking-[0.12em] uppercase text-[#A6A6A6]">
                  Direction
                </dt>
                <dd className="mt-0.5 font-medium text-[#F5F2EB]">
                  Aspiring AI Researcher
                </dd>
              </div>
            </dl>
          </RevealBlock>
        </div>
      </div>
    </section>
  );
};
