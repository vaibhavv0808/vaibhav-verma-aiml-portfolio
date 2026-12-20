import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Compass,
  Github,
  Linkedin,
  Minus,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import { assetUrl } from '../utils/assetUrl';
import { detectMobileDevice, resolveEmailContactTarget } from '../utils/contactLinks';
import {
  buildFallbackResponse,
  ChatMessage,
  inferNavigationActions,
  MAX_HISTORY_MESSAGES,
  MAX_USER_MESSAGE_LENGTH,
  parseActionTags,
  sanitizeUserMessage,
  SCROLL_KEEPER_SUGGESTIONS,
  SCROLL_KEEPER_WELCOME,
  ScrollAction,
  stripPartialActionTag,
} from '../utils/scrollKeeper';
import { SafeMarkdown } from './SafeMarkdown';

const CHIBI_IDLE_SRC = assetUrl('/assets/assistant/chibi-idle.png');
const CHIBI_SCROLL_SRC = assetUrl('/assets/assistant/chibi-scroll.png');
const CHIBI_AVATAR_SRC = assetUrl('/assets/assistant/chibi-avatar.png');

const GmailMiniIcon: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-3.5' }) => (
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

function createWelcomeMessage(): ChatMessage {
  return {
    id: 'welcome',
    role: 'assistant',
    content: SCROLL_KEEPER_WELCOME,
    createdAt: Date.now(),
  };
}

function executeValidatedAction(action: ScrollAction) {
  const section = document.getElementById(action.sectionId);
  if (section) {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    section.scrollIntoView({
      behavior: prefersReduced ? 'auto' : 'smooth',
      block: 'start',
    });
  }

  if (action.type === 'project') {
    // Briefly highlight the matching project card using existing DOM structure (no edits to ProjectShowcase needed)
    window.setTimeout(() => {
      const targetProject = PORTFOLIO_DATA.projects.find((p) => p.id === action.projectId);
      if (!targetProject) return;
      const headings = Array.from(document.querySelectorAll('#projects h3'));
      const matchedHeading = headings.find((h) => {
        const txt = (h.textContent || '').toLowerCase();
        return (
          txt.includes((targetProject.shortTitle || '').toLowerCase()) ||
          txt.includes(targetProject.title.toLowerCase().slice(0, 12))
        );
      });
      const card = matchedHeading?.closest('article');
      if (card instanceof HTMLElement) {
        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        card.classList.add('ring-2', 'ring-[#FF7926]', 'ring-offset-2', 'ring-offset-[#101010]');
        window.setTimeout(() => {
          card.classList.remove('ring-2', 'ring-[#FF7926]', 'ring-offset-2', 'ring-offset-[#101010]');
        }, 2600);
      }
    }, 360);
  }
}

export const ScrollKeeperAssistant: React.FC = () => {
  // Panel lifecycle: 'closed' | 'presenting' | 'open' | 'closing'
  const [panelState, setPanelState] = useState<'closed' | 'presenting' | 'open' | 'closing'>('closed');
  const [isHovered, setIsHovered] = useState(false);
  const [showGuideBubble, setShowGuideBubble] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>(() => [createWelcomeMessage()]);
  const [hasInteracted, setHasInteracted] = useState(false);

  const listEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const timersRef = useRef<number[]>([]);

  const { contactConfig } = PORTFOLIO_DATA;
  const gmailTarget = resolveEmailContactTarget(contactConfig.email, {
    isMobile,
    gmailComposeUrl: contactConfig.gmailComposeUrl,
  });

  // Preload chibi poses cleanly so scroll activation swap is instant
  useEffect(() => {
    [CHIBI_IDLE_SRC, CHIBI_SCROLL_SRC, CHIBI_AVATAR_SRC].forEach((src) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
    });
  }, []);

  // Track responsive layout & mobile keyboard-friendly mode
  useEffect(() => {
    const update = () => setIsMobile(detectMobileDevice() || window.innerWidth < 640);
    update();
    window.addEventListener('resize', update, { passive: true });
    return () => window.removeEventListener('resize', update);
  }, []);

  // Show subtle "Need a guide?" speech bubble briefly once after idle delay (never spammy)
  useEffect(() => {
    const showTimer = window.setTimeout(() => {
      if (!hasInteracted && panelState === 'closed') {
        setShowGuideBubble(true);
      }
    }, 5200);
    const hideTimer = window.setTimeout(() => {
      setShowGuideBubble(false);
    }, 10800);
    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(hideTimer);
    };
  }, [hasInteracted, panelState]);

  // Auto-scroll chat feed cleanly on incoming streaming tokens
  useEffect(() => {
    if (panelState === 'open') {
      listEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages, isLoading, panelState]);

  // Clean up timers & in-flight requests on unmount
  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      abortRef.current?.abort();
    };
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const openAssistant = useCallback(() => {
    setHasInteracted(true);
    setShowGuideBubble(false);
    if (panelState === 'open' || panelState === 'presenting') return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setPanelState('open');
      return;
    }

    // 1. Naruto acknowledges & presents his miniature ninja scroll
    setPanelState('presenting');
    // 2. Scroll unrolls cleanly into the chat interface
    schedule(() => {
      setPanelState('open');
      schedule(() => {
        if (window.innerWidth >= 640) {
          inputRef.current?.focus();
        }
      }, 260);
    }, 240);
  }, [panelState, schedule]);

  const closeAssistant = useCallback(() => {
    if (panelState === 'closed' || panelState === 'closing') return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setPanelState('closed');
      return;
    }
    setPanelState('closing');
    schedule(() => setPanelState('closed'), 260);
  }, [panelState, schedule]);

  // Close cleanly on Escape key when panel is open
  useEffect(() => {
    if (panelState !== 'open') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAssistant();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [panelState, closeAssistant]);

  const handleClear = useCallback(() => {
    abortRef.current?.abort();
    setIsLoading(false);
    setFallbackNotice(null);
    setMessages([createWelcomeMessage()]);
  }, []);

  const runFallbackReply = useCallback(
    (assistantMsgId: string, cleanInput: string, reason: string) => {
      const fb = buildFallbackResponse(cleanInput);
      setFallbackNotice(reason);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantMsgId
            ? {
                ...m,
                content: fb.content,
                actions: fb.actions,
                showContactButtons: fb.showContactButtons,
                isFallback: true,
              }
            : m,
        ),
      );
      if (fb.actions.length === 1 && fb.actions[0].type === 'project') {
        executeValidatedAction(fb.actions[0]);
      }
    },
    [],
  );

  const sendMessage = useCallback(
    async (rawText: string) => {
      const cleanInput = sanitizeUserMessage(rawText);
      if (!cleanInput || isLoading) return;

      setInputValue('');
      setHasInteracted(true);
      setIsLoading(true);

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        content: cleanInput,
        createdAt: Date.now(),
      };
      const assistantMsgId = `a-${Date.now() + 1}`;
      const placeholderMsg: ChatMessage = {
        id: assistantMsgId,
        role: 'assistant',
        content: '',
        createdAt: Date.now() + 1,
      };

      const historyPayload = [...messages.filter((m) => m.id !== 'welcome'), userMsg]
        .slice(-MAX_HISTORY_MESSAGES)
        .map((m) => ({ role: m.role, content: m.content }));

      setMessages((prev) => [...prev, userMsg, placeholderMsg]);

      const localIntent = inferNavigationActions(cleanInput);

      // Cancel any previous stream
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch('/api/scroll-keeper', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: historyPayload }),
          signal: controller.signal,
        });

        if (!res.ok || !res.body) {
          let errCode = 'unavailable';
          try {
            const errJson = await res.json();
            errCode = errJson?.code || errCode;
          } catch {
            // Keep default
          }
          const msg =
            errCode === 'quota'
              ? 'Live AI quota reached — answering from the verified portfolio archive.'
              : errCode === 'rate_limited'
                ? 'Please slow down a moment — answering from the verified portfolio archive.'
                : 'Live AI temporarily unavailable — answering from the verified portfolio archive.';
          runFallbackReply(assistantMsgId, cleanInput, msg);
          setIsLoading(false);
          return;
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let accumulated = '';
        let serverErrorNotice: string | null = null;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const chunks = buffer.split('\n\n');
          buffer = chunks.pop() || '';

          for (const chunk of chunks) {
            const line = chunk.trim();
            if (!line.startsWith('data:')) continue;
            const rawJson = line.slice(5).trim();
            if (!rawJson) continue;
            let evt: { type?: string; text?: string; code?: string; message?: string };
            try {
              evt = JSON.parse(rawJson);
            } catch {
              continue;
            }

            if (evt.type === 'delta' && typeof evt.text === 'string') {
              accumulated += evt.text;
              const visible = stripPartialActionTag(parseActionTags(accumulated).cleanText);
              setMessages((prev) =>
                prev.map((m) => (m.id === assistantMsgId ? { ...m, content: visible } : m)),
              );
            } else if (evt.type === 'error') {
              serverErrorNotice =
                evt.code === 'quota'
                  ? 'Live AI quota reached — answering from the verified portfolio archive.'
                  : 'Live AI temporarily unavailable — answering from the verified portfolio archive.';
            }
          }
        }

        if (!accumulated.trim() || serverErrorNotice) {
          runFallbackReply(
            assistantMsgId,
            cleanInput,
            serverErrorNotice ||
              'Live AI temporarily unavailable — answering from the verified portfolio archive.',
          );
        } else {
          setFallbackNotice(null);
          const { cleanText, actions: parsedActions } = parseActionTags(accumulated);
          const mergedActions = parsedActions.length > 0 ? parsedActions : localIntent.actions;
          const showContactButtons =
            localIntent.showContactButtons ||
            parsedActions.some((a) => a.type === 'contact');

          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantMsgId
                ? {
                    ...m,
                    content: cleanText,
                    actions: mergedActions,
                    showContactButtons,
                    isFallback: false,
                  }
                : m,
            ),
          );

          // Automatically scroll smoothly when visitor explicitly asked to view a specific project/section
          const explicitNav = /^(show|open|take me|go to|navigate|explore|dikhao|dikha)\b/i.test(
            cleanInput,
          );
          if (explicitNav && mergedActions.length > 0) {
            executeValidatedAction(mergedActions[0]);
          }
        }
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') {
          setIsLoading(false);
          return;
        }
        runFallbackReply(
          assistantMsgId,
          cleanInput,
          'Offline or AI unreachable — answering from the verified portfolio archive.',
        );
      } finally {
        setIsLoading(false);
      }
    },
    [isLoading, messages, runFallbackReply],
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(inputValue);
  };

  const showScrollPose = isHovered || panelState === 'presenting' || panelState === 'open';
  const showPanel = panelState === 'open' || panelState === 'closing';
  const userMessageCount = messages.filter((m) => m.role === 'user').length;

  return (
    <>
      {/* Chat Panel — Scroll-Unrolling Overlay (Desktop floating card / Mobile responsive bottom-sheet) */}
      {showPanel && (
        <aside
          role="dialog"
          aria-modal="false"
          aria-label="The Scroll Keeper — AI Portfolio Assistant"
          data-testid="scroll-keeper-panel"
          className={`fixed z-[46] flex flex-col overflow-hidden bg-[#101010]/96 border border-[#382A20] shadow-[0_24px_70px_rgba(0,0,0,0.82)] backdrop-blur-md ${
            isMobile
              ? 'inset-x-0 bottom-0 max-h-[75dvh] rounded-t-[14px] border-b-0'
              : 'right-6 w-[384px] max-w-[calc(100vw-2rem)] max-h-[520px] rounded-[10px]'
          } ${
            panelState === 'closing'
              ? 'animate-scroll-panel-close'
              : 'animate-scroll-panel-open'
          }`}
          style={{
            bottom: isMobile ? 0 : 'calc(6.25rem + env(safe-area-inset-bottom))',
            paddingBottom: isMobile ? 'env(safe-area-inset-bottom)' : undefined,
            transformOrigin: isMobile ? 'bottom center' : 'bottom right',
          }}
        >
          {/* Decorative top miniature scroll roller edge */}
          <div
            aria-hidden="true"
            className="h-[5px] w-full shrink-0"
            style={{
              background:
                'linear-gradient(90deg, #382A20 0%, #8C4A22 18%, #FF7926 50%, #8C4A22 82%, #382A20 100%)',
            }}
          />

          {/* Header */}
          <header className="relative flex items-center justify-between gap-2.5 px-4 py-3 border-b border-[#382A20]/80 bg-[#141210]/95 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative w-10 h-10 rounded-full overflow-hidden border border-[#FF7926]/70 bg-[#1E1611] shrink-0 shadow-[0_0_16px_rgba(255,121,38,0.18)]">
                <img
                  src={CHIBI_AVATAR_SRC}
                  alt="The Scroll Keeper avatar"
                  className="w-full h-full object-cover object-top select-none"
                  draggable={false}
                />
              </div>
              <div className="min-w-0">
                <h2 className="font-serif-editorial text-[19px] leading-tight text-[#F5F2EB]">
                  The Scroll Keeper
                </h2>
                <p className="text-[11px] tracking-[0.01em] text-[#FF9A57] leading-tight">
                  Your Guide to Vaibhav&rsquo;s Journey
                </p>
              </div>
            </div>

            <div className="flex items-center gap-0.5 shrink-0">
              <button
                type="button"
                onClick={handleClear}
                aria-label="Clear conversation"
                title="Clear conversation"
                className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-[6px] text-[#A6A6A6] hover:text-[#FF7926] hover:bg-[#1E1B18] transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
              <button
                type="button"
                onClick={closeAssistant}
                aria-label="Minimize Scroll Keeper"
                title="Minimize"
                className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-[6px] text-[#A6A6A6] hover:text-[#F5F2EB] hover:bg-[#1E1B18] transition-colors cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
              <button
                type="button"
                onClick={closeAssistant}
                aria-label="Close Scroll Keeper"
                title="Close"
                className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-[6px] text-[#A6A6A6] hover:text-[#FF7926] hover:bg-[#1E1B18] transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            </div>
          </header>

          {/* Subtle offline/quota fallback indicator */}
          {fallbackNotice && (
            <div
              role="status"
              data-testid="scroll-keeper-fallback-notice"
              className="px-4 py-1.5 bg-[#231810] border-b border-[#FF7926]/35 text-[11px] text-[#FFBE94] flex items-center gap-2 shrink-0"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF7926] shrink-0" aria-hidden="true" />
              <span className="leading-snug">{fallbackNotice}</span>
            </div>
          )}

          {/* Messages */}
          <div
            className="flex-1 overflow-y-auto px-3.5 py-3 space-y-3 overscroll-contain"
            style={{
              backgroundImage:
                'radial-gradient(ellipse 80% 50% at 50% 0%, rgba(255,121,38,0.06) 0%, rgba(16,16,16,0) 70%)',
            }}
          >
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} gap-1.5`}
                >
                  <div
                    className={`max-w-[88%] px-3.5 py-2.5 rounded-[10px] border ${
                      isUser
                        ? 'bg-[#261810] border-[#FF7926]/55 text-[#F5F2EB] rounded-br-[3px]'
                        : 'bg-[#171513] border-[#382A20]/90 text-[#EAE5DA] rounded-bl-[3px]'
                    }`}
                  >
                    {isUser ? (
                      <p className="text-[13.5px] leading-relaxed break-words">{msg.content}</p>
                    ) : msg.content ? (
                      <SafeMarkdown content={msg.content} />
                    ) : (
                      <div
                        className="flex items-center gap-1.5 py-1"
                        aria-label="The Scroll Keeper is typing"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-[#FF7926] animate-keeper-dot" />
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-[#FF7926] animate-keeper-dot"
                          style={{ animationDelay: '160ms' }}
                        />
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-[#FF7926] animate-keeper-dot"
                          style={{ animationDelay: '320ms' }}
                        />
                      </div>
                    )}
                  </div>

                  {/* Validated inline navigation chips */}
                  {!isUser && msg.actions && msg.actions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pl-0.5">
                      {msg.actions.map((act) => (
                        <button
                          key={`${msg.id}-${act.type}-${act.type === 'project' ? act.projectId : act.sectionId}`}
                          type="button"
                          onClick={() => {
                            executeValidatedAction(act);
                            if (isMobile) closeAssistant();
                          }}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11.5px] font-medium text-[#FF9A57] bg-[#1C1410] hover:bg-[#2A1B12] border border-[#FF7926]/45 hover:border-[#FF7926] rounded-[6px] transition-colors cursor-pointer"
                        >
                          <Compass className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span>{act.label}</span>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Inline verified contact buttons (GitHub, LinkedIn, Gmail Compose) */}
                  {!isUser && msg.showContactButtons && (
                    <div className="flex flex-wrap gap-1.5 pl-0.5">
                      <a
                        href={contactConfig.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11.5px] text-[#F5F2EB] bg-[#141210] hover:bg-[#1E1915] border border-[#382A20] hover:border-[#FF7926]/70 rounded-[6px] transition-colors"
                      >
                        <Github className="w-3.5 h-3.5 text-[#FF7926]" aria-hidden="true" />
                        <span>GitHub</span>
                        <ArrowUpRight className="w-3 h-3 text-[#A6A6A6]" aria-hidden="true" />
                      </a>
                      <a
                        href={contactConfig.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11.5px] text-[#F5F2EB] bg-[#141210] hover:bg-[#1E1915] border border-[#382A20] hover:border-[#FF7926]/70 rounded-[6px] transition-colors"
                      >
                        <Linkedin className="w-3.5 h-3.5 text-[#FF7926]" aria-hidden="true" />
                        <span>LinkedIn</span>
                        <ArrowUpRight className="w-3 h-3 text-[#A6A6A6]" aria-hidden="true" />
                      </a>
                      <a
                        href={gmailTarget.href}
                        target={gmailTarget.target}
                        rel={gmailTarget.rel}
                        data-testid="scroll-keeper-gmail"
                        aria-label={`Compose an email to ${contactConfig.email} via Gmail`}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11.5px] font-medium text-[#F5F2EB] bg-[#1C1410] hover:bg-[#2A1B12] border border-[#FF7926]/70 rounded-[6px] transition-colors"
                      >
                        <span className="w-4 h-4 rounded-[2px] bg-[#F5F2EB] inline-flex items-center justify-center">
                          <GmailMiniIcon className="w-3 h-3" />
                        </span>
                        <span>Gmail</span>
                        <ArrowUpRight className="w-3 h-3 text-[#FF7926]" aria-hidden="true" />
                      </a>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Suggested starter questions (always compact, tucked gracefully after first user turn) */}
            {userMessageCount === 0 && (
              <div className="pt-1">
                <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#A6A6A6] mb-2">
                  Suggested Questions
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {SCROLL_KEEPER_SUGGESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendMessage(q)}
                      disabled={isLoading}
                      className="text-left px-2.5 py-1.5 text-[12px] text-[#E6E0D3] bg-[#171513] hover:bg-[#241A13] border border-[#382A20] hover:border-[#FF7926]/70 rounded-[6px] transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div ref={listEndRef} />
          </div>

          {/* Input composer */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 px-3 py-2.5 border-t border-[#382A20]/80 bg-[#141210] shrink-0"
          >
            <label htmlFor="scroll-keeper-input" className="sr-only">
              Ask The Scroll Keeper about Vaibhav&rsquo;s portfolio
            </label>
            <input
              id="scroll-keeper-input"
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value.slice(0, MAX_USER_MESSAGE_LENGTH))}
              placeholder="Ask in English, Hindi, or Hinglish..."
              autoComplete="off"
              maxLength={MAX_USER_MESSAGE_LENGTH}
              className="flex-1 min-w-0 h-10 px-3 text-[13.5px] bg-[#101010] border border-[#382A20] focus:border-[#FF7926] rounded-[6px] text-[#F5F2EB] placeholder:text-[#7D776E] outline-none transition-colors"
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isLoading}
              aria-label="Send message"
              className="inline-flex items-center justify-center w-10 h-10 rounded-[6px] bg-[#FF7926] hover:bg-[#FF8E45] disabled:bg-[#382A20] disabled:text-[#7D776E] text-[#101010] transition-colors cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

          {/* Subtle antique bronze bottom scroll rod */}
          <div
            aria-hidden="true"
            className="h-[4px] w-full shrink-0"
            style={{
              background:
                'linear-gradient(90deg, #2A1F17 0%, #5B3820 50%, #2A1F17 100%)',
            }}
          />
        </aside>
      )}

      {/* Floating Mini Chibi Naruto Character Trigger (bottom-right, safe-area aware) */}
      <div
        className="fixed right-3.5 sm:right-6 z-[45] flex flex-col items-end gap-1.5 pointer-events-none"
        style={{
          bottom: 'calc(0.9rem + env(safe-area-inset-bottom))',
        }}
      >
        {/* Occasional quiet speech bubble */}
        {showGuideBubble && panelState === 'closed' && (
          <div
            role="status"
            data-testid="scroll-keeper-bubble"
            className="pointer-events-auto relative px-3 py-1.5 bg-[#151311]/95 border border-[#FF7926]/65 text-[#F5F2EB] text-[12px] font-medium rounded-[8px] shadow-[0_8px_24px_rgba(0,0,0,0.65)] animate-bubble-pop whitespace-nowrap"
          >
            Need a guide?
            <span
              aria-hidden="true"
              className="absolute -bottom-[5px] right-6 w-2.5 h-2.5 bg-[#151311] border-r border-b border-[#FF7926]/65 rotate-45"
            />
          </div>
        )}

        {/* Miniature Chibi Naruto Button */}
        <button
          type="button"
          onClick={() => (panelState === 'closed' ? openAssistant() : closeAssistant())}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          aria-label={
            panelState === 'open'
              ? 'Close The Scroll Keeper assistant'
              : 'Open The Scroll Keeper AI portfolio assistant'
          }
          aria-expanded={panelState === 'open'}
          data-testid="scroll-keeper-trigger"
          className={`pointer-events-auto group relative flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7926] rounded-full cursor-pointer transition-transform duration-200 ${
            isMobile ? 'w-[56px] h-[68px]' : 'w-[78px] h-[90px]'
          } ${
            panelState === 'presenting'
              ? 'scale-110 -translate-y-1'
              : 'hover:scale-105 active:scale-95'
          }`}
        >
          {/* Soft warm ambient aura under chibi Naruto */}
          <span
            aria-hidden="true"
            className={`absolute bottom-0.5 inset-x-2 h-3 rounded-full blur-[7px] transition-opacity duration-300 ${
              showScrollPose ? 'bg-[#FF7926]/55 opacity-100' : 'bg-[#000000]/70 opacity-85'
            }`}
          />

          {/* Animated Character Rig (subtle breathe, natural blink, occasional gentle wave) */}
          <span
            className={`relative block w-full h-full ${
              panelState === 'closed' ? 'animate-chibi-idle' : ''
            }`}
          >
            {/* Idle waving chibi Naruto with rolled scroll on his back */}
            <img
              src={CHIBI_IDLE_SRC}
              alt="Miniature chibi Naruto — The Scroll Keeper"
              className={`absolute inset-0 w-full h-full object-contain object-bottom select-none transition-opacity duration-200 drop-shadow-[0_6px_14px_rgba(0,0,0,0.75)] ${
                showScrollPose ? 'opacity-0' : 'opacity-100'
              }`}
              draggable={false}
            />
            {/* Scroll-presenting chibi Naruto pose on hover/open */}
            <img
              src={CHIBI_SCROLL_SRC}
              alt=""
              aria-hidden="true"
              className={`absolute inset-0 w-full h-full object-contain object-bottom select-none transition-opacity duration-200 drop-shadow-[0_8px_16px_rgba(0,0,0,0.82)] ${
                showScrollPose ? 'opacity-100' : 'opacity-0'
              }`}
              draggable={false}
            />

            {/* Subtle natural blinking eyelid overlay aligned delicately over eyes when idle */}
            {!showScrollPose && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-[30%] right-[30%] top-[34%] h-[9%] flex justify-between px-[6%] animate-chibi-blink"
              >
                <span className="w-[34%] h-full rounded-[45%] bg-[#F4C8A3]/95 border-b-[1.5px] border-[#2A1810]" />
                <span className="w-[34%] h-full rounded-[45%] bg-[#F4C8A3]/95 border-b-[1.5px] border-[#2A1810]" />
              </span>
            )}
          </span>
        </button>
      </div>
    </>
  );
};

export default ScrollKeeperAssistant;
