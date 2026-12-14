// 21 ASCII RENDER: any image/canvas/video redrawn as characters, ramp by brightness, with a slow shimmer.
// Usage: ascii(canvas, sourceImgOrCanvasOrVideo, {cell:10, ramp:' .:-=+*#%@', color:'#ECE9E2'})
export function ascii(cv, src, { cell = 10, ramp = ' .,:;-=+*#%@', color = '#ECE9E2', bg = null, font = 'DM Mono, monospace', live = false } = {}) {
  const x = cv.getContext('2d'), s = document.createElement('canvas'), sx = s.getContext('2d', { willReadFrequently: true });
  let raf = 0, vis = true; new IntersectionObserver(e => vis = e[0].isIntersecting).observe(cv);
  const draw = now => {
    const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio, 2); if (!r.width) return;
    if (cv.width !== (r.width * d | 0)) { cv.width = r.width * d; cv.height = r.height * d; }
    const cols = Math.floor(r.width / cell), rows = Math.floor(r.height / (cell * 1.25)); s.width = cols; s.height = rows;
    const iw = src.videoWidth || src.naturalWidth || src.width, ih = src.videoHeight || src.naturalHeight || src.height, a = r.width / r.height;
    let sw = iw, sh = iw / a; if (sh > ih) { sh = ih; sw = ih * a; }
    sx.drawImage(src, (iw - sw) / 2, (ih - sh) / 2, sw, sh, 0, 0, cols, rows);
    const px = sx.getImageData(0, 0, cols, rows).data;
    x.setTransform(d, 0, 0, d, 0, 0); if (bg) { x.fillStyle = bg; x.fillRect(0, 0, r.width, r.height); } else x.clearRect(0, 0, r.width, r.height);
    x.font = `${cell * 1.15}px ${font}`; x.textBaseline = 'top'; x.fillStyle = color; const t = (now || 0) / 1000;
    for (let y = 0; y < rows; y++) for (let X = 0; X < cols; X++) {
      const i = (y * cols + X) * 4; let l = (px[i] * .299 + px[i + 1] * .587 + px[i + 2] * .114) / 255;
      l = Math.min(1, Math.max(0, l + Math.sin(t * 1.3 + X * .35 + y * .2) * .04));
      const ch = ramp[Math.floor(l * (ramp.length - 1))]; if (ch !== ' ') x.fillText(ch, X * cell, y * cell * 1.25);
    }
  };
  const loop = now => { raf = requestAnimationFrame(loop); if (vis) draw(now); };
  if (live) raf = requestAnimationFrame(loop); else draw(0);
  return { draw, stop: () => cancelAnimationFrame(raf) };
}
