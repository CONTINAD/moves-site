// 26 SCRAMBLE: data labels decode into place (ScrambleTextPlugin). Use ONLY for numbers/codes, never for headlines.
export function scramble(sel = '[data-scramble]') {
  const { gsap, ScrollTrigger, ScrambleTextPlugin } = window; gsap.registerPlugin(ScrollTrigger, ScrambleTextPlugin);
  document.querySelectorAll(sel).forEach(el => {
    const txt = el.textContent; el.style.minWidth = el.offsetWidth + 'px';
    gsap.to(el, { scrambleText: { text: txt, chars: el.dataset.scramble || '0123456789', revealDelay: .3, speed: .5 }, duration: 1.4, ease: 'none', scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
  });
}
