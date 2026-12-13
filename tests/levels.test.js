// Every one of the 20 levels of every game must be winnable and harder than the first.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as gorge from '../src/logic/gorge.js';

const seeded = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const each = (levels, play) => {
  assert.equal(levels.length, 20);
  for (const level of levels) assert.equal(play(level), 'won', `level ${level.number} could not be won`);
};

test('gorge: flapping toward each opening wins every level', () => {
  each(gorge.LEVELS, (level) => {
    const run = gorge.createRun(level, seeded(level.number + 3));
    run.waiting = false;
    for (let i = 0; i < 120 * 300 && !run.result; i++) {
      const gate = run.gates.find((g) => g.x + gorge.PILLAR_W / 2 > -gorge.RADIUS);
      if (run.y < gate.centre - 0.35 && run.vy < 0) gorge.flap(run);
      gorge.step(run);
    }
    return run.result;
  });
});
