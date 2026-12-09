import { useEffect, useSyncExternalStore } from 'react';

// Keep this in sync with the desktop animation media queries in style.css.
const desktopMotionQuery = '(min-width: 760px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

function subscribeToMotion(listener) {
  const media = window.matchMedia(desktopMotionQuery);
  media.addEventListener('change', listener);
  return () => media.removeEventListener('change', listener);
}

function desktopMotionEnabled() {
  return 'IntersectionObserver' in window && window.matchMedia(desktopMotionQuery).matches;
}

const clampProgress = (value) => Math.min(1, Math.max(0, value));

function edgeStrength(edge, height) {
  return 1 - clampProgress(Math.abs(edge - height * .58) / (height * .38));
}

export function useSceneMotion(journal, ready) {
  const animated = useSyncExternalStore(subscribeToMotion, desktopMotionEnabled);
  useEffect(() => {
    if (!ready || !animated) return;

    const scroller = journal.current.parentElement;
    const scenes = journal.current.querySelectorAll('.formation, .timeline-entry');
    const nearby = new Set();
    let frame = 0;

    function render() {
      frame = 0;
      const height = scroller.clientHeight;
      const positions = Array.from(nearby, (scene) => {
        const bounds = scene.getBoundingClientRect();
        return {
          scene,
          entrance: edgeStrength(bounds.top, height),
          exit: edgeStrength(bounds.bottom, height),
          progress: clampProgress((height - bounds.top) / (height + bounds.height)),
        };
      });
      for (const { scene, progress, entrance, exit } of positions) {
        scene.style.setProperty('--scene-entrance', entrance);
        scene.style.setProperty('--scene-exit', exit);
        scene.style.setProperty('--scene-progress', progress);
      }
    }

    function schedule() {
      if (nearby.size && !frame) frame = window.requestAnimationFrame(render);
    }

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) nearby.add(entry.target);
        else nearby.delete(entry.target);
      }
      schedule();
    }, { root: scroller, rootMargin: '120px 0px' });
    scenes.forEach((scene) => observer.observe(scene));
    scroller.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
      scroller.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [journal, ready, animated]);
}
