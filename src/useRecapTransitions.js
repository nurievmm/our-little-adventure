import { useEffect } from 'react';

export function useRecapTransitions(journal, ready) {
  useEffect(() => {
    if (!ready || !('IntersectionObserver' in window)) return;

    const motion = window.matchMedia(
      '(min-width: 760px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
    );
    const stops = journal.current.querySelectorAll('[data-reading-stop]');
    const outside = new Map();
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting, boundingClientRect, rootBounds } of entries) {
        if (!isIntersecting) {
          const center = rootBounds ? (rootBounds.top + rootBounds.bottom) / 2 : window.innerHeight / 2;
          outside.set(target, boundingClientRect.top >= center ? 'up' : 'down');
          delete target.dataset.recapArrival;
        } else if (outside.has(target)) {
          target.dataset.recapArrival = outside.get(target);
          outside.delete(target);
        }
      }
    }, { root: journal.current.parentElement, rootMargin: '-16px 0px' });

    function syncMotion() {
      observer.disconnect();
      outside.clear();
      for (const stop of stops) {
        delete stop.dataset.recapArrival;
        if (motion.matches) observer.observe(stop);
      }
    }

    syncMotion();
    motion.addEventListener('change', syncMotion);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', syncMotion);
      for (const stop of stops) delete stop.dataset.recapArrival;
    };
  }, [journal, ready]);
}
