// 28 LOADER AS CONTENT: a short counter that names what's loading, then wipes away (clip-path). Earns its 1-2s.
// Usage: await loader({labels:['Smooth scroll',...], min:1200, color:'#2430F0'}) → resolves after the wipe starts.
export function loader({ labels = [], min = 1200, bg = '#2430F0', fg = '#fff', total = labels.length || 100 } = {}) {
  const { gsap } = window;
  const el = document.createElement('div');
  el.style.cssText = `position:fixed;inset:0;z-index:9999;background:${bg};color:${fg};display:flex;flex-direction:column;justify-content:space-between;padding:clamp(20px,4vw,64px);font:500 12px/1.4 "JetBrains Mono",ui-monospace,monospace;clip-path:inset(0 0 0 0)`;
  el.innerHTML = `<div style="display:flex;justify-content:space-between"><span>Loading</span><span data-l></span></div><div style="font:300 clamp(120px,26vw,420px)/.8 'Bricolage Grotesque',sans-serif;letter-spacing:-.04em;font-variant-numeric:tabular-nums" data-n>00</div>`;
  document.body.appendChild(el); document.documentElement.style.overflow = 'hidden';
  const n = el.querySelector('[data-n]'), l = el.querySelector('[data-l]'), o = { v: 0 };
  const done = Promise.race([new Promise(r => addEventListener('load', r, { once: true })), new Promise(r => setTimeout(r, min + 2500))]);
  return new Promise(res => {
    gsap.to(o, { v: total, duration: min / 1000, ease: 'power2.inOut', onUpdate: () => { const i = Math.round(o.v); n.textContent = String(i).padStart(2, '0'); l.textContent = labels[Math.min(labels.length - 1, Math.max(0, i - 1))] || ''; },
      onComplete: () => (document.readyState === 'complete' ? Promise.resolve() : done).then(() => {
        document.documentElement.style.overflow = '';
        gsap.to(el, { clipPath: 'inset(0 0 100% 0)', duration: .9, ease: 'expo.inOut', onComplete: () => el.remove() });
        setTimeout(res, 250);
      }) });
  });
}
