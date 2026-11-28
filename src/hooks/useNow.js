import { useEffect, useState } from 'react';

/**
 * A Date that re-renders on an interval.
 *
 * One timer drives the entire dashboard. Every clock, status, countdown and
 * ribbon position is derived from this single instant, so nothing can drift
 * out of step with anything else.
 *
 * @param {number} intervalMs how often to tick; 1000 for ticking seconds,
 *                            30000 if you only show minutes and want the
 *                            battery back.
 */
export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);

  return now;
}
