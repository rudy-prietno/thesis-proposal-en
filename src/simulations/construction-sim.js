// X0 construction playback (Eq. 3.27–3.30): one customer per step, with the
// route map, every vehicle × position probe and the resulting EP vehicle load in 3D.

import { instanceData } from '../data/instances.js';
import { RoutingProblem } from '../engine/routing.js';
import { customerPriority } from '../engine/construction.js';
import { Viewer3D } from '../viewer/viewer3d.js';
import { visitColor, STATUS } from '../viewer/palette.js';
import { Player } from '../widgets/player.js';
import { RouteMap } from '../widgets/route-map.js';
import { getStage2, alnsSession } from './shared-runs.js';
import { mountInstancePicker } from './instance-picker.js';
import { km, litres, rupiah } from './format.js';

export function mountConstructionSim(root, ctx) {
  root.innerHTML = `<div class="sim sim--x0">
    <div class="sim__view" style="display:grid;grid-template-columns:minmax(0,0.42fr) minmax(0,0.58fr);background:var(--paper)">
      <div class="map-host" style="border-right:1px solid var(--rule);padding:8px"></div>
      <div class="v3d" style="position:relative;background:var(--paper-2)"><div class="view-note"></div>
        <div class="veh-bar" hidden></div></div>
      <div class="busy" style="grid-column:1/-1">Constructing X₀ with EP at every candidate insertion…</div>
    </div>
    <div class="sim__bar"></div>
    <aside class="sim__panel"><div class="inst-host"></div><div class="panel-body"></div></aside></div>`;
  const panel = root.querySelector('.panel-body');
  const busy = root.querySelector('.busy');
  const host3d = root.querySelector('.v3d');
  const note = root.querySelector('.view-note');
  const bar = root.querySelector('.veh-bar');
  const viewer = new Viewer3D(host3d, { scale: ctx.scale });
  let player = null;
  let disposed = false;
  let focus = null; // vehicle chosen with the "Vehicles used" buttons; null = all vehicles
  let redraw = () => {};
  bar.addEventListener('click', (e) => {
    const button = e.target.closest('button[data-veh]');
    if (!button) return;
    focus = button.dataset.veh || null;
    redraw();
  });


  let shown = null;
  const load = (key) => { // (re)build the playback for the instance chosen on the ALNS slides
    shown = key;
    focus = null;
    bar.hidden = true;
    player?.dispose();
    player = null;
    viewer.clear('scene');
    busy.style.display = '';
    panel.innerHTML = '';
    getStage2(key).then(({ packing, x0 }) => {
    if (disposed || shown !== key) return;
    busy.style.display = 'none';
    const instance = instanceData(key);
    root.querySelector('.map-host').innerHTML = '';
    root.querySelector('.sim__bar').innerHTML = '';
    const problem = new RoutingProblem(instance, packing.cardboards, packing.config);
    const map = new RouteMap(root.querySelector('.map-host'), instance, problem.fleet.map((v) => v.id), { width: 384, height: 420 });
    const priorities = new Map(x0.order.map((c) => [c, customerPriority(problem, c)]));
    const loadCache = new Map();
    const loadOf = (vehicleId, visits) => {
      const key = `${vehicleId}|${visits.join()}`;
      if (!loadCache.has(key)) loadCache.set(key, problem.load(vehicleId, visits));
      return loadCache.get(key);
    };

    const order = new Map(problem.fleet.map((v, i) => [v.id, i]));
    let framed = null;
    const render = (k) => {
      const step = x0.steps[k - 1];
      const routes = step ? step.routes : {};
      const used = Object.keys(routes).filter((v) => routes[v].length).sort((a, b) => order.get(a) - order.get(b));
      const visible = focus && used.includes(focus) ? [focus] : used;
      const pick = (ids) => Object.fromEntries(ids.map((v) => [v, routes[v]]));
      map.draw(pick(visible), { current: step ? [step.customer] : [],
        onlyServed: visible.length < used.length });
      bar.hidden = !used.length;
      bar.innerHTML = `<span class="label">Vehicles used</span>${[['', 'All'], ...used.map((v) => [v, v])].map(([id, text]) =>
        `<button class="btn veh-btn${(focus && used.includes(focus) ? focus : '') === id ? ' is-on' : ''}" data-veh="${id}">${id
          ? `<i style="background:${map.color(id)}"></i>` : ''}${text}</button>`).join('')}`;
      viewer.clear('scene');
      if (!step) {
        note.textContent = 'All routes are empty. U = C.';
        if (framed !== 'empty') {
          const van = problem.fleet.reduce((a, b) => (a.volume > b.volume ? a : b));
          viewer.frame([0, 0, 0], van.size, { direction: [0.75, 0.8, 1] });
          framed = 'empty';
        }
        panel.innerHTML = priorityHtml(x0, priorities, -1) + summaryHtml(problem, x0, {}, instance.instance_id);
        return;
      }
      // Every shown vehicle with its EP load, side by side; the customer of this step is outlined.
      let x = 0;
      let maxY = 0;
      let maxZ = 0;
      for (const vehicleId of visible) {
        const visits = routes[vehicleId];
        const load = loadOf(vehicleId, visits);
        drawLoad(viewer, load, visits, step.customer, { offset: [x, 0, 0] });
        x += load.vehicle.size[0] + 400;
        maxY = Math.max(maxY, load.vehicle.size[1]);
        maxZ = Math.max(maxZ, load.vehicle.size[2]);
      }
      if (framed !== visible.join()) {
        viewer.frame([0, 0, 0], [x - 400, maxY, maxZ], { direction: [0.75, 0.8, 1] });
        framed = visible.join();
      }
      const current = used.find((v) => routes[v].includes(step.customer));
      note.textContent = visible.length > 1
        ? `${visible.length} vehicles used; customer ${step.customer} goes into ${current}. Loads rearranged from an empty cargo space `
          + '(EP, μ = FF-wall), door at +X.'
        : `${visible[0]}: load rearranged from an empty cargo space (EP, μ = FF-wall), door at +X.`;
      panel.innerHTML = priorityHtml(x0, priorities, k - 1) + customerHtml(problem, priorities.get(step.customer), step)
        + probesHtml(problem, step) + summaryHtml(problem, x0, routes, instance.instance_id);
    };
    redraw = () => { framed = null; render(player.index ?? x0.steps.length); };

    player = new Player(root.querySelector('.sim__bar'), {
      count: x0.steps.length + 1,
      onChange: render,
      label: (i, n) => `customer ${i} / ${n - 1}`,
      interval: 900,
    });
    });
  };

  load(alnsSession.params.instance);
  const off = alnsSession.subscribe((session) => { if (session.params.instance !== shown) load(session.params.instance); });
  const offPick = mountInstancePicker(root, { host: root.querySelector('.inst-host') });
  return () => { disposed = true; off(); offPick(); player?.dispose(); viewer.dispose(); };
}

/** Draw one vehicle load; cartons coloured by visit position, new customer outlined. */
export function drawLoad(viewer, load, visits, highlight, { layer = 'scene', offset, animate = true } = {}) {
  viewer.container(layer, load.vehicle.size, { door: true, label: load.vehicle.id, offset });
  const order = new Map(visits.map((c, i) => [c, i]));
  for (const p of load.placements) {
    const isNew = p.item.customer === highlight;
    viewer.box(layer, p.point, p.size, {
      offset,
      color: visitColor(order.get(p.item.customer), visits.length),
      edge: isNew ? STATUS.accent : 0x17191e,
      edgeOpacity: isNew ? 1 : 0.45,
      animate: animate && isNew,
    });
  }
}

function priorityHtml(x0, priorities, current) {
  const chips = x0.order.map((c, i) => {
    const cls = i === current ? 'chip chip--accent' : i < current ? 'chip' : 'chip na';
    return `<span class="${cls}" title="|A_c| = ${priorities.get(c).eligible.length}">${c}</span>`;
  }).join(' ');
  return `<div class="panel-block"><h3>Priority order (set once)</h3>
    <div style="line-height:1.9">${chips}</div>
    <p class="tiny">Key: smallest |A<sub>c</sub>| → largest V<sub>c</sub> → shortest d<sub>0c</sub>+d<sub>c0</sub> → ID.</p></div>`;
}

function customerHtml(problem, priority, step) {
  const c = step.customer;
  const boxes = problem.groups.get(c);
  const kinds = boxes.reduce((m, b) => m.set(b.kind.id, (m.get(b.kind.id) || 0) + 1), new Map());
  return `<div class="panel-block"><h3>Customer ${c}</h3><dl class="kv">
    <dt>|A<sub>c</sub>| eligible vehicles</dt><dd>${priority.eligible.length}</dd>
    <dt>V<sub>c</sub> outer cardboard volume</dt><dd>${litres(priority.volume)}</dd>
    <dt>d<sub>0c</sub> + d<sub>c0</sub></dt><dd>${km(problem.distance([c]))}</dd>
    <dt>Cardboard boxes</dt><dd>${[...kinds].map(([k, n]) => `${n}×${k}`).join(', ')}</dd>
    <dt>Weight · cold</dt><dd>${(problem.mass.get(c) / 1000).toLocaleString('en-US')} kg · ${problem.cold.get(c) ? 'yes' : 'no'}</dd>
    </dl>${step.recovered ? '<p class="small accent">Direct insertion failed → one-customer recovery.</p>' : ''}</div>`;
}

function probesHtml(problem, step) {
  const rows = problem.fleet.map((v) => {
    const tries = step.attempts.filter((a) => a.vehicle === v.id && a.phase === 'direct');
    const screened = tries.filter((a) => !/route distance|payload|reefer/.test(a.reason));
    const feasible = tries.filter((a) => a.status !== 'rejected');
    const best = feasible.reduce((b, a) => (!b || a.deltaCost < b.deltaCost ? a : b), null);
    const selected = tries.find((a) => a.status === 'selected');
    const why = !screened.length && tries.length ? tries[0].reason.split(';')[0] : '';
    return `<tr class="${selected ? 'is-selected' : feasible.length ? '' : 'is-skip'}"><td>${v.id}</td>
      <td class="num">${tries.length}</td><td class="num">${screened.length}</td><td class="num">${feasible.length}</td>
      <td class="num">${best ? rupiah(best.deltaCost) : why ? `<span class="tiny">${shortReason(why)}</span>` : '—'}</td></tr>`;
  }).join('');
  const chosen = step.attempts.find((a) => a.status === 'selected');
  return `<div class="panel-block"><h3>All vehicles × insertion positions</h3>
    <table class="mini"><thead><tr><th>vehicle</th><th class="num">positions</th><th class="num">passed screening</th>
    <th class="num">passed EP</th><th class="num">best ΔF</th></tr></thead><tbody>${rows}</tbody></table>
    ${chosen ? `<p class="small" style="margin-top:8px">Selected argmin (ΔF, ΔD, k, s): <b>${chosen.vehicle}</b>,<br>
      position ${chosen.position},<br>ΔF = ${rupiah(chosen.deltaCost, 2)},<br>ΔD = ${km(chosen.deltaDistance)}.</p>` : ''}</div>`;
}

const shortReason = (r) => ({ 'route distance limit': 'distance', payload: 'weight', 'reefer compatibility': 'refrigeration' })[r] || r;

function summaryHtml(problem, x0, routes, instanceId) {
  const used = Object.keys(routes);
  const cost = problem.totalCost(routes);
  const done = !used.length ? '' : `<dt>F(X) so far</dt><dd>${rupiah(cost, 2)}</dd>`;
  return `<div class="panel-block"><h3>Plan</h3><dl class="kv">
    <dt>Instance</dt><dd>${instanceId}</dd>
    <dt>Vehicles used</dt><dd>${used.join(', ') || '—'}</dd>${done}
    <dt>Final F(X₀)</dt><dd>${rupiah(x0.cost, 2)}</dd>
    <dt>Candidates checked</dt><dd>${x0.attempts}</dd>${startsHtml(x0)}</dl></div>`;
}

const STRATEGY = { A: 'first', V: 'second' };

/** Both construction strategies: total cost of each and which one became X0. */
function startsHtml(x0) {
  if (!x0.starts) return '';
  const rows = x0.starts.map((r) => `${STRATEGY[r.start]}: ${r.status === 'complete' ? rupiah(r.cost, 2)
    : r.status === 'failed' ? 'failed' : 'same as first'}`).join('<br>');
  return `<dt>Construction strategies</dt><dd>${rows}<br><b>X₀ from the ${STRATEGY[x0.start]} strategy</b></dd>`;
}
