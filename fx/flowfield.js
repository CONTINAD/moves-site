// 15 FLOW FIELD: domain-warped noise in 2-3 brand colours, quantised with a Bayer dither so it never looks like a stock gradient.
// Usage: flowfield(canvas, {colors:['#0F0F0D','#FF4A1C','#ECE9E2'], dither:true})
export function flowfield(cv, { colors = ['#0F0F0D', '#3B2A22', '#FF4A1C'], speed = 0.06, dither = true, scale = 1.6, pixel = 2 } = {}) {
  const gl = cv.getContext('webgl'); if (!gl) return;
  const hex = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(4)).join(',');
  const fs = `precision highp float;uniform vec2 res;uniform float time;uniform vec2 m;
  vec3 c0=vec3(${hex(colors[0])}),c1=vec3(${hex(colors[1])}),c2=vec3(${hex(colors[2])});
  vec2 hh(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return -1.+2.*fract(sin(p)*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(dot(hh(i),f),dot(hh(i+vec2(1,0)),f-vec2(1,0)),u.x),mix(dot(hh(i+vec2(0,1)),f-vec2(0,1)),dot(hh(i+vec2(1,1)),f-vec2(1,1)),u.x),u.y);}
  float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p*=2.02;a*=.5;}return s;}
  float bayer(vec2 p){p=mod(floor(p),4.);float x=p.x,y=p.y;return (mod(x+y*2.,4.)*4.+mod(y,2.)*2.+mod(x,2.)*1.)/16.;}
  void main(){vec2 uv=gl_FragCoord.xy/res.y*${scale.toFixed(2)};float t=time*${speed.toFixed(3)};
    vec2 q=vec2(fbm(uv+t),fbm(uv+vec2(5.2,1.3)-t));vec2 r=vec2(fbm(uv+3.*q+vec2(1.7,9.2)+m*.4),fbm(uv+3.*q+vec2(8.3,2.8)));
    float f=clamp(fbm(uv+3.*r)*1.6+.5,0.,1.);
    ${dither ? `vec2 px=floor(gl_FragCoord.xy/${pixel.toFixed(1)});float b=bayer(px)-.5;f=floor(f*4.+b)/3.;` : ''}
    vec3 col=f<.5?mix(c0,c1,f*2.):mix(c1,c2,(f-.5)*2.);gl_FragColor=vec4(col,1.);}`;
  const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}';
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const l = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
  const Ur = gl.getUniformLocation(pr, 'res'), Ut = gl.getUniformLocation(pr, 'time'), Um = gl.getUniformLocation(pr, 'm');
  let vis = true, mx = 0, my = 0; new IntersectionObserver(e => vis = e[0].isIntersecting).observe(cv);
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const f = now => {
    requestAnimationFrame(f); if (!vis) return;
    const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio, 1.5); if (cv.width !== (r.width * d | 0) || cv.height !== (r.height * d | 0)) { cv.width = r.width * d; cv.height = r.height * d; }
    gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(Ur, cv.width, cv.height); gl.uniform1f(Ut, RM ? 10 : now / 1000); gl.uniform2f(Um, mx, my);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  requestAnimationFrame(f);
}
