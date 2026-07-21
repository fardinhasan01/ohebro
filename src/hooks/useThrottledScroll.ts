import { useEffect, useState } from 'react';

export function useThrottledScroll(threshold: number, enabled = true): boolean {
  const [isPastThreshold, setIsPastThreshold] = useState(() => {
    if (!enabled || typeof window === 'undefined') return false;
    return window.scrollY > threshold;
  });

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const nextValue = window.scrollY > threshold;
      setIsPastThreshold((current) => (current === nextValue ? current : nextValue));
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    update();

    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [enabled, threshold]);

  return enabled ? isPastThreshold : false;
}
