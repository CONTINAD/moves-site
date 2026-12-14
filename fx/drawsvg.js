// 17 LINE DRAW: SVG strokes draw themselves as you scroll through them (DrawSVG, scrubbed).
// Usage: drawOnScroll('[data-draw] path')
export function drawOnScroll(sel = '[data-draw] path, [data-draw] line, [data-draw] polyline', { start = 'top 80%', end = 'bottom 40%' } = {}) {
  const { gsap, DrawSVGPlugin, ScrollTrigger } = window; gsap.registerPlugin(DrawSVGPlugin, ScrollTrigger);
  document.querySelectorAll('[data-draw]').forEach(svg => {
    gsap.from(svg.querySelectorAll('path,line,polyline,circle'), { drawSVG: 0, ease: 'none', stagger: 0.1,
      scrollTrigger: { trigger: svg, start, end, scrub: 1 } });
  });
}
