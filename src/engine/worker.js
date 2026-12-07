// Module worker for the heavy Stage 2 work, so slides never freeze.
// Tasks: 'stage2' → Stage 1 profile + X0; 'alns' → one seeded ALNS run on that X0;
// 'x0demo' → Stage 1 profile + X0 for the X0 construction slide (a research instance whose X0 uses motorcycles and vans).

import instance from '../data/demo-instance.js';
import x0Instance from '../data/demo-instance-x0.js';
import { makeConfig, runProductPacking } from './packing.js';
import { constructInitialSolution } from './construction.js';
import { optimize } from './alns.js';

let stage2 = null;

function runStage2() {
  if (!stage2) {
    const started = performance.now();
    const packing = runProductPacking(instance, makeConfig('first', 'wall', 0.7));
    const x0 = constructInitialSolution(instance, packing);
    stage2 = { packing, x0, seconds: (performance.now() - started) / 1000 };
  }
  return stage2;
}

let x0demo = null;

function runX0Demo() {
  if (!x0demo) {
    const packing = runProductPacking(x0Instance, makeConfig('first', 'wall', 0.7));
    x0demo = { packing, x0: constructInitialSolution(x0Instance, packing) };
  }
  return x0demo;
}

/** Drop per-placement traces and precedence edges before posting (keeps messages small). */
const slimLoad = ({ vehicle, route, placements, unloading, errors, steps }) => {
  const failed = steps.find((s) => !s.chosen);
  return { vehicle, route, placements, unloading, errors,
    failed: failed ? { box: failed.box, rejected: failed.rejected } : null };
};

const TASKS = {
  stage2: () => runStage2(),
  x0demo: () => runX0Demo(),
  alns: ({ iterations, stagnation, seed }, progress) => {
    const { packing, x0 } = runStage2();
    const started = performance.now();
    const result = optimize(instance, packing, x0, { iterations, stagnation, seed, onProgress: progress });
    result.seconds = (performance.now() - started) / 1000;
    result.params = { iterations, stagnation, seed };
    result.loads = result.loads.map(slimLoad);
    for (const row of result.history) row.candidateLoads = row.candidateLoads.map(slimLoad);
    return result;
  },
};

self.onmessage = ({ data: { id, task, params } }) => {
  try {
    const progress = (done, total) => self.postMessage({ id, progress: done / total });
    self.postMessage({ id, result: TASKS[task](params, progress) });
  } catch (error) {
    self.postMessage({ id, error: error.message });
  }
};
