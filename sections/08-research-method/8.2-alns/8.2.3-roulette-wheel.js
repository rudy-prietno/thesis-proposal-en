// 8.2.3 Roulette Wheel — Pers. 3.32, Tabel "Contoh pemilihan operator" (Bab III).
// Slide 1: the mechanism, step by step, on the Destroy group at t = 0 (all weights 1, ξ⁻ = 0,6).
// Slide 2: score categories (Tabel 3.6) and the weight update (Pers. 3.36) that give the t = 1 weights 1 : 1,8 : 1.
// Slide 3: interactive worked example for both groups at t = 0 and t = 1.
import { eq, m } from '../../../src/deck/markup.js';
import { DESTROY, REPAIR } from '../../../src/engine/alns.js';
import { mountRouletteExample, COLORS } from '../../../src/simulations/roulette-example.js';

const dot = (j) => `<i class="rwm-dot" style="background:${COLORS[j]}"></i>`;
const group = (title, names) => `<div class="rwm-group"><b>${title}</b>
  <ul>${names.map((n, j) => `<li>${dot(j)}${n}</li>`).join('')}</ul></div>`;

const FORMULAS = [
  ['Weight initialization', String.raw`w_{o,0}=1`, 'Assigns the same initial weight to all operators.'],
  ['Probability', String.raw`p_{j,t}^{g}=\frac{w_{o_j^{g},t}}{\sum_{\ell=1}^{3}w_{o_\ell^{g},t}}`,
    'Computes the selection probability of each operator within its group.'],
  ['Cumulative interval', String.raw`B_{j,t}^{g}=\sum_{\ell=1}^{j}p_{\ell,t}^{g}`, 'Determines the bounds of the selection interval of each operator.'],
  ['Operator selection', String.raw`B_{j-1,t}^{g}\le\xi_t^{g}<B_{j,t}^{g}`,
    'Selects the operator whose interval contains the random number.'],
];

const OPS = ['O1', 'O2', 'O3'];
const strip = (selected = -1) => `<div><div class="rwm-strip">${OPS.map((o, j) =>
  `<span class="${j === selected ? 'is-on' : ''}" style="background:${COLORS[j]}">${o}</span>`).join('')}</div>
  <div class="rwm-ticks"><span>0</span><span>1/3</span><span>2/3</span><span>1</span></div></div>`;

const MECHANISM = [
  ['Weight initialization', `<div class="rwm-cols">${OPS.map((o, j) =>
    `<div><b>1</b><i style="background:${COLORS[j]}"></i><span>${o}</span></div>`).join('')}</div>`,
    ['w₁ = w₂ = w₃ = 1', 'Σw = 1 + 1 + 1'], 'Total weight = 3'],
  ['Compute probabilities', `<div class="rwm-rows">${OPS.map((o, j) =>
    `<span>${o}</span><i style="background:${COLORS[j]}"></i><b>33.33%</b>`).join('')}</div>`,
    ['p₁ = p₂ = p₃ = 1/3', '1 ÷ (1 + 1 + 1)'], '33.33% per operator'],
  ['Determine intervals', strip(), ['B₁ = 1/3', 'B₂ = 1/3 + 1/3 = 2/3', 'B₃ = 2/3 + 1/3 = 1'], ''],
  ['Select operator', `<div class="rwm-pick"><em style="left:60%">ξ = 0.6</em>${strip(1)}</div>`,
    ['B₁ ≤ ξ < B₂', '1/3 ≤ 0.6 < 2/3'], 'Operator 2 is selected'],
];

// Tabel 3.6 in short form, and the t = 0 → t = 1 example (pair scores ψ₀ = 5, Pers. 3.36).
const SCORES = [
  [5, 'Improves the best solution found.'],
  [3, 'Improves the current solution but not the best solution.'],
  [1, 'Accepted even though its cost is equal to or higher than that of the current solution.'],
  [0, 'The candidate solution is rejected or could not be constructed.'],
];
const W1 = [1, 1.8, 1];
const P1 = W1.map((w) => w / 3.8);
const pct2 = (v) => `${(v * 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`;
const dec = (v) => v.toLocaleString('en-US', { maximumFractionDigits: 1 });
const bar = (share, j) => `<span class="rwp-bar"><i style="width:${share * 100}%;background:${COLORS[j]}"></i></span>`;

export default {
  number: '8.2.3',
  title: 'Roulette Wheel',
  slides: [
    {
      subtitle: 'operator selection mechanism',
      body: `<div class="rwm">
        <p class="rwm-lead">Selects one Destroy operator and one Repair operator at the start of each iteration, based on
          probabilities determined by each operator's weight.</p>
        <div class="rwm-groups">
          ${group('Destroy — Customer removal', DESTROY)}
          ${group('Repair — Customer reinsertion', REPAIR)}
        </div>

        <section class="rwm-sec">
          <p class="label label--accent">Operator selection mechanism</p>
          <div class="rwm-formulas">${FORMULAS.map(([t, f, d], i) => `<div>
            <b>0${i + 1}. ${t}</b><div class="rwm-eq">${eq`${f}`}</div><p>${d}</p></div>`).join('')}
            <ul class="rwm-notation"><li class="rwm-notation__head">Notation:</li>
              <li>w = operator weight</li><li>p = probability</li><li>B = cumulative bound</li><li>ξ = random number</li>
              <li>t = iteration</li><li>j = operator index</li><li>g = Destroy or Repair group.</li></ul></div>
        </section>

        <section class="rwm-sec rwm-sec--fill">
          <p class="rwm-sec__note">Destroy group example · Initial iteration (t = 0)</p>
          <div class="rwm-four rwm-cards">${MECHANISM.map(([t, art, lines, result], i) => `<div class="rwm-card">
            <span class="rwm-card__num">0${i + 1}</span><b class="rwm-card__title">${t}</b>
            <div class="rwm-card__art">${art}</div>
            <div class="rwm-card__calc">${lines.map((l) => `<span>${l}</span>`).join('')}
              ${result ? `<strong class="${i === 3 ? 'is-pass' : ''}">${result}</strong>` : ''}</div></div>`).join('')}</div>
        </section>

        <div class="rwm-result">
          <div class="rwm-result__box"><span class="label label--accent">Selection result</span><b>${DESTROY[1]}</b></div>
          <p>The same mechanism is applied separately to select the Repair operator.</p>
        </div>
      </div>`,
    },
    {
      subtitle: 'changes in operator selection probabilities',
      body: `<div class="rwp">
        <p class="rwm-lead">Operator selection probabilities for the next iteration are adjusted based on the operators'
          evaluation results in the previous iteration.</p>
        <div class="rwp-top">
          <section>
            <p class="label label--accent">Scoring — Table 3.6</p>
            <table class="rwp-scores"><thead><tr><th>Score</th><th>Candidate solution evaluation result</th></tr></thead>
              <tbody>${SCORES.map(([psi, text]) => `<tr><td>${psi}</td><td>${text}</td></tr>`).join('')}</tbody></table>
            <p class="rwp-note">The Destroy and Repair operators used receive the same score.</p>
          </section>
          <section>
            <p class="label label--accent">Weight update formulation — Equation (3.36)</p>
            <div class="rwp-eq">${eq`w_{o,t+1}=\begin{cases}\beta\,w_{o,t}+(1-\beta)\,\psi_t, & o\in\{d_t,r_t\}\\ w_{o,t}, & \text{other operators}\end{cases}`}
              <div class="rwp-beta">${m`\beta=0.8`}</div></div>
            <div class="rwp-split"><span style="flex:8">80%</span><span style="flex:2">20%</span></div>
            <div class="rwp-split__legend"><span style="flex:8">Previous weight</span><span style="flex:2">Latest score</span></div>
            <p class="rwp-note">Only the two operators used are updated. The other operators keep their
              previous weights.</p>
          </section>
        </div>

        <section class="rwm-sec rwp-example">
          <p class="label label--accent">Worked example — from iteration 0 to iteration 1</p>
          <div class="rwp-cards">
            <div class="rwp-card"><span class="rwm-card__num">01</span><b>Iteration 0 result</b>
              <div class="rwp-card__body"><span class="rwp-muted">Selected operator</span>
                <strong>${DESTROY[1]}</strong>
                <span>The candidate solution improves the best solution.</span>
                <div class="rwp-math">${eq`\psi_0=5`}</div></div></div>
            <div class="rwp-card"><span class="rwm-card__num">02</span><b>Weight update</b>
              <div class="rwp-card__body"><span class="rwp-muted">Initial weight = 1</span>
                <div class="rwp-math">${eq`\begin{aligned}w_{o,1}&=0.8(1)+0.2(5)\\&=0.8+1\\&=1.8\end{aligned}`}</div>
                <span>The selected operator receives a new weight of 1.8.</span></div></div>
            <div class="rwp-card"><span class="rwm-card__num">03</span><b>Iteration 1 weights</b>
              <div class="rwp-card__body"><span class="rwp-muted">Destroy group</span>
                ${DESTROY.map((n, j) => `<div class="rwp-row"><span>${n}</span><b>${dec(W1[j])}</b>${bar(W1[j] / 2, j)}</div>`).join('')}
                <div class="rwp-math">${eq`\textstyle\sum w=3.8`}</div></div></div>
            <div class="rwp-card"><span class="rwm-card__num">04</span><b>Iteration 1 probabilities</b>
              <div class="rwp-card__body"><span class="rwp-muted">Destroy group</span>
                ${DESTROY.map((n, j) => `<div class="rwp-row"><span>${n}</span><b>${dec(W1[j])}/3.8 = ${pct2(P1[j])}</b>${bar(P1[j], j)}</div>`).join('')}</div></div>
          </div>
          <div class="rwp-track"><span>Changes in weights and probabilities across iterations</span></div>
        </section>

        <div class="rwp-result">
          <div><span class="label label--accent">Destroy</span><b>${DESTROY[1]}</b>
            <p class="rwp-change">33.33% <span>→</span> <em>${pct2(P1[1])}</em></p></div>
        </div>
      </div>`,
    },
    {
      body: '',
      mount: (el) => mountRouletteExample(el),
    },
  ],
};
