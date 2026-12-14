// 27 RETICLE LIST: a long list slides through a fixed bracket at the centre of a pinned section; the row inside
// the bracket is "on" and drives a side panel (Michael Bay filmography pattern). Usage:
// reticle(section, {onChange:(i,el)=>{}}) where section > .rt-list > .rt-item rows, and optional .rt-bracket.
export function reticle(section, { onChange = () => {}, perItem = 90 } = {}) {
  const { gsap, ScrollTrigger } = window;
  const list = section.querySelector('.rt-list'), items = [...list.querySelectorAll('.rt-item')];
  let cur = -1;
  const centerOf = el => el.offsetTop + el.offsetHeight / 2;
  const pick = () => {
    const br = section.querySelector('.rt-bracket'), sr = (br || list.parentElement).getBoundingClientRect(), mid = sr.top + sr.height / 2; let best = 0, bd = 1e9;
    items.forEach((el, i) => { const r = el.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - mid); if (d < bd) { bd = d; best = i; } });
    if (best !== cur) { items[cur]?.classList.remove('on'); items[best].classList.add('on'); cur = best; onChange(best, items[best]); }
  };
  const box = () => list.parentElement.clientHeight / 2;
  gsap.fromTo(list, { y: () => box() - centerOf(items[0]) }, {
    y: () => box() - centerOf(items[items.length - 1]), ease: 'none',
    scrollTrigger: { trigger: section, start: 'top top', end: () => '+=' + items.length * perItem, pin: true, scrub: true, invalidateOnRefresh: true, onUpdate: pick, onRefresh: pick }
  });
  pick();
}
