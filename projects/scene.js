import * as THREE from './three.module.min.js';

// Cross sections of a trefoil tube, projected onto the hero's drafting grid.
const knot = document.querySelector('.knot');
const ink = knot.getContext('2d');
const path = new THREE.Curve();
path.getPoint = (u, out = new THREE.Vector3()) => {
  const t = u * Math.PI * 2;
  const r = 1.5 + 0.68 * Math.cos(3 * t);
  return out.set(r * Math.cos(2 * t), r * Math.sin(2 * t), 0.85 * Math.sin(3 * t));
};
const divisions = 156;
const frames = path.computeFrenetFrames(divisions, true);
const view = new THREE.Euler(-0.58, 0.4, -0.25);
const rings = Array.from({length: divisions}, (_, i) => {
  const center = path.getPointAt(i / divisions);
  const points = Array.from({length: 32}, (_, j) => {
    const angle = j * 2 * Math.PI / 32;
    return center.clone()
      .addScaledVector(frames.normals[i], 0.4 * Math.cos(angle))
      .addScaledVector(frames.binormals[i], 0.4 * Math.sin(angle))
      .applyEuler(view);
  });
  return {depth: center.applyEuler(view).z, points};
}).sort((a, b) => a.depth - b.depth);

function drawKnot() {
  if (!ink) return;
  const {width, height} = knot.getBoundingClientRect();
  if (!width || !height) return;
  const dpr = Math.min(devicePixelRatio, 2);
  knot.width = Math.round(width * dpr);
  knot.height = Math.round(height * dpr);
  const scale = Math.min(width / 5.6, height / 4.85);
  ink.setTransform(dpr * scale, 0, 0, -dpr * scale, knot.width / 2, knot.height / 2);
  ink.lineWidth = 1.05 / scale;
  for (const {depth, points} of rings) {
    ink.beginPath();
    points.forEach(({x, y}, i) => i ? ink.lineTo(x, y) : ink.moveTo(x, y));
    ink.closePath();
    ink.fillStyle = '#25234b';
    ink.fill();
    ink.strokeStyle = 'hsl(246 72% ' + (71 + depth * 10) + '%)';
    ink.stroke();
  }
}
new ResizeObserver(drawKnot).observe(knot);

function startBackground() {
  const canvas = document.querySelector('.ambient');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({canvas, alpha: true, antialias: true});
  } catch {
    return;
  }
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-8, 8, 5, -5, 0.1, 40);
  camera.position.z = 12;
  const field = new THREE.Group();
  scene.add(field);
  const wire = new THREE.LineBasicMaterial({color: 0x8580d4, transparent: true, opacity: 0.35});
  const shapes = [new THREE.IcosahedronGeometry(0.78), new THREE.OctahedronGeometry(0.54), new THREE.BoxGeometry(1, 1, 1)];
  const floats = Array.from({length: 10}, (_, i) => {
    const mesh = new THREE.LineSegments(new THREE.EdgesGeometry(shapes[i % shapes.length]), wire);
    mesh.rotation.set(i * 0.35, i * 0.75, i);
    field.add(mesh);
    return mesh;
  });
  const dust = new THREE.BufferGeometry();
  const coords = Float32Array.from({length: 1200}, (_, i) => (Math.random() - 0.5) * [32, 14, 6][i % 3]);
  dust.setAttribute('position', new THREE.BufferAttribute(coords, 3));
  field.add(new THREE.Points(dust, new THREE.PointsMaterial({size: 0.026, color: 0xa5a0ed, transparent: true, opacity: 0.65})));
  const pointer = new THREE.Vector2();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  window.addEventListener('pointermove', event => {
    if (event.pointerType === 'mouse') pointer.set(event.clientX / innerWidth - 0.5, event.clientY / innerHeight - 0.5);
  }, {passive: true});
  function draw(time) {
    const t = reduced.matches ? 0 : time / 1000;
    floats.forEach((mesh, i) => {
      mesh.position.y = 4.8 - (i % 5) * 2.4 + 0.28 * Math.sin(t * 0.42 + i);
      mesh.rotation.y = i + t * 0.12;
      mesh.rotation.z = i + t * 0.06;
    });
    field.rotation.x = reduced.matches ? 0 : THREE.MathUtils.lerp(field.rotation.x, pointer.y * 0.16, 0.045);
    field.rotation.y = reduced.matches ? 0 : THREE.MathUtils.lerp(field.rotation.y, pointer.x * 0.24, 0.045);
    renderer.render(scene, camera);
  }
  function resize() {
    camera.right = 5 * innerWidth / innerHeight;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.setSize(innerWidth, innerHeight, false);
    floats.forEach((mesh, i) => { mesh.position.x = camera.right * (i % 2 ? 1 : -1) * (0.45 + (i % 3) * 0.24); });
    draw(performance.now());
  }
  function schedule() {
    renderer.setAnimationLoop(document.hidden || reduced.matches ? null : draw);
    if (!document.hidden) draw(performance.now());
  }
  window.addEventListener('resize', resize);
  reduced.addEventListener('change', schedule);
  document.addEventListener('visibilitychange', schedule);
  resize();
  schedule();
}
startBackground();
