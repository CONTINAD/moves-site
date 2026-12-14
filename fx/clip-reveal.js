// 19 CLIP REVEAL: images open from a thin slit (clip-path inset) while the picture inside settles from 1.3x scale.
// Usage: clipReveal('[data-clip]') on a wrapper with overflow hidden containing an <img> or <canvas>.
export function clipReveal(sel = '[data-clip]') {
  const { gsap, ScrollTrigger } = window; gsap.registerPlugin(ScrollTrigger);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll(sel).forEach(w => {
    const inner = w.firstElementChild;
    const tl = gsap.timeline({ scrollTrigger: { trigger: w, start: 'top 82%', once: true } });
    tl.fromTo(w, { clipPath: 'inset(45% 0% 45% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'expo.inOut' })
      .fromTo(inner, { scale: 1.35 }, { scale: 1, duration: 1.8, ease: 'expo.out' }, 0);
  });
}
