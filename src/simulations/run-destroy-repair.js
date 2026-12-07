// 8.2.4 Run Destroy–Repair: one iteration t of the shared ALNS run (seed 0, H = L = 200 by default).
// Before destroy → after destroy (partial solution) → after repair (candidate), plus the removed customers and the
// candidate summary. Feasibility is checked on the next slide, so the status here is always "belum diperiksa".

import { instanceData } from '../data/instances.js';
import { DESTROY, REPAIR } from '../engine/alns.js';
import { RouteMap } from '../widgets/route-map.js';
import { alnsSession } from './shared-runs.js';
import { mountAlnsToolbar, vehicleFocus } from './alns-toolbar.js';

const BEFORE = '#5b7fa3';
const CANDIDATE = '#5f8a68';

const count = (routes) => Object.values(routes).reduce((s, r) => s + r.length, 0);
const usedIds = (routes) => Object.keys(routes).filter((v) => routes[v].length);

/** "4 → 3 · MOTO-AMB-02 released" : vehicles used before destroy and in the candidate. */
function fleetChange(before, after) {
  const dropped = before.filter((v) => !after.includes(v));
  const added = after.filter((v) => !before.includes(v));
  const parts = [dropped.length && `${dropped.join(', ')} released`, added.length && `${added.join(', ')} added`].filter(Boolean);
  return `${before.length} → ${after.length}${parts.length ? ` · ${parts.join('; ')}` : ' · unchanged'}`;
}

const PANELS = [
  ['Before Destroy', 'Current solution', 'rdr-map--before'],
  ['After Destroy', 'Partial solution', 'rdr-map--partial'],
  ['After Repair', 'Candidate solution', 'rdr-map--candidate'],
];

export function mountRunDestroyRepair(root) {
  root.innerHTML = `<div class="rdr">
    <p class="rwm-lead">Runs the operator pair selected by the Roulette Wheel to form an alternative
      vehicle assignment and customer visit sequence.</p>
    <div class="rdr-pair">
      <div class="rdr-op"><span class="label label--accent">Selected Destroy</span><b data-k="destroy">—</b></div>
      <span class="rdr-plus">+</span>
      <div class="rdr-op"><span class="label label--accent">Selected Repair</span><b data-k="repair">—</b></div>
      <div class="rdr-iter"><span class="label">Iteration</span>
        <div><button class="btn" data-step="-1" aria-label="Previous iteration">‹</button><b data-k="t">—</b>
          <button class="btn" data-step="1" aria-label="Next iteration">›</button></div></div>
    </div>
    <div class="rdr-panels">${PANELS.map(([title, sub, cls], i) => `<section class="rdr-panel">
      <span class="rwm-card__num">0${i + 1}</span><b class="rdr-panel__title">${title}</b><span class="rdr-panel__sub">${sub}</span>
      <div class="rdr-map ${cls}"></div>
      <div class="rdr-panel__foot"><b data-k="n${i}">—</b><span data-k="d${i}"></span></div></section>`).join('')}</div>
    <div class="rdr-legend"><span><i style="background:${BEFORE}"></i>Route before Repair</span>
      <span><i class="dot dot--out"></i>Removed customer</span><span><i class="dot dot--in"></i>Reinserted customer</span>
      <span><i style="background:${CANDIDATE}"></i>Candidate route</span></div>
    <div class="rdr-bottom">
      <section><p class="label label--accent">Destroy result</p><b class="rdr-bottom__title">Removed customers</b>
        <div class="rdr-chips" data-k="removed"></div><p class="rdr-note" data-k="destroyNote"></p></section>
      <section><p class="label label--accent">Repair result</p><b class="rdr-bottom__title" data-k="repairTitle"></b>
        <dl class="rdr-kv" data-k="repairRows"></dl></section>
      <section class="rdr-next"><div><b data-k="nextTitle"></b><span data-k="nextText"></span></div>
        <span class="rdr-next__arrow">→</span>
        <div class="rdr-next__box"><b>Feasibility check</b></div></section>
    </div>
  </div>`;

  const $ = (k) => root.querySelector(`[data-k="${k}"]`);
  const hosts = [...root.querySelectorAll('.rdr-map')];
  let maps = [];
  let mapsOf = null;
  let fleetOrder = new Map();
  const buildMaps = (key) => { // one route map per panel, rebuilt when another instance is chosen
    const instance = instanceData(key);
    const fleet = instance.vehicles.map((v) => v.id).sort();
    fleetOrder = new Map(fleet.map((v, i) => [v, i]));
    maps = hosts.map((host, i) => {
      host.innerHTML = '';
      return new RouteMap(host, instance, fleet, { width: 360, height: 300, pad: 16, color: i === 2 ? CANDIDATE : BEFORE });
    });
    mapsOf = key;
  };

  const render = (session) => {
    if (session.params.instance !== mapsOf) buildMaps(session.params.instance);
    const run = session.run;
    if (!run) {
      $('t').textContent = '…';
      return;
    }
    const t = session.iteration;
    const h = run.history[t];
    const total = count(h.routesBefore);
    const partial = count(h.partialRoutes);
    const candidate = h.candidateRoutes ? count(h.candidateRoutes) : partial;
    const reinserted = candidate - partial;
    const failed = h.stage === 'repair_failed';

    $('destroy').textContent = DESTROY[h.destroy];
    $('repair').textContent = REPAIR[h.repair];
    $('t').textContent = String(t);
    const after = h.candidateRoutes ?? h.partialRoutes;
    const usedBefore = usedIds(h.routesBefore);
    const usedAfter = usedIds(after);
    const byFleet = (a, b) => fleetOrder.get(a) - fleetOrder.get(b);
    toolbar.setVehicles([...new Set([...usedBefore, ...usedAfter])].sort(byFleet));
    // A chosen vehicle: each map shows only its route and the customers it serves before or after this iteration.
    const focus = vehicleFocus();
    const pick = (routes) => (focus ? { [focus]: routes[focus] ?? [] } : routes);
    const only = focus ? [h.routesBefore, h.partialRoutes, after].flatMap((r) => r[focus] ?? []) : null;
    maps[0].draw(pick(h.routesBefore), { only });
    maps[1].draw(pick(h.partialRoutes), { removed: h.removed, only });
    maps[2].draw(pick(after), { only,
      inserted: h.removed.filter((c) => !failed || h.insertions.some((s) => s.customer === c)) });

    $('n0').textContent = `${total} customers`;
    $('d0').textContent = 'All customers are on vehicle routes.';
    $('n1').textContent = `${partial} customers`;
    $('d1').textContent = `${h.removed.length} customers temporarily removed from vehicle routes.`;
    $('n2').textContent = `${candidate} customers`;
    $('d2').textContent = failed ? `${total - candidate} customers could not be reinserted.`
      : `${reinserted} customers reinserted into the routes.`;

    $('removed').innerHTML = h.removed.map((c) => `<span>${c}</span>`).join('');
    $('destroyNote').textContent = `Removal rate ρₜ = ${(100 * h.removalRate).toFixed(1)}% (random 1–10%) → nₜʳᵉᵐ = ${h.q}. `
      + `The partial solution contains ${partial} customers. ${h.removed.length} customers, together with all their `
      + 'cardboard boxes, become the input to Repair.';
    $('repairTitle').textContent = failed ? 'Incomplete reinsertion' : 'Candidate solution with a new visit sequence';
    $('repairRows').innerHTML = `<div><dt>Number of customers in routes</dt><dd>${candidate}</dd></div>
      <div><dt>Number of unassigned customers</dt><dd>${total - candidate}</dd></div>
      <div><dt>Vehicles used</dt><dd>${fleetChange(usedBefore.sort(byFleet), usedAfter.sort(byFleet))}</dd></div>
      <div><dt>Feasibility status</dt><dd>${failed ? 'Rejected (score 0)' : 'Not yet checked'}</dd></div>`;
    $('nextTitle').textContent = failed ? 'Candidate solution could not be constructed' : 'Candidate solution successfully constructed';
    $('nextText').textContent = failed
      ? 'At least one customer could not be reinserted, so the candidate is rejected immediately.'
      : 'All customers are reassigned, but three-dimensional loading feasibility and LIFO still need to be checked.';
  };

  root.querySelector('.rdr-iter').addEventListener('click', (e) => {
    const step = Number(e.target.closest('button')?.dataset.step);
    if (step) alnsSession.setIteration(alnsSession.iteration + step);
  });
  const toolbar = mountAlnsToolbar(root, { onVehicle: () => render(alnsSession) });
  const off = alnsSession.subscribe(render);
  alnsSession.start(alnsSession.params);
  render(alnsSession);
  return () => { off(); toolbar.dispose(); };
}
