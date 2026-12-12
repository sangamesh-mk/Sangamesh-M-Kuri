import React, { useEffect, useRef, useState } from 'react';
import { Eye, Users } from 'lucide-react';
import { formatVisitorCount } from '../utils/visitorTracking';

export interface ProfileVisitsState {
  status: 'loading' | 'ready' | 'error';
  totalVisits: number;
  uniqueVisitors: number;
}

function useAnimatedCount(target: number, enabled: boolean, durationMs = 650): number {
  const [display, setDisplay] = useState(0);
  const previousRef = useRef(0);

  useEffect(() => {
    if (!enabled) return;

    const safeTarget = Number.isFinite(target) ? Math.max(0, Math.floor(target)) : 0;
    const reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion || safeTarget === previousRef.current) {
      previousRef.current = safeTarget;
      setDisplay(safeTarget);
      return;
    }

    const startValue = previousRef.current;
    const delta = safeTarget - startValue;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      const currentValue = Math.round(startValue + delta * eased);
      setDisplay(currentValue);

      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        previousRef.current = safeTarget;
        setDisplay(safeTarget);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [target, enabled, durationMs]);

  return enabled ? display : 0;
}

export function ProfileVisitsBadge({ state }: { state: ProfileVisitsState }) {
  const animatedTotal = useAnimatedCount(
    state.totalVisits,
    state.status === 'ready'
  );
  const animatedUnique = useAnimatedCount(
    state.uniqueVisitors,
    state.status === 'ready'
  );

  return (
    <div
      data-testid="profile-visits-counter"
      aria-live="polite"
      className="inline-flex flex-wrap items-center gap-2.5 px-3 py-1.5 rounded-[10px] border border-line bg-surface text-xs theme-transition"
    >
      <span className="inline-flex items-center gap-1.5">
        <Eye className="w-3.5 h-3.5 text-brand shrink-0" aria-hidden="true" />
        <span className="font-medium text-ink-muted">Profile Visits:</span>
        {state.status === 'loading' ? (
          <span
            data-testid="visits-loading"
            className="inline-block w-9 h-3.5 rounded bg-card animate-pulse align-middle"
            aria-label="Loading profile visits"
          />
        ) : state.status === 'error' ? (
          <span className="font-medium text-ink-muted">Unavailable</span>
        ) : (
          <span
            data-testid="total-visits-count"
            className="font-mono font-bold text-brand tabular-nums"
          >
            {formatVisitorCount(animatedTotal)}
          </span>
        )}
      </span>

      {state.status === 'ready' && (
        <>
          <span aria-hidden="true" className="text-line select-none">
            |
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Users
              className="w-3.5 h-3.5 text-ink-muted shrink-0"
              aria-hidden="true"
            />
            <span className="text-ink-muted">Unique:</span>
            <span
              data-testid="unique-visitors-count"
              className="font-mono font-semibold text-ink tabular-nums"
            >
              {formatVisitorCount(animatedUnique)}
            </span>
          </span>
        </>
      )}
    </div>
  );
}
