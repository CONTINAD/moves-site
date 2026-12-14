// 24 DEPTH PARALLAX: [data-speed="0.8"] moves slower than scroll, "1.2" faster. Subtle values (0.85-1.15) read as depth, big ones read as a bug.
export function parallax(sel = '[data-speed]') {
  const { gsap, ScrollTrigger } = window; gsap.registerPlugin(ScrollTrigger);
  document.querySelectorAll(sel).forEach(el => {
    const k = 1 - parseFloat(el.dataset.speed);
    gsap.fromTo(el, { y: () => -k * innerHeight * .5 }, { y: () => k * innerHeight * .5, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
  });
}
