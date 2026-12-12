import './style.css';
import * as THREE from 'three';
import { createRun, step, flap, FLOOR, CEIL, PILLAR_W, STEP } from './logic.js';
import { unlock, toggleMute, sfx } from './audio.js';

const $ = (id) => document.getElementById(id);
const BEST_KEY = 'lantern-gorge-best';
const readBest = () => { try { return Number(localStorage.getItem(BEST_KEY)) || 0; } catch { return 0; } };
const writeBest = (n) => { try { localStorage.setItem(BEST_KEY, String(n)); } catch { /* private mode */ } };

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas: $('game'), antialias: true });
} catch (error) {
  $('menu').innerHTML = '<h2>3D is unavailable</h2><p>This game needs WebGL. Turn on hardware acceleration or try another browser.</p>';
  throw error;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
const scene = new THREE.Scene();
scene.background = new THREE.Color('#0d1b33');
scene.fog = new THREE.Fog('#0d1b33', 18, 55);
const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
scene.add(new THREE.HemisphereLight('#8fb4ff', '#1a1420', 1.3));
const moonlight = new THREE.DirectionalLight('#bcd0ff', 1.4);
moonlight.position.set(-4, 8, 10);
scene.add(moonlight);

const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, flatShading: true, ...extra });
const moon = new THREE.Mesh(new THREE.CircleGeometry(2.2, 48), new THREE.MeshBasicMaterial({ color: '#fdf3c8', fog: false }));
moon.position.set(8, 8, -30);
scene.add(moon);

const starPoints = Array.from({ length: 220 }, () => new THREE.Vector3((Math.random() - 0.5) * 90, Math.random() * 32 - 4, -34));
scene.add(new THREE.Points(new THREE.BufferGeometry().setFromPoints(starPoints),
  new THREE.PointsMaterial({ color: '#dfe8ff', size: 0.12, fog: false })));

// Two rows of distant crags that scroll at different speeds.
const crags = [];
for (const [z, color, speed] of [[-14, '#1c2f52', 0.35], [-7, '#243a5e', 0.6]]) {
  for (let i = 0; i < 16; i++) {
    const h = 4 + Math.random() * 6;
    const crag = new THREE.Mesh(new THREE.ConeGeometry(2 + Math.random() * 2, h, 5), mat(color));
    crag.position.set(-32 + i * 4.3, FLOOR - 1 + h / 2 - (z > -10 ? 2 : 0), z);
    crag.userData.speed = speed;
    crags.push(crag);
    scene.add(crag);
  }
}
const river = new THREE.Mesh(new THREE.PlaneGeometry(120, 40), mat('#12506b', { metalness: 0.5, roughness: 0.3 }));
river.rotation.x = -Math.PI / 2;
river.position.y = FLOOR - 0.4;
scene.add(river);

const stone = mat('#6d6a80');
const moss = mat('#4f8a5b');
const pillarGeo = new THREE.CylinderGeometry(PILLAR_W / 2, PILLAR_W / 2 * 0.92, 1, 7);
const capGeo = new THREE.CylinderGeometry(PILLAR_W / 2 + 0.08, PILLAR_W / 2 + 0.08, 0.28, 7);
const gateViews = Array.from({ length: 5 }, () => {
  const group = new THREE.Group();
  const parts = { top: new THREE.Mesh(pillarGeo, stone), bottom: new THREE.Mesh(pillarGeo, stone),
    topCap: new THREE.Mesh(capGeo, moss), bottomCap: new THREE.Mesh(capGeo, moss) };
  group.add(...Object.values(parts));
  scene.add(group);
  return { group, ...parts };
});

const lantern = new THREE.Group();
const paper = mat('#ff8a3d', { emissive: '#ff6a1a', emissiveIntensity: 0.8 });
const body = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), paper);
body.scale.y = 1.15;
lantern.add(body);
for (const y of [0.52, -0.52]) {
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 10), mat('#3b2418'));
  rim.position.y = y;
  lantern.add(rim);
}
const glow = new THREE.PointLight('#ff9a3d', 14, 9);
glow.position.z = 0.8;
lantern.add(glow);
scene.add(lantern);

let state = 'menu'; // menu | ready | playing | paused | over
let run = createRun();

function resize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  // Keep at least 11 units of height and 9 of width in view.
  const half = Math.tan((camera.fov * Math.PI) / 360);
  camera.position.set(w < h ? 1.8 : 3, 0.5, Math.max(6.4 / half, 5.2 / (half * camera.aspect)));
  camera.lookAt(camera.position.x, 0.5, 0);
  camera.updateProjectionMatrix();
}
resize();
window.addEventListener('resize', resize);

function show(screen) {
  for (const id of ['menu', 'paused', 'over']) $(id).hidden = id !== screen;
  $('hud').hidden = screen === 'menu';
}
function ready() {
  unlock();
  run = createRun();
  state = 'ready';
  show(null);
  $('best').textContent = readBest();
  $('hint').hidden = false;
}
function lift() {
  if (state === 'ready') { state = 'playing'; $('hint').hidden = true; }
  if (state !== 'playing') return;
  flap(run);
  sfx.flap();
}
function setPaused(paused) {
  if (state !== (paused ? 'playing' : 'paused')) return;
  state = paused ? 'paused' : 'playing';
  show(paused ? 'paused' : null);
}
function finish() {
  state = 'over';
  const best = Math.max(readBest(), run.score);
  writeBest(best);
  $('best').textContent = best;
  $('final').textContent = run.score;
  $('summary').textContent = `Best score ${best}`;
  show('over');
}

for (const button of document.querySelectorAll('[data-colour]')) {
  button.addEventListener('click', () => {
    paper.color.set(button.dataset.colour);
    paper.emissive.set(button.dataset.colour);
    glow.color.set(button.dataset.colour);
    for (const b of document.querySelectorAll('[data-colour]')) b.setAttribute('aria-pressed', b === button);
  });
}
$('play').addEventListener('click', ready);
$('again').addEventListener('click', ready);
$('resume').addEventListener('click', () => setPaused(false));
$('pause').addEventListener('click', (e) => { e.currentTarget.blur(); setPaused(true); });
$('mute').addEventListener('click', (e) => { e.currentTarget.blur(); $('mute').textContent = toggleMute() ? 'Sound off' : 'Sound on'; });
$('game').addEventListener('pointerdown', lift);
window.addEventListener('keydown', (e) => {
  if (e.code === 'Escape' || e.code === 'KeyP') return setPaused(state === 'playing');
  if (e.code === 'KeyM') return void ($('mute').textContent = toggleMute() ? 'Sound off' : 'Sound on');
  if ((e.code === 'Space' || e.code === 'ArrowUp') && (state === 'ready' || state === 'playing')) {
    e.preventDefault();
    if (!e.repeat) lift();
  }
});
document.addEventListener('visibilitychange', () => document.hidden && setPaused(true));

let last = performance.now();
let acc = 0;
let time = 0;
function loop(now) {
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  if (state !== 'paused') time += dt;
  if (state === 'playing') {
    acc += dt;
    while (acc >= STEP && run.alive) {
      acc -= STEP;
      for (const event of step(run)) sfx[event]?.();
    }
    for (const crag of crags) {
      crag.position.x -= crag.userData.speed * dt;
      if (crag.position.x < -34) crag.position.x += 68.8;
    }
    if (!run.alive) finish();
  }
  lantern.position.y = state === 'ready' || state === 'menu' ? Math.sin(time * 3) * 0.2 : run.y;
  lantern.rotation.z = state === 'playing' ? THREE.MathUtils.clamp(run.vy * 0.04, -0.4, 0.3) : 0;
  run.gates.forEach((gate, i) => {
    const view = gateViews[i];
    const top = gate.centre + gate.gap / 2;
    const bottom = gate.centre - gate.gap / 2;
    view.group.position.x = gate.x;
    view.top.scale.y = CEIL + 8 - top;
    view.top.position.y = top + view.top.scale.y / 2;
    view.topCap.position.y = top + 0.14;
    view.bottom.scale.y = bottom - FLOOR + 1;
    view.bottom.position.y = bottom - view.bottom.scale.y / 2;
    view.bottomCap.position.y = bottom - 0.14;
  });
  $('score').textContent = run.score;
  renderer.render(scene, camera);
  requestAnimationFrame(loop);
}
show('menu');
requestAnimationFrame(loop);

// Read-only hook used by the browser smoke test.
window.__game = { get state() { return state; }, get score() { return run.score; }, get y() { return run.y; } };
