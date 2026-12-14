import { smooth } from '../../fx/smooth.js';
import { splitReveal } from '../../fx/split-reveal.js';
import { magnetic } from '../../fx/magnetic.js';
import { cursor } from '../../fx/cursor.js';
import { marquee } from '../../fx/marquee.js';
import { hscroll } from '../../fx/hscroll.js';
import { stack } from '../../fx/stack.js';
import { odometer } from '../../fx/odometer.js';
import { grain } from '../../fx/grain.js';
import { denoiser } from '../../fx/denoise.js';
import { ditherImage } from '../../fx/dither.js';
import { hoverDistort } from '../../fx/hover-distort.js';
import { revealMask } from '../../fx/reveal-mask.js';
import { flowfield } from '../../fx/flowfield.js';
import { kineticType } from '../../fx/kinetic-type.js';
import { drawOnScroll } from '../../fx/drawsvg.js';
import { tilt } from '../../fx/tilt.js';
import { clipReveal } from '../../fx/clip-reveal.js';
import { zoomHero } from '../../fx/zoom-hero.js';
import { ascii } from '../../fx/ascii.js';
import { badge } from '../../fx/badge.js';
import { wipe } from '../../fx/transition.js';
import { scramble } from '../../fx/scramble.js';
import { reticle } from '../../fx/reticle.js';
import { loader } from '../../fx/loader.js';
import { fpsMeter, clock } from '../../fx/live.js';
import { parallax } from '../../fx/parallax.js';

const { gsap, ScrollTrigger } = window;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
const desk = matchMedia('(min-width: 900px)').matches;

const NAMES = [...document.querySelectorAll('.rt-t')].map(e => e.textContent);
const ready = loader({ labels: NAMES, min: 1300, bg: '#2430F0' });
smooth();
grain({ opacity: 0.06 });
cursor();
magnetic();

// hero
flowfield($('[data-flow]'), { colors: ['#121AA8', '#2430F0', '#4A54FF'], speed: 0.05, pixel: 3, scale: 1.3 });
await document.fonts.load('300 100px "Bricolage Grotesque"').catch(() => {});
const kin = $('[data-kinetic]');
const fitKin = () => { kin.style.fontSize = ''; const cs = parseFloat(getComputedStyle(kin).fontSize), rg = document.createRange(); rg.selectNodeContents(kin); const w = rg.getBoundingClientRect().width; const box = kin.parentElement.clientWidth - parseFloat(getComputedStyle(kin.parentElement).paddingLeft) * 2; kin.style.fontSize = (cs * box / w * (desk ? 0.86 : 0.8)) + 'px'; };
fitKin(); addEventListener('resize', fitKin);
kineticType(kin, { axes: { wght: [300, 800], wdth: [75, 100] }, radius: desk ? Math.max(260, innerWidth * 0.22) : 110 });
if (!desk) { const sp = [...kin.children].find(s => s.textContent === ' '); if (sp) sp.replaceWith(document.createElement('br')); }
fitKin();
if (matchMedia('(hover: none)').matches) { // touch: a slow sweep stands in for the cursor
  const pr = { t: 0 }; gsap.to(pr, { t: 1, duration: 3.2, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: 1.6, onUpdate: () => {
    const r = kin.getBoundingClientRect(); dispatchEvent(new PointerEvent('pointermove', { clientX: r.left + r.width * pr.t, clientY: r.top + r.height * (0.25 + 0.5 * pr.t) })); } });
}
badge($('[data-badge]'), 'Scroll · every effect is live · ');
await ready;
gsap.from('.kin span', { yPercent: 105, opacity: 0, duration: 1.4, ease: 'expo.out', stagger: 0.045, delay: 0 });
gsap.from('.hero-k span, .hero-l, .badge', { opacity: 0, y: 14, duration: 0.9, ease: 'power3.out', stagger: 0.08, delay: 0.7 });

// pins in page order
reticle($('[data-reticle]'), { perItem: desk ? 90 : 72, onChange: (i, el) => { $('[data-rt-big]').textContent = String(i + 1).padStart(2, '0'); $('[data-rt-dont]').textContent = el.dataset.dont; } });
const hsSec = $('[data-hs]');
if (desk) hscroll(hsSec);
$$('[data-hover]').forEach(b => hoverDistort(b, b.dataset.hover));
gsap.from('.hs-card', { clipPath: 'inset(50% 0 50% 0)', duration: 1.3, ease: 'expo.inOut', stagger: 0.12, scrollTrigger: { trigger: hsSec, start: 'top 60%', once: true } });

stack('.stack-card', { top: 90, gap: 20 });
zoomHero($('[data-zoom]'), { distance: '+=110%' });

// text + numbers
splitReveal('[data-split]');
const odos = $$('[data-odo]').map(el => ({ el, o: odometer(el), v: +el.dataset.odo }));
ScrollTrigger.create({ trigger: '.stats', start: 'top 85%', once: true, onEnter: () => odos.forEach(({ o, v }) => o.set(v)) });
scramble('[data-scramble]');
marquee($('[data-marquee]'), { speed: 70, boost: 0.06 });
const loopSvg = $('.loop-svg'), sizeLoop = () => { const w = loopSvg.clientWidth, h = loopSvg.clientHeight, r = 28, y0 = 1, y1 = h - 30, x0 = 1, x1 = w - 1;
  loopSvg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  loopSvg.querySelector('path').setAttribute('d', `M${x0 + r} ${y0} H${x1 - r} Q${x1} ${y0} ${x1} ${y0 + r} V${y1 - r} Q${x1} ${y1} ${x1 - r} ${y1} H${x0 + r} Q${x0} ${y1} ${x0} ${y1 - r} V${y0 + r} Q${x0} ${y0} ${x0 + r} ${y0}`); };
sizeLoop();
drawOnScroll();
parallax();
fpsMeter($('[data-fps]')); clock($('[data-clock]'));
tilt('[data-tilt]', { max: 8 });

// particles (three.js, lazy)
const pc = $('[data-particles]');
new IntersectionObserver(async (es, io) => {
  if (!es[0].isIntersecting) return; io.disconnect();
  const { particlesText } = await import('../../fx/particles-text.js');
  const p = await particlesText(pc, { words: ['NOISE', 'SIGNAL'], font: '800 230px "Bricolage Grotesque"', color: '#F3F1EC', count: desk ? 16000 : 7000, size: desk ? 2.1 : 1.6 });
  p.to(0, 2.4);
  ScrollTrigger.create({ trigger: pc, start: 'top 30%', end: 'bottom top', onEnter: () => p.to(1, 2.2), onLeaveBack: () => p.to(0, 2.2) });
}, { rootMargin: '200px' }).observe(pc);

// glass (three.js, lazy)
const gc = $('[data-glass]');
new IntersectionObserver(async (es, io) => {
  if (!es[0].isIntersecting) return; io.disconnect();
  const { glassType } = await import('../../fx/glass-type.js');
  glassType(gc, { text: 'GLASS', font: '800 420px "Bricolage Grotesque"', bg: '#F3F1EC', ink: '#0C0C0E', accent: '#2430F0' });
}, { rootMargin: '300px' }).observe(gc);

// denoise gallery with hover brush
const dn = denoiser();
$$('[data-dn]').forEach(async cv => {
  const img = await load(cv.dataset.dn); if (!img || !dn) return;
  let done = false;
  new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { io.disconnect(); dn.reveal(cv, img, 2000 + Math.random() * 1200); setTimeout(() => done = true, 3400); } }, { threshold: .3 }).observe(cv);
  const m = [0, 0, 0]; let tgt = 0, run = false;
  const loop = now => { m[2] += (tgt - m[2]) * .1; dn.paint(cv, img, 1, now / 1000, m); if (tgt || m[2] > .01) requestAnimationFrame(loop); else { run = false; dn.paint(cv, img, 1, 0); } };
  cv.addEventListener('pointermove', e => { if (!done) return; const r = cv.getBoundingClientRect(); m[0] = (e.clientX - r.left) / r.width; m[1] = (e.clientY - r.top) / r.height; tgt = 1; if (!run) { run = true; requestAnimationFrame(loop); } });
  cv.addEventListener('pointerleave', () => tgt = 0);
});

// dither + spotlight
const sc = $('[data-dither]');
load(sc.dataset.dither).then(img => {
  const draw = () => ditherImage(sc, img, { ink: '#0C0C0E', paper: '#3F4BFF', pixel: 3, contrast: 1.35 });
  draw(); addEventListener('resize', draw);
});
revealMask($('[data-spot]'), { radius: desk ? 230 : 140 });

// ascii
const ac = $('[data-ascii]');
load(ac.dataset.ascii).then(img => ascii(ac, img, { cell: desk ? 9 : 7, color: '#F3F1EC', live: true, ramp: ' .\'`^",:;Il!i~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$' }));

// invert with circular wipe
$$('[data-invert]').forEach(b => b.addEventListener('click', e => wipe(e, () => document.documentElement.classList.toggle('inv'))));

// nav colour follows the section under it
const nav = $('.nav');
const darkSts = [], navTone = () => nav.classList.toggle('light', darkSts.some(t => t.isActive));
$$('[data-dark]').forEach(sec => darkSts.push(ScrollTrigger.create({ trigger: sec, start: 'top 36px', end: 'bottom 36px', onToggle: navTone })));
navTone();

// recompute after images/fonts settle
addEventListener('load', () => ScrollTrigger.refresh());
document.fonts.ready.then(() => ScrollTrigger.refresh());
