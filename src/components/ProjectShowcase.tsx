import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, ChevronDown, ChevronUp, Hammer, Maximize2, X } from 'lucide-react';
import { PORTFOLIO_DATA, ProjectItem } from '../data/portfolioData';
import { assetUrl } from '../utils/assetUrl';
import { RevealBlock } from './RevealBlock';

const ScreenshotOverlay: React.FC<{
  project: ProjectItem;
  onClose: () => void;
}> = ({ project, onClose }) => {
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  if (!project.screenshotPath) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} screenshot preview`}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 sm:p-8"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 mb-3">
          <div className="min-w-0">
            <p className="font-serif-editorial text-xl sm:text-2xl text-[#F5F2EB] truncate">
              {project.title}
            </p>
            <p className="text-xs font-mono text-[#A6A6A6] truncate">
              {project.category} · {project.status}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close screenshot preview"
            className="inline-flex items-center justify-center w-10 h-10 border border-[#382A20] hover:border-[#FF7926] bg-[#141210] text-[#F5F2EB] hover:text-[#FF7926] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-hidden border border-[#382A20] bg-[#0B0C0E]">
          <img
            src={assetUrl(project.screenshotPath)}
            alt={project.screenshotAlt || project.title}
            referrerPolicy="no-referrer"
            className="w-full max-h-[78vh] object-contain mx-auto"
          />
        </div>
      </div>
    </div>,
    document.body,
  );
};

const ProjectCard: React.FC<{
  project: ProjectItem;
  index: number;
  onEnlarge: (project: ProjectItem) => void;
}> = ({ project, index, onEnlarge }) => {
  const [imgError, setImgError] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const isDev = project.status === 'In Development';
  const isThirdTabletWide = index === 2;

  return (
    <RevealBlock
      delayMs={index * 60}
      className={isThirdTabletWide ? 'md:col-span-2 lg:col-span-1 h-full' : 'h-full'}
    >
      <article
        className={`group h-full flex flex-col ${
          isThirdTabletWide ? 'md:flex-row lg:flex-col' : ''
        } bg-[#141210]/72 border-t border-[#382A20]/90 hover:border-[#FF7926]/80 transition-colors duration-200`}
      >
        {/* Consistent compact thumbnail slot */}
        <div
          className={`relative aspect-[16/10] max-h-[210px] sm:max-h-none bg-[#0E0F12] overflow-hidden shrink-0 ${
            isThirdTabletWide ? 'md:w-[44%] lg:w-full' : 'w-full'
          }`}
        >
          {project.screenshotPath && !imgError ? (
            <button
              type="button"
              onClick={() => onEnlarge(project)}
              aria-label={`Enlarge ${project.title} screenshot`}
              className="relative w-full h-full block cursor-pointer focus-visible:outline-offset-[-3px]"
            >
              <img
                src={assetUrl(project.screenshotPath)}
                alt={project.screenshotAlt || project.title}
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
              <span
                aria-hidden="true"
                className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-1 text-[11px] font-mono bg-[#101010]/85 text-[#F5F2EB] border border-[#382A20]/90 opacity-85 group-hover:opacity-100 group-hover:border-[#FF7926]/80 transition-all"
              >
                <Maximize2 className="w-3 h-3" />
                <span>Zoom</span>
              </span>
            </button>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#161311] via-[#12100E] to-[#1A130F]">
              <span className="font-serif-editorial text-3xl text-[#FF7926] leading-none mb-2">
                {isDev ? 'सेतु' : project.number}
              </span>
              <p className="font-serif-editorial text-lg text-[#F5F2EB]">
                {project.shortTitle || project.title}
              </p>
              <p className="mt-1 font-mono text-[11px] tracking-[0.14em] uppercase text-[#A6A6A6]">
                In development
              </p>
            </div>
          )}
        </div>

        {/* Tight editorial details */}
        <div className="flex-1 flex flex-col justify-between p-4 sm:p-5">
          <div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-mono mb-2">
              <span className="tabular-nums text-[#FF7926]">{project.number}</span>
              <span aria-hidden="true" className="text-[#382A20]">·</span>
              <span className="text-[#A6A6A6]">{project.projectType}</span>
              <span aria-hidden="true" className="text-[#382A20]">·</span>
              <span className="text-[#F5F2EB]">{project.status}</span>
            </div>

            <h3 className="font-serif-editorial text-2xl leading-[1.15] text-[#F5F2EB]">
              {project.title}
            </h3>

            <p className="mt-0.5 text-xs text-[#A6A6A6]">
              {project.category}
            </p>

            <p className="mt-2.5 text-[13.5px] sm:text-sm leading-[1.6] text-[#CFCAC0]">
              {project.description}
            </p>

            {expanded && (project.details.length > 0 || project.note) && (
              <div className="mt-3 pt-3 border-t border-[#382A20]/60 space-y-2 text-xs leading-relaxed text-[#B5AFA5]">
                {project.details.length > 0 && (
                  <ul className="space-y-1.5">
                    {project.details.map((line) => (
                      <li key={line} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="mt-2 w-2 h-px bg-[#FF7926] shrink-0"
                        />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {project.note && (
                  <p className="italic text-[#A6A6A6]">{project.note}</p>
                )}
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-[#382A20]/45 flex flex-wrap items-center justify-between gap-2.5">
            {project.liveUrl ? (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 bg-[#FF7926] hover:bg-[#FF8C42] text-[#101010] font-semibold text-xs px-3.5 py-2 rounded-[4px] transition-colors whitespace-nowrap shrink-0 min-h-[38px]"
              >
                <span>
                  {project.status === 'Live Demo' ? 'Live Demo' : 'Live Site'}
                </span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs text-[#A6A6A6] min-h-[38px]">
                <Hammer className="w-3.5 h-3.5 text-[#FF7926]" aria-hidden="true" />
                <span>In Progress</span>
              </span>
            )}

            {(project.details.length > 0 || project.note) && (
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                aria-expanded={expanded}
                className="inline-flex items-center gap-1 text-xs font-mono text-[#A6A6A6] hover:text-[#FF7926] transition-colors cursor-pointer whitespace-nowrap min-h-[38px] px-1"
              >
                <span>{expanded ? 'Less' : 'Details'}</span>
                {expanded ? (
                  <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>
            )}
          </div>
        </div>
      </article>
    </RevealBlock>
  );
};

export const ProjectShowcase: React.FC = () => {
  const [enlargedProject, setEnlargedProject] = useState<ProjectItem | null>(null);

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="relative scroll-mt-16 py-9 sm:py-12 lg:py-14 px-5 sm:px-8 border-t border-[#382A20]/50"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(16,16,16,0.72) 0%, rgba(16,16,16,0.58) 50%, rgba(16,16,16,0.74) 100%)',
        }}
      />

      <div className="relative z-10 max-w-[1200px] mx-auto">
        <RevealBlock className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6 sm:mb-8">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <span className="h-px w-6 bg-[#FF7926]" aria-hidden="true" />
              <span className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#FF7926]">
                03 · Selected Work
              </span>
            </div>
            <h2
              id="projects-heading"
              className="font-serif-editorial text-3xl sm:text-[2.4rem] text-[#F5F2EB] leading-[1.08]"
            >
              Featured Projects
            </h2>
          </div>
          <p className="text-sm text-[#B5AFA5] max-w-sm">
            Live deployments captured directly. Tap any preview to enlarge.
          </p>
        </RevealBlock>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {PORTFOLIO_DATA.projects.map((project, index) => (
            <ProjectCard
              key={project.id}
              project={project}
              index={index}
              onEnlarge={setEnlargedProject}
            />
          ))}
        </div>
      </div>

      {enlargedProject && (
        <ScreenshotOverlay
          project={enlargedProject}
          onClose={() => setEnlargedProject(null)}
        />
      )}
    </section>
  );
};
