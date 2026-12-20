import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollPhase } from '../utils/scrollMath';
import { assetUrl } from '../utils/assetUrl';
import { MapleLeaves } from './MapleLeaves';

interface IntroExperienceProps {
  landscapeImagePath: string;
  introBackdropPath: string;
  onPhaseChange: (phase: ScrollPhase) => void;
  onBackdropOpacityChange: (opacity: number) => void;
  onComplete: () => void;
}

const REF_W = 1639;
const REF_H = 959;
const REF_ASPECT = REF_W / REF_H;

// Exact pixel crop box shared by all 4 extracted scroll RGBA PNG layers inside 1639×959
const CROP_X = 144;
const CROP_Y = 336;
const CROP_W = 1350;
const CROP_H = 364;
const SCROLL_CENTER_X = CROP_X + CROP_W / 2; // 819
const SCROLL_CENTER_Y = CROP_Y + CROP_H / 2; // 518
const SCROLL_ASPECT = CROP_W / CROP_H; // ~3.7088

const ASSET_NARUTO_CLEAN = assetUrl('/assets/intro/naruto-clean-bg.jpg');
const ASSET_SCROLL_FULL = assetUrl('/assets/intro/scroll-full.png');
const ASSET_SCROLL_BODY = assetUrl('/assets/intro/scroll-body.png');
const ASSET_SCROLL_STRAP = assetUrl('/assets/intro/scroll-strap.png');
const ASSET_SCROLL_BUCKLE = assetUrl('/assets/intro/scroll-buckle.png');

interface LayoutMetrics {
  vw: number;
  vh: number;
  isPortrait: boolean;
  // Base 1639×959 frame matched identically to the landing reference image
  frameW: number;
  frameH: number;
  frameLeft: number;
  frameTop: number;
  // Exact extracted scroll bounds aligned pixel-for-pixel onto the landing frame
  scrollLeft: number;
  scrollTop: number;
  scrollW: number;
  scrollH: number;
  scrollCx: number;
  scrollCy: number;
  // Target scale when rotated +90° clockwise into vertical center pose
  verticalScale: number;
  // Reveal landscape frame (anchored left -> unrolls right -> expands to full viewport)
  revealW: number;
  revealH: number;
  revealLeft: number;
  revealTop: number;
  // Roller scale during unroll so its vertical height matches the reveal frame height
  rollerScale: number;
  rollerVisualW: number;
}

function computeMetrics(vw: number, vh: number): LayoutMetrics {
  const aspect = vw / Math.max(1, vh);
  const isPortrait = aspect < 1.15;

  // On landscape/desktop: cover matches fullscreen reference frame with 0px jump.
  // On portrait phones/tablets: contain preserves the entire scroll silhouette unclipped on pure black.
  const baseScale = isPortrait
    ? Math.min(vw / REF_W, vh / REF_H)
    : Math.max(vw / REF_W, vh / REF_H);

  const frameW = REF_W * baseScale;
  const frameH = REF_H * baseScale;
  const frameLeft = (vw - frameW) / 2;
  const frameTop = (vh - frameH) / 2;

  const scrollLeft = frameLeft + CROP_X * baseScale;
  const scrollTop = frameTop + CROP_Y * baseScale;
  const scrollW = CROP_W * baseScale;
  const scrollH = CROP_H * baseScale;
  const scrollCx = frameLeft + SCROLL_CENTER_X * baseScale;
  const scrollCy = frameTop + SCROLL_CENTER_Y * baseScale;

  // When rotated +90°, original scrollW becomes vertical height and scrollH becomes roller thickness
  const targetVertH = isPortrait
    ? Math.min(vh * 0.62, vw * 1.48)
    : Math.min(vh * 0.74, vw * 0.92);
  const verticalScale = Math.max(0.5, targetVertH / Math.max(1, scrollW));

  // Unrolled artwork frame (16:9 ratio honoring Mount Fuji composition cleanly inside viewport)
  let revealH: number;
  let revealW: number;
  if (isPortrait) {
    revealW = Math.min(vw * 0.88, vh * 0.56 * REF_ASPECT);
    revealH = Math.min(vh * 0.54, revealW / REF_ASPECT);
    revealW = revealH * REF_ASPECT;
    if (revealW > vw * 0.88) {
      revealW = vw * 0.88;
      revealH = revealW / REF_ASPECT;
    }
  } else {
    revealH = Math.min(vh * 0.66, (vw * 0.78) / REF_ASPECT);
    revealW = revealH * REF_ASPECT;
  }

  const revealLeft = (vw - revealW) / 2;
  const revealTop = (vh - revealH) / 2;

  // Match roller height slightly taller than revealH so metallic ferrules frame top & bottom cleanly
  const desiredRollerH = Math.min(vh * 0.88, revealH * 1.15);
  const rollerScale = Math.max(0.45, desiredRollerH / Math.max(1, scrollW));
  const rollerVisualW = scrollH * rollerScale;

  return {
    vw,
    vh,
    isPortrait,
    frameW,
    frameH,
    frameLeft,
    frameTop,
    scrollLeft,
    scrollTop,
    scrollW,
    scrollH,
    scrollCx,
    scrollCy,
    verticalScale,
    revealW,
    revealH,
    revealLeft,
    revealTop,
    rollerScale,
    rollerVisualW,
  };
}

export const IntroExperience: React.FC<IntroExperienceProps> = ({
  landscapeImagePath,
  introBackdropPath,
  onPhaseChange,
  onBackdropOpacityChange,
  onComplete,
}) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const exactLandingRef = useRef<HTMLImageElement | null>(null);
  const cleanBgWrapRef = useRef<HTMLDivElement | null>(null);
  const particlesRef = useRef<HTMLDivElement | null>(null);

  // Scroll animation group (centered on the exact scroll midpoint)
  const scrollGroupRef = useRef<HTMLDivElement | null>(null);
  const scrollFullImgRef = useRef<HTMLImageElement | null>(null);
  const scrollLayersWrapRef = useRef<HTMLDivElement | null>(null);
  const scrollBodyImgRef = useRef<HTMLImageElement | null>(null);
  const scrollStrapImgRef = useRef<HTMLImageElement | null>(null);
  const scrollBuckleImgRef = useRef<HTMLImageElement | null>(null);
  const rollerGlowRef = useRef<HTMLDivElement | null>(null);
  const rollerEdgeShadowRef = useRef<HTMLDivElement | null>(null);

  // Revealed landscape artwork panel (single-sided left->right clip reveal + fullscreen expand)
  const revealWrapRef = useRef<HTMLDivElement | null>(null);
  const revealFrameRef = useRef<HTMLDivElement | null>(null);
  const revealImgRef = useRef<HTMLImageElement | null>(null);
  const revealEdgeGlowRef = useRef<HTMLDivElement | null>(null);

  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const startedRef = useRef(false);
  const lastPhaseRef = useRef<ScrollPhase>('closed');

  const onPhaseChangeRef = useRef(onPhaseChange);
  const onBackdropOpacityChangeRef = useRef(onBackdropOpacityChange);
  const onCompleteRef = useRef(onComplete);
  onPhaseChangeRef.current = onPhaseChange;
  onBackdropOpacityChangeRef.current = onBackdropOpacityChange;
  onCompleteRef.current = onComplete;

  const [uiPhase, setUiPhase] = useState<ScrollPhase>('closed');
  const [metrics, setMetrics] = useState<LayoutMetrics>(() => {
    if (typeof window === 'undefined') return computeMetrics(1440, 900);
    return computeMetrics(window.innerWidth, window.innerHeight);
  });

  const emitPhase = useCallback((phase: ScrollPhase) => {
    if (phase === lastPhaseRef.current) return;
    lastPhaseRef.current = phase;
    setUiPhase(phase);
    onPhaseChangeRef.current(phase);
  }, []);

  // Preload all extracted scroll assets + reconstructed background + target landscape immediately
  useEffect(() => {
    const urls = [
      assetUrl(introBackdropPath),
      ASSET_NARUTO_CLEAN,
      ASSET_SCROLL_FULL,
      ASSET_SCROLL_BODY,
      ASSET_SCROLL_STRAP,
      ASSET_SCROLL_BUCKLE,
      assetUrl(landscapeImagePath),
    ];
    urls.forEach((src) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
    });
  }, [introBackdropPath, landscapeImagePath]);

  // Keep layout coordinates locked to viewport changes while idle
  useLayoutEffect(() => {
    const update = () => {
      if (startedRef.current) return;
      setMetrics(computeMetrics(window.innerWidth, window.innerHeight));
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  // Ensure initial DOM transform state matches the untouched landing image pixel-for-pixel
  useLayoutEffect(() => {
    if (startedRef.current) return;
    const scrollGroup = scrollGroupRef.current;
    const exactLanding = exactLandingRef.current;
    const cleanBg = cleanBgWrapRef.current;
    const scrollFull = scrollFullImgRef.current;
    const scrollLayers = scrollLayersWrapRef.current;
    const revealWrap = revealWrapRef.current;
    const revealFrame = revealFrameRef.current;
    const revealImg = revealImgRef.current;
    const rollerShadow = rollerEdgeShadowRef.current;
    const rollerGlow = rollerGlowRef.current;
    const revealEdgeGlow = revealEdgeGlowRef.current;
    const strap = scrollStrapImgRef.current;
    const buckle = scrollBuckleImgRef.current;
    const body = scrollBodyImgRef.current;

    if (exactLanding) gsap.set(exactLanding, { opacity: 1 });
    if (cleanBg) gsap.set(cleanBg, { opacity: 0 });
    if (scrollFull) gsap.set(scrollFull, { opacity: 0 });
    if (scrollLayers) gsap.set(scrollLayers, { opacity: 0 });
    if (body) gsap.set(body, { scaleY: 1, opacity: 1, filter: 'brightness(1)' });
    if (strap) gsap.set(strap, { x: 0, y: 0, rotation: 0, scale: 1, opacity: 1 });
    if (buckle) gsap.set(buckle, { x: 0, y: 0, rotation: 0, scale: 1, opacity: 1, filter: 'brightness(1)' });
    if (rollerGlow) gsap.set(rollerGlow, { opacity: 0, scale: 0.9 });
    if (rollerShadow) gsap.set(rollerShadow, { opacity: 0 });
    if (revealEdgeGlow) gsap.set(revealEdgeGlow, { opacity: 0 });

    if (scrollGroup) {
      gsap.set(scrollGroup, {
        x: 0,
        y: 0,
        rotation: 0,
        scale: 1,
        scaleY: 1,
        opacity: 1,
        transformOrigin: '50% 50%',
      });
    }

    if (revealWrap) {
      gsap.set(revealWrap, {
        opacity: 0,
        left: metrics.revealLeft,
        top: metrics.revealTop,
        width: metrics.revealW,
        height: metrics.revealH,
      });
    }
    if (revealFrame) {
      gsap.set(revealFrame, {
        clipPath: 'inset(0% 100% 0% 0%)',
      });
    }
    if (revealImg) {
      gsap.set(revealImg, {
        scale: 1.04,
      });
    }
  }, [metrics]);

  const handleSkip = useCallback(() => {
    if (timelineRef.current) {
      timelineRef.current.kill();
      timelineRef.current = null;
    }
    startedRef.current = true;
    onBackdropOpacityChangeRef.current(1);
    emitPhase('complete');
    onCompleteRef.current();
  }, [emitPhase]);

  const triggerUnseal = useCallback(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      onBackdropOpacityChangeRef.current(1);
      emitPhase('complete');
      onCompleteRef.current();
      return;
    }

    const m = computeMetrics(window.innerWidth, window.innerHeight);
    setMetrics(m);

    const exactLanding = exactLandingRef.current;
    const cleanBg = cleanBgWrapRef.current;
    const particles = particlesRef.current;
    const scrollGroup = scrollGroupRef.current;
    const scrollFull = scrollFullImgRef.current;
    const scrollLayers = scrollLayersWrapRef.current;
    const body = scrollBodyImgRef.current;
    const strap = scrollStrapImgRef.current;
    const buckle = scrollBuckleImgRef.current;
    const rollerGlow = rollerGlowRef.current;
    const rollerShadow = rollerEdgeShadowRef.current;
    const revealWrap = revealWrapRef.current;
    const revealFrame = revealFrameRef.current;
    const revealImg = revealImgRef.current;
    const revealEdgeGlow = revealEdgeGlowRef.current;
    const rootEl = rootRef.current;

    if (
      !exactLanding ||
      !cleanBg ||
      !scrollGroup ||
      !scrollFull ||
      !scrollLayers ||
      !body ||
      !strap ||
      !buckle ||
      !revealWrap ||
      !revealFrame ||
      !revealImg
    ) {
      handleSkip();
      return;
    }

    const centerDx = m.vw / 2 - m.scrollCx;
    const centerDy = m.vh / 2 - m.scrollCy;

    // Position the vertical roller so its left edge starts directly at revealLeft
    // Note: when rotated +90°, local Y points LEFT on screen and local X points DOWN on screen.
    // The roller's visual horizontal span is scrollH * rollerScale.
    // We place the roller center slightly inside the left edge so paper visibly unrolls out of its cylinder!
    const rollerStartCenterX = m.revealLeft;
    const rollerEndCenterX = m.revealLeft + m.revealW;
    const rollerCenterY = m.revealTop + m.revealH / 2;

    const tl = gsap.timeline({
      onComplete: () => {
        onBackdropOpacityChangeRef.current(1);
        emitPhase('complete');
        onCompleteRef.current();
      },
    });

    // STAGE 2: Zero-jump swap from exact landing frame to clean Naruto + extracted transparent scroll
    tl.add(() => emitPhase('interacting'), 0);
    tl.set([cleanBg, scrollFull], { opacity: 1 }, 0);
    tl.set(exactLanding, { opacity: 0 }, 0);

    // Subtle tactile press & warm rim awakening (Naruto stays completely stationary!)
    tl.to(
      scrollGroup,
      {
        scale: 0.965,
        duration: 0.14,
        ease: 'power2.out',
      },
      0,
    );
    tl.to(
      scrollGroup,
      {
        scale: 1.015,
        duration: 0.2,
        ease: 'power2.inOut',
      },
      0.14,
    );
    if (rollerGlow) {
      tl.to(
        rollerGlow,
        {
          opacity: 0.65,
          scale: 1.12,
          duration: 0.34,
          ease: 'power2.out',
        },
        0.02,
      );
    }

    // STAGE 3: Rotate exact extracted scroll +90° clockwise into vertical pose while Naruto stays stationary
    tl.add(() => emitPhase('rotating'), 0.34);
    tl.to(
      scrollGroup,
      {
        x: centerDx,
        y: centerDy,
        rotation: 90,
        scale: m.verticalScale,
        duration: 0.96,
        ease: 'power3.inOut',
      },
      0.34,
    );

    // Seamless pixel-identical swap from single scroll image -> separated body + strap + buckle layers
    tl.set(scrollLayers, { opacity: 1 }, 1.26);
    tl.set(scrollFull, { opacity: 0 }, 1.3);

    // STAGE 4: Buckle unlock + leather strap release (inside +90° local axes: -Y = RIGHT on screen, -X = UP on screen)
    tl.add(() => emitPhase('unbuckling'), 1.32);

    // Buckle metallic catch lifts out to the right, glints bright, rotates slightly, and releases
    tl.to(
      buckle,
      {
        y: -18,
        x: -6,
        scale: 1.08,
        rotation: -6,
        filter: 'brightness(1.45)',
        duration: 0.22,
        ease: 'back.out(1.7)',
      },
      1.32,
    );
    tl.to(
      buckle,
      {
        y: -86,
        x: -18,
        scale: 1.14,
        rotation: -18,
        opacity: 0,
        duration: 0.42,
        ease: 'power2.in',
      },
      1.54,
    );

    // Leather strap loosens and whips sideways off the vertical cylinder revealing pebbled leather underneath
    tl.to(
      strap,
      {
        y: -14,
        scaleX: 1.03,
        duration: 0.18,
        ease: 'power2.out',
      },
      1.52,
    );
    tl.to(
      strap,
      {
        y: -190,
        x: 16,
        rotation: 9,
        scaleY: 1.08,
        opacity: 0,
        duration: 0.56,
        ease: 'power3.in',
      },
      1.7,
    );

    // Subtle release recoil on the unbuckled vertical scroll body
    tl.to(
      body,
      {
        scaleY: 1.025,
        duration: 0.18,
        ease: 'power2.out',
      },
      1.68,
    );
    tl.to(
      body,
      {
        scaleY: 1.0,
        duration: 0.24,
        ease: 'power2.inOut',
      },
      1.86,
    );

    // Glide unbuckled vertical roller cleanly to the anchored left side of the reveal frame
    const moveStart = 2.18;
    tl.to(
      scrollGroup,
      {
        x: rollerStartCenterX - m.scrollCx,
        y: rollerCenterY - m.scrollCy,
        scale: m.rollerScale,
        duration: 0.52,
        ease: 'power3.inOut',
      },
      moveStart,
    );
    if (rollerGlow) {
      tl.to(
        rollerGlow,
        {
          opacity: 0.35,
          duration: 0.45,
          ease: 'power2.out',
        },
        moveStart,
      );
    }

    // Prepare artwork panel strictly hidden at left edge before rolling begins
    const unrollStart = 2.66;
    const unrollDur = 1.66;
    tl.set(
      revealWrap,
      {
        opacity: 1,
        left: m.revealLeft,
        top: m.revealTop,
        width: m.revealW,
        height: m.revealH,
      },
      unrollStart,
    );
    tl.set(revealFrame, { clipPath: 'inset(0% 100% 0% 0%)' }, unrollStart);
    if (rollerShadow) tl.set(rollerShadow, { opacity: 0.9 }, unrollStart);
    if (revealEdgeGlow) tl.set(revealEdgeGlow, { opacity: 0.85 }, unrollStart);

    // STAGE 5 & 6: Single-sided left-to-right rolling reveal of the Japanese landscape artwork
    tl.add(() => emitPhase('unrolling'), unrollStart);
    tl.add(() => emitPhase('revealing'), unrollStart + unrollDur * 0.45);

    const clipProxy = { rightInset: 100 };
    tl.to(
      clipProxy,
      {
        rightInset: 0,
        duration: unrollDur,
        ease: 'power2.inOut',
        onUpdate: () => {
          const p = clipProxy.rightInset;
          revealFrame.style.clipPath = `inset(0% ${p}% 0% 0%)`;
          if (revealEdgeGlow) {
            revealEdgeGlow.style.left = `${100 - p}%`;
          }
        },
      },
      unrollStart,
    );

    // Sweep the extracted vertical scroll roller right along the exact unveiling edge
    tl.to(
      scrollGroup,
      {
        x: rollerEndCenterX - m.scrollCx,
        duration: unrollDur,
        ease: 'power2.inOut',
      },
      unrollStart,
    );
    // Single-sided rolling physics: cylinder thins slightly as the landscape sheet unwinds
    tl.to(
      body,
      {
        scaleY: 0.86,
        duration: unrollDur,
        ease: 'power2.inOut',
      },
      unrollStart,
    );

    // Subtle parallax settle inside the revealed Mount Fuji artwork
    tl.to(
      revealImg,
      {
        scale: 1.0,
        duration: unrollDur + 0.55,
        ease: 'power2.out',
      },
      unrollStart,
    );

    // Warm up underlying Naruto dim slightly as Mount Fuji brightens inside the scroll
    tl.to(
      cleanBg,
      {
        opacity: 0.58,
        duration: unrollDur * 0.85,
        ease: 'power1.inOut',
      },
      unrollStart + 0.2,
    );

    // STAGE 7: Seamless fullscreen expansion into the live portfolio landscape background
    const expandStart = unrollStart + unrollDur - 0.04;
    const expandDur = 0.92;
    tl.add(() => {
      emitPhase('transitioning');
      if (rootEl) rootEl.style.backgroundColor = 'transparent';
    }, expandStart);

    // Push right roller cleanly offscreen & fade out
    tl.to(
      scrollGroup,
      {
        x: m.vw + m.rollerVisualW * 0.75 - m.scrollCx,
        opacity: 0,
        duration: expandDur * 0.72,
        ease: 'power3.in',
      },
      expandStart,
    );
    if (rollerShadow) {
      tl.to(rollerShadow, { opacity: 0, duration: 0.28 }, expandStart);
    }
    if (revealEdgeGlow) {
      tl.to(revealEdgeGlow, { opacity: 0, duration: 0.35 }, expandStart);
    }
    if (particles) {
      tl.to(particles, { opacity: 0, duration: 0.45 }, expandStart);
    }

    // Expand the revealed Japanese landscape artwork smoothly to 100vw × 100vh full bleed
    tl.to(
      revealWrap,
      {
        left: 0,
        top: 0,
        width: m.vw,
        height: m.vh,
        duration: expandDur,
        ease: 'power3.inOut',
      },
      expandStart,
    );

    // Fade clean Naruto backdrop out completely behind the expanding artwork
    tl.to(
      cleanBg,
      {
        opacity: 0,
        duration: expandDur * 0.6,
        ease: 'power2.out',
      },
      expandStart,
    );

    // Sync the real underlying LandscapeEnvironment right to opacity 1 so unmount has zero flicker
    const bgProxy = { op: 0 };
    tl.to(
      bgProxy,
      {
        op: 1,
        duration: 0.34,
        ease: 'power1.out',
        onUpdate: () => onBackdropOpacityChangeRef.current(bgProxy.op),
      },
      expandStart + expandDur * 0.56,
    );

    // Soft crossfade off the intro reveal layer once the identical LandscapeEnvironment beneath is 100% opaque
    tl.to(
      revealWrap,
      {
        opacity: 0,
        duration: 0.22,
        ease: 'power1.out',
      },
      expandStart + expandDur + 0.02,
    );

    timelineRef.current = tl;
  }, [emitPhase, handleSkip]);

  useEffect(() => {
    return () => {
      if (timelineRef.current) {
        timelineRef.current.kill();
        timelineRef.current = null;
      }
    };
  }, []);

  // Keyboard support: Enter/Space unseals, Escape skips
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleSkip();
        return;
      }
      if (uiPhase === 'closed' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        triggerUnseal();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [uiPhase, triggerUnseal, handleSkip]);

  const isClosed = uiPhase === 'closed';

  // Keep reconstructed Naruto backdrop locked to the exact same frame as the landing reference image
  // across mobile, tablet, and desktop so the handoff has 0px jump and Naruto stays stationary.
  const narutoCleanStyle: React.CSSProperties = {
    left: metrics.frameLeft,
    top: metrics.frameTop,
    width: metrics.frameW,
    height: metrics.frameH,
  };

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-50 overflow-hidden bg-[#000000]"
      data-testid="intro-experience"
      data-phase={uiPhase}
      style={{
        transition: 'background-color 320ms ease',
      }}
    >
      {/* Reconstructed Naruto backdrop (scroll cleanly removed, stays completely stationary during rotation/unrolling) */}
      <div
        ref={cleanBgWrapRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden opacity-0"
      >
        <img
          src={ASSET_NARUTO_CLEAN}
          alt=""
          className="absolute select-none max-w-none"
          style={narutoCleanStyle}
          draggable={false}
        />
        {/* Portrait-only feather so the horizontal top/bottom boundary melts seamlessly into pure black */}
        {metrics.isPortrait && (
          <div
            className="pointer-events-none absolute"
            style={{
              ...narutoCleanStyle,
              background:
                'linear-gradient(180deg, #000000 0%, rgba(0,0,0,0) 14%, rgba(0,0,0,0) 84%, #000000 100%)',
            }}
          />
        )}
        {/* Subtle dark edge scrim keeps focus on the unbuckling scroll and Mount Fuji reveal */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 64% at 50% 50%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.48) 100%)',
          }}
        />
      </div>

      {/* Subtle floating orange maple leaves & atmospheric embers */}
      <div ref={particlesRef} aria-hidden="true" className="pointer-events-none fixed inset-0">
        <MapleLeaves count={6} intensity="intro" />
      </div>

      {/* Revealed Japanese landscape artwork — strictly anchored at left edge and unrolled left-to-right */}
      <div
        ref={revealWrapRef}
        className="pointer-events-none fixed z-[14] opacity-0 overflow-hidden"
        data-testid="scroll-reveal-panel"
        style={{
          left: metrics.revealLeft,
          top: metrics.revealTop,
          width: metrics.revealW,
          height: metrics.revealH,
        }}
      >
        <div
          ref={revealFrameRef}
          className="relative w-full h-full overflow-hidden shadow-[0_24px_80px_rgba(0,0,0,0.72)]"
          style={{ clipPath: 'inset(0% 100% 0% 0%)' }}
        >
          <img
            ref={revealImgRef}
            src={assetUrl(landscapeImagePath)}
            alt="Japanese landscape with Mount Fuji and orange sun revealed from the scroll"
            className="w-full h-full object-cover object-center select-none"
            draggable={false}
          />
          {/* Subtle inner left-edge parchment binding shadow where the sheet anchors */}
          <div
            className="pointer-events-none absolute inset-y-0 left-0 w-10"
            style={{
              background:
                'linear-gradient(90deg, rgba(12,8,6,0.52) 0%, rgba(12,8,6,0.16) 45%, rgba(12,8,6,0) 100%)',
            }}
          />
          {/* Subtle warm orange rim sheen traveling right along the unrolling edge */}
          <div
            ref={revealEdgeGlowRef}
            className="pointer-events-none absolute inset-y-0 w-14 -translate-x-full opacity-0"
            style={{
              left: '0%',
              background:
                'linear-gradient(90deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.34) 72%, rgba(255,140,56,0.22) 96%, rgba(0,0,0,0.65) 100%)',
            }}
          />
        </div>
      </div>

      {/* Exact untouched uploaded landing image — guarantees 100% identical initial frame & zero visual jump on click */}
      <img
        ref={exactLandingRef}
        src={assetUrl(introBackdropPath)}
        alt="Vaibhav Verma — Scroll of Exploration"
        className="pointer-events-none fixed z-[12] select-none max-w-none"
        data-testid="intro-exact-landing"
        style={{
          left: metrics.frameLeft,
          top: metrics.frameTop,
          width: metrics.frameW,
          height: metrics.frameH,
          maskImage: metrics.isPortrait
            ? 'linear-gradient(180deg, transparent 0%, black 12%, black 88%, transparent 100%)'
            : undefined,
          WebkitMaskImage: metrics.isPortrait
            ? 'linear-gradient(180deg, transparent 0%, black 12%, black 88%, transparent 100%)'
            : undefined,
        }}
        draggable={false}
      />

      {/* Extracted real leather scroll asset (pixel-aligned 1:1 over the landing frame, rotates +90°, unbuckles, rolls left->right) */}
      <div
        ref={scrollGroupRef}
        className="pointer-events-none fixed z-[18]"
        data-testid="extracted-scroll-group"
        style={{
          left: metrics.scrollLeft,
          top: metrics.scrollTop,
          width: metrics.scrollW,
          height: metrics.scrollH,
          transformOrigin: '50% 50%',
          willChange: 'transform, opacity',
        }}
      >
        {/* Subtle warm aura behind the leather scroll during awakening/rotation */}
        <div
          ref={rollerGlowRef}
          aria-hidden="true"
          className="absolute -inset-x-[8%] -inset-y-[32%] rounded-full opacity-0"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(255,121,38,0.28) 0%, rgba(255,90,18,0.09) 46%, rgba(0,0,0,0) 72%)',
            filter: 'blur(18px)',
          }}
        />

        {/* Soft rolling cast shadow falling along the left (trailing) edge of the vertical roller as it unrolls rightward */}
        <div
          ref={rollerEdgeShadowRef}
          aria-hidden="true"
          className="absolute inset-x-[14%] -bottom-[20%] h-[24%] opacity-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(0,0,0,0.58) 0%, rgba(0,0,0,0.18) 55%, rgba(0,0,0,0) 100%)',
          }}
        />

        {/* Intact extracted scroll used for zero-jump handoff & smooth 90° rotation */}
        <img
          ref={scrollFullImgRef}
          src={ASSET_SCROLL_FULL}
          alt=""
          className="absolute inset-0 w-full h-full object-fill select-none opacity-0"
          style={{
            filter: 'drop-shadow(0 18px 34px rgba(0,0,0,0.65))',
          }}
          draggable={false}
        />

        {/* Separated pixel-accurate layers revealed right after rotation for buckle unlock & strap release */}
        <div ref={scrollLayersWrapRef} className="absolute inset-0 opacity-0">
          <img
            ref={scrollBodyImgRef}
            src={ASSET_SCROLL_BODY}
            alt=""
            className="absolute inset-0 w-full h-full object-fill select-none"
            style={{
              transformOrigin: '50% 50%',
              filter: 'drop-shadow(0 18px 34px rgba(0,0,0,0.72))',
            }}
            draggable={false}
          />
          <img
            ref={scrollStrapImgRef}
            src={ASSET_SCROLL_STRAP}
            alt=""
            className="absolute inset-0 w-full h-full object-fill select-none"
            style={{
              transformOrigin: '50% 50%',
              willChange: 'transform, opacity',
            }}
            draggable={false}
          />
          <img
            ref={scrollBuckleImgRef}
            src={ASSET_SCROLL_BUCKLE}
            alt=""
            className="absolute inset-0 w-full h-full object-fill select-none"
            style={{
              transformOrigin: '50% 56%',
              willChange: 'transform, opacity, filter',
            }}
            draggable={false}
          />
        </div>
      </div>

      {/* Minimal Skip Intro control */}
      <div className="fixed top-0 right-0 z-[30] px-5 sm:px-9 py-5 sm:py-6">
        <button
          type="button"
          onClick={handleSkip}
          className="text-xs font-mono tracking-[0.16em] uppercase text-[#F5F2EB]/85 hover:text-[#FF7926] border border-[#382A20] hover:border-[#FF7926]/80 bg-[#101010]/78 px-4 py-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
        >
          Skip Intro
        </button>
      </div>

      {/* Fullscreen interactive click/tap target while closed with subtle prompt below the scroll */}
      {isClosed && (
        <button
          type="button"
          onClick={triggerUnseal}
          aria-label="Tap to Unseal Portfolio Scroll"
          className="fixed inset-0 z-[24] flex flex-col items-center justify-end pb-12 sm:pb-14 cursor-pointer bg-transparent focus-visible:outline-offset-[-6px]"
        >
          <span className="sr-only">Open the Scroll of Exploration</span>
          <div className="flex flex-col items-center gap-2.5 text-center px-4">
            <span className="h-px w-10 bg-[#FF7926]/85" aria-hidden="true" />
            <p className="animate-subtle-breathe font-serif-editorial text-2xl sm:text-3xl tracking-[0.06em] text-[#F5F2EB] drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
              Tap to Unseal
            </p>
          </div>
        </button>
      )}
    </div>
  );
};
