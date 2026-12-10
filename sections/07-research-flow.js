// 7 Research Flow — source: Chapter III Figure 3.1. Laid out as a snake to fit 16:9:
// top row left→right, the two comparison groups right→left, the evaluation row left→right.

const CARD = 'fill="#fbfaf6" stroke="#b9b3a6" stroke-width="1.2"';
const KEY = 'fill="#e6dcc8" stroke="#a89a7c" stroke-width="1.2"';
const LINE = 'stroke="#5f5a50" stroke-width="1.6" fill="none"';
const LH = 25; // line height of box text

/** Centred lines of text; each line is a string or { t, cls }. */
function lines(cx, cy, rows, cls = 'flow-text') {
  const top = cy - ((rows.length - 1) * LH) / 2 + 7;
  return rows.map((r, i) => {
    const { t, cls: c = cls } = typeof r === 'string' ? { t: r } : r;
    return `<text x="${cx}" y="${top + i * LH}" text-anchor="middle" class="${c}">${t}</text>`;
  }).join('');
}

const box = (x, y, w, h, rows, { key = false } = {}) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" ${key ? KEY : CARD}/>${lines(x + w / 2, y + h / 2, rows)}`;

/** Start/end terminal (pill). */
const terminal = (x, y, w, h, label) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" ${CARD}/>${lines(x + w / 2, y + h / 2, [{ t: label, cls: 'flow-text is-title' }])}`;

/** Input/output parallelogram. */
function io(x, y, w, h, rows) {
  const s = 20;
  return `<polygon points="${x + s},${y} ${x + w},${y} ${x + w - s},${y + h} ${x},${y + h}" ${CARD}/>${lines(x + w / 2, y + h / 2, rows)}`;
}

const arrow = (pts) => `<polyline points="${pts}" ${LINE} marker-end="url(#flow-arr)"/>`;
const strong = (t) => ({ t, cls: 'flow-text is-strong' });

// Row geometry (viewBox 1424 × 640).
const R1 = { y: 6, h: 72 };            // start → preliminary test
const L1 = { y: 170, h: 84 };          // with stage-1 optimisation
const L2 = { y: 336, h: 84 };          // without stage-1 optimisation
const R3 = { y: 512, h: 112 };         // evaluation row
const mid = (r) => r.y + r.h / 2;

const diagram = () => `<figure class="figure research-flow">
  <svg viewBox="0 0 1424 640" role="img" aria-label="Research flow: data preparation, method design, preliminary testing,
    two comparison groups with and without Stage 1 optimization, the same Stage 2 mechanism, then evaluation of results">
    <defs><marker id="flow-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" orient="auto">
      <path d="M0,1 L10,5 L0,9 z" fill="#5f5a50"/></marker></defs>

    <!-- Preparation -->
    ${terminal(0, R1.y + 8, 150, R1.h - 16, 'Start')}
    ${box(200, R1.y, 375, R1.h, ['Data preparation and', 'instance generation'])}
    ${box(625, R1.y, 375, R1.h, ['Design of the two-stage', 'EP–ALNS method'])}
    ${box(1050, R1.y, 374, R1.h, ['Preliminary testing and', 'parameter selection'])}
    ${arrow(`150,${mid(R1)} 198,${mid(R1)}`)}${arrow(`575,${mid(R1)} 623,${mid(R1)}`)}${arrow(`1000,${mid(R1)} 1048,${mid(R1)}`)}

    <!-- Split into two groups -->
    <polyline points="1237,${R1.y + R1.h} 1237,112 1408,112 1408,${mid(L2)}" ${LINE}/>
    ${arrow(`1408,${mid(L1)} 1376,${mid(L1)}`)}${arrow(`1408,${mid(L2)} 1376,${mid(L2)}`)}
    <text x="1384" y="${L1.y - 16}" text-anchor="end" class="flow-head">With Stage 1 optimization</text>
    <text x="1384" y="${L2.y - 16}" text-anchor="end" class="flow-head">Without Stage 1 optimization</text>

    <!-- Group with Stage 1 optimization -->
    ${io(1094, L1.y, 290, L1.h, ['Input:', 'Ordered products'])}
    ${box(728, L1.y, 320, L1.h, [strong('Stage 1'), 'Product packing with EP'])}
    ${io(392, L1.y, 290, L1.h, ['Carton profile', 'from packing'])}
    ${arrow(`1104,${mid(L1)} 1050,${mid(L1)}`)}${arrow(`728,${mid(L1)} 674,${mid(L1)}`)}${arrow(`402,${mid(L1)} 332,${mid(L1)}`)}

    <!-- Group without Stage 1 optimization -->
    ${io(1094, L2.y, 290, L2.h, ['Input:', 'Ready carton profile'])}
    ${arrow(`1104,${mid(L2)} 332,${mid(L2)}`)}
    <text x="712" y="${mid(L2) - 12}" text-anchor="middle" class="flow-note">Directly to Stage 2</text>

    <!-- Stage 2 -->
    ${box(0, L1.y - 8, 330, L2.y + L2.h - L1.y + 16, [
      strong('Same Stage 2 mechanism'),
      { t: 'Initial solution construction', cls: 'flow-text is-small' },
      { t: 'and carton loading with EP', cls: 'flow-text is-small' },
      { t: '↓', cls: 'flow-text is-small' },
      { t: 'ALNS search and', cls: 'flow-text is-small' },
      { t: 'load checking with EP', cls: 'flow-text is-small' },
      { t: 'Run separately for', cls: 'flow-text is-note' },
      { t: 'each group', cls: 'flow-text is-note' },
    ])}
    ${arrow(`165,${L2.y + L2.h + 8} 165,${R3.y - 2}`)}

    <!-- Evaluation -->
    ${box(0, R3.y, 330, R3.h, ['Distribution plan', 'of each group'])}
    ${box(378, R3.y, 250, R3.h, ['Independent check', 'of feasibility', 'and cost'])}
    ${box(676, R3.y, 250, R3.h, ['Comparison of packing', 'results and', 'distribution plans'])}
    ${box(974, R3.y, 250, R3.h, [strong('Lowest-cost'), strong('feasible plan'), strong('found')], { key: true })}
    ${terminal(1274, mid(R3) - 28, 150, 56, 'Finish')}
    ${arrow(`330,${mid(R3)} 376,${mid(R3)}`)}${arrow(`628,${mid(R3)} 674,${mid(R3)}`)}
    ${arrow(`926,${mid(R3)} 972,${mid(R3)}`)}${arrow(`1224,${mid(R3)} 1272,${mid(R3)}`)}
  </svg>
</figure>`;

export default {
  number: '7',
  title: 'Research Flow',
  slides: [{ body: () => `<div style="height:100%;display:grid;align-content:center">${diagram()}</div>` }],
};
