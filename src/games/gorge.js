import { LEVELS, FLOOR, CEIL, PILLAR_W, STEP, createRun, advance, step, flap, starsFor } from '../logic/gorge.js';

export default {
  id: 'gorge', name: 'Lantern Gorge', icon: '🏮', levels: LEVELS,
  about: 'Tap to float a lantern between the rocks',
  describe: (l) => `${l.goal} gates`,
  mount(s) {
    const { THREE, paint, mesh, material } = s;
    const scene = s.scene([18, 55]);
    const camera = s.camera(50);
    mesh(new THREE.CircleGeometry(2.2, 48), new THREE.MeshBasicMaterial({ color: '#fdf3c8', fog: false }), scene, 8, 8, -30);
    const stars = Array.from({ length: 220 }, () => new THREE.Vector3((Math.random() - 0.5) * 90, Math.random() * 32 - 4, -34));
    scene.add(new THREE.Points(new THREE.BufferGeometry().setFromPoints(stars), new THREE.PointsMaterial({ color: '#dfe8ff', size: 0.12, fog: false })));
    const crags = [];
    for (const [z, look, speed] of [[-14, paint.road, 0.35], [-7, paint.weedB, 0.6]]) {
      for (let i = 0; i < 16; i++) {
        const h = 4 + Math.random() * 6;
        const crag = mesh(new THREE.ConeGeometry(2 + Math.random() * 2, h, 5), look, scene, -32 + i * 4.3, FLOOR - 1 + h / 2 - (z > -10 ? 2 : 0), z);
        crag.userData.speed = speed;
        crags.push(crag);
      }
    }
    mesh(new THREE.PlaneGeometry(120, 40), paint.sand, scene, 0, FLOOR - 0.4, 0).rotation.x = -Math.PI / 2;
    const pillarGeo = new THREE.CylinderGeometry(PILLAR_W / 2, (PILLAR_W / 2) * 0.92, 1, 7);
    const capGeo = new THREE.CylinderGeometry(PILLAR_W / 2 + 0.08, PILLAR_W / 2 + 0.08, 0.28, 7);
    const gates = Array.from({ length: 5 }, () => {
      const group = new THREE.Group();
      scene.add(group);
      return { group, top: mesh(pillarGeo, paint.stone, group), bottom: mesh(pillarGeo, paint.stone, group), topCap: mesh(capGeo, paint.weedA, group), bottomCap: mesh(capGeo, paint.weedA, group) };
    });
    const lantern = new THREE.Group();
    mesh(new THREE.SphereGeometry(0.45, 10, 8), paint.fish, lantern).scale.y = 1.15;
    for (const y of [0.52, -0.52]) mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 10), material('#3b2418'), lantern, 0, y, 0);
    const glow = new THREE.PointLight('#ffb45a', 14, 9);
    glow.position.z = 0.8;
    lantern.add(glow);
    scene.add(lantern);
    let run;
    let acc = 0;

    const start = (level) => { run = createRun(level); acc = 0; };
    return {
      scene,
      camera,
      resize(aspect) {
        const half = Math.tan((camera.fov * Math.PI) / 360);
        camera.position.set(aspect < 1 ? 1.8 : 3, 0.5, Math.max(6.4 / half, 5.2 / (half * aspect)));
        camera.lookAt(camera.position.x, 0.5, 0);
      },
      preview() { start(LEVELS[0]); },
      start,
      advance(level) { run = advance(run, level); },
      update(dt) {
        const events = [];
        acc += dt;
        while (acc >= STEP && !run.result) {
          acc -= STEP;
          events.push(...step(run));
        }
        if (!run.waiting) {
          for (const crag of crags) {
            crag.position.x -= crag.userData.speed * dt;
            if (crag.position.x < -34) crag.position.x += 68.8;
          }
        }
        return events;
      },
      key(code) { if (code === 'Space' || code === 'ArrowUp') flap(run); },
      pointer(type) { if (type === 'down') flap(run); },
      draw(time) {
        lantern.position.y = run.waiting ? Math.sin(time * 3) * 0.2 : run.y;
        lantern.rotation.z = run.waiting ? 0 : THREE.MathUtils.clamp(run.vy * 0.04, -0.4, 0.3);
        lantern.visible = !run.safe || Math.floor(run.safe * 10) % 2 === 0;
        run.gates.forEach((gate, i) => {
          const view = gates[i];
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
      },
      hud: () => ({ goal: `⛩ ${run.passed}/${run.level.goal}`, extra: '♥'.repeat(run.lives) || '—', progress: run.passed / run.level.goal, hint: run.waiting ? 'Tap to fly' : '' }),
      stars: () => starsFor(run),
      score: () => run.score,
      info: () => {
        const gate = run.gates.find((g) => g.x + PILLAR_W / 2 > -0.45);
        return { y: run.y, vy: run.vy, centre: gate.centre, waiting: run.waiting };
      },
    };
  },
};
