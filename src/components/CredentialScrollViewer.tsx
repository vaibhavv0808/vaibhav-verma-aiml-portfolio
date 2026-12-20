import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  Maximize2,
  Minimize2,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { CredentialItem } from '../data/portfolioData';
import { assetUrl } from '../utils/assetUrl';

interface CredentialScrollViewerProps {
  items: CredentialItem[];
  activeIndex: number;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
}

/**
 * Interactive horizontal crimson certificate scroll viewer.
 * Animation strictly keeps the scroll HORIZONTAL:
 * 1) Dark metallic buckle unlocks
 * 2) Leather strap releases & drops away
 * 3) Single crimson-brown cylindrical roller rotates around its horizontal axis
 *    and travels vertically DOWNWARD, progressively revealing the original certificate
 * 4) Closing reverses the sequence back into the cylinder and refastens the strap.
 */
export const CredentialScrollViewer: React.FC<CredentialScrollViewerProps> = ({
  items,
  activeIndex,
  onClose,
  onChangeIndex,
}) => {
  const current = items[activeIndex];
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const animStateRef = useRef({ buckle: 0, strap: 0, unroll: 0, backdrop: 0 });
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const isClosingRef = useRef(false);

  const [anim, setAnim] = useState({ buckle: 0, strap: 0, unroll: 0, backdrop: 0 });
  const [zoom, setZoom] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const playOpen = useCallback(() => {
    if (tlRef.current) tlRef.current.kill();
    isClosingRef.current = false;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      const done = { buckle: 1, strap: 1, unroll: 1, backdrop: 1 };
      animStateRef.current = done;
      setAnim(done);
      return;
    }

    const st = animStateRef.current;
    st.buckle = 0;
    st.strap = 0;
    st.unroll = 0;
    st.backdrop = 0;
    setAnim({ ...st });

    const tl = gsap.timeline({
      onUpdate: () => {
        setAnim({ ...animStateRef.current });
      },
    });
    tl.to(st, { backdrop: 1, duration: 0.28, ease: 'power2.out' }, 0);
    tl.to(st, { buckle: 1, duration: 0.34, ease: 'power2.inOut' }, 0.14);
    tl.to(st, { strap: 1, duration: 0.38, ease: 'power2.inOut' }, 0.32);
    tl.to(st, { unroll: 1, duration: 0.85, ease: 'power3.inOut' }, 0.56);
    tlRef.current = tl;
  }, []);

  const triggerClose = useCallback(() => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !tlRef.current) {
      onClose();
      return;
    }

    // Reverse animation: roll paper back into cylinder, refasten strap, lock buckle
    const st = animStateRef.current;
    tlRef.current.kill();
    const closeTl = gsap.timeline({
      onUpdate: () => setAnim({ ...animStateRef.current }),
      onComplete: () => {
        onClose();
      },
    });
    closeTl.to(st, { unroll: 0, duration: 0.58, ease: 'power2.inOut' });
    closeTl.to(st, { strap: 0, duration: 0.28, ease: 'power2.inOut' }, '-=0.12');
    closeTl.to(st, { buckle: 0, duration: 0.24, ease: 'power2.out' }, '-=0.1');
    closeTl.to(st, { backdrop: 0, duration: 0.22, ease: 'power2.in' }, '-=0.1');
    tlRef.current = closeTl;
  }, [onClose]);

  useEffect(() => {
    setZoom(1);
    playOpen();
    return () => {
      if (tlRef.current) tlRef.current.kill();
    };
  }, [activeIndex, playOpen]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        triggerClose();
      } else if (e.key === 'ArrowRight' && items.length > 1) {
        onChangeIndex((activeIndex + 1) % items.length);
      } else if (e.key === 'ArrowLeft' && items.length > 1) {
        onChangeIndex((activeIndex - 1 + items.length) % items.length);
      } else if (e.key === '+' || e.key === '=') {
        setZoom((z) => Math.min(2.4, Number((z + 0.35).toFixed(2))));
      } else if (e.key === '-') {
        setZoom((z) => Math.max(1, Number((z - 0.35).toFixed(2))));
      }
    };

    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    window.addEventListener('keydown', onKey);
    document.addEventListener('fullscreenchange', onFsChange);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('fullscreenchange', onFsChange);
    };
  }, [activeIndex, items.length, onChangeIndex, triggerClose]);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && dialogRef.current?.requestFullscreen) {
        await dialogRef.current.requestFullscreen();
      } else if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen denial inside restricted iframes
    }
  };

  if (!current || typeof document === 'undefined') return null;

  const isFullyOpen = anim.unroll > 0.96;
  const rollerSpinY = anim.unroll * 320; // Translates cylinder leather grain to mimic horizontal-axis rotation
  const revealedPercent = Math.max(0, Math.min(100, anim.unroll * 100));

  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="credential-scroll-viewer-title"
      className="fixed inset-0 z-[100] flex flex-col text-[#F5F2EB] overflow-hidden"
      style={{
        backgroundColor: `rgba(10, 8, 7, ${0.95 * Math.max(0.2, anim.backdrop)})`,
      }}
    >
      {/* Top control bar */}
      <div
        className="flex items-center justify-between gap-4 px-5 sm:px-8 py-4 border-b border-[#421419]/80 bg-[#0D0B0A] shrink-0 transition-opacity duration-300"
        style={{ opacity: Math.min(1, anim.backdrop * 1.15) }}
      >
        <div className="min-w-0">
          <p className="font-mono text-[11px] tracking-[0.16em] uppercase text-[#C9858A] truncate">
            {current.scrollCode} · {current.type} · {activeIndex + 1} / {items.length}
          </p>
          <h3
            id="credential-scroll-viewer-title"
            className="font-serif-editorial text-xl sm:text-2xl text-[#F5F2EB] truncate"
          >
            {current.title}
          </h3>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {current.imagePath && (
            <>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(1, Number((z - 0.35).toFixed(2))))}
                disabled={zoom <= 1}
                aria-label="Zoom out"
                className="inline-flex items-center justify-center w-10 h-10 border border-[#382A20] hover:border-[#FF7926] disabled:opacity-40 text-[#F5F2EB] transition-colors cursor-pointer"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="hidden sm:inline-block w-11 text-center font-mono text-xs tabular-nums text-[#A6A6A6]">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(2.4, Number((z + 0.35).toFixed(2))))}
                disabled={zoom >= 2.4}
                aria-label="Zoom in"
                className="inline-flex items-center justify-center w-10 h-10 border border-[#382A20] hover:border-[#FF7926] disabled:opacity-40 text-[#F5F2EB] transition-colors cursor-pointer"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              {zoom > 1 && (
                <button
                  type="button"
                  onClick={() => setZoom(1)}
                  aria-label="Reset zoom"
                  className="inline-flex items-center justify-center w-10 h-10 border border-[#382A20] hover:border-[#FF7926] text-[#F5F2EB] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? 'Exit fullscreen' : 'Toggle fullscreen'}
                className="hidden sm:inline-flex items-center justify-center w-10 h-10 border border-[#382A20] hover:border-[#FF7926] text-[#F5F2EB] transition-colors cursor-pointer"
              >
                {isFullscreen ? (
                  <Minimize2 className="w-4 h-4" />
                ) : (
                  <Maximize2 className="w-4 h-4" />
                )}
              </button>
            </>
          )}
          <button
            type="button"
            onClick={triggerClose}
            aria-label="Close and re-roll certificate scroll"
            className="inline-flex items-center justify-center w-10 h-10 ml-1 border border-[#701F25] hover:border-[#FF7926] hover:text-[#FF7926] bg-[#1A0D0F] text-[#F5F2EB] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Horizontal Unrolling Scroll Stage */}
      <div className="relative flex-1 overflow-auto flex items-center justify-center px-4 sm:px-14 py-6">
        {items.length > 1 && (
          <button
            type="button"
            onClick={() => onChangeIndex((activeIndex - 1 + items.length) % items.length)}
            aria-label="Previous certificate scroll"
            className="fixed left-3 sm:left-5 top-1/2 -translate-y-1/2 z-20 inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 bg-[#140F0E]/92 border border-[#421419] hover:border-[#FF7926] text-[#F5F2EB] transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        <div className="relative w-full max-w-[920px] flex flex-col items-center">
          {/* Anchored Top Horizontal Crimson Baton */}
          <div
            aria-hidden="true"
            className="relative z-20 w-full flex items-center h-6 sm:h-7"
          >
            <div className="w-4 h-[72%] rounded-l-[4px] bg-gradient-to-b from-[#3A3532] via-[#171717] to-[#0A0909] shrink-0" />
            <div
              className="flex-1 h-full rounded-[3px] shadow-[0_8px_18px_rgba(0,0,0,0.85)]"
              style={{
                background:
                  'linear-gradient(180deg, #3A1014 0%, #7F242C 28%, #5B191F 60%, #24090C 100%)',
              }}
            />
            <div className="w-4 h-[72%] rounded-r-[4px] bg-gradient-to-b from-[#3A3532] via-[#171717] to-[#0A0909] shrink-0" />
          </div>

          {/* Vertically Unrolling Certificate Sheet (strictly horizontal orientation, revealed top-to-bottom) */}
          <div
            className="relative w-[94%] overflow-hidden bg-[#161311] border-x border-[#421419]/80 shadow-[0_24px_60px_rgba(0,0,0,0.82)]"
            style={{
              height: `${Math.max(20, anim.unroll * 56)}vh`,
              maxHeight: '580px',
              minHeight: anim.unroll > 0.01 ? '28px' : '0px',
            }}
          >
            <div
              className={`w-full h-full flex items-center justify-center p-3 sm:p-5 ${
                zoom > 1 ? 'overflow-auto' : 'overflow-hidden'
              }`}
              style={{
                opacity: Math.min(1, 0.25 + anim.unroll * 0.9),
              }}
            >
              {current.imagePath ? (
                <img
                  src={assetUrl(current.imagePath)}
                  alt={current.imageAlt || current.title}
                  referrerPolicy="no-referrer"
                  style={{ transform: `scale(${zoom})` }}
                  className="max-h-full max-w-full w-auto h-auto object-contain shadow-xl transition-transform duration-200 origin-center"
                />
              ) : (
                /* Honest archival parchment for SISTec Hackathon — zero fake certificate */
                <div className="w-full max-w-xl mx-auto text-center px-6 py-10 border border-[#701F25]/50 bg-[#1B1614]">
                  <FileText className="w-10 h-10 text-[#C9858A] mx-auto mb-4" aria-hidden="true" />
                  <p className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#FF7926]">
                    Digital Copy Unavailable
                  </p>
                  <h4 className="mt-3 font-serif-editorial text-3xl text-[#F5F2EB]">
                    {current.title}
                  </h4>
                  <p className="mt-2 text-sm text-[#D3CFC7]">
                    {current.issuer} · {current.type}
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-[#A6A6A6] max-w-md mx-auto">
                    {current.description}
                  </p>
                  {current.note && (
                    <p className="mt-4 font-mono text-xs text-[#C9858A]">
                      {current.note}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Cast shadow right above the descending bottom roller */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/75 to-transparent"
              style={{ opacity: isFullyOpen ? 0.35 : 0.85 }}
            />
          </div>

          {/* Single Travelling Crimson-Brown Cylindrical Roller (rotates horizontally around X axis) */}
          <div
            aria-hidden="true"
            className="relative z-20 w-full flex items-center"
            style={{
              height: `${Math.round(74 - anim.unroll * 30)}px`,
            }}
          >
            {/* Left Carbon-Black Metallic Ferrule */}
            <div
              className="w-5 h-[68%] rounded-l-[5px] shrink-0 border-y border-l border-[#3A3532]"
              style={{
                background:
                  'linear-gradient(180deg, #0D0C0C 0%, #3E3A37 26%, #171717 58%, #0A0909 100%)',
              }}
            />

            {/* Rotating Horizontal Cylinder Surface */}
            <div className="relative flex-1 h-full flex items-stretch overflow-hidden rounded-[5px] shadow-[0_14px_30px_rgba(0,0,0,0.88)]">
              {/* Left Deep Crimson Cuff */}
              <div
                className="w-[15%] shrink-0 border-r-2 border-[#171717]"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(180deg, #421419 0px, #701F25 14px, #8F2B34 26px, #421419 38px)',
                  backgroundPositionY: `${rollerSpinY}px`,
                }}
              />
              {/* Center Brown Leather Wrap rotating continuously */}
              <div
                className="flex-1 relative"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(180deg, #4D3020 0px, #795039 14px, #986649 24px, #4D3020 38px)',
                  backgroundPositionY: `${rollerSpinY}px`,
                }}
              >
                {/* Cylindrical round shading overlay */}
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(0,0,0,0.68) 0%, rgba(255,220,190,0.18) 28%, rgba(0,0,0,0.12) 56%, rgba(0,0,0,0.82) 100%)',
                  }}
                />
              </div>
              {/* Right Deep Crimson Cuff */}
              <div
                className="w-[15%] shrink-0 border-l-2 border-[#171717]"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(180deg, #421419 0px, #701F25 14px, #8F2B34 26px, #421419 38px)',
                  backgroundPositionY: `${rollerSpinY}px`,
                }}
              />

              {/* Releasing Central Strap & Unlocking Dark Metal Buckle Overlay */}
              {anim.strap < 0.99 && (
                <div
                  className="absolute inset-y-0 left-1/2 -translate-x-1/2 flex items-center justify-center w-12 sm:w-14 border-x border-[#1E130D]"
                  style={{
                    background:
                      'linear-gradient(180deg, #16110E 0%, #3F2A1E 28%, #2B1C14 60%, #120D0A 100%)',
                    transform: `translate(-50%, ${anim.strap * 54}px) scaleX(${1 + anim.strap * 0.28})`,
                    opacity: Math.max(0, 1 - anim.strap * 1.1),
                  }}
                >
                  <div
                    className="relative w-9 h-7 rounded-[3px] border-[3px] border-[#8A7158]"
                    style={{
                      transform: `rotate(${anim.buckle * 14}deg)`,
                      background: 'rgba(12,10,8,0.9)',
                    }}
                  >
                    {/* Unlocking metal prong */}
                    <span
                      className="absolute left-1/2 -translate-x-1/2 top-0.5 bottom-0.5 w-[2.5px] bg-[#B49472] rounded-full origin-top"
                      style={{
                        transform: `translateX(-50%) rotate(${-anim.buckle * 58}deg)`,
                      }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Right Carbon-Black Metallic Ferrule */}
            <div
              className="w-5 h-[68%] rounded-r-[5px] shrink-0 border-y border-r border-[#3A3532]"
              style={{
                background:
                  'linear-gradient(180deg, #0D0C0C 0%, #3E3A37 26%, #171717 58%, #0A0909 100%)',
              }}
            />
          </div>

          <span className="sr-only" data-progress={Math.round(revealedPercent)}>
            Scroll revealed {Math.round(revealedPercent)} percent
          </span>
        </div>

        {items.length > 1 && (
          <button
            type="button"
            onClick={() => onChangeIndex((activeIndex + 1) % items.length)}
            aria-label="Next certificate scroll"
            className="fixed right-3 sm:right-5 top-1/2 -translate-y-1/2 z-20 inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 bg-[#140F0E]/92 border border-[#421419] hover:border-[#FF7926] text-[#F5F2EB] transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Bottom metadata & verification bar */}
      <div
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 sm:px-8 py-4 border-t border-[#421419]/80 bg-[#0D0B0A] shrink-0 text-xs sm:text-sm transition-opacity duration-300"
        style={{ opacity: Math.min(1, anim.unroll * 1.3 + 0.15) }}
      >
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[#A6A6A6]">
          <span className="text-[#F5F2EB] font-medium">{current.issuer}</span>
          <span aria-hidden="true" className="text-[#421419]">·</span>
          <span>{current.issued}</span>
          {current.validThrough && (
            <>
              <span aria-hidden="true" className="text-[#421419]">·</span>
              <span>Valid through {current.validThrough}</span>
            </>
          )}
          {current.achievement && (
            <>
              <span aria-hidden="true" className="text-[#421419]">·</span>
              <span className="text-[#FF7926] font-mono text-xs">{current.achievement}</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <span className="hidden md:inline font-mono text-[11px] text-[#A6A6A6]">
            ← / → switch · + / − zoom · Esc re-roll
          </span>
          {current.verificationUrl && (
            <a
              href={current.verificationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[#FF7926] hover:text-[#FF9A57] font-medium whitespace-nowrap"
            >
              <span>Verify Credential</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
};
