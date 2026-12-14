// 12 PARTICLE MORPH: thousands of points swarm from noise into a word (or any canvas-drawn shape), flee the cursor,
// and can morph to the next word. three.js Points + per-point delay. Usage:
// const p = await particlesText(canvas, {words:['COMPUTE','FREE AI'], color:'#FF4A1C'}); p.to(1)
import * as THREE from '../vendor/three.min.js';
export async function particlesText(cv, { words = ['HELLO'], font = '900 220px Archivo', color = '#ffffff', count = 14000, size = 2.2 } = {}) {
  await document.fonts.load(font).catch(() => {});
  const r = () => cv.getBoundingClientRect();
  const renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10);
  // sample each word into `count` target points in [-1,1] space (aspect corrected later)
  const sample = w => {
    const c = document.createElement('canvas'); c.width = 1400; c.height = 400; const x = c.getContext('2d');
    x.font = font; const mt = x.measureText(w), tw = mt.width, s = Math.min(1300 / tw, 330 / (mt.actualBoundingBoxAscent + mt.actualBoundingBoxDescent));
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.save(); x.translate(700, 205); x.scale(s, s); x.fillText(w, 0, 0); x.restore();
    const d = x.getImageData(0, 0, 1400, 400).data, pts = [];
    for (let y = 0; y < 400; y += 2) for (let X = 0; X < 1400; X += 2) if (d[(y * 1400 + X) * 4 + 3] > 128) pts.push([(X / 1400) * 2 - 1, -((y / 400) * 2 - 1) * (400 / 1400)]);
    const out = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) { const p = pts[(Math.random() * pts.length) | 0]; out[i * 3] = p[0] + (Math.random() - .5) * .002; out[i * 3 + 1] = p[1] + (Math.random() - .5) * .002; }
    return out;
  };
  const targets = words.map(sample);
  const g = new THREE.BufferGeometry(), start = new Float32Array(count * 3), delay = new Float32Array(count);
  for (let i = 0; i < count; i++) { start[i * 3] = (Math.random() - .5) * 3; start[i * 3 + 1] = (Math.random() - .5) * 2; delay[i] = Math.random(); }
  g.setAttribute('position', new THREE.BufferAttribute(start.slice(), 3));
  g.setAttribute('aFrom', new THREE.BufferAttribute(start, 3));
  g.setAttribute('aTo', new THREE.BufferAttribute(targets[0], 3));
  g.setAttribute('aDelay', new THREE.BufferAttribute(delay, 1));
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
    uniforms: { uP: { value: 0 }, uT: { value: 0 }, uM: { value: new THREE.Vector2(9, 9) }, uAsp: { value: 1 }, uSize: { value: size * renderer.getPixelRatio() }, uC: { value: new THREE.Color(color) } },
    vertexShader: `attribute vec3 aFrom,aTo;attribute float aDelay;uniform float uP,uT,uAsp,uSize;uniform vec2 uM;varying float vA;
      void main(){float p=smoothstep(0.,1.,clamp((uP*1.4-aDelay*.4),0.,1.));vec3 q=mix(aFrom,aTo,p);
        q.xy+=vec2(sin(uT*.7+aDelay*40.),cos(uT*.6+aDelay*31.))*(1.-p)*.06+vec2(sin(uT*2.+aDelay*90.),cos(uT*1.7+aDelay*70.))*.0025;
        vec2 d=q.xy-uM;float f=exp(-dot(d,d)*90.);q.xy+=normalize(d+1e-5)*f*.09;
        vA=.35+.65*p;gl_Position=vec4(q.x*.94,q.y*uAsp*.94,0.,1.);gl_PointSize=uSize;}`,
    fragmentShader: `uniform vec3 uC;varying float vA;void main(){vec2 c=gl_PointCoord-.5;if(dot(c,c)>.25)discard;gl_FragColor=vec4(uC,vA);}` });
  scene.add(new THREE.Points(g, mat));
  const resize = () => { const b = r(); renderer.setSize(b.width, b.height, false); mat.uniforms.uAsp.value = b.width / b.height; };
  resize(); addEventListener('resize', resize);
  cv.addEventListener('pointermove', e => { const b = r(); mat.uniforms.uM.value.set(((e.clientX - b.left) / b.width * 2 - 1) / .94, -((e.clientY - b.top) / b.height * 2 - 1) / (.94 * mat.uniforms.uAsp.value)); });
  cv.addEventListener('pointerleave', () => mat.uniforms.uM.value.set(9, 9));
  let vis = true; new IntersectionObserver(e => vis = e[0].isIntersecting).observe(cv);
  renderer.setAnimationLoop(t => { if (!vis) return; mat.uniforms.uT.value = t / 1000; renderer.render(scene, cam); });
  const api = {
    progress: mat.uniforms.uP,
    to(k, dur = 2.2) { // morph from current shape to word k
      const pos = g.attributes.aFrom.array, cur = g.attributes.aTo.array, p = mat.uniforms.uP.value;
      for (let i = 0; i < pos.length; i++) pos[i] = pos[i] + (cur[i] - pos[i]) * Math.min(1, p);
      g.attributes.aFrom.needsUpdate = true; g.attributes.aTo.array.set(targets[k]); g.attributes.aTo.needsUpdate = true;
      mat.uniforms.uP.value = 0; window.gsap ? gsap.to(mat.uniforms.uP, { value: 1, duration: dur, ease: 'power3.inOut' }) : (mat.uniforms.uP.value = 1);
    } };
  return api;
}
