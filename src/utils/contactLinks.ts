export function getGmailComposeUrl(email: string): string {
  const cleanEmail = email.trim();
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(cleanEmail)}`;
}

export function getMailtoUrl(email: string): string {
  return `mailto:${email.trim()}`;
}

export function isMobileUserAgent(userAgent: string): boolean {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent);
}

export function detectMobileDevice(): boolean {
  if (typeof navigator === 'undefined') {
    return false;
  }

  if (isMobileUserAgent(navigator.userAgent)) {
    return true;
  }

  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
    const isNarrowViewport = window.innerWidth < 768;
    return isCoarsePointer && isNarrowViewport;
  }

  return false;
}

export function resolveEmailContactTarget(
  email: string,
  options: { isMobile: boolean; gmailComposeUrl?: string }
): { href: string; target?: '_blank'; rel?: 'noopener noreferrer'; isMailtoFallback: boolean } {
  if (options.isMobile) {
    return {
      href: getMailtoUrl(email),
      isMailtoFallback: true,
    };
  }

  return {
    href: options.gmailComposeUrl ?? getGmailComposeUrl(email),
    target: '_blank',
    rel: 'noopener noreferrer',
    isMailtoFallback: false,
  };
}
