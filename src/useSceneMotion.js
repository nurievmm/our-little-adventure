import { useEffect } from 'react';

const clampProgress = (value) => Math.min(1, Math.max(0, value));

function edgeStrength(edge, height) {
  return 1 - clampProgress(Math.abs(edge - height * .58) / (height * .38));
}

function captionProgress(scene, bounds, height, pageBottom, paintingBounds) {
  if (scene.hasAttribute('data-scene-hold')) {
    const painting = scene.firstElementChild;
    const hold = bounds.height - paintingBounds.height;
    if (hold > 1) {
      const start = parseFloat(window.getComputedStyle(painting).top);
      if (Number.isFinite(start)) {
        const held = start - bounds.top;
        // The illustration is visible before the story text begins its reveal.
        return held < 0
          ? .3 * clampProgress((height - bounds.top) / (height - start))
          : .3 + .7 * clampProgress(held / hold);
      }
    }
  }
  const lead = Math.min(bounds.height * .44, height * .33);
  // Finish the final scene even if the reader reaches the end of the page.
  const tail = Math.min(bounds.height * .22, height * .14, Math.max(0, pageBottom - bounds.bottom));
  return clampProgress((height - bounds.bottom + lead) / (lead + tail));
}

function stageProgress(bounds, height, pageBottom, caption, paintingBounds, first, viper) {
  if (viper || bounds.height - paintingBounds.height > 1) return caption;
  if (first) {
    return clampProgress(-bounds.top / Math.min(bounds.height * .28, height * .21));
  }
  const visibleLine = Math.min(height * .85, bounds.height * .76);
  const readingLine = height - bounds.height + Math.min(18, bounds.height * .06);
  const revealDistance = Math.max(visibleLine - readingLine, Math.min(height * .58, bounds.height * .53));
  // Short final scenes can stay low in the viewport when the page runs out.
  const finalTop = bounds.top + height - pageBottom;
  const endShift = Math.max(0, finalTop - (visibleLine - revealDistance));
  return clampProgress((visibleLine + endShift - bounds.top) / revealDistance);
}

function phoneStageProgress(bounds, height, scrollY, pageBottom, first) {
  const pageTop = bounds.top + scrollY;
  const distance = first ? Math.min(bounds.height * .42, height * .2)
    : Math.min(height * .48, Math.max(height * .36, bounds.height * .85));
  const entry = first ? 0 : Math.max(pageTop - height * .65, Math.min(pageTop * .45, bounds.height * .8));
  const lastScroll = scrollY + pageBottom - height;
  const start = Math.min(entry, Math.max(0, lastScroll - distance));
  return clampProgress((scrollY - start) / distance);
}

function catchUp(current, target, elapsed) {
  // A phone can dispatch one scroll update for an entire flick. Spread that
  // progress across frames while the scene is visible, in either direction.
  const limit = elapsed / 540;
  const distance = target - current;
  return Math.abs(distance) <= limit ? target : current + Math.sign(distance) * limit;
}

export function useSceneMotion(journal, ready, registry) {
  useEffect(() => {
    if (!ready || !('IntersectionObserver' in window)) return;

    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const phone = window.matchMedia('(max-width: 760px), (pointer: coarse) and (max-height: 600px)');
    const scenes = journal.current.querySelectorAll('.formation, .timeline-entry');
    const viperScene = journal.current.querySelector('.viper-depth')?.closest('.timeline-entry');
    const firstScene = journal.current.querySelector('.formation');
    const nearby = new Set();
    const pending = new Map();
    let frame = 0;
    let previousFrame;
    let needsMeasure = false;

    function setStage(scene, motion, value) {
      scene.style.setProperty('--stage-progress', value);
      if (motion && motion.get() !== value) motion.set(value);
    }

    function measure() {
      const height = window.innerHeight;
      const scrollY = window.scrollY;
      const pageBottom = document.documentElement.scrollHeight - scrollY;
      const phoneLayout = phone.matches;
      const positions = Array.from(nearby, (scene) => {
        const bounds = scene.getBoundingClientRect();
        const paintingBounds = scene.hasAttribute('data-scene-hold')
          ? scene.firstElementChild.getBoundingClientRect()
          : bounds;
        const caption = captionProgress(scene, bounds, height, pageBottom, paintingBounds);
        const first = scene === firstScene;
        return {
          scene,
          stage: phoneLayout
            ? phoneStageProgress(bounds, height, scrollY, pageBottom, first)
            : stageProgress(bounds, height, pageBottom, caption, paintingBounds, first, scene === viperScene),
          animate: phoneLayout && bounds.top < height && bounds.bottom > 0,
          entrance: edgeStrength(paintingBounds.top, height),
          exit: edgeStrength(paintingBounds.bottom, height),
          progress: clampProgress((height - bounds.top) / (height + bounds.height)),
          caption,
        };
      });
      for (const { scene, progress, caption, stage, animate, entrance, exit } of positions) {
        scene.style.setProperty('--scene-entrance', entrance);
        scene.style.setProperty('--scene-exit', exit);
        scene.style.setProperty('--scene-progress', progress);
        scene.style.setProperty('--caption-progress', caption);
        const motion = registry.get(scene.dataset.readingStop);
        if (animate && motion && motion.get() !== stage) {
          pending.set(scene, { motion, target: stage });
        } else {
          pending.delete(scene);
          setStage(scene, motion, stage);
        }
      }
    }

    function render(now) {
      frame = 0;
      if (needsMeasure) {
        needsMeasure = false;
        measure();
      }
      const elapsed = previousFrame === undefined ? 1000 / 60 : Math.min(now - previousFrame, 32);
      for (const [scene, { motion, target }] of pending) {
        const next = catchUp(motion.get(), target, elapsed);
        setStage(scene, motion, next);
        if (next === target) pending.delete(scene);
      }
      previousFrame = pending.size ? now : undefined;
      if (pending.size) frame = window.requestAnimationFrame(render);
    }

    function schedule() {
      needsMeasure = true;
      if (nearby.size && !frame) frame = window.requestAnimationFrame(render);
    }

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) nearby.add(entry.target);
        else {
          nearby.delete(entry.target);
          pending.delete(entry.target);
        }
      }
      schedule();
    }, { rootMargin: '120px 0px' });

    function stop() {
      observer.disconnect();
      nearby.clear();
      pending.clear();
      needsMeasure = false;
      window.cancelAnimationFrame(frame);
      frame = 0;
      previousFrame = undefined;
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    }

    function syncPreference() {
      stop();
      if (preference.matches) return;
      scenes.forEach((scene) => observer.observe(scene));
      window.addEventListener('scroll', schedule, { passive: true });
      window.addEventListener('resize', schedule);
    }

    syncPreference();
    preference.addEventListener('change', syncPreference);
    return () => {
      stop();
      preference.removeEventListener('change', syncPreference);
    };
  }, [journal, ready, registry]);
}
