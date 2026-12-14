// 03 DENOISE: images resolve out of diffusion-style noise (blur via mip bias + animated colour noise).
// One shared WebGL context paints into any number of 2D canvases. From the Compute site.
// Usage: const dn = denoiser(); dn.reveal(canvas, img, 2200); dn.paint(canvas, img, t, time, [mx,my,strength])
export function denoiser() {
  const c = document.createElement('canvas');
  const gl = c.getContext('webgl', { preserveDrawingBuffer: true }); if (!gl) return null;
  const vs = `attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0,1);}`;
  const fs = `precision highp float;varying vec2 v;uniform sampler2D tex;uniform float t,time;uniform vec2 res;uniform vec3 m;
  float h(vec2 p){p=fract(p*vec2(443.897,441.423));p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.x);}
  void main(){float k=1.-t;float md=length((v-m.xy)*res)/90.;k=max(k,m.z*(1.-smoothstep(0.,1.,md))*.9);
    vec3 c=texture2D(tex,v,k*k*10.).rgb;float sz=1.+k*k*3.;vec2 px=floor(v*res/sz);float fr=floor(time*18.);
    vec3 n=vec3(h(px+fr*1.31),h(px+fr*2.17+5.3),h(px+fr*.73+9.1))-.5;float g=h(px*1.7+fr*.37)+h(px*2.3-fr*.71)-1.;
    float a=pow(k,1.15);gl_FragColor=vec4(clamp(c+n*a*1.05+g*a*.45,0.,1.),1.);}`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n), Ut = U('t'), Utime = U('time'), Ures = U('res'), Um = U('m');
  const cache = new Map();
  function tex(src, aspect) {
    const key = (src.src || src.dataset?.key || 'c') + '|' + aspect.toFixed(3); if (cache.has(key)) return cache.get(key);
    const S = 1024, pot = document.createElement('canvas'); pot.width = pot.height = S; const x = pot.getContext('2d');
    const iw = src.naturalWidth || src.width, ih = src.naturalHeight || src.height; let sw = iw, sh2 = iw / aspect; if (sh2 > ih) { sh2 = ih; sw = ih * aspect; }
    x.drawImage(src, (iw - sw) / 2, (ih - sh2) / 2, sw, sh2, 0, 0, S, S);
    const tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, pot); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    cache.set(key, tx); return tx;
  }
  function paint(target, src, t, time = 0, mouse) {
    const r = target.getBoundingClientRect(); if (!r.width) return;
    const d = Math.min(devicePixelRatio || 1, 2), W = Math.round(r.width * d), H = Math.round(r.height * d);
    if (target.width !== W || target.height !== H) { target.width = W; target.height = H; }
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    gl.viewport(0, 0, W, H); gl.bindTexture(gl.TEXTURE_2D, tex(src, W / H));
    gl.uniform1f(Ut, t); gl.uniform1f(Utime, time); gl.uniform2f(Ures, W / d, H / d); gl.uniform3f(Um, ...(mouse || [0, 0, 0]));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); target.getContext('2d').drawImage(c, 0, 0);
  }
  function reveal(canvas, src, dur = 2200, steps = 30) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return paint(canvas, src, 1);
    const t0 = performance.now();
    const f = now => { const p = Math.min(1, (now - t0) / dur), s = Math.floor(p * steps) / steps; paint(canvas, src, 1 - Math.pow(1 - s, 1.6), now / 1000); if (p < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  }
  return { paint, reveal };
}
