// 06 CURSOR: a dot that trails the pointer and grows into a label over [data-cursor="View"].
// mix-blend-mode difference keeps it readable on light and dark. Hidden on touch.
export function cursor({ color = '#fff' } = {}) {
  if (matchMedia('(hover: none)').matches) return;
  const { gsap } = window;
  const c = document.createElement('div'); c.className = 'fx-cursor';
  c.innerHTML = '<span></span>';
  Object.assign(c.style, { position: 'fixed', left: 0, top: 0, width: '14px', height: '14px', margin: '-7px 0 0 -7px', borderRadius: '50%', background: color,
    mixBlendMode: 'difference', pointerEvents: 'none', zIndex: 9999, display: 'grid', placeItems: 'center', transition: 'width .35s cubic-bezier(.2,.8,.2,1),height .35s cubic-bezier(.2,.8,.2,1),margin .35s cubic-bezier(.2,.8,.2,1)' });
  const lab = c.firstChild; Object.assign(lab.style, { font: '600 12px/1 system-ui', color: '#000', opacity: 0, transition: 'opacity .2s', whiteSpace: 'nowrap' });
  document.body.appendChild(c);
  const xTo = gsap.quickTo(c, 'x', { duration: 0.35, ease: 'power3.out' }), yTo = gsap.quickTo(c, 'y', { duration: 0.35, ease: 'power3.out' });
  addEventListener('pointermove', e => { xTo(e.clientX); yTo(e.clientY); });
  document.addEventListener('pointerover', e => {
    const t = e.target.closest('[data-cursor]'), link = e.target.closest('a,button');
    if (t) { c.style.width = c.style.height = '84px'; c.style.margin = '-42px 0 0 -42px'; lab.textContent = t.dataset.cursor; lab.style.opacity = 1; }
    else if (link) { c.style.width = c.style.height = '40px'; c.style.margin = '-20px 0 0 -20px'; lab.style.opacity = 0; }
    else { c.style.width = c.style.height = '14px'; c.style.margin = '-7px 0 0 -7px'; lab.style.opacity = 0; }
  });
  document.documentElement.style.cursor = 'none';
  document.querySelectorAll('a,button,input').forEach(e => e.style.cursor = 'none');
}
