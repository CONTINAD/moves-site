// 13 SPOTLIGHT REVEAL: a soft circle follows the cursor and shows a second layer through the first.
// Usage: revealMask(box) where box > .rm-top is the layer that gets masked (place it above the base layer).
export function revealMask(box, { radius = 180 } = {}) {
  const top = box.querySelector('.rm-top'); let x = -999, y = -999, tx = x, ty = y, r = 0, tr = 0, raf = 0;
  const set = () => { top.style.maskImage = top.style.webkitMaskImage = `radial-gradient(circle ${r}px at ${x}px ${y}px, #000 55%, transparent 100%)`; };
  const tick = () => { x += (tx - x) * .14; y += (ty - y) * .14; r += (tr - r) * .1; set(); raf = Math.abs(tr - r) > .5 || Math.abs(tx - x) > .5 ? requestAnimationFrame(tick) : 0; };
  box.addEventListener('pointermove', e => { const b = box.getBoundingClientRect(); tx = e.clientX - b.left; ty = e.clientY - b.top; if (x < -900) { x = tx; y = ty; } tr = radius; if (!raf) raf = requestAnimationFrame(tick); });
  box.addEventListener('pointerleave', () => { tr = 0; if (!raf) raf = requestAnimationFrame(tick); });
  set();
}
