/* Plays silent clips only while they are on screen, and never for people who ask for less motion. */
(() => {
  'use strict';
  const clips = [...document.querySelectorAll('video.clip')];
  if (!clips.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const seen = new IntersectionObserver(list => list.forEach(({target, isIntersecting}) => {
    if (isIntersecting) target.play().catch(() => {}); else target.pause();
  }), {threshold: .35});
  clips.forEach(c => seen.observe(c));
})();
