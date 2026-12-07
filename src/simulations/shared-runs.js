// Shared Stage 2 results: X0 is computed once; one ALNS run is shared by every
// ALNS slide, together with the iteration currently being inspected.

import { runInWorker } from '../engine/client.js';

let stage2 = null;

/** Stage 1 profile (FF-wall, eta 0.7) and X0 for the demo instance. */
export const getStage2 = () => (stage2 ??= runInWorker('stage2'));
export const warmUpStage2 = () => { getStage2(); };

let x0demo = null;

/** Stage 1 profile and X0 for the X0 construction slide (its own instance, see src/data/demo-instance-x0.js). */
export const getX0Demo = () => (x0demo ??= runInWorker('x0demo'));

const DEFAULT_PARAMS = { iterations: 200, stagnation: 200, seed: 0 };

/** One ALNS session: parameters, the run promise and the inspected iteration t. */
export const alnsSession = {
  params: { ...DEFAULT_PARAMS },
  run: null,
  promise: null,
  iteration: 0,
  listeners: new Set(),
  progressListeners: new Set(),

  /** Start (or reuse) a run for the given parameters. */
  start(params = this.params) {
    const same = this.promise && Object.keys(DEFAULT_PARAMS).every((k) => params[k] === this.params[k]);
    if (same) return this.promise;
    this.params = { ...params };
    this.run = null;
    this.iteration = 0;
    this.emit();
    const promise = getStage2()
      .then(() => runInWorker('alns', this.params, (p) => this.progressListeners.forEach((f) => f(p))))
      .then((run) => {
        if (this.promise !== promise) return run;
        this.run = run;
        this.iteration = firstInteresting(run);
        this.emit();
        return run;
      });
    this.promise = promise;
    return promise;
  },

  setIteration(t) {
    if (!this.run) return;
    this.iteration = Math.min(Math.max(t, 0), this.run.history.length - 1);
    this.emit();
  },

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  },

  onProgress(fn) {
    this.progressListeners.add(fn);
    return () => this.progressListeners.delete(fn);
  },

  emit() {
    this.listeners.forEach((fn) => fn(this));
  },
};

/** Open on the first iteration that improves X* (falls back to t = 0). */
function firstInteresting(run) {
  const t = run.history.findIndex((h) => h.score === 5);
  return t >= 0 ? t : 0;
}
