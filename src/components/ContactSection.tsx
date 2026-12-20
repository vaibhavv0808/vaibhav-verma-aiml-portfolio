import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Github, Linkedin } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import { detectMobileDevice, resolveEmailContactTarget } from '../utils/contactLinks';
import { RevealBlock } from './RevealBlock';

const GmailIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="52 42 88 66"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path fill="#4285F4" d="M58 108h14V74L52 59v43c0 3.32 2.69 6 6 6z" />
    <path fill="#34A853" d="M120 108h14c3.32 0 6-2.69 6-6V59l-20 15z" />
    <path fill="#FBBC04" d="M120 48v26l20-15v-8c0-7.42-8.47-11.65-14.4-7.2z" />
    <path fill="#EA4335" d="M72 74V48l24 18 24-18v26L96 92z" />
    <path fill="#C5221F" d="M52 51v8l20 15V48l-5.6-4.2c-5.94-4.45-14.4-.22-14.4 7.2z" />
  </svg>
);

export const ContactSection: React.FC = () => {
  const { contactConfig } = PORTFOLIO_DATA;
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const updateDevice = () => setIsMobile(detectMobileDevice());
    updateDevice();
    window.addEventListener('resize', updateDevice, { passive: true });
    return () => window.removeEventListener('resize', updateDevice);
  }, []);

  const gmailTarget = resolveEmailContactTarget(contactConfig.email, {
    isMobile,
    gmailComposeUrl: contactConfig.gmailComposeUrl,
  });

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative scroll-mt-16 py-9 sm:py-12 lg:py-14 px-5 sm:px-8 border-t border-[#382A20]/50"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(16,16,16,0.7) 0%, rgba(16,16,16,0.62) 50%, rgba(16,16,16,0.82) 100%)',
        }}
      />

      <div className="relative z-10 max-w-[1200px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <RevealBlock className="max-w-lg">
            <div className="flex items-center gap-2.5 mb-2">
              <span className="h-px w-6 bg-[#FF7926]" aria-hidden="true" />
              <span className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#FF7926]">
                08 · Contact
              </span>
            </div>

            <h2
              id="contact-heading"
              className="font-serif-editorial text-3xl sm:text-[2.4rem] text-[#F5F2EB] leading-[1.06]"
            >
              Let&rsquo;s Connect<span className="text-[#FF7926]">.</span>
            </h2>

            <p className="mt-2 text-sm text-[#CFCAC0] leading-relaxed">
              {contactConfig.supportingText}
            </p>
          </RevealBlock>

          <RevealBlock delayMs={70} className="shrink-0">
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={contactConfig.github}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 bg-[#141210]/85 border border-[#382A20] hover:border-[#FF7926]/80 text-sm text-[#F5F2EB] hover:text-[#FF9A57] rounded-[4px] transition-colors whitespace-nowrap shrink-0"
              >
                <Github className="w-4 h-4 text-[#FF7926] shrink-0" aria-hidden="true" />
                <span>GitHub</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#A6A6A6] group-hover:text-[#FF7926] transition-colors" aria-hidden="true" />
              </a>

              <a
                href={contactConfig.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 bg-[#141210]/85 border border-[#382A20] hover:border-[#FF7926]/80 text-sm text-[#F5F2EB] hover:text-[#FF9A57] rounded-[4px] transition-colors whitespace-nowrap shrink-0"
              >
                <Linkedin className="w-4 h-4 text-[#FF7926] shrink-0" aria-hidden="true" />
                <span>LinkedIn</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#A6A6A6] group-hover:text-[#FF7926] transition-colors" aria-hidden="true" />
              </a>

              <a
                href={gmailTarget.href}
                target={gmailTarget.target}
                rel={gmailTarget.rel}
                data-contact-channel="gmail"
                aria-label={`Compose an email to ${contactConfig.email} via Gmail`}
                className="group inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 bg-[#1A130F]/95 border border-[#FF7926]/80 hover:border-[#FF7926] hover:bg-[#241710] text-sm font-medium text-[#F5F2EB] hover:text-[#FF9A57] rounded-[4px] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7926]"
              >
                <span className="w-5 h-5 rounded-[3px] bg-[#F5F2EB] flex items-center justify-center shrink-0">
                  <GmailIcon className="w-3.5 h-3.5" />
                </span>
                <span>Gmail</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#FF7926] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
              </a>
            </div>
          </RevealBlock>
        </div>
      </div>
    </section>
  );
};
