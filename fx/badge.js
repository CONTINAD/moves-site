// 23 SPIN BADGE: circular text on an SVG path that spins faster with scroll velocity. Classic, but tie it to a real label.
// Usage: badge(el, 'SCROLL · TO · COMPUTE · ') → injects the SVG.
export function badge(el, text, { size = 140, color = 'currentColor' } = {}) {
  const id = 'b' + Math.random().toString(36).slice(2, 7);
  el.innerHTML = `<svg viewBox="0 0 100 100" width="${size}" height="${size}" aria-label="${text.trim()}"><defs><path id="${id}" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0"/></defs>
  <text font-size="9.4" letter-spacing="2.2" fill="${color}" style="font-family:inherit;font-weight:600;text-transform:uppercase"><textPath href="#${id}">${text}</textPath></text></svg>`;
  const svg = el.firstChild; let rot = 0, v = 0;
  if (window.ScrollTrigger) ScrollTrigger.create({ onUpdate: s => v = s.getVelocity() / 60 });
  const f = () => { rot += .25 + Math.abs(v) * .05; v *= .92; svg.style.transform = `rotate(${rot}deg)`; requestAnimationFrame(f); }; f();
}
