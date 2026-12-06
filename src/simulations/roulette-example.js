// 8.2.3 Roulette wheel worked example over iterations 0, 1, 2 (Bab III, Pers. 3.32, 3.36, Tabel 3.6).
// Iteration 0: every weight is 1. Each iteration's pair gets a score ψ_t (Tabel 3.6, selectable) and the weights of the
// next iteration follow Pers. 3.36. Defaults reproduce the thesis example: t = 0 → Cost-based Worst Removal + Regret-3
// Insertion with ψ₀ = 5, so t = 1 has weights 1 : 1,8 : 1 and (ξ⁻ = 0,6, ξ⁺ = 0,8) picks Cost-based Worst Removal +
// Random-order Cheapest Insertion. ψ₁ = 3, ψ₂ = 0 and the t = 2 draws are illustrative. Each ξ can be dragged.
// Every tab shows how its score gives the weights of the next iteration (Pers. 3.36).

import { DESTROY, REPAIR, adapt } from '../engine/alns.js';
import { renderMath } from '../deck/markup.js';
import { rouletteSvg } from '../widgets/roulette.js';
import { fixed, percent } from './format.js';

export const COLORS = ['#7f9bb5', '#c3a072', '#87a08a']; // operator j = 1, 2, 3 in both groups
const ITERATIONS = 3;
const DEFAULT_DRAWS = [{ destroy: 0.6, repair: 0.5 }, { destroy: 0.6, repair: 0.8 }, { destroy: 0.85, repair: 0.2 }];
const DEFAULT_SCORES = [5, 3, 0]; // ψ₀ (thesis example), ψ₁ and ψ₂ (illustrative)
const SCORE_TEXT = { 5: 'improves the best solution', 3: 'improves the current solution', 1: 'accepted, not cheaper', 0: 'rejected or failed' };

const GROUPS = [
  { key: 'destroy', title: 'Destroy — customer removal', names: DESTROY },
  { key: 'repair', title: 'Repair — customer reinsertion', names: REPAIR },
];

const num = (v) => v.toLocaleString('en-US', { maximumFractionDigits: 2 });

/** Index j with B_{j-1} ≤ ξ < B_j. */
function pick(probabilities, draw) {
  let cum = 0;
  for (let j = 0; j < probabilities.length; j++) {
    cum += probabilities[j];
    if (draw < cum || j === probabilities.length - 1) return j;
  }
  return probabilities.length - 1;
}

export function mountRouletteExample(root) {
  const state = { t: 0, draws: DEFAULT_DRAWS.map((d) => ({ ...d })), scores: [...DEFAULT_SCORES] };

  root.innerHTML = `<div class="rw">
    <p class="rw-lead">Selects one Destroy operator and one Repair operator at the start of each iteration, based on probabilities
      determined by each operator's weight.</p>
    <ol class="rw-steps">
      <li><b>Weight initialization</b><span>The initial weight of every operator is set to 1.</span></li>
      <li><b>Compute probabilities</b><span>Each operator's weight is divided by the total weight of its group.</span></li>
      <li><b>Determine intervals</b><span>Probabilities are summed cumulatively from 0 to 1.</span></li>
      <li><b>Select operator</b><span>The random number determines the interval and the selected operator.</span></li>
    </ol>
    <div class="rw-example">
      <div class="rw-example__head">
        <p class="label label--accent">Operator selection</p>
        <div class="rw-tabs" role="tablist">
          ${Array.from({ length: ITERATIONS }, (_, t) => `<button type="button" data-t="${t}">Iteration ${t}</button>`).join('')}
        </div>
      </div>
      <p class="rw-weights"></p>
      <div class="rw-cards">${GROUPS.map((g) => `<section class="rw-card" data-group="${g.key}">
        <p class="label label--accent">${g.title}</p>
        <div class="rw-card__body"><div class="rw-card__wheel"></div><div class="rw-card__table"></div></div>
        <div class="rw-card__foot">
          <label class="rw-draw"><span>Random number (ξ)</span>
            <input type="range" min="0" max="0.999" step="0.001" name="${g.key}"><b class="mono"></b></label>
          <div class="rw-pick"><span>Selected operator</span><b></b></div>
        </div></section>`).join('')}</div>
      <div class="rw-pair">
        <div class="rw-pair__row"><span class="label label--accent">Operator pair for this iteration</span><b></b>
          <label class="rw-score">Iteration result score <span class="rw-score__sym"></span>
            <select name="score">${[5, 3, 1, 0].map((v) => `<option value="${v}">${v} · ${SCORE_TEXT[v]}</option>`).join('')}</select></label></div>
        <div class="rw-next"></div></div>
    </div>
  </div>`;
  renderMath(root);

  const probabilities = (w) => { const total = w.reduce((s, v) => s + v, 0); return w.map((v) => v / total); };
  /** Weights at iteration t: start at 1, then Pers. 3.36 with the pair picked and the score given at each earlier iteration. */
  const weightsAt = (t) => {
    let w = { destroy: [1, 1, 1], repair: [1, 1, 1] };
    for (let k = 0; k < t; k++) {
      const next = {};
      for (const g of GROUPS) next[g.key] = adapt(w[g.key], pick(probabilities(w[g.key]), state.draws[k][g.key]), state.scores[k]);
      w = next;
    }
    return w;
  };

  const render = () => {
    const weights = weightsAt(state.t);
    const chosen = {};
    for (const g of GROUPS) {
      const w = weights[g.key];
      const p = probabilities(w);
      const draw = state.draws[state.t][g.key];
      const sel = pick(p, draw);
      chosen[g.key] = g.names[sel];
      const card = root.querySelector(`[data-group="${g.key}"]`);
      card.querySelector('.rw-card__wheel').innerHTML = rouletteSvg({
        names: g.names, probabilities: p, draw, selected: sel, colors: COLORS, size: 176, format: (v) => percent(v),
      }) + '<p class="rw-total">Total probability = 100%</p>';
      let cum = 0;
      card.querySelector('.rw-card__table').innerHTML = `<table class="rw-table"><thead><tr><th>Operator</th>
        <th class="num">Weight</th><th class="num">Probability</th><th>Interval</th></tr></thead><tbody>${g.names.map((name, j) => {
        const lo = cum;
        cum += p[j];
        return `<tr class="${j === sel ? 'is-selected' : ''}"><td><i style="background:${COLORS[j]}"></i>${name}</td>
          <td class="num">${num(w[j])}</td><td class="num">${percent(p[j])}</td>
          <td class="mono">[${fixed(lo, 3)}, ${fixed(j === 2 ? 1 : cum, 3)})</td></tr>`;
      }).join('')}</tbody></table>`;
      const input = card.querySelector('input');
      input.value = String(draw);
      card.querySelector('.rw-draw b').textContent = fixed(draw, 3);
      card.querySelector('.rw-pick b').textContent = g.names[sel];
    }
    const d = weights.destroy; const r = weights.repair;
    const sum = (w) => w.reduce((s, v) => s + v, 0);
    const sameTotal = Math.abs(sum(d) - sum(r)) < 1e-9;
    root.querySelector('.rw-weights').innerHTML = state.t === 0
      ? 'Operator weights: 1 : 1 : 1<br>Total weight: 3'
      : `Destroy weights: ${d.map(num).join(' : ')}<br>Repair: ${r.map(num).join(' : ')}<br>${sameTotal
        ? `Total weight per group: ${num(sum(d))}` : `Total weight: Destroy ${num(sum(d))} · Repair ${num(sum(r))}`}`;
    root.querySelector('.rw-pair b').innerHTML = `${chosen.destroy} <span>+</span> ${chosen.repair}`;
    const score = root.querySelector('.rw-score');
    const sub = (n) => String(n).replace(/\d/g, (c) => '₀₁₂₃₄₅₆₇₈₉'[c]);
    const psi = state.scores[state.t];
    score.querySelector('.rw-score__sym').textContent = `ψ${sub(state.t)} =`;
    score.querySelector('select').value = String(psi);
    // Pers. 3.36 for the two operators of this iteration; the other operators keep their weight.
    const next = GROUPS.map((g) => {
      const w = weights[g.key];
      const j = pick(probabilities(w), state.draws[state.t][g.key]);
      const after = adapt(w, j, psi);
      return `<span><em>${g.key === 'destroy' ? 'Destroy' : 'Repair'}</em> ${g.names[j]}: 0.8 × ${num(w[j])} + 0.2 × ${psi}
        = <b>${num(after[j])}</b> <span class="nowrap">→ ${after.map(num).join(' : ')}</span></span>`;
    });
    root.querySelector('.rw-next').innerHTML = `<span class="rw-next__head">Iteration ${state.t + 1} weights
      <small>(Eq. 3.36, other operators unchanged)</small></span>${next.join('')}`;
    root.querySelectorAll('.rw-tabs button').forEach((b) => b.classList.toggle('is-on', Number(b.dataset.t) === state.t));
  };

  root.querySelector('.rw-tabs').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    state.t = Number(b.dataset.t);
    render();
  });
  root.querySelector('.rw-score select').addEventListener('change', (e) => {
    state.scores[state.t] = Number(e.target.value);
    render();
  });
  root.querySelector('.rw-cards').addEventListener('input', (e) => {
    if (e.target.type !== 'range') return;
    state.draws[state.t][e.target.name] = Number(e.target.value);
    render();
  });
  render();
}
