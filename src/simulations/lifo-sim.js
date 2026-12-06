// Vehicle loading with LIFO (thesis Fig. 3.4, Eq. 3.17–3.21): load the X0 route
// carton by carton, then unload stop by stop through the door at +X.

import { Viewer3D } from '../viewer/viewer3d.js';
import { visitColor, STATUS } from '../viewer/palette.js';
import { Player } from '../widgets/player.js';
import { getStage2 } from './shared-runs.js';
import { CHECK_LABELS, fmtPoint, fmtSize } from './format.js';

const REASONS = { 'door +X': 'door +X', 'upper first': 'top first', 'customer visit': 'visit sequence' };

export function mountLifoSim(root, ctx) {
  root.innerHTML = `<div class="sim">
    <div class="sim__view"><div class="view-note"></div><div class="view-legend"></div>
      <div class="busy">Preparing the X₀ load…</div></div>
    <div class="sim__bar"></div>
    <aside class="sim__panel"></aside></div>`;
  const view = root.querySelector('.sim__view');
  const panel = root.querySelector('.sim__panel');
  const note = root.querySelector('.view-note');
  const viewer = new Viewer3D(view, { scale: ctx.scale });
  let player = null;
  let disposed = false;

  getStage2().then(({ x0 }) => {
    if (disposed) return;
    root.querySelector('.busy').remove();
    const load = x0.loads.reduce((a, b) => (a.placements.length >= b.placements.length ? a : b));
    const visits = load.route.slice(1, -1);
    const order = new Map(visits.map((c, i) => [c, i]));
    const n = load.placements.length;
    const byId = new Map(load.placements.map((p) => [p.item.id, p]));
    root.querySelector('.view-legend').innerHTML = `<span><i style="background:${visitColor(0, visits.length)}"></i>visited first</span>
      <span><i style="background:${visitColor(visits.length - 1, visits.length)}"></i>visited last</span>`;

    const render = (k) => {
      viewer.clear('scene');
      viewer.container('scene', load.vehicle.size, { door: true, label: `${load.vehicle.id} · ${fmtSize(load.vehicle.size)} mm` });
      viewer.axes('scene', load.vehicle.size);
      if (k <= n) {
        load.placements.slice(0, k).forEach((p, i) => drawBox(viewer, p, order, visits.length, i === k - 1, i === k - 1));
        note.textContent = k ? 'Loading phase: customer groups are loaded in reverse visit sequence.' : 'Empty cargo space, initial EP (0, 0, 0).';
        panel.innerHTML = routeHtml(visits, -1) + (k ? loadingStepHtml(load, k - 1, order) : rulesHtml()) + edgeSummaryHtml(load);
      } else {
        const stop = k - n - 1;
        const gone = new Set(visits.slice(0, stop));
        for (const p of load.placements) {
          if (gone.has(p.item.customer)) continue;
          const leaving = p.item.customer === visits[stop];
          const group = drawBox(viewer, p, order, visits.length, leaving, false);
          if (leaving) viewer.tween('scene', group, 'slide', load.vehicle.size[0] * 0.001 * 0.55, 900);
        }
        note.textContent = `Unloading phase: stop at ${visits[stop]}. Its cardboard boxes leave through door +X without moving other cardboard boxes.`;
        panel.innerHTML = routeHtml(visits, stop) + unloadingStepHtml(load, visits[stop], byId) + edgeSummaryHtml(load);
      }
    };

    player = new Player(root.querySelector('.sim__bar'), {
      count: n + visits.length + 1,
      onChange: render,
      label: (i) => (i <= n ? `load ${i} / ${n}` : `unload ${i - n} / ${visits.length}`),
      interval: 380,
    });
    viewer.frame([0, 0, 0], load.vehicle.size.map((v) => v * 1.1), { direction: [0.85, 0.75, 1] });
  });

  return () => { disposed = true; player?.dispose(); viewer.dispose(); };
}

function drawBox(viewer, p, order, count, highlight, animate) {
  return viewer.box('scene', p.point, p.size, {
    color: visitColor(order.get(p.item.customer), count),
    edge: highlight ? STATUS.accent : 0x17191e,
    edgeOpacity: highlight ? 1 : 0.45,
    animate,
  });
}

function routeHtml(visits, stop) {
  const chips = visits.map((c, i) => `<span class="chip ${i === stop ? 'chip--accent' : i < stop ? 'na' : ''}"
    style="${i < stop ? 'text-decoration:line-through' : ''}">${i + 1}·${c}</span>`).join(' ');
  return `<div class="panel-block"><h3>Route 0 → … → 0</h3><div style="line-height:1.9">${chips}</div></div>`;
}

function rulesHtml() {
  return `<div class="panel-block"><h3>Loading rules</h3><ol class="steps small">
    <li>Customer groups are loaded in <b>reverse</b> visit sequence.</li>
    <li>Within a group: non-fragile → decreasing outer volume → ID.</li>
    <li>Placement uses the same q as packing (EP + FF/BF); η is not used.</li>
    <li>After all cardboard boxes are arranged, the unloading sequence is simulated (topological sort).</li></ol></div>`;
}

function loadingStepHtml(load, i, order) {
  const p = load.placements[i];
  const step = load.steps[i];
  const rejected = Object.entries(step.rejected).filter(([, n]) => n > 0)
    .map(([name, count]) => `<span>${CHECK_LABELS[name].long}</span><span class="bad">${count}×</span>`).join('');
  return `<div class="panel-block"><h3>Cardboard box ${i + 1} of ${load.placements.length}</h3><dl class="kv">
    <dt>Cardboard box</dt><dd>${p.item.id}</dd>
    <dt>Visit no.</dt><dd>${order.get(p.item.customer) + 1}</dd>
    <dt>Outer size</dt><dd>${fmtSize(p.size)}</dd>
    <dt>Position (x,y,z)</dt><dd>${fmtPoint(p.point)}</dd>
    <dt>Fragile</dt><dd>${p.item.fragile ? 'yes' : 'no'}</dd></dl>
    ${rejected ? `<p class="small" style="margin-top:8px">(Point, orientation) pairs rejected before one passed:</p><div class="checks">${rejected}</div>` : ''}</div>`;
}

function unloadingStepHtml(load, customer, byId) {
  const leaving = load.placements.filter((p) => p.item.customer === customer).map((p) => p.item.id);
  const leavingSet = new Set(leaving);
  const blockers = load.edges.filter(([first, second, reason]) => leavingSet.has(first) && reason !== 'customer visit');
  const waits = load.edges.filter(([first, second, reason]) => leavingSet.has(second) && reason !== 'customer visit');
  const rows = blockers.slice(0, 8).map(([a, b, r]) => `<tr><td>${a}</td><td>before</td><td>${b}</td><td>${REASONS[r]}</td></tr>`).join('');
  return `<div class="panel-block"><h3>Unloading at ${customer}</h3>
    <p class="small">Cardboard boxes leaving: ${leaving.join(', ')}</p>
    <p class="small">Physical prerequisites (other cardboard boxes that must leave first): <b>${waits.length ? waits.length + ', all already removed' : 'none'}</b>.</p>
    ${rows ? `<table class="mini"><thead><tr><th>cardboard box</th><th></th><th>blocks</th><th>reason</th></tr></thead><tbody>${rows}</tbody></table>
    ${blockers.length > 8 ? `<p class="tiny">+ ${blockers.length - 8} more relations.</p>` : ''}` : ''}</div>`;
}

function edgeSummaryHtml(load) {
  const count = (r) => load.edges.filter((e) => e[2] === r).length;
  return `<div class="panel-block"><h3>Unloading precedence graph (Eq. 3.18–3.21)</h3><dl class="kv">
    <dt>Visit sequence</dt><dd>${count('customer visit')} relations</dd>
    <dt>Door +X (y,z overlap)</dt><dd>${count('door +X')} relations</dd>
    <dt>Top first (x,y overlap)</dt><dd>${count('upper first')} relations</dd>
    <dt>Cycles</dt><dd>${load.unloading.length === load.placements.length ? 'none → LIFO feasible' : 'present → fails'}</dd></dl>
    <p class="tiny">Unloading sequence = topological sort of this graph, ties broken by smallest ID.</p></div>`;
}
