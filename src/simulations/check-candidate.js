// 8.2.5 Pemeriksaan kelayakan solusi: the candidate X̃_t of the shared ALNS run (same iteration t as 8.2.4) is checked
// in order: completeness → vehicles and routes → EP loading of the changed routes (geometry, support, fragility, LIFO).
// Each constraint row shows Memenuhi / Tidak terpenuhi / Tidak diperiksa, derived from the stage and errors the engine
// recorded for that iteration. The route screening (payload, reefer, distance T_k) is one combined check in the engine,
// so a screening failure marks those three rows together.

import { Viewer3D } from '../viewer/viewer3d.js';
import { visitColor, STATUS } from '../viewer/palette.js';
import { alnsSession } from './shared-runs.js';
import { mountAlnsToolbar, vehicleFocus } from './alns-toolbar.js';

const OK = 'ok';
const BAD = 'bad';
const SKIP = 'skip';
const STATUS_TEXT = { [OK]: 'Satisfied', [BAD]: 'Violated', [SKIP]: 'Not checked' };
const ICON = {
  [OK]: '<path d="M7.8 12.3l2.8 2.8 5.6-5.8"/>',
  [BAD]: '<path d="M8.5 8.5l7 7M15.5 8.5l-7 7"/>',
  [SKIP]: '<path d="M8 12h8"/>',
};
const icon = (s, cls = 'ck-ico') => `<svg class="${cls} ${cls}--${s}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/>${ICON[s]}</svg>`;

const ROWS = [
  ['complete', 'Service completeness'],
  ['inventory', 'Vehicle availability'],
  ['payload', 'Weight capacity'],
  ['reefer', 'Refrigeration compatibility'],
  ['distance', 'Travel distance limit'],
  ['boundary', 'Cargo space dimension limits'],
  ['orientation', 'Cardboard box orientation'],
  ['non_overlap', 'No overlap'],
  ['full_support', 'Full support (100%)'],
  ['fragility', 'Fragility'],
  ['lifo', 'LIFO unloading'],
];
const EP_CHECKS = ['boundary', 'orientation', 'non_overlap', 'full_support', 'fragility'];

/** Status of every constraint row for one history entry. */
function statuses(h) {
  const s = Object.fromEntries(ROWS.map(([k]) => [k, SKIP]));
  const has = (text) => h.errors.some((e) => e.includes(text));
  if (h.stage === 'repair_failed') {
    s.complete = BAD;
    return s;
  }
  s.complete = has('every customer exactly once') ? BAD : OK;
  s.inventory = has('outside the inventory') ? BAD : OK;
  const screened = has('screening failed') ? BAD : OK;
  s.payload = screened; s.reefer = screened; s.distance = screened;
  if (h.stage === 'route_check_failed') return s;

  const failed = h.candidateLoads.find((l) => l.failed);
  for (const k of EP_CHECKS) s[k] = failed && failed.failed.rejected[k] > 0 ? BAD : OK;
  // Payload and reefer are also re-checked inside the vehicle loading.
  if (h.candidateLoads.some((l) => l.errors.some((e) => e.includes('payload')))) s.payload = BAD;
  if (h.candidateLoads.some((l) => l.errors.some((e) => e.includes('reefer')))) s.reefer = BAD;
  s.lifo = failed ? SKIP : h.candidateLoads.some((l) => l.errors.some((e) => e.includes('LIFO'))) ? BAD : OK;
  return s;
}

const CARDS = [
  ['Service completeness', ['All customers were successfully reinserted.', 'Each customer is served exactly once by one vehicle.']],
  ['Vehicle and route feasibility', ['Vehicle availability and weight capacity.', 'Refrigeration compatibility and travel distance limit.',
    'Routes start from and return to the depot.']],
  ['3D loading feasibility', ['Rearrangement of all cardboard boxes on the changed routes using EP.',
    'Checks of geometry, support, fragility, and LIFO.']],
];

export function mountCheckCandidate(root, ctx) {
  root.innerHTML = `<div class="ckc">
    <p class="rwm-lead">Ensures that the candidate solution produced by Destroy–Repair satisfies all constraints of the study before it is evaluated
      on total distribution cost.</p>
    <div class="ckc-cards">${CARDS.map(([title, items], i) => `<section class="ckc-card"><span class="rwm-card__num">0${i + 1}</span>
      <b>${title}</b><ul>${items.map((t) => `<li>${icon(OK, 'ckc-bullet')}<span>${t}</span></li>`).join('')}</ul></section>`).join('')}</div>
    <div class="ckc-main">
      <section class="ckc-view">
        <div class="ckc-meta">
          <div><span class="label">Vehicles with changed routes</span><b data-k="vehicle">—</b></div>
          <div><span class="label">Number of customers</span><b data-k="customers">—</b></div>
          <div class="rdr-iter"><span class="label">Iteration</span><div><button class="btn" data-step="-1" aria-label="Previous iteration">‹</button>
            <b data-k="t">—</b><button class="btn" data-step="1" aria-label="Next iteration">›</button></div></div>
        </div>
        <div class="sim__view ckc-3d"><span class="ckc-3d__label">Loading of cardboard boxes in the vehicle</span></div>
        <p class="ckc-note" data-k="note"></p>
      </section>
      <section class="ckc-result">
        <p class="label label--accent">Check results</p>
        <table class="ckc-table"><thead><tr><th>Constraint</th><th>Status</th></tr></thead><tbody data-k="rows"></tbody></table>
        <div class="ckc-verdict" data-k="verdict"></div>
      </section>
    </div>
    <div class="ckc-flow" data-k="flow">
      <span class="label label--accent">Check decision</span>
      <div class="ckc-flow__box"><b>Candidate solution</b><span>Destroy–Repair result</span></div><i class="ckc-flow__arrow"></i>
      <svg class="ckc-flow__diamond" viewBox="0 0 270 54" aria-label="Satisfies all constraints?"><polygon points="2,27 135,2 268,27 135,52"/><text x="135" y="31.5" text-anchor="middle">Satisfies all constraints?</text></svg>
      <div class="ckc-flow__branches">
        <div class="ckc-flow__branch" data-branch="yes"><em>Yes</em><i class="ckc-flow__arrow"></i>
          <div class="ckc-flow__box is-yes"><b>Cost evaluation</b><span>Proceed to the next step</span></div></div>
        <div class="ckc-flow__branch" data-branch="no"><em>No</em><i class="ckc-flow__arrow"></i>
          <div class="ckc-flow__box is-no"><b>Candidate rejected</b><span>Current solution retained</span></div></div>
      </div>
    </div>
  </div>`;

  const $ = (k) => root.querySelector(`[data-k="${k}"]`);
  const viewer = new Viewer3D(root.querySelector('.ckc-3d'), { scale: ctx.scale });

  let framed = null;
  const draw = (h, loads) => {
    viewer.clear('scene');
    let x = 0; let maxY = 0; let maxZ = 0;
    const changed = new Set(h.changed);
    for (const load of loads) {
      const visits = load.route.slice(1, -1);
      const order = new Map(visits.map((c, i) => [c, i]));
      const offset = [x, 0, 0];
      const kept = !changed.has(load.vehicle.id); // route unchanged: load kept from X_t, drawn faded
      viewer.container('scene', load.vehicle.size, { offset, door: load.vehicle.size[0] > 1000, label: kept ? `${load.vehicle.id} · kept` : load.vehicle.id,
        color: load.errors.length ? STATUS.fail : 0x17191e });
      for (const p of load.placements) {
        viewer.box('scene', p.point, p.size, { offset, color: visitColor(order.get(p.item.customer), visits.length),
          ...(kept ? { opacity: 0.25 } : {}) });
      }
      if (load.failed) {
        const b = load.failed.box.size;
        viewer.box('scene', [load.vehicle.size[0] + 120, 0, 0], b, { offset, color: '#a8322b', opacity: 0.35, edge: STATUS.fail, edgeOpacity: 1 });
        viewer.label('scene', [load.vehicle.size[0] + 120, 0, b[2] + 60], `${load.failed.box.id} cannot be placed`, 'tag', { offset });
      }
      // small motorcycle boxes get extra room so their labels do not overlap
      x += Math.max(load.vehicle.size[0] + (load.failed ? 900 : 400), 2300);
      maxY = Math.max(maxY, load.vehicle.size[1]);
      maxZ = Math.max(maxZ, load.vehicle.size[2]);
    }
    const key = `${h.iteration}|${loads.map((l) => l.vehicle.id).join()}`;
    if (loads.length && framed !== key) {
      viewer.frame([0, 0, 0], [x - 300, maxY, maxZ], { direction: [0.6, 0.8, 1] });
      framed = key;
    }
  };

  const render = (session) => {
    const run = session.run;
    if (!run) { $('t').textContent = '…'; return; }
    const t = session.iteration;
    const h = run.history[t];
    $('t').textContent = String(t);
    const changed = h.changed.length ? h.changed : Object.keys(h.candidateRoutes ?? {}).filter((v) => h.candidateRoutes[v].length);
    $('vehicle').textContent = changed.join(', ') || '—';
    $('customers').textContent = `${changed.reduce((n, v) => n + (h.candidateRoutes?.[v]?.length ?? 0), 0)} customers`;
    const usedNow = (routes) => Object.keys(routes ?? {}).filter((v) => routes[v].length);
    const order = new Map([...Object.keys(h.routesBefore), ...Object.keys(h.candidateRoutes ?? {})].sort().map((v, i) => [v, i]));
    toolbar.setVehicles([...new Set([...usedNow(h.routesBefore), ...usedNow(h.candidateRoutes)])]
      .sort((a, b) => order.get(a) - order.get(b)));
    const focus = vehicleFocus();
    const all = h.candidateAllLoads ?? h.candidateLoads;
    const loads = focus ? all.filter((l) => l.vehicle.id === focus) : all;
    draw(h, loads);
    $('note').textContent = !h.candidateLoads.length
      ? 'EP is not run because the candidate failed before the loading check.'
      : focus && !loads.length
        ? `${focus} is no longer used in the candidate solution; its customers moved to other vehicles.`
        : focus && !h.changed.includes(focus)
          ? `The route of ${focus} did not change, so its load is the same as in the current solution (not rearranged).`
          : 'EP rearranges the cardboard boxes on the changed routes; faded vehicles (· kept) have unchanged routes. '
            + 'Color: visit sequence.';

    const s = statuses(h);
    const failedLoad = h.candidateLoads.find((l) => l.failed);
    // For a box EP could not place: how many (point, orientation) pairs each check rejected.
    const rejected = (k) => (failedLoad && EP_CHECKS.includes(k) && s[k] === BAD ? ` · ${failedLoad.failed.rejected[k]} positions` : '');
    $('rows').innerHTML = ROWS.map(([k, label]) => `<tr class="is-${s[k]}"><td>${label}</td>
      <td>${icon(s[k])}<span>${STATUS_TEXT[s[k]]}${rejected(k)}</span></td></tr>`).join('');
    const ok = h.stage === 'feasible';
    const reason = h.stage === 'repair_failed' ? 'At least one customer could not be reinserted.'
      : h.stage === 'route_check_failed' ? 'The candidate routes did not pass the vehicle and route check.'
      : failedLoad ? `EP found no position that passes all checks for cardboard box ${failedLoad.failed.box.id}.`
      : 'The unloading sequence violates LIFO.';
    $('verdict').innerHTML = `${icon(ok ? OK : BAD, 'ckc-verdict__ico')}<div><b>${ok ? 'Feasible candidate solution' : 'Infeasible candidate solution'}</b>
      <span>${ok ? 'All checks passed.' : `${reason} The candidate receives a score of 0.`}</span></div>`;
    $('verdict').className = `ckc-verdict ${ok ? 'is-ok' : 'is-bad'}`;
    $('flow').querySelector('[data-branch="yes"]').classList.toggle('is-on', ok);
    $('flow').querySelector('[data-branch="no"]').classList.toggle('is-on', !ok);
  };

  root.querySelector('.rdr-iter').addEventListener('click', (e) => {
    const step = Number(e.target.closest('button')?.dataset.step);
    if (step) alnsSession.setIteration(alnsSession.iteration + step);
  });
  const toolbar = mountAlnsToolbar(root, { onVehicle: () => render(alnsSession) });
  const off = alnsSession.subscribe(render);
  alnsSession.start(alnsSession.params);
  render(alnsSession);
  return () => { off(); toolbar.dispose(); viewer.dispose(); };
}
