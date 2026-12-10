// 8.2 ALNS — purpose, one iteration, main parameters and stopping criteria (Bab III §3.3.4, Gambar 3.5).

const CHECK = `<svg class="alns-ico" viewBox="0 0 24 24" aria-hidden="true">
  <circle cx="12" cy="12" r="9.5"/><path d="M7.8 12.3l2.8 2.8 5.6-5.8"/></svg>`;
const INFO = `<svg class="alns-ico alns-ico--info" viewBox="0 0 24 24" aria-hidden="true">
  <circle cx="12" cy="12" r="9.5"/><path d="M12 11v6"/><circle cx="12" cy="7.6" r="0.6"/></svg>`;

// ρ_t (Eq. 3.33, proposal p. 49): drawn 1–10% each iteration × number of customers, rounded, at least 1.
// Shown under step 2, where customers are removed. Styles are inline so the slide does not depend on a stylesheet update.
const RHO_BOX = 'display:block;margin-top:5px;padding:4px 10px;border-left:2px solid var(--accent);'
  + 'font-size:14px;line-height:1.5;color:var(--ink-2)';
const RHO_CHIP = 'display:inline-block;padding:0 7px;margin-right:6px;border:1px solid var(--rule-strong);'
  + 'border-radius:3px;background:#fbfaf6;white-space:nowrap;color:var(--ink)';
const W = (t) => `<strong style="font-size:inherit;font-weight:600;color:var(--ink);display:inline">${t}</strong>`;
const RHO = `<span style="${RHO_BOX}">Removed = ρ<sub>t</sub> × number of customers, rounded, at least 1:<br>${
  [['25', '1–3'], ['50', '1–5'], ['75', '1–8']].map(([n, r]) => `<span style="${RHO_CHIP}">${n} customers → ${W(r)}</span>`).join('')}</span>`;

const STEPS = [
  ['Operator selection', 'Selects one Destroy operator and one Repair operator using the Roulette Wheel.'],
  ['Candidate solution construction', 'Removes a number of customers from the routes and then reinserts them.', true],
  ['Feasibility check', 'Checks route feasibility and the load arrangement on the changed routes using EP.'],
  ['Solution evaluation and acceptance', 'Computes the total cost and decides whether the candidate is accepted or rejected.'],
  ['Operator weight adjustment', 'Updates the weights according to operator performance for the next iteration.'],
];

const PARAMS = [
  ['Maximum number of iterations H', 'Chosen from {250, 500, 1,000} in the preliminary test'],
  ['Limit on iterations without improvement L', 'L = ⌈ζH⌉, ζ ∈ {0.1, 0.2, 0.4}'],
  ['Customer removal rate ρ<sub>t</sub>', 'Drawn at random, 1–10% per iteration'],
  ['Retention of previous weight β', '80%'],
  ['Random seed', '0–4 (preliminary and final evaluation)'],
];

const box = (title, text, kind = '') => `<div class="alns-flow__box ${kind}"><b>${title}</b><span>${text}</span></div>`;

export default {
  number: '8.2',
  title: 'Adaptive Large Neighborhood Search (ALNS)',
  slides: [{
    crumbs: 'Research Method  ·  Stage 2',
    body: `<div class="alns">
      <section class="alns-goal">
        <p class="label label--accent">Purpose</p>
        <p class="alns-goal__text">To iteratively improve vehicle selection and customer visit sequences in order to obtain
          the lowest-cost feasible distribution plan found.</p>
        <div class="alns-flow">
          ${box('Initial solution', 'Feasible vehicles, routes,<br>and load arrangement')}
          <i class="alns-flow__arrow"></i>
          ${box('ALNS', 'Iterative solution improvement', 'is-key')}
          <i class="alns-flow__arrow"></i>
          ${box('Best solution', 'Lowest-cost feasible<br>distribution plan found', 'is-soft')}
        </div>
      </section>

      <section class="alns-main">
        <div>
          <p class="label label--accent">Steps in one iteration</p>
          <ol class="alns-steps">
            ${STEPS.map(([t, d, rho]) => `<li><b>${t}</b><span>${d}${rho ? RHO : ''}</span></li>`).join('')}
          </ol>
        </div>
        <div>
          <p class="label label--accent">Main parameters</p>
          <table class="table table--compact alns-params">
            <thead><tr><th>Parameter</th><th>Value</th></tr></thead>
            <tbody>${PARAMS.map(([p, v]) => `<tr><td>${p}</td><td>${v}</td></tr>`).join('')}</tbody>
          </table>
          <div class="alns-stop">
            <p class="label label--accent">Stopping criteria</p>
            <p class="alns-stop__item">${CHECK}<span>The maximum number of iterations is reached.</span></p>
            <p class="alns-stop__or">or</p>
            <p class="alns-stop__item">${CHECK}<span>No improvement in the best solution is found within the specified iteration limit.</span></p>
          </div>
        </div>
      </section>

      <section class="alns-note">${INFO}
        <div><b>Rules during ALNS optimization</b>
          <span>The cardboard profile from Stage 1 is kept unchanged. Every route change is rechecked to ensure
            three-dimensional loading feasibility and LIFO compliance.</span></div>
      </section>
    </div>`,
  }],
};
