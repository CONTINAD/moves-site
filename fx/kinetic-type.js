// 16 KINETIC TYPE: letters swell in weight/width as the cursor nears (variable font axes). Pure CSS vars, no canvas.
// Usage: kineticType(el, {axes:{wght:[300,900], wdth:[75,125]}, radius:260}). Font must be variable with those axes.
export function kineticType(el, { axes = { wght: [300, 900] }, radius = 260 } = {}) {
  const txt = el.textContent; el.textContent = ''; el.setAttribute('aria-label', txt);
  const spans = [...txt].map(ch => { const s = document.createElement('span'); s.textContent = ch; s.setAttribute('aria-hidden', 'true'); s.style.display = 'inline-block'; s.style.whiteSpace = 'pre'; el.appendChild(s); return s; });
  let mx = -1e4, my = -1e4, cur = spans.map(() => 0), raf = 0;
  const tick = () => {
    let moving = false;
    spans.forEach((s, i) => {
      const r = s.getBoundingClientRect(), d = Math.hypot(r.left + r.width / 2 - mx, r.top + r.height / 2 - my), tgt = Math.max(0, 1 - d / radius);
      cur[i] += (tgt - cur[i]) * 0.18; if (Math.abs(tgt - cur[i]) > 0.002) moving = true;
      s.style.fontVariationSettings = Object.entries(axes).map(([k, [a, b]]) => `"${k}" ${(a + (b - a) * cur[i] ** 1.5).toFixed(1)}`).join(',');
    });
    raf = moving ? requestAnimationFrame(tick) : 0;
  };
  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; if (!raf) raf = requestAnimationFrame(tick); });
  tick();
}
