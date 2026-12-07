// 9 Rancangan Pengujian dan Evaluasi — Bab III §3.4 (Evaluasi, Metrik Evaluasi, Skenario Pengujian) and the instance
// split of §3.2, following the protocol revision draft of 7 Dec 2026 (Susunan A + Opsi 2, ep-alns protocol.py).
// Three slides, in the order they are presented:
//   1. why and how: three comparison purposes, the test flow, what is kept equal, the independent check;
//   2. preliminary test: choosing (H, L) on 15 preliminary instances (indices 001–005 per size);
//   3. final evaluation: Layer 0 packing on 135 instances, routing without vs with Stage 1 on 45 instances.
import { eq, m } from '../src/deck/markup.js';

const flowBox = (tag, title, text, kind = '') => `<div class="tp-flow__box ${kind}"><span>${tag}</span><b>${title}</b><small>${text}</small></div>`;

const CHECKS = [
  'Packing completeness', 'Product arrangement in cardboard boxes', 'Service and fleet', 'Routes and the T<sub>k</sub> distance limit',
  'Weight and refrigeration', 'Arrangement of cardboard boxes in vehicles', 'LIFO unloading', 'Cost recomputation',
];

const KEPT = ['Customers and orders', 'Product and cardboard catalogs', 'Fleet inventory and T<sub>k</sub> limits', 'Distance matrix',
  'Cost components', 'ALNS operators', 'H budget and L limit', 'Seed list'];

// Rows of the planned comparison table; the hint names the basis of each metric (Metrik Evaluasi, Skenario Pengujian).
const RESULT_ROWS = [
  ['Number of cardboard boxes (units)', 'cardboard boxes in the profile'],
  ['Total outer cardboard volume (liters)', m`\sum_{b\in\mathcal B}\bar L_b\bar W_b\bar H_b`],
  ['Cardboard volume utilization, PVK (%)', 'product volume ÷ inner cardboard volume'],
  ['Vehicle types and number', 'vehicles used'],
  ['Cargo space utilization, PRM (%)', 'outer cardboard volume ÷ cargo space of the vehicles used'],
  ['Total distance of all routes (km)', m`\sum_{k\in K_{\mathrm{pakai}}}D(R_k)`],
  ['Total vehicle fixed cost (Rp)', m`\sum_{k\in K_{\mathrm{pakai}}}c_{k1}`],
  ['Total variable travel cost (Rp)', m`\sum_{k\in K_{\mathrm{pakai}}}c_{k2}D(R_k)`],
  ['<b>Total distribution cost (Rp)</b>', m`F(X^\star)`, true],
  ['Feasibility rate, TK (%)', 'feasible runs ÷ planned runs'],
  ['Computation time (seconds)', m`\Delta t_a=t_a^{\mathrm{akhir}}-t_a^{\mathrm{awal}}`],
];

export default {
  number: '9',
  title: 'Testing and Evaluation Design',
  slides: [
    {
      subtitle: 'testing objectives and flow',
      body: `<div class="tp tp--spread">
        <p class="rwm-lead">The tests compare EP–ALNS <b>without</b> and <b>with</b> Stage 1 optimization on the same customer
          orders.</p>
        <div class="tp-goals">
          <div><span>1</span><b>Across configurations</b><p>Which packing setting produces the best distribution plan
            on the same instance.</p><em>20 packing configurations, 12 in routing</em></div>
          <div><span>2</span><b>Against the reference cardboard profile</b><p>The change in results when the reference packing is replaced by
            the packing under test.</p><em>relative cost difference SR</em></div>
          <div><span>3</span><b>Initial and final solutions</b><p>The cost improvement obtained during the ALNS search on
            a single fixed cardboard profile.</p><em>cost improvement PB</em></div>
        </div>
        <div class="tp-flow">
          ${flowBox('Data', '210 instances', '75 preliminary + 135 final evaluation; 25, 50, 75 customers')}
          <i></i>${flowBox('Phase A', 'Preliminary test', '15 instances → one (H, L) pair')}
          <i></i>${flowBox('Phase B', 'Final evaluation', 'packing 135 instances · routing 45 instances · seeds 0–4', 'is-key')}
          <i></i>${flowBox('Check', 'Independent checker', 'X₀ and X⋆ recomputed')}
          <i></i>${flowBox('Results', 'Metrics and comparisons', 'cost, PVK, PRM, TK, time', 'is-soft')}
        </div>
        <div class="tp-bottom">
          <section><p class="label label--accent">Held constant in every comparison</p>
            <ul class="tp-kept">${KEPT.map((k) => `<li>${k}</li>`).join('')}</ul>
            <p class="tp-note">Packing and the construction of X₀ involve no random numbers, so running them once per instance and configuration is sufficient.
              Only the ALNS search is repeated with five seeds. Tests run on five parallel worker processes; the time of each
              stage is measured with a monotonic clock inside the process.</p></section>
          <section><p class="label label--accent">Independent check of X₀ and X⋆</p>
            <ol class="tp-checks">${CHECKS.map((c) => `<li>${c}</li>`).join('')}</ol>
            <p class="tp-note">The checker reads the routes and the position and orientation of every product and cardboard box.
              It then recomputes all constraints and costs without using the search results (Krebs et al., 2023).</p></section>
        </div>
      </div>`,
    },
    {
      subtitle: 'preliminary test: selecting H and L',
      body: `<div class="tp tp--spread">
        <p class="rwm-lead"><b>H</b> = maximum number of ALNS iterations.<br>
          <b>L</b> = limit on consecutive iterations without a decrease in the cost of the best solution.<br>
          The search stops when either is reached. One (H, L) pair is selected here and then kept fixed
          in the final evaluation.</p>
        <div class="tp-two">
          <section>
            <p class="label label--accent">1 · Candidate parameters</p>
            <table class="tp-table tp-table--grid"><thead><tr><th>Candidate H</th><th>L, ζ = 0.1</th><th>L, ζ = 0.2</th><th>L, ζ = 0.4</th></tr></thead>
              <tbody>${[[250, 25, 50, 100], [500, 50, 100, 200], ['1,000', 100, 200, 400]]
                .map((r) => `<tr>${r.map((v, i) => (i ? `<td>${v}</td>` : `<th>${v}</th>`)).join('')}</tr>`).join('')}</tbody></table>
            <p class="tp-note">${m`L=\lceil\zeta H\rceil`} → 3 × 3 = <b>9 candidate pairs</b>.<br>
              Example (500, 100): at most 500
              iterations, stopping early after 100 iterations without improvement.</p>
            <p class="label label--accent">2 · Procedure</p>
            <ul class="tp-list">
              <li><b>15 preliminary instances</b> (indices 001–005 for 25, 50, and 75 customers), separate from the 135 final-evaluation instances.</li>
              <li>Four μ settings at η = 0.7, seeds 0–2.</li>
              <li>Each H is run for H iterations. All three candidate L values are read from <b>one and the same run history</b>.</li>
              <li>${m`15\times4\times3\times3`} = <b>540 ALNS runs</b> → 1,620 candidate records.</li>
            </ul>
          </section>
          <section>
            <p class="label label--accent">3 · Selection rule</p>
            <div class="tp-steps">
              <div><span>a</span><div><b>Cost gap relative to the best candidate</b>
                ${eq`g_j(\theta)=\frac{F_j(\theta)-F_j^{\mathrm{ref}}}{F_j^{\mathrm{ref}}}\times100\%`}
                <small>θ = (H, L).<br>${m`F_j^{\mathrm{ref}}`} = the lowest cost among the 9 candidates for the same combination j of instance,
                  configuration, and seed.</small></div></div>
              <div><span>b</span><div><b>Quality is measured at the worst instance size</b>
                ${eq`Q(\theta)=\max_{n\in\{25,50,75\}} Q_n(\theta)\le 1\%`}
                <small>${m`Q_n`} = mean ${m`g_j`} at size n.<br>Small instances do not mask large instances.</small></div></div>
              <div><span>c</span><div><b>Among those that pass, choose the fastest</b>
                <small>Mean search time per size, equally weighted. If tied: smaller H, then smaller L.</small></div></div>
              <div><span>d</span><div><b>If none passes the 1% threshold</b>
                <small>Choose the smallest Q, then time, H, and L. Failure to meet the 1% threshold is reported.</small></div></div>
            </div>
            <p class="tp-note">The 1% threshold is a parameter-selection tolerance, not a claim of closeness to the global optimum.
              Only pairs with a feasible X₀ and complete records are compared; failures are not assigned a cost of zero.</p>
          </section>
        </div>
      </div>`,
    },
    {
      subtitle: 'final evaluation',
      body: `<div class="tp">
        <div class="tp-final">
          <section class="tp-final__left">
            <p class="tp-note"><b>Layer 0, packing only:</b> 20 configurations + ${m`P^{\mathrm{acuan}}`} on all 135 final
              instances, without ALNS, for PVK and the packing measures.</p>
            <p class="label label--accent">Routing layer: two groups on the same 45 instances</p>
            <div class="tp-groups">
              <div><b>Without Stage 1 optimization</b>
                <p>Reference cardboard profile ${m`P^{\mathrm{acuan}}`}: EP–FF wall (z, x, y), without η recursion, generated once per instance.</p>
                <p>Used with four loading settings μ.</p>
                <em>45 × 4 = 180 pairs · 900 replications</em></div>
              <div class="is-key"><b>With Stage 1 optimization</b>
                <p>EP packs the products according to ${m`\gamma=(\mu,\eta)`}: μ ∈ {FF-wall, FF-layer, FF-column, BF}, η ∈ {0.5, 0.7, 0.9}.</p>
                <p>12 configurations, each with its profile ${m`\widehat P_\gamma`}.</p>
                <em>45 × 12 = 540 pairs · 2,700 replications</em></div>
            </div>
            <p class="tp-total">45 instances (indices 001–015: 15 × 25, 15 × 50, 15 × 75 customers). In total, <b>720 pairs</b> and <b>3,600 ALNS replications</b> (5 seeds per pair).</p>
            <p class="label label--accent">Primary comparison measure</p>
            ${eq`\mathrm{SR}_{v,\gamma,\sigma}=\frac{F(X^{\star,\mathrm{acuan}}_{v,\mu,\sigma})-F(X^{\star}_{v,\gamma,\sigma})}{F(X^{\star,\mathrm{acuan}}_{v,\mu,\sigma})}\times100\%`}
            <p class="tp-note">Paired on the same instance v, setting μ, and seed σ. <b>SR &gt; 0</b>: the cost with Stage 1
              is lower. The <b>median</b> SR per instance is the primary basis; the mean is supplementary.</p>
            <p class="label label--accent">Additional comparisons</p>
            <ul class="tp-list">
              <li>FF-wall, FF-layer, and FF-column at the same η; BF versus FF-wall at the same η; η variation at the same μ (cost at three η values, PVK at five values in Layer 0).</li>
              <li>The profile with the highest PVK versus the profile with the lowest median final cost.</li>
              <li>${m`\mathrm{PB}=\frac{F(X_0)-F(X^\star)}{F(X_0)}\times100\%`}: improvement during ALNS on the same profile.</li>
            </ul>
          </section>
          <section class="tp-final__right">
            <p class="label label--accent">Planned presentation of results</p>
            <table class="tp-table tp-results"><thead><tr><th>Evaluation metric</th><th>Without Stage 1 optimization</th>
              <th>With Stage 1 optimization</th></tr></thead>
              <tbody>${RESULT_ROWS.map(([label, hint, strong]) => `<tr class="${strong ? 'is-key' : ''}"><td>${label}
                <small>${hint}</small></td><td>…</td><td>…</td></tr>`).join('')}</tbody></table>
          </section>
        </div>
      </div>`,
    },
  ],
};
