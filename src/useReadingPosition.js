import { useLayoutEffect, useRef } from 'react';

const storageKey = 'our-little-adventure:reading-position';
const stopSelector = '[data-reading-stop]';

function snapsToScenes(scroller) {
  return window.getComputedStyle(scroller).scrollSnapType !== 'none';
}

function activeStop(root, scroller) {
  const stops = [...root.querySelectorAll(stopSelector)];
  if (!snapsToScenes(scroller)) return stops.findLast((stop) => stop.getBoundingClientRect().top <= 1);

  const center = scroller.clientHeight / 2;
  let closest;
  let distance = Infinity;
  for (const stop of stops) {
    const frame = stop.firstElementChild?.matches('.milestone') ? stop.firstElementChild : stop;
    const { top, bottom } = frame.getBoundingClientRect();
    const offset = Math.abs((top + bottom) / 2 - center);
    if (offset >= distance) continue;
    closest = stop;
    distance = offset;
  }
  return closest;
}

function readPosition() {
  try {
    const position = JSON.parse(window.localStorage.getItem(storageKey));
    if (position && Number.isFinite(position.y) && position.y >= 0) return position;
  } catch {
    // Storage can be blocked or contain invalid data.
  }
  return null;
}

export function useReadingPosition(ready) {
  const journal = useRef(null);
  const restore = useRef(null);

  useLayoutEffect(() => {
    const root = journal.current;
    const scroller = root.parentElement;
    const saved = window.location.hash ? null : readPosition();
    let timer;
    let restoreFrame;
    let moved = false;

    function clearRestore() {
      if (!restore.current) return;
      restore.current = null;
      window.cancelAnimationFrame(restoreFrame);
      delete root.dataset.recapRestoring;
    }

    if (saved) {
      root.dataset.recapRestoring = '';
      restore.current = () => {
        function align() {
          if (!restore.current) return;
          if (window.location.hash) {
            clearRestore();
            return;
          }
          const stop = [...root.querySelectorAll(stopSelector)]
            .find((element) => element.dataset.readingStop === saved.stop);
          if (stop && snapsToScenes(scroller)) {
            const block = window.getComputedStyle(stop).scrollSnapAlign === 'end' ? 'end' : 'center';
            stop.scrollIntoView({ block, inline: 'nearest', behavior: 'instant' });
          } else {
            const bounds = stop?.getBoundingClientRect();
            const top = bounds && Number.isFinite(saved.progress) && saved.progress >= 0 && saved.progress <= 1
              ? scroller.scrollTop + bounds.top + bounds.height * saved.progress
              : saved.y;
            scroller.scrollTo({ top, behavior: 'instant' });
          }
          restoreFrame = window.requestAnimationFrame(clearRestore);
        }

        function enableSnapping() {
          if (!restore.current) return;
          delete root.dataset.recapRestoring;
          // Let the browser register the snap positions before seeking to a card.
          restoreFrame = window.requestAnimationFrame(() => {
            restoreFrame = window.requestAnimationFrame(align);
          });
        }

        if (document.fonts?.status === 'loading') document.fonts.ready.then(enableSnapping);
        else enableSnapping();
      };
    }

    function save() {
      window.clearTimeout(timer);
      timer = undefined;
      if (!moved) return;
      moved = false;
      const y = Math.max(0, scroller.scrollTop);
      const stop = activeStop(root, scroller);
      const bounds = stop?.getBoundingClientRect();
      const position = bounds && bounds.height > 0 && bounds.bottom >= 0 && (snapsToScenes(scroller) || bounds.top <= 1)
        ? { y, stop: stop.dataset.readingStop, progress: Math.max(0, -bounds.top / bounds.height) }
        : { y };
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(position));
      } catch {
        // The story still works when storage is unavailable.
      }
    }

    function onScroll() {
      if (restore.current) return;
      moved = true;
      if (timer === undefined) timer = window.setTimeout(save, 160);
    }

    function onVisibilityChange() {
      if (document.visibilityState === 'hidden') save();
    }

    const inputs = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
    for (const event of inputs) scroller.addEventListener(event, clearRestore, { passive: true });
    scroller.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pagehide', save);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.clearTimeout(timer);
      clearRestore();
      for (const event of inputs) scroller.removeEventListener(event, clearRestore);
      scroller.removeEventListener('scroll', onScroll);
      window.removeEventListener('pagehide', save);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  useLayoutEffect(() => {
    if (ready) restore.current?.();
  }, [ready]);

  return journal;
}
