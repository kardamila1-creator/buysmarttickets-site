import { useEffect } from 'react';

const DEFAULT_CLARITY_PROJECT_ID = 'zvffocp3jq';
const CLARITY_ID_PATTERN = /^[a-z0-9]+$/i;

type ClarityFn = ((...args: unknown[]) => void) & { q?: unknown[][] };

declare global {
  interface Window {
    clarity?: ClarityFn;
  }
}

interface ClarityTrackerProps {
  /** Must be true only after explicit analytics/Accept All GDPR consent. */
  enabled: boolean;
  projectId?: string;
}

/**
 * GDPR-gated Microsoft Clarity loader (singleton, async, non-blocking).
 * Renders nothing and only injects clarity.ms after explicit analytics consent.
 */
export function ClarityTracker({
  enabled,
  projectId = DEFAULT_CLARITY_PROJECT_ID,
}: ClarityTrackerProps) {
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return;
    }

    if (!enabled) {
      // If Clarity was loaded earlier and the visitor withdrew consent, signal revocation.
      if (typeof window.clarity === 'function') {
        try {
          window.clarity('consent', false);
        } catch {
          // Ignore errors gracefully.
        }
      }
      return;
    }

    const trimmedId = projectId.trim();
    if (!CLARITY_ID_PATTERN.test(trimmedId)) {
      return;
    }

    if (typeof window.clarity !== 'function') {
      const queueFn: ClarityFn = (...args: unknown[]) => {
        (queueFn.q = queueFn.q || []).push(args);
      };
      window.clarity = queueFn;
    }

    try {
      window.clarity('consent', true);
    } catch {
      // Ignore errors gracefully.
    }

    // Strict singleton guard: never inject clarity.ms more than once across route changes.
    if (document.querySelector('script[src*="clarity.ms"]')) {
      return;
    }

    const script = document.createElement('script');
    script.type = 'text/javascript';
    script.async = true;
    script.src = `https://www.clarity.ms/tag/${trimmedId}`;
    script.setAttribute('data-clarity-project', trimmedId);
    document.head.appendChild(script);
  }, [enabled, projectId]);

  return null;
}

export default ClarityTracker;
