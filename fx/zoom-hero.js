// 20 ZOOM THROUGH: a framed image pins and grows to fill the viewport as you scroll; type peels away.
// Usage: zoomHero(section) where section > .zh-frame (the image box) and optional .zh-out elements that fade/fly out.
export function zoomHero(section, { distance = '+=120%' } = {}) {
  const { gsap, ScrollTrigger } = window; gsap.registerPlugin(ScrollTrigger);
  const frame = section.querySelector('.zh-frame');
  const tl = gsap.timeline({ scrollTrigger: { trigger: section, start: 'top top', end: distance, pin: true, scrub: 1 } });
  tl.to(frame, { width: '100vw', height: '100vh', borderRadius: 0, ease: 'power2.inOut' }, 0)
    .to(section.querySelectorAll('.zh-out'), { yPercent: -60, opacity: 0, ease: 'power1.in', stagger: .05 }, 0);
  return tl;
}
