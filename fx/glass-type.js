// 22 GLASS OVER TYPE: a refractive glass object floats over a headline that is drawn into the scene background,
// so the letters bend through it. three.js MeshPhysicalMaterial transmission. Usage:
// glassType(canvas, {text:'COMPUTE', bg:'#ECE9E2', ink:'#0F0F0D', geometry:'torusKnot'})
import * as THREE from '../vendor/three.min.js';
export async function glassType(cv, { text = 'GLASS', font = '900 300px Archivo', bg = '#ECE9E2', ink = '#0F0F0D', accent = '#FF4A1C', geometry = 'torusKnot' } = {}) {
  await document.fonts.load(font).catch(() => {});
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 100); cam.position.set(0, 0, 9);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new THREE.RoomEnvironment(), .04).texture;
  // text plane behind the object
  const tc = document.createElement('canvas'); tc.width = 2048; tc.height = 1024; const x = tc.getContext('2d');
  const paintText = asp => {
    tc.width = 2048; tc.height = Math.round(2048 / asp); x.fillStyle = bg; x.fillRect(0, 0, tc.width, tc.height);
    x.fillStyle = ink; x.font = font; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    const m = x.measureText(text), asc = m.actualBoundingBoxAscent, desc = m.actualBoundingBoxDescent, s = Math.min(1840 / m.width, tc.height * .62 / (asc + desc));
    x.save(); x.translate(1024, tc.height / 2 + (asc - desc) / 2 * s); x.scale(s, s); x.fillText(text, 0, 0); x.restore();
    if (tt) tt.needsUpdate = true;
  };
  let tt = null; paintText(2); tt = new THREE.CanvasTexture(tc); tt.colorSpace = THREE.SRGBColorSpace;
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(16, 8), new THREE.MeshBasicMaterial({ map: tt })); plane.position.z = -3; scene.add(plane);
  const geo = geometry === 'torusKnot' ? new THREE.TorusKnotGeometry(1.05, .38, 260, 48) : geometry === 'sphere' ? new THREE.SphereGeometry(1.4, 96, 96) : new THREE.TorusGeometry(1.2, .5, 96, 160);
  const mat = new THREE.MeshPhysicalMaterial({ transmission: 1, thickness: 1.6, roughness: .04, ior: 1.45, dispersion: 4, metalness: 0, clearcoat: 1, attenuationColor: new THREE.Color(accent), attenuationDistance: 3.5 });
  const mesh = new THREE.Mesh(geo, mat); scene.add(mesh);
  const resize = () => { const r = cv.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); cam.aspect = r.width / r.height; cam.updateProjectionMatrix();
    const vh = 2 * Math.tan(cam.fov * Math.PI / 360) * (cam.position.z + 3); plane.scale.set(vh * cam.aspect / 16, vh / 8, 1); mesh.scale.setScalar(Math.min(1, cam.aspect * .62)); paintText(cam.aspect); };
  resize(); addEventListener('resize', resize);
  let mx = 0, my = 0; addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
  let vis = true; new IntersectionObserver(e => vis = e[0].isIntersecting).observe(cv);
  renderer.setAnimationLoop(t => { if (!vis) return; const s = t / 1000;
    mesh.rotation.x += ((my * .8 + s * .15) - mesh.rotation.x) * .05; mesh.rotation.y += ((mx * 1.2 + s * .25) - mesh.rotation.y) * .05;
    mesh.position.y = Math.sin(s * .8) * .08; renderer.render(scene, cam); });
  return { mesh, scene, renderer };
}
