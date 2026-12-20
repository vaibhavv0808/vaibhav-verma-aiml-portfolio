import React from 'react';

interface SafeMarkdownProps {
  content: string;
}

const SAFE_URL_REGEX = /^(https?:\/\/|mailto:)/i;

function isSafeUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!SAFE_URL_REGEX.test(trimmed)) return false;
  try {
    if (trimmed.toLowerCase().startsWith('mailto:')) {
      return /^mailto:[^\s<>"]+@[^\s<>"]+\.[^\s<>"]+$/i.test(trimmed);
    }
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  // Matches markdown links [label](url), **bold**, *italic*, or `code`
  const tokenRegex = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`\n]+`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let tokenIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `${keyPrefix}-${tokenIdx++}`;

    if (token.startsWith('[')) {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (linkMatch && isSafeUrl(linkMatch[2])) {
        const href = linkMatch[2].trim();
        const isMailto = href.toLowerCase().startsWith('mailto:');
        nodes.push(
          <a
            key={key}
            href={href}
            target={isMailto ? undefined : '_blank'}
            rel={isMailto ? undefined : 'noopener noreferrer'}
            className="text-[#FF9A57] underline decoration-[#FF7926]/60 underline-offset-2 hover:text-[#FF7926] transition-colors break-words"
          >
            {linkMatch[1]}
          </a>,
        );
      } else {
        nodes.push(linkMatch ? linkMatch[1] : token);
      }
    } else if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong key={key} className="font-semibold text-[#F5F2EB]">
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(
        <em key={key} className="italic text-[#DDD6C8]">
          {token.slice(1, -1)}
        </em>,
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={key}
          className="px-1 py-0.5 rounded-[3px] bg-[#241C16] text-[#FF9A57] font-mono text-[0.82em] border border-[#382A20]/80"
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else {
      nodes.push(token);
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

export const SafeMarkdown: React.FC<SafeMarkdownProps> = ({ content }) => {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const blocks: React.ReactNode[] = [];
  let listItems: string[] = [];
  let orderedItems: string[] = [];

  const flushLists = (idx: number) => {
    if (listItems.length > 0) {
      blocks.push(
        <ul key={`ul-${idx}`} className="list-disc pl-4 space-y-1 my-1 text-[#E6E1D6]">
          {listItems.map((item, i) => (
            <li key={i} className="leading-relaxed">
              {renderInline(item, `ul-${idx}-${i}`)}
            </li>
          ))}
        </ul>,
      );
      listItems = [];
    }
    if (orderedItems.length > 0) {
      blocks.push(
        <ol key={`ol-${idx}`} className="list-decimal pl-4 space-y-1 my-1 text-[#E6E1D6]">
          {orderedItems.map((item, i) => (
            <li key={i} className="leading-relaxed">
              {renderInline(item, `ol-${idx}-${i}`)}
            </li>
          ))}
        </ol>,
      );
      orderedItems = [];
    }
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushLists(idx);
      return;
    }

    const bulletMatch = /^[-*•]\s+(.+)$/.exec(line);
    if (bulletMatch) {
      if (orderedItems.length > 0) flushLists(idx);
      listItems.push(bulletMatch[1]);
      return;
    }

    const numMatch = /^\d+\.\s+(.+)$/.exec(line);
    if (numMatch) {
      if (listItems.length > 0) flushLists(idx);
      orderedItems.push(numMatch[1]);
      return;
    }

    flushLists(idx);
    blocks.push(
      <p key={`p-${idx}`} className="leading-relaxed text-[#EAE5DA]">
        {renderInline(line, `p-${idx}`)}
      </p>,
    );
  });

  flushLists(lines.length);

  return <div className="space-y-1.5 text-[13.5px] break-words">{blocks}</div>;
};
