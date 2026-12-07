// 8.2.1 Pembentukan solusi awal berbasis EP — Pers. 3.27–3.30.
import { eq } from '../../../../src/deck/markup.js';
import { mountConstructionSim } from '../../../../src/simulations/construction-sim.js';

const CHECK = `<svg class="alns-ico" viewBox="0 0 24 24" aria-hidden="true">
  <circle cx="12" cy="12" r="9.5"/><path d="M7.8 12.3l2.8 2.8 5.6-5.8"/></svg>`;

const STEPS = [
  ['Determine customer priority', 'Customers with the most limited vehicle options are processed first.'],
  ['Evaluate insertion options', 'Examines all vehicles and visit positions, including vehicles not yet in use.'],
  ['Check feasibility', 'Checks weight, refrigeration, and distance limits. EP then arranges all cardboard boxes and checks LIFO.'],
  ['Select the best insertion', 'Selects the feasible vehicle and visit position with the smallest increase in distribution cost.'],
  ['Handle insertion failure', 'If no feasible option is found, attempts to relocate one customer already served in the partial plan.'],
];

const PRIORITY = [
  ['Vehicle options', 'Fewest'],
  ['Total outer cardboard volume', 'Largest'],
  ['Round-trip distance', 'Shortest'],
  ['Customer ID', 'Smallest'],
];

const box = (title, text, kind = '') => `<div class="alns-flow__box ${kind}"><b>${title}</b><span>${text}</span></div>`;

export default {
  number: '8.2.1',
  title: 'EP-Based Initial Solution Construction',
  slides: [
    {
      body: `<div class="alns alns--dense">
        <section class="alns-goal">
          <p class="label label--accent">Purpose</p>
          <p class="alns-goal__text">To construct an initial distribution plan that covers vehicle assignment, customer visit
            sequence, and load arrangement and that satisfies all constraints of the study.</p>
          <div class="alns-flow">
            ${box('Input', 'Cardboard profile, fleet,<br>distances, and vehicle costs')}
            <i class="alns-flow__arrow"></i>
            ${box('Initial solution construction', 'Two insertion strategies + EP–LIFO', 'is-key')}
            <i class="alns-flow__arrow"></i>
            ${box('Initial solution X₀', 'Vehicles, routes,<br>load arrangement, and cost', 'is-soft')}
          </div>
        </section>

        <section class="alns-main x0-main">
          <div>
            <p class="label label--accent">Steps of initial solution construction</p>
            <ol class="alns-steps">
              ${STEPS.map(([t, d]) => `<li><b>${t}</b><span>${d}</span></li>`).join('')}
            </ol>
          </div>
          <div class="x0-side">
            <div>
              <p class="label label--accent">Customer priority order</p>
              <table class="x0-prio"><tbody>
                ${PRIORITY.map(([k, v], i) => `<tr><td>${i + 1}</td><td>${k}</td><td>${v}</td></tr>`).join('')}
              </tbody></table>
              <p class="x0-note">The next criterion is used when the values of the previous criterion are equal.</p>
            </div>
            <div class="x0-eqs">
              <div>
                <p class="label label--accent">Insertion selection criterion</p>
                ${eq`(k^*,s^*)=\operatorname*{arg\,min}_{(k,s)\in\mathcal I_c(X)}\,\bigl(\Delta F_{k,s,c},\Delta D_{k,s,c},k,s\bigr)`}
                <p class="x0-note">Selection priority: smallest added cost, smallest added distance, smallest vehicle
                  ID, then earliest visit position.</p>
              </div>
              <div>
                <p class="label label--accent">Total cost of the initial solution</p>
                ${eq`F(X_0)=\textstyle\sum_{k\in K_{\mathrm{pakai}}}\big(c_{k1}+c_{k2}D(R_k)\big)`}
                <p class="x0-note">The total fixed and travel costs of all vehicles used.</p>
              </div>
            </div>
          </div>
        </section>

        <section class="alns-note">${CHECK}
          <div><b>Two construction strategies and setting the initial solution</b>
            <span>The steps above are run twice: the <strong>first strategy</strong> uses the whole fleet, and the <strong>second strategy</strong>
              gives priority to vehicles with a larger cargo volume, so motorcycles are considered only when no larger vehicle
              is feasible. The complete plan with the lower total cost becomes X₀ (on a tie, the first strategy) and is then
              checked independently. If both strategies fail, ALNS is not run.</span></div>
        </section>
      </div>`,
    },
    {
      layout: 'sim',
      body: '',
      mount: (el, ctx) => mountConstructionSim(el, ctx),
    },
  ],
};
