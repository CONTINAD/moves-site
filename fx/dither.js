// 04 DITHER: (a) Bayer 8x8 dissolve edges between sections, (b) any image re-rendered as 2-colour ordered dither.
const B = [0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21];
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
// (a) returns a data-URL strip (transparent at top → solid colour at bottom). CSS: background:url() repeat-x; background-size:1024px 96px; image-rendering:pixelated
export function ditherEdge(color = '#0F0F0D', W = 256, H = 24) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), d = x.createImageData(W, H), [r, g, b] = hex(color);
  for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) {
    const n = Math.abs(Math.sin(X * 12.9898 + y * 78.233) * 43758.5453 % 1), on = (y + .5) / H + (n - .5) * .18 > (B[(y % 8) * 8 + (X % 8)] + .5) / 64, i = (y * W + X) * 4;
    d.data[i] = r; d.data[i + 1] = g; d.data[i + 2] = b; d.data[i + 3] = on ? 255 : 0;
  }
  x.putImageData(d, 0, 0); return c.toDataURL();
}
// (b) draws img into canvas as ordered dither. pixel = size of a dither dot in CSS px. t (0..1) lets you animate a threshold sweep.
export function ditherImage(canvas, img, { ink = '#0F0F0D', paper = '#ECE9E2', pixel = 3, t = 1, contrast = 1.15 } = {}) {
  const r = canvas.getBoundingClientRect(), W = Math.max(1, Math.round(r.width / pixel)), H = Math.max(1, Math.round(r.height / pixel));
  canvas.width = W; canvas.height = H; canvas.style.imageRendering = 'pixelated';
  const x = canvas.getContext('2d', { willReadFrequently: true });
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, a = W / H; let sw = iw, sh = iw / a; if (sh > ih) { sh = ih; sw = ih * a; }
  x.drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, 0, 0, W, H);
  const d = x.getImageData(0, 0, W, H), [ir, ig, ib] = hex(ink), [pr, pg, pb] = hex(paper);
  for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) {
    const i = (y * W + X) * 4; let l = (d.data[i] * .299 + d.data[i + 1] * .587 + d.data[i + 2] * .114) / 255;
    l = (l - .5) * contrast + .5; const lit = l * t + (1 - t) * 0 > (B[(y % 8) * 8 + (X % 8)] + .5) / 64;
    d.data[i] = lit ? pr : ir; d.data[i + 1] = lit ? pg : ig; d.data[i + 2] = lit ? pb : ib; d.data[i + 3] = 255;
  }
  x.putImageData(d, 0, 0);
}
