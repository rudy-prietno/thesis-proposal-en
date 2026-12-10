// 9 Rancangan Pengujian dan Evaluasi — Bab III §3.4 (Evaluasi, Metrik Evaluasi, Skenario Pengujian) and the instance
// split of §3.2, following the two-group proposal draft of 9 Dec 2026 (pratinjau-proposal-usulan.pdf).
// Four slides, in the order they are presented:
//   1. why and how: three comparison purposes, the test flow, what is kept equal, the independent check;
//   2. preliminary test: choosing (H, L) on 15 preliminary instances, both groups, seeds 0–4;
//   3. final evaluation, two groups: same Stage 2, the role of μ, η and the EP–FF–wall reference profile;
//   4. final evaluation, comparison: SR, extra comparisons, planned results table.
import { eq, m } from '../src/deck/markup.js';

const flowBox = (tag, title, text, kind = '') => `<div class="tp-flow__box ${kind}"><span>${tag}</span><b>${title}</b><small>${text}</small></div>`;

const CHECKS = [
  'Packing completeness', 'Product arrangement in cardboard boxes', 'Service and fleet', 'Routes and the T<sub>k</sub> distance limit',
  'Weight and refrigeration', 'Arrangement of cardboard boxes in vehicles', 'LIFO unloading', 'Cost recomputation',
];

const KEPT = ['Customers and orders', 'Product and cardboard catalogs', 'Fleet inventory and T<sub>k</sub> limits', 'Distance matrix',
  'Cost components', 'ALNS operators', 'H budget and L limit', 'Seed list'];

// Rows of the planned comparison table; the hint names the basis of each metric (Metrik Evaluasi, Skenario Pengujian).
// Four main measures follow the proposal's metrics table (§3.4, Tabel 3.9); the remaining rows are supporting detail
// that explains where the cost comes from (proposal p. 59, 63).
const RESULT_GROUPS = [
  ['Main metrics (Table 3.9)', [
    ['<b>Total distribution cost (Rp)</b> and PB (%)', m`F(X^\star)`, true],
    ['Cardboard volume utilization, PVK (%)', 'product volume ÷ inner cardboard volume'],
    ['Cargo space utilization, PRM (%)', 'outer cardboard volume ÷ cargo space used'],
    ['Computation time (seconds)', m`\Delta t_a=t_a^{\mathrm{akhir}}-t_a^{\mathrm{awal}}`],
  ]],
  ['Supporting detail, to explain the cost', [
    ['Number of cardboard boxes (units)', 'cardboard boxes in the profile'],
    ['Total outer cardboard volume (liters)', m`\sum_{b\in\mathcal B}\bar L_b\bar W_b\bar H_b`],
    ['Vehicle types and number', 'vehicles used'],
    ['Total distance of all routes (km)', m`\sum_{k\in K_{\mathrm{pakai}}}D(R_k)`],
    ['Total vehicle fixed cost (Rp)', m`\sum_{k\in K_{\mathrm{pakai}}}c_{k1}`],
    ['Total variable travel cost (Rp)', m`\sum_{k\in K_{\mathrm{pakai}}}c_{k2}D(R_k)`],
  ]],
];
const GROUP_ROW = 'font-family:var(--sans);font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;'
  + 'color:var(--accent);padding-top:8px;padding-bottom:4px;background:transparent';

// Styles live with the diagram so the slide does not depend on a separate stylesheet update.
const GROUP_STYLE = `<style>
.tp-groups-fig svg { display: block; width: 100%; height: auto; overflow: visible; }
.tp-groups-fig .g-text { font-family: var(--sans); font-size: 17px; fill: var(--ink); }
.tp-groups-fig .g-text.is-strong { font-weight: 600; }
.tp-groups-fig .g-text.is-title { font-size: 19px; font-weight: 700; }
.tp-groups-fig .g-text.is-small { font-size: 14.5px; fill: var(--ink-2); }
.tp-groups-fig .g-sub { font-size: 12px; }
.tp-groups-fig .g-head { font-family: var(--sans); font-size: 16px; font-weight: 700; fill: var(--ink); }
.tp-groups-fig .g-head.is-key { fill: var(--accent); }
.tp-groups-fig .g-note { font-family: var(--sans); font-size: 13.5px; font-style: italic; fill: var(--ink-3); }
.tp-roles { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr) minmax(0, 1fr); gap: 28px; }
.tp-roles .label { margin-bottom: 6px; }
.tp-roles__table { font-size: 14.5px; }
.tp-roles__table th, .tp-roles__table td { vertical-align: top; padding: 5px 8px; }
.tp-roles__table tbody th { font-size: 18px; color: var(--accent); width: 34px; }
</style>`;

// Final evaluation, both groups: same Stage 2, different origin of the carton profile (Bab III §3.4.3).
const G_CARD = 'fill="#fbfaf6" stroke="#b9b3a6" stroke-width="1.2"';
const G_KEY = 'fill="#f3e1d6" stroke="#b8461b" stroke-width="1.2"';
const G_LINE = 'stroke="#5f5a50" stroke-width="1.6" fill="none"';
const gArrow = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${G_LINE} marker-end="url(#grp-arr)"/>`;
function gText(cx, cy, rows) {
  const top = cy - ((rows.length - 1) * 22) / 2 + 6;
  return rows.map((r, i) => {
    const [t, cls] = Array.isArray(r) ? r : [r, 'g-text'];
    return `<text x="${cx}" y="${top + i * 22}" text-anchor="middle" class="${cls}">${t}</text>`;
  }).join('');
}
const gBox = (x, y, w, h, rows, attrs = G_CARD) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" ${attrs}/>${gText(x + w / 2, y + h / 2, rows)}`;
const gIo = (x, y, w, h, rows, attrs = G_CARD) =>
  `<polygon points="${x + 16},${y} ${x + w},${y} ${x + w - 16},${y + h} ${x},${y + h}" ${attrs}/>${gText(x + w / 2, y + h / 2, rows)}`;
const sub = (base, s) => `${base}<tspan class="g-sub" dy="5">${s}</tspan>`;

const groupsDiagram = () => {
  const A = { y: 34, h: 86 }; const B = { y: 176, h: 86 };
  const ay = A.y + A.h / 2; const by = B.y + B.h / 2;
  return `${GROUP_STYLE}<figure class="figure tp-groups-fig"><svg viewBox="0 0 1424 272" role="img"
    aria-label="Two final-evaluation groups: the reference profile and the Stage 1 profile enter the same Stage 2">
    <defs><marker id="grp-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" orient="auto">
      <path d="M0,1 L10,5 L0,9 z" fill="#5f5a50"/></marker></defs>
    <text x="0" y="${A.y - 12}" class="g-head">Without Stage 1 optimization</text>
    <text x="0" y="${B.y - 12}" class="g-head is-key">With Stage 1 optimization</text>

    <rect x="-8" y="${A.y - 4}" width="566" height="${A.h + 8}" rx="4" fill="none" stroke="#82858c" stroke-width="1.2" stroke-dasharray="5 4"/>
    <text x="550" y="${A.y + A.h + 22}" text-anchor="end" class="g-note">input preparation, outside the methods under test</text>
    ${gIo(0, A.y, 200, A.h, ['Ordered products'])}
    ${gBox(250, A.y, 300, A.h, [['Reference profile preparation', 'g-text is-strong'], 'EP–FF–wall (z, x, y)', ['no recursion · once per instance', 'g-text is-small']], 'fill="#ebe8e0" stroke="#b9b3a6" stroke-width="1.2"')}
    ${gIo(600, A.y, 230, A.h, [['Ready cardboard profile', 'g-text is-strong'], sub('P', 'acuan'), ['1 profile per instance', 'g-text is-small']])}
    ${gArrow(200, ay, 248, ay)}${gArrow(550, ay, 598, ay)}

    ${gIo(0, B.y, 200, B.h, ['Ordered products'])}
    ${gBox(250, B.y, 300, B.h, [['Stage 1: EP packing', 'g-text is-strong'], 'γ = (μ, η): 4 μ × 3 η', ['12 configurations under test', 'g-text is-small']], G_KEY)}
    ${gIo(600, B.y, 230, B.h, [['Cardboard profile', 'g-text is-strong'], sub('P', 'γ'), ['12 profiles per instance', 'g-text is-small']], G_KEY)}
    ${gArrow(200, by, 248, by)}${gArrow(550, by, 598, by)}
    <polyline points="705,${by - 8} 709.5,${by - 12} 714,${by - 8}" stroke="#17191e" stroke-width="1.2" fill="none"/>

    ${gArrow(822, ay, 898, ay)}${gArrow(822, by, 898, by)}
    <text x="864" y="${ay - 10}" text-anchor="middle" class="g-note">× 4 μ</text>
    <text x="864" y="${by - 10}" text-anchor="middle" class="g-note">same μ</text>

    ${gBox(900, A.y, 290, B.y + B.h - A.y, [
      ['The same Stage 2', 'g-text is-title'],
      'Initial solution X₀ construction',
      'Cardboard loading with EP',
      ['μ ∈ {FF-wall, FF-layer, FF-column, BF}', 'g-text is-small'],
      'ALNS search, seeds 0–4',
      ['same H, L, operators, fleet, distances', 'g-text is-small'],
      ['carton contents and types unchanged', 'g-text is-small'],
    ])}
    ${gArrow(1190, ay, 1238, ay)}${gArrow(1190, by, 1238, by)}
    ${gBox(1240, A.y, 184, A.h, [['45 × 4 = 180', 'g-text is-strong'], 'pairs', ['900 replications', 'g-text is-small']])}
    ${gBox(1240, B.y, 184, B.h, [['45 × 12 = 540', 'g-text is-strong'], 'pairs', ['2,700 replications', 'g-text is-small']], G_KEY)}
  </svg></figure>`;
};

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
            on the same instance.</p><em>12 configurations γ = (μ, η) in packing and routing</em></div>
          <div><span>2</span><b>Against the reference cardboard profile</b><p>The change in results when the reference packing is replaced by
            the packing under test.</p><em>relative cost difference SR</em></div>
          <div><span>3</span><b>Initial and final solutions</b><p>The cost improvement obtained during the ALNS search on
            a single fixed cardboard profile.</p><em>cost improvement PB</em></div>
        </div>
        <div class="tp-flow">
          ${flowBox('Data', '210 instances', '75 preliminary + 135 final evaluation; 25, 50, 75 customers')}
          <i></i>${flowBox('Phase A', 'Preliminary test', '15 instances, both groups → one (H, L) pair')}
          <i></i>${flowBox('Phase B', 'Final evaluation', 'packing 135 instances · routing 45 instances · seeds 0–4', 'is-key')}
          <i></i>${flowBox('Check', 'Independent checker', 'X₀ and X⋆ recomputed')}
          <i></i>${flowBox('Results', 'Metrics and comparisons', 'cost, PB, PVK, PRM, time', 'is-soft')}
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
              <li><b>15 preliminary instances</b> (five for each size of 25, 50, and 75 customers), separate from the 135 final-evaluation instances.</li>
              <li><b>Both groups</b> with the final-evaluation settings: the reference profile at four μ, and 12 configurations (four μ × η ∈ {0.5, 0.7, 0.9}). Seeds 0–4.</li>
              <li>Each H is run for H iterations. All three candidate L values are read from <b>one and the same run history</b>.</li>
              <li>${m`15\times4\times5\times3`} = 900 (without Stage 1) + ${m`15\times12\times5\times3`} = 2,700 (with Stage 1)
                = <b>3,600 ALNS histories</b> → 10,800 candidate records.</li>
            </ul>
          </section>
          <section>
            <p class="label label--accent">3 · Selection rule</p>
            <div class="tp-steps">
              <div><span>a</span><div><b>Cost gap relative to the best candidate</b>
                ${eq`g_j(\theta)=\frac{F_j(\theta)-F_j^{\mathrm{ref}}}{F_j^{\mathrm{ref}}}\times100\%`}
                <small>θ = (H, L).<br>${m`F_j^{\mathrm{ref}}`} = the lowest cost among the 9 candidates for the same combination j of group,
                  instance, configuration, and seed.</small></div></div>
              <div><span>b</span><div><b>Quality is measured at the worst instance size</b>
                ${eq`Q(\theta)=\max_{n\in\{25,50,75\}} Q_n(\theta)\le 1\%`}
                <small>${m`Q_n`} = the larger of the two groups' mean ${m`g_j`} at size n.<br>No group or size masks another.</small></div></div>
              <div><span>c</span><div><b>Among those that pass, choose the fastest</b>
                <small>Mean search time over the six group × size combinations, equally weighted. If tied: smaller H, then smaller L.</small></div></div>
              <div><span>d</span><div><b>If none passes the 1% threshold</b>
                <small>Choose the smallest Q, then time, H, and L. Failure to meet 1% is reported. One pair is used for both groups, all sizes, and configurations.</small></div></div>
            </div>
            <p class="tp-note">The 1% threshold is a parameter-selection tolerance, not a claim of closeness to the global optimum.
              Only results with a successful profile, a feasible X₀, and complete records are compared; failures are not assigned a cost of zero.</p>
          </section>
        </div>
      </div>`,
    },
    {
      subtitle: 'final evaluation: two groups',
      body: () => `<div class="tp tp--spread">
        <p class="rwm-lead">Both groups go through <b>the same Stage 2</b>. The only difference is <b>where the cardboard profile</b>
          entering Stage 2 comes from.</p>
        ${groupsDiagram()}
        <div class="tp-roles">
          <section><p class="label label--accent">Role of <span class="nocase">μ</span> and <span class="nocase">η</span></p>
            <table class="tp-table tp-roles__table"><thead><tr><th></th><th>Without Stage 1 optimization</th><th>With Stage 1 optimization</th></tr></thead>
              <tbody>
                <tr><th>μ</th><td>Only cardboard loading in Stage 2 (four values).</td>
                  <td>Stage 1 packing <b>and</b> Stage 2 loading, with the same μ.</td></tr>
                <tr><th>η</th><td><b>Not used.</b></td>
                  <td>Only the Stage 1 packing recursion threshold. <b>Not used</b> in loading.</td></tr>
              </tbody></table></section>
          <section><p class="label label--accent">Why EP–FF–wall?</p>
            <p class="tp-note">Semi-synthetic instances have no real cardboard profile. EP–FF–wall (z, x, y) without recursion
              only <b>provides a reproducible "ready cardboard" input</b> from the same orders and catalog.
              This procedure is <b>not a configuration under comparison</b>. Its loading is still tested at all four μ, and
              the conclusions hold relative to this reference.</p></section>
          <section><p class="label label--accent">Pairing of results</p>
            <p class="tp-note">Each ${m`\gamma=(\mu,\eta)`} is compared with the reference at <b>the same μ</b>, the same instance and
              seed. The reference result at one μ is reused for all three η, not run three times.</p>
            <p class="tp-note">Packing-only evaluation: 12 configurations + ${m`P^{\mathrm{acuan}}`} on 135 instances, without ALNS.</p></section>
        </div>
      </div>`,
    },
    {
      subtitle: 'final evaluation: comparison and results',
      body: `<div class="tp">
        <div class="tp-final">
          <section class="tp-final__left">
            <p class="label label--accent">Scope</p>
            <p class="tp-total" style="margin-top:0">Packing: 12 configurations + ${m`P^{\mathrm{acuan}}`} on 135 final instances
              (PVK, number of cardboard boxes, outer volume, packing time, profile success).<br>
              Distribution plan: 45 instances (indices 001–015 for 25, 50, 75 customers), <b>720 pairs</b> and
              <b>3,600 ALNS replications</b> (5 seeds per pair).</p>
            <p class="label label--accent">Primary comparison measure</p>
            ${eq`\mathrm{SR}_{v,\gamma,\sigma}=\frac{F(X^{\star,\mathrm{acuan}}_{v,\mu,\sigma})-F(X^{\star}_{v,\gamma,\sigma})}{F(X^{\star,\mathrm{acuan}}_{v,\mu,\sigma})}\times100\%`}
            <p class="tp-note">Paired on the same instance v, setting μ, and seed σ, when both plans are feasible.
              <b>SR &gt; 0</b>: the cost with Stage 1 is lower. The <b>median</b> cost per instance is the primary basis;
              the mean is supplementary.</p>
            <p class="label label--accent">Additional comparisons</p>
            <ul class="tp-list">
              <li>FF-wall, FF-layer, and FF-column at the same η; BF versus FF-wall at the same η; three η values at the same μ.</li>
              <li>The profile with the highest PVK versus the profile with the lowest median final cost.</li>
              <li>${m`\mathrm{PB}=\frac{F(X_0)-F(X^\star)}{F(X_0)}\times100\%`}: improvement during ALNS on the same profile.</li>
            </ul>
            <p class="tp-note">Packing, X₀ construction, and final-check failures are reported separately and are not
              assigned a cost of zero.</p>
          </section>
          <section class="tp-final__right">
            <p class="label label--accent">Planned presentation of results</p>
            <table class="tp-table tp-results"><thead><tr><th>Evaluation metric</th><th>Without Stage 1 optimization</th>
              <th>With Stage 1 optimization</th></tr></thead>
              <tbody>${RESULT_GROUPS.map(([group, rows], g) => `<tr><td colspan="3" style="${GROUP_ROW}${g ? ';color:var(--ink-3)' : ''}">${group}</td></tr>${
                rows.map(([label, hint, strong]) => `<tr class="${strong ? 'is-key' : ''}"${g ? ' style="color:var(--ink-2)"' : ''}><td>${label}
                <small>${hint}</small></td><td>…</td><td>…</td></tr>`).join('')}`).join('')}</tbody></table>
          </section>
        </div>
      </div>`,
    },
  ],
};
