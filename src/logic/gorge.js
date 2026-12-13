export const GRAVITY = -16;
export const LIFT = 6.2;
export const RADIUS = 0.45;
export const FLOOR = -5;
export const CEIL = 6;
export const PILLAR_W = 1.4;
export const SPACING = 6;
export const STEP = 1 / 120;

export const LEVELS = Array.from({ length: 20 }, (_, i) => ({
  number: i + 1,
  goal: 5 + Math.floor(i / 2),
  speed: 4 + i * 0.18,
  gap: Math.max(4.2 - i * 0.065, 3),
}));

function makeGate(run, x) {
  const { gap } = run.level;
  const low = FLOOR + gap / 2 + 0.8;
  const high = CEIL - gap / 2 - 0.8;
  const previous = run.gates.at(-1)?.centre ?? 0;
  // Neighbouring openings never differ by more than the lantern can climb.
  const centre = Math.max(low, Math.min(high, previous + (run.random() - 0.5) * 5));
  return { x, gap, centre, passed: false };
}

export function createRun(level, random = Math.random) {
  const run = { level, y: 0, vy: 0, lives: 3, safe: 0, passed: 0, score: 0, waiting: true, result: null, random, gates: [] };
  for (let i = 0; i < 5; i++) run.gates.push(makeGate(run, 9 + i * SPACING));
  return run;
}

/** Next level without stopping: same height, new gates further ahead. */
export function advance(run, level) {
  return { ...createRun(level, run.random), y: run.y, vy: run.vy, waiting: false, safe: 0.6 };
}

export function flap(run) {
  if (run.result) return;
  run.waiting = false;
  run.vy = LIFT;
}

export function hits(y, gate) {
  const dx = Math.max(Math.abs(gate.x) - PILLAR_W / 2, 0);
  return Math.hypot(dx, Math.max(gate.centre + gate.gap / 2 - y, 0)) < RADIUS
    || Math.hypot(dx, Math.max(y - gate.centre + gate.gap / 2, 0)) < RADIUS;
}

export function step(run) {
  const events = [];
  if (run.result || run.waiting) return events;
  run.vy += GRAVITY * STEP;
  run.y = Math.min(CEIL, run.y + run.vy * STEP);
  run.safe = Math.max(0, run.safe - STEP);
  for (const gate of run.gates) {
    gate.x -= run.level.speed * STEP;
    if (!gate.passed && gate.x + PILLAR_W / 2 < -RADIUS) {
      gate.passed = true;
      run.passed += 1;
      run.score += 10;
      events.push('good');
    }
  }
  if (run.gates[0].x < -12) {
    run.gates.shift();
    run.gates.push(makeGate(run, run.gates.at(-1).x + SPACING));
  }
  if (run.y - RADIUS < FLOOR) {
    run.y = FLOOR + RADIUS;
    run.vy = LIFT;
    if (!run.safe) hurt(run, events);
  } else if (!run.safe && run.gates.some((g) => hits(run.y, g))) hurt(run, events);
  if (!run.result && run.passed >= run.level.goal) {
    run.result = 'won';
    events.push('won');
  }
  return events;
}

function hurt(run, events) {
  run.lives -= 1;
  run.safe = 1.4;
  events.push('bad');
  if (run.lives === 0) {
    run.result = 'lost';
    events.push('lost');
  }
}

export const starsFor = (run) => (run.result === 'won' ? run.lives : 0);
