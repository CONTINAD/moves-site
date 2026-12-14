// 25 VIEW TRANSITION: swap content with a circular wipe that grows from the click point (View Transitions API, graceful fallback).
// Usage: wipe(e, () => { /* change DOM */ })
export function wipe(evt, update) {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return update();
  const x = evt?.clientX ?? innerWidth / 2, y = evt?.clientY ?? innerHeight / 2, r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const vt = document.startViewTransition(update);
  vt.ready.then(() => document.documentElement.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
    { duration: 700, easing: 'cubic-bezier(.7,0,.2,1)', pseudoElement: '::view-transition-new(root)' }));
}
