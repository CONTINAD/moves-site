// 18 TILT + GLARE: cards rotate toward the pointer in 3D with a moving light streak. Needs perspective on the parent.
// Usage: tilt('[data-tilt]')
export function tilt(sel = '[data-tilt]', { max = 10 } = {}) {
  if (matchMedia('(hover: none)').matches) return;
  const { gsap } = window;
  document.querySelectorAll(sel).forEach(el => {
    el.style.transformStyle = 'preserve-3d'; el.style.position ||= 'relative';
    const gl = document.createElement('div');
    Object.assign(gl.style, { position: 'absolute', inset: 0, borderRadius: 'inherit', pointerEvents: 'none', mixBlendMode: 'soft-light', opacity: 0, transition: 'opacity .4s',
      background: 'radial-gradient(circle at var(--gx,50%) var(--gy,50%), rgba(255,255,255,.65), transparent 45%)' });
    el.appendChild(gl);
    const rx = gsap.quickTo(el, 'rotationX', { duration: .5, ease: 'power3.out' }), ry = gsap.quickTo(el, 'rotationY', { duration: .5, ease: 'power3.out' });
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      ry((px - .5) * max * 2); rx(-(py - .5) * max * 2); gl.style.opacity = 1; gl.style.setProperty('--gx', px * 100 + '%'); gl.style.setProperty('--gy', py * 100 + '%');
    });
    el.addEventListener('pointerleave', () => { rx(0); ry(0); gl.style.opacity = 0; });
  });
}
