import React from 'react';
import { Github, Linkedin, RotateCcw } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolioData';

interface FooterProps {
  onReplayOpening: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onReplayOpening }) => {
  const { owner, contactConfig } = PORTFOLIO_DATA;
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative z-10 border-t border-[#382A20]/65 bg-[#101010]/94 px-5 sm:px-8 py-5">
      <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <p className="font-serif-editorial text-xl text-[#F5F2EB] whitespace-nowrap">
            {owner.name}
            <span className="text-[#FF7926]">.</span>
          </p>
          <p className="text-xs text-[#A6A6A6] tabular-nums">
            © {currentYear} · All rights reserved.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onReplayOpening}
            className="inline-flex items-center gap-1.5 text-[11px] font-mono tracking-[0.06em] uppercase text-[#CFCAC0] hover:text-[#FF7926] border border-[#382A20] hover:border-[#FF7926]/75 px-3 py-1.5 rounded-[4px] transition-colors cursor-pointer whitespace-nowrap min-h-[36px]"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            <span>Replay Intro</span>
          </button>

          <a
            href={contactConfig.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className="inline-flex items-center justify-center w-9 h-9 border border-[#382A20] hover:border-[#FF7926] text-[#A6A6A6] hover:text-[#FF7926] rounded-[4px] transition-colors"
          >
            <Github className="w-4 h-4" />
          </a>

          <a
            href={contactConfig.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            className="inline-flex items-center justify-center w-9 h-9 border border-[#382A20] hover:border-[#FF7926] text-[#A6A6A6] hover:text-[#FF7926] rounded-[4px] transition-colors"
          >
            <Linkedin className="w-4 h-4" />
          </a>
        </div>
      </div>
    </footer>
  );
};
