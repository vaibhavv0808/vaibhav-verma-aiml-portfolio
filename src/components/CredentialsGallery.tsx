import React, { useState } from 'react';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import { RevealBlock } from './RevealBlock';
import { CredentialScrollCard } from './CredentialScrollCard';
import { CredentialScrollViewer } from './CredentialScrollViewer';

export const CredentialsGallery: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const credentials = PORTFOLIO_DATA.credentials;

  return (
    <section
      id="credentials"
      aria-labelledby="credentials-heading"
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
        <RevealBlock className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6 sm:mb-8">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <span className="h-px w-6 bg-[#A83A42]" aria-hidden="true" />
              <span className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#E09BA0]">
                06 · Certifications &amp; Achievements
              </span>
            </div>
            <h2
              id="credentials-heading"
              className="font-serif-editorial text-3xl sm:text-[2.4rem] text-[#F5F2EB] leading-[1.08]"
            >
              The Credential Archives
            </h2>
          </div>
          <p className="text-sm text-[#C8C3B9] max-w-sm">
            Sealed crimson scrolls. Select any scroll to unroll the original record in an overlay.
          </p>
        </RevealBlock>

        {/* Compact responsive grid: 1-col mobile, 2-col tablet, 4-col desktop (2x4) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-5 sm:gap-y-6">
          {credentials.map((item, index) => (
            <RevealBlock key={item.id} delayMs={index * 40}>
              <CredentialScrollCard
                item={item}
                onOpen={() => setActiveIndex(index)}
              />
            </RevealBlock>
          ))}
        </div>
      </div>

      {activeIndex !== null && (
        <CredentialScrollViewer
          items={credentials}
          activeIndex={activeIndex}
          onClose={() => setActiveIndex(null)}
          onChangeIndex={setActiveIndex}
        />
      )}
    </section>
  );
};
