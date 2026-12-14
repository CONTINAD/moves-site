// 11 HOVER DISTORT: WebGL image that ripples + RGB-splits under the cursor and settles back.
// Usage: hoverDistort(container, src). Container gets a canvas filling it. ~1 context per image: keep it under ~8 on a page.
export function hoverDistort(box, src, { strength = 0.06 } = {}) {
  const cv = document.createElement('canvas'); Object.assign(cv.style, { width: '100%', height: '100%', display: 'block' }); box.appendChild(cv);
  const gl = cv.getContext('webgl'); if (!gl) return;
  const vs = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0,1);}';
  const fs = `precision highp float;varying vec2 v;uniform sampler2D tex;uniform vec2 m;uniform float h,time,asp,ia;
  vec2 cover(vec2 uv){vec2 s=asp>ia?vec2(1.,ia/asp):vec2(asp/ia,1.);return (uv-.5)*s+.5;}
  void main(){vec2 d=v-m;d.x*=asp;float r=length(d);float w=sin(r*38.-time*6.)*exp(-r*7.)*h;
    vec2 uv=cover(v+normalize(d+1e-4)*w*${strength.toFixed(3)});vec2 o=vec2(w*.035,0.);
    float R=texture2D(tex,cover(v+normalize(d+1e-4)*w*${strength.toFixed(3)})+o).r;float G=texture2D(tex,uv).g;float Bc=texture2D(tex,uv-o).b;
    gl_FragColor=vec4(R,G,Bc,1.);}`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const l = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n); const img = new Image(); img.crossOrigin = 'anonymous';
  let hov = 0, target = 0, mx = .5, my = .5, on = false;
  img.onload = () => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); gl.uniform1f(U('ia'), img.width / img.height); draw(0);
  };
  img.src = src;
  box.addEventListener('pointermove', e => { const r = box.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width; my = (e.clientY - r.top) / r.height; target = 1; if (!on) { on = true; requestAnimationFrame(draw); } });
  box.addEventListener('pointerleave', () => target = 0);
  function draw(now) {
    const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio, 2); if (cv.width !== (r.width * d | 0)) { cv.width = r.width * d; cv.height = r.height * d; }
    gl.viewport(0, 0, cv.width, cv.height); hov += (target - hov) * 0.08;
    gl.uniform2f(U('m'), mx, my); gl.uniform1f(U('h'), hov); gl.uniform1f(U('time'), (now || 0) / 1000); gl.uniform1f(U('asp'), r.width / r.height);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (target || hov > 0.002) requestAnimationFrame(draw); else on = false;
  }
  addEventListener('resize', () => draw(0));
}
