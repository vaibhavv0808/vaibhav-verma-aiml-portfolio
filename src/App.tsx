import React, { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { PORTFOLIO_DATA } from './data/portfolioData';
import { ScrollPhase } from './utils/scrollMath';
import { LandscapeEnvironment } from './components/LandscapeEnvironment';
import { IntroExperience } from './components/IntroExperience';
import { PortfolioNavigation } from './components/PortfolioNavigation';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { ResearchSection } from './components/ResearchSection';
import { ProjectShowcase } from './components/ProjectShowcase';
import { SkillsSection } from './components/SkillsSection';
import { EducationTimeline } from './components/EducationTimeline';
import { CredentialsGallery } from './components/CredentialsGallery';
import { CreativeSection } from './components/CreativeSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';

const ScrollKeeperAssistant = lazy(() =>
  import('./components/ScrollKeeperAssistant').then((m) => ({
    default: m.ScrollKeeperAssistant,
  })),
);

const SESSION_KEY = 'vaibhav_scroll_intro_seen_v2';

function shouldSkipIntroInitially(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  if (params.get('autostart') === '1') return true;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
  try {
    return window.sessionStorage.getItem(SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export default function App() {
  const [introDone, setIntroDone] = useState<boolean>(() => shouldSkipIntroInitially());
  const [introKey, setIntroKey] = useState<number>(0);
  const [introPhase, setIntroPhase] = useState<ScrollPhase>(() =>
    shouldSkipIntroInitially() ? 'complete' : 'closed',
  );
  const [backdropOpacity, setBackdropOpacity] = useState<number>(() =>
    shouldSkipIntroInitially() ? 1 : 0,
  );
  const [activeSection, setActiveSection] = useState<string>('home');

  const { landscapeImagePath, introBackdropPath } = PORTFOLIO_DATA.owner;

  // Lock body scroll while the opening scroll animation is active
  useEffect(() => {
    if (!introDone) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prev;
      };
    }
    document.body.style.overflow = '';
  }, [introDone]);

  // Expose semantic state attribute for automated inspection
  useEffect(() => {
    document.body.dataset.state = introDone ? 'portfolio' : introPhase;
  }, [introDone, introPhase]);

  // Active-section scroll spy for subtle orange nav underline
  useEffect(() => {
    if (!introDone) return;
    const sectionIds = PORTFOLIO_DATA.navigation.map((n) => n.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0 || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        let bestId = '';
        let bestRatio = 0;
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio > bestRatio) {
            bestRatio = entry.intersectionRatio;
            bestId = entry.target.id;
          }
        }
        if (bestId) setActiveSection(bestId);
      },
      {
        rootMargin: '-28% 0px -45% 0px',
        threshold: [0.1, 0.25, 0.5, 0.75],
      },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [introDone]);

  const handleIntroComplete = useCallback(() => {
    try {
      window.sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
    setBackdropOpacity(1);
    setIntroPhase('complete');
    setIntroDone(true);
  }, []);

  const handleReplayOpening = useCallback(() => {
    try {
      window.sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
    setBackdropOpacity(0);
    setIntroPhase('closed');
    setIntroDone(false);
    setIntroKey((k) => k + 1);
  }, []);

  return (
    <div className="relative min-h-screen bg-[#101010] text-[#F5F2EB]">
      {/* Skip-to-content accessibility link */}
      <a
        href="#home"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[80] focus:bg-[#FF7926] focus:text-[#101010] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold"
      >
        Skip to content
      </a>

      {/* Fullscreen Japanese landscape environment (exact supplied image) */}
      <LandscapeEnvironment
        landscapeImagePath={landscapeImagePath}
        opacity={backdropOpacity}
      />

      {/* Signature 8-Stage Ninja Scroll Opening Experience */}
      {!introDone && (
        <IntroExperience
          key={introKey}
          landscapeImagePath={landscapeImagePath}
          introBackdropPath={introBackdropPath}
          onPhaseChange={setIntroPhase}
          onBackdropOpacityChange={setBackdropOpacity}
          onComplete={handleIntroComplete}
        />
      )}

      {/* Main Portfolio Shell */}
      <PortfolioNavigation activeSection={activeSection} visible={introDone} />

      <main
        className={`relative z-10 transition-opacity duration-500 ${
          introDone ? 'opacity-100' : 'opacity-0 pointer-events-none select-none'
        }`}
        aria-hidden={!introDone}
      >
        <HeroSection revealed={introDone} />
        <AboutSection />
        <ResearchSection />
        <ProjectShowcase />
        <SkillsSection />
        <EducationTimeline />
        <CredentialsGallery />
        <CreativeSection />
        <ContactSection />
      </main>

      {introDone && <Footer onReplayOpening={handleReplayOpening} />}

      {/* Lazy-loaded AI Portfolio Assistant — shown ONLY after intro scroll completes or is skipped */}
      {introDone && (
        <Suspense fallback={null}>
          <ScrollKeeperAssistant />
        </Suspense>
      )}
    </div>
  );
}
