import React from 'react';

const PAREN_REGEX = /(\([^()\n]+\))/g;
const MAX_NOWRAP_PAREN_LEN = 28;

/**
 * Renders text with standard word-boundary wrapping while keeping parenthetical
 * qualifiers, counts, prices, and short tokens (e.g., "(Adult)", "(Skip-the-Line)",
 * "(€29)", "(36)", "(24h)") intact on a single line so "(" and ")" never split
 * across line wraps on narrow mobile screens.
 */
export function formatSafeParens(text: string): React.ReactNode {
  if (!text || !text.includes('(')) return text;

  const parts = text.split(PAREN_REGEX);
  if (parts.length <= 1) return text;

  return parts.map((part, idx) => {
    if (!part) return null;

    if (part.startsWith('(') && part.endsWith(')')) {
      if (part.length <= MAX_NOWRAP_PAREN_LEN) {
        return (
          <span key={idx} className="inline-block whitespace-nowrap">
            {part}
          </span>
        );
      }

      const inner = part.slice(1, -1);
      const firstSpace = inner.indexOf(' ');
      const lastSpace = inner.lastIndexOf(' ');

      if (firstSpace === -1 || lastSpace === -1 || firstSpace === lastSpace) {
        return (
          <span key={idx} className="inline-block whitespace-nowrap">
            {part}
          </span>
        );
      }

      const firstToken = inner.slice(0, firstSpace);
      const middle = inner.slice(firstSpace, lastSpace + 1);
      const lastToken = inner.slice(lastSpace + 1);

      return (
        <React.Fragment key={idx}>
          <span className="inline-block whitespace-nowrap">({firstToken}</span>
          {middle}
          <span className="inline-block whitespace-nowrap">{lastToken})</span>
        </React.Fragment>
      );
    }

    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

interface SafeParenTextProps {
  text: string;
}

export const SafeParenText: React.FC<SafeParenTextProps> = ({ text }) => (
  <>{formatSafeParens(text)}</>
);
