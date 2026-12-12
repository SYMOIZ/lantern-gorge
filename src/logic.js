// Flight and obstacle rules, free of rendering so they can be unit tested.
export const GRAVITY = -16;
export const LIFT = 6.2;
export const RADIUS = 0.45;
export const FLOOR = -5;
export const CEIL = 6;
export const PILLAR_W = 1.4;
export const SPACING = 6;
export const STEP = 1 / 120;

export const speedFor = (score) => Math.min(4 + score * 0.12, 7.5);
export const gapFor = (score) => Math.max(4 - score * 0.06, 2.8);

export function createRun(random = Math.random) {
  const run = { y: 0, vy: 0, score: 0, alive: true, gates: [], random };
  for (let i = 0; i < 5; i++) run.gates.push(makeGate(run, 9 + i * SPACING, 0));
  return run;
}

function makeGate(run, x, score) {
  const gap = gapFor(score);
  const low = FLOOR + gap / 2 + 0.8;
  const high = CEIL - gap / 2 - 0.8;
  return { x, gap, centre: low + run.random() * (high - low), passed: false };
}

export function flap(run) {
  if (run.alive) run.vy = LIFT;
}

/** True when the lantern (a circle at x = 0) overlaps either pillar of a gate. */
export function hits(y, gate) {
  const dx = Math.max(Math.abs(gate.x) - PILLAR_W / 2, 0);
  const top = gate.centre + gate.gap / 2;
  const bottom = gate.centre - gate.gap / 2;
  const dyTop = Math.max(top - y, 0);
  const dyBottom = Math.max(y - bottom, 0);
  return Math.hypot(dx, dyTop) < RADIUS || Math.hypot(dx, dyBottom) < RADIUS;
}

export function step(run, dt = STEP) {
  const events = [];
  if (!run.alive) return events;
  run.vy += GRAVITY * dt;
  run.y += run.vy * dt;
  if (run.y > CEIL) {
    run.y = CEIL;
    run.vy = 0;
  }
  const speed = speedFor(run.score);
  for (const gate of run.gates) {
    gate.x -= speed * dt;
    if (!gate.passed && gate.x + PILLAR_W / 2 < -RADIUS) {
      gate.passed = true;
      run.score += 1;
      events.push('point');
    }
  }
  if (run.gates[0].x < -12) {
    run.gates.shift();
    run.gates.push(makeGate(run, run.gates.at(-1).x + SPACING, run.score));
  }
  if (run.y - RADIUS < FLOOR || run.gates.some((g) => hits(run.y, g))) {
    run.alive = false;
    events.push('crash');
  }
  return events;
}
