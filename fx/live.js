// 29 LIVE DETAILS: small signs the page is running, not printed. fps meter + local clock.
// Usage: fpsMeter(el) → "60 fps" averaged every 500ms; clock(el, {tz}) → "21:04:33".
export function fpsMeter(el) { let f = 0, t0 = performance.now(); const loop = t => { f++; if (t - t0 > 500) { el.textContent = Math.round(f * 1000 / (t - t0)) + ' fps'; f = 0; t0 = t; } requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
export function clock(el, { tz } = {}) { const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: tz }); const tick = () => el.textContent = fmt.format(new Date()); tick(); setInterval(tick, 1000); }
