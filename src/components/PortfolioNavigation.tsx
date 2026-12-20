import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolioData';

interface PortfolioNavigationProps {
  activeSection: string;
  visible: boolean;
}

export const PortfolioNavigation: React.FC<PortfolioNavigationProps> = ({
  activeSection,
  visible,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  const handleLinkClick = () => {
    setMobileOpen(false);
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-[#101010]/92 border-b border-[#382A20]/70 py-3'
          : 'bg-transparent border-b border-transparent py-4'
      } ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4 pointer-events-none'}`}
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 flex items-center justify-between gap-6">
        {/* Brand wordmark */}
        <a
          href="#home"
          className="font-serif-editorial text-xl sm:text-2xl tracking-wide text-[#F5F2EB] whitespace-nowrap shrink-0 hover:text-[#FF7926] transition-colors"
        >
          Vaibhav Verma<span className="text-[#FF7926]">.</span>
        </a>

        {/* Desktop navigation — clean unboxed typography with subtle orange underline indicator */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-6">
          {PORTFOLIO_DATA.navigation.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                aria-current={isActive ? 'true' : undefined}
                className={`relative py-1 text-[13px] tracking-[0.03em] whitespace-nowrap shrink-0 transition-colors ${
                  isActive ? 'text-[#F5F2EB]' : 'text-[#A6A6A6] hover:text-[#F5F2EB]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#FF7926] origin-left transition-transform duration-300 ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="lg:hidden inline-flex items-center justify-center w-11 h-11 text-[#F5F2EB] border border-[#382A20] hover:border-[#FF7926]/80 bg-[#101010]/80 transition-colors cursor-pointer shrink-0"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Responsive mobile drawer */}
      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="lg:hidden bg-[#101010]/98 border-t border-b border-[#382A20]/80 mt-3.5 px-6 py-5"
        >
          <ul className="grid grid-cols-2 gap-x-4 gap-y-1">
            {PORTFOLIO_DATA.navigation.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={handleLinkClick}
                    aria-current={isActive ? 'true' : undefined}
                    className={`flex items-center gap-2.5 py-2.5 text-sm min-h-[44px] border-b border-[#382A20]/40 transition-colors ${
                      isActive ? 'text-[#FF7926]' : 'text-[#F5F2EB]/90 hover:text-[#FF7926]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-px transition-all ${
                        isActive ? 'w-4 bg-[#FF7926]' : 'w-2 bg-[#382A20]'
                      }`}
                    />
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
};
