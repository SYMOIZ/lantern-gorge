import test from 'node:test';
import assert from 'node:assert/strict';
import { createRun, step, flap, hits, speedFor, gapFor } from '../src/logic.js';

/** Simple pilot: lift whenever below the next opening's centre. */
function autopilot(run) {
  const next = run.gates.find((g) => !g.passed);
  if (run.y < next.centre - 0.5 && run.vy < 0) flap(run);
}

test('falling without input ends the run', () => {
  const run = createRun(() => 0.5);
  for (let i = 0; i < 600; i++) step(run);
  assert.equal(run.alive, false);
  assert.equal(run.score, 0);
});

test('flying through openings scores', () => {
  const run = createRun(() => 0.5);
  for (let i = 0; i < 2400; i++) { autopilot(run); step(run); }
  assert.equal(run.alive, true);
  assert.ok(run.score >= 10, `score ${run.score}`);
});

test('pillars collide outside the opening only', () => {
  const gate = { x: 0, centre: 0, gap: 3 };
  assert.equal(hits(0, gate), false);
  assert.equal(hits(1.4, gate), true);
  assert.equal(hits(-1.4, gate), true);
  assert.equal(hits(1.4, { ...gate, x: 5 }), false);
});

test('difficulty rises and stays bounded', () => {
  assert.ok(speedFor(10) > speedFor(0));
  assert.equal(speedFor(1000), 7.5);
  assert.equal(gapFor(1000), 2.8);
});
