// 8.1.2 Best Fit — scoring rule (Bab III, pengemasan-pemuatan-ep.tex, lines 95–113).
// Slide 1: the three ordered criteria with their formulas, and why they come in this order (wording from the draft,
//          plus the Crainic et al. 2008 sentence the draft relies on).
// Slide 2: one illustrative case that goes through all three criteria, with two open AMB-M cartons (front view).
//          Checked with the EP engine (selectPlacement, best/wall, AMB-M in cm): carton 1 has exactly the EPs
//          (20,0,0) and (0,0,12); 20×20×15 does not fit carton 1; free volume 16 350 vs 17 550; both EPs score
//          10 800 and (20,0,0) is chosen.
import { eq, m, tex } from '../../../../src/deck/markup.js';
import instance from '../../../../src/data/demo-instance.js';

const num = (v) => v.toLocaleString('en-US');
const vol = ([l, w, h]) => l * w * h;

// ------------------------------------------------------------------ example (cm, length × width × height)
// An order without cold products, so G_c = {AMB-M, AMB-T, AMB-S}; every new carton opens as AMB-M, the largest type
// in G_c that holds the product. Best Fit then chooses among the cartons that are already open.
const CARTON = { type: 'AMB-M', size: [35, 30, 23] };
const NEW = [10, 10, 6]; // square base, so 0° and 90° give the same size
const BOXES = [
  { id: '1', content: [20, 30, 12], fill: '#8fa9c2', stroke: '#5d7a96', name: 'blue product',
    points: [{ id: 'A', at: [20, 0, 0], where: 'beside' }, { id: 'B', at: [0, 0, 12], where: 'on top of' }] },
  { id: '2', content: [20, 20, 15], fill: '#d6ae84', stroke: '#a77d52', name: 'brown product', points: [] },
];

const free = BOXES.map((b) => ({ ...b, value: vol(CARTON.size) - vol(b.content) - vol(NEW) }));
const fuller = free.reduce((a, b) => (b.value < a.value ? b : a));
const before = fuller.content; // arrangement size before the new product: the content sits at the origin
const scored = fuller.points.map((p) => {
  const dims = [0, 1, 2].map((d) => ({ before: before[d], from: p.at[d], add: NEW[d], value: Math.max(before[d], p.at[d] + NEW[d]) }));
  return { ...p, dims, score: vol(dims.map((d) => d.value)) };
});
const lowest = Math.min(...scored.map((p) => p.score));
const tied = scored.filter((p) => p.score === lowest);
// Criterion 3 within one carton: smaller z, then x, then y.
const chosen = [...tied].sort((a, b) => a.at[2] - b.at[2] || a.at[0] - b.at[0] || a.at[1] - b.at[1])[0];

/** Front view (x right, z up) of one open carton with its content and, for the fuller carton, the candidate positions. */
function frontView(x0, box) {
  const s = 5;
  const base = 148;
  const [L, , H] = CARTON.size;
  const X = (x) => x0 + x * s;
  const Z = (z) => base - z * s;
  const rect = (x, z, w, h, attrs) => `<rect x="${X(x)}" y="${Z(z + h)}" width="${w * s}" height="${h * s}" ${attrs}/>`;
  const [cl, , ch] = box.content;
  const isFuller = box.id === fuller.id;
  const ghosts = isFuller ? scored.map((p) => {
    const pick = p === chosen;
    const tone = pick ? '#b8461b' : '#7a756b';
    return `${rect(p.at[0], p.at[2], NEW[0], NEW[2], `fill="${pick ? '#f3e1d6' : '#fbfaf6'}" stroke="${tone}" stroke-width="1.6" stroke-dasharray="4 3"`)}
      <text x="${X(p.at[0] + NEW[0] / 2)}" y="${Z(p.at[2] + NEW[2] / 2) + 5}" text-anchor="middle" class="bf-top__pt" fill="${tone}">${p.id}</text>`;
  }).join('') : '';
  return `<text x="${X(0)}" y="16" class="bf-top__title">Cardboard box ${box.id} · ${CARTON.type}${isFuller ? ' · fuller' : ''}</text>
    ${rect(0, 0, L, H, 'fill="#fbfaf6" stroke="#5f5a50" stroke-width="1.2"')}
    ${rect(0, 0, cl, ch, `fill="${box.fill}" stroke="${box.stroke}"`)}
    <text x="${X(cl / 2)}" y="${Z(ch / 2) + 4}" text-anchor="middle" class="bf-top__size">${box.content.join('×')}</text>
    ${ghosts}
    <text x="${X(L)}" y="${base + 16}" text-anchor="end" class="bf-top__axis">x →</text>
    <text x="${X(0) - 6}" y="${Z(H) + 10}" text-anchor="end" class="bf-top__axis">z ↑</text>`;
}

const figure = () => `<svg viewBox="0 0 460 170" class="bf-top" role="img"
    aria-label="Front view of two open AMB-M cardboard boxes; cardboard box 1 has two candidate positions, A beside and B on top">
    ${frontView(24, BOXES[0])}${frontView(262, BOXES[1])}
  </svg>`;

const times = (dims) => dims.join(' × ');
const dotted = (dims) => dims.join(' · ');
const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);
/** One sentence per line. */
const lines = (...items) => items.map((t) => `<span class="bf-facts__line">${t}</span>`).join('');

/**
 * One step as a table read top to bottom: each row is one term of the formula (symbol above, meaning below),
 * each column one compared option; a cell shows the arithmetic (small) and its value. The last row is the result.
 */
function stepTable(columns, rows, total, bestIndex) {
  const cell = ({ calc, value }) => `<td>${calc ? `<span class="bf-t__calc">${calc}</span>` : ''}<span class="bf-t__val">${value}</span></td>`;
  const head = columns.map((c, i) => `<th class="${i === bestIndex ? 'is-best' : ''}">${c}</th>`).join('');
  const body = rows.map((r) => `<tr><th scope="row">${tex(r.symbol)}<span class="bf-t__label">${r.label}</span></th>${r.cells.map(cell).join('')}</tr>`).join('');
  const sum = `<tr class="bf-t__total"><th scope="row">${tex(total.symbol)}<span class="bf-t__label">${total.label}</span></th>
    ${total.cells.map((c, i) => `<td class="${i === bestIndex ? 'is-best' : ''}">${c.calc ? `<span class="bf-t__calc">${c.calc}</span>` : ''}<span class="bf-t__val">${c.value}</span></td>`).join('')}</tr>`;
  return `<table class="bf-t"><thead><tr><th></th>${head}</tr></thead><tbody>${body}${sum}</tbody></table>`;
}

/**
 * The five carton types of the research catalog (inner size in cm), AMB first, then COLD, each by decreasing inner
 * volume, which is also the order in which a new carton is tried. The order here has no cold product, so only AMB
 * types are allowed and the carton that opens is AMB-M.
 */
const catalogTable = () => {
  const types = [...instance.cardboards]
    .map((c) => ({ id: c.id, cold: Boolean(c.reefer), size: [c.L, c.W, c.H].map((v) => v / 10) }))
    .sort((x, y) => Number(x.cold) - Number(y.cold) || vol(y.size) - vol(x.size));
  const cls = (t) => (t.id === CARTON.type ? 'is-best' : t.cold ? 'is-off' : '');
  return `<table class="bf-cat"><thead><tr><th>Cardboard catalog</th>${types.map((t) => `<th class="${cls(t)}">${t.id}</th>`).join('')}</tr></thead>
    <tbody><tr><th scope="row">Inner size (cm)</th>${types.map((t) => `<td class="${cls(t)}">${t.size.join('×')}</td>`).join('')}</tr>
      <tr><th scope="row">Inner volume (L)</th>${types.map((t) => `<td class="${cls(t)}">${(vol(t.size) / 1000).toLocaleString('en-US')}</td>`).join('')}</tr>
      <tr><th scope="row">This order</th>${types.map((t) => `<td class="${cls(t)}">${t.cold ? 'not allowed' : t.id === CARTON.type ? 'opened' : 'allowed'}</td>`).join('')}</tr></tbody></table>`;
};

function exampleSlide() {
  const other = free.find((b) => b !== fuller);
  const step1 = `<div class="bf-step"><p class="bf-step__head"><span>1</span>Choose the cardboard box · empty volume</p>
      ${stepTable(free.map((b) => `Cardboard box ${b.id}`), [
        { symbol: 'L_bW_bH_b', label: 'cardboard volume', cells: free.map(() => ({ calc: dotted(CARTON.size), value: num(vol(CARTON.size)) })) },
        { symbol: '\\sum l_jw_jh_j', label: 'existing products', cells: free.map((b) => ({ calc: dotted(b.content), value: num(vol(b.content)) })) },
        { symbol: 'l_iw_ih_i', label: 'new product', cells: free.map(() => ({ calc: dotted(NEW), value: num(vol(NEW)) })) },
      ], { symbol: 'V^{\\mathrm{kos}}', label: 'row 1 − 2 − 3', cells: free.map((b) => ({ value: num(b.value) })) },
      free.indexOf(fuller))}
      <p class="bf-step__result">→ ${num(fuller.value)} &lt; ${num(other.value)}: cardboard box ${fuller.id} is chosen (fuller)</p>
      <p class="bf-step__note">Positions ${scored.map((p) => p.id).join(' and ')} in cardboard box ${fuller.id} both score ${num(fuller.value)}
        because this formula does not use the location of the product.</p></div>`;
  const step2 = `<div class="bf-step"><p class="bf-step__head"><span>2</span>Choose the position in cardboard box ${fuller.id} · arrangement size</p>
      <p class="bf-step__note">Before the new product is inserted: ${m`\ell^{\mathrm{sus}}=${before[0]},\ w^{\mathrm{sus}}=${before[1]},\ h^{\mathrm{sus}}=${before[2]}`}</p>
      ${stepTable(scored.map((p) => `${p.id} (${p.at.join(', ')})`), ['length', 'width', 'height'].map((label, d) => ({
        symbol: `\\max\\{${['\\ell', 'w', 'h'][d]}^{\\mathrm{sus}},\\,${'xyz'[d]}_e+${'lwh'[d]}_{ir}\\}`, label,
        cells: scored.map((p) => ({ calc: m`\max\{${p.dims[d].before},\,${p.dims[d].from}{+}${p.dims[d].add}\}`, value: p.dims[d].value })),
      })), { symbol: 'V^{\\mathrm{sus}}', label: 'length × width × height',
        cells: scored.map((p) => ({ calc: dotted(p.dims.map((d) => d.value)), value: num(p.score) })) },
      tied.length === 1 ? scored.indexOf(tied[0]) : -1)}
      <p class="bf-step__result">→ ${tied.length > 1 ? `${tied.map((p) => p.id).join(' and ')} both score ${num(lowest)}: proceed to step 3` : `${tied[0].id} is chosen`}</p></div>`;
  // Step 3: the fixed tie-break order of the draft, row by row; the first row that differs decides, later rows are skipped.
  const [a, b] = tied;
  const keys = [
    { name: 'Cardboard box opening order', of: () => fuller.id },
    { name: m`z_e`, hint: 'point height', of: (p) => p.at[2] },
  ];
  const later = `${m`x_e`}, ${m`y_e`}, orientation`; // checked only if z_e ties
  const decider = keys.findIndex((k) => k.of(a) !== k.of(b));
  const winner = chosen;
  const ruleRows = keys.map((k, i) => {
    const state = i < decider ? 'same' : i === decider ? 'decide' : 'skip';
    const verdict = { same: 'equal → continue', decide: `${winner.id} is smaller → stop`, skip: 'not checked' }[state];
    return `<tr class="bf-t--${state}"><th scope="row">${k.name}${k.hint ? ` <span class="bf-t__hint">${k.hint}</span>` : ''}
        <span class="bf-t__label">${verdict}</span></th>
      <td><span class="bf-t__val">${k.of(a)}</span></td><td><span class="bf-t__val">${k.of(b)}</span></td></tr>`;
  }).join('') + `<tr class="bf-t--skip"><th scope="row">${later}<span class="bf-t__label">not checked</span></th><td></td><td></td></tr>`;
  const step3 = `<div class="bf-step"><p class="bf-step__head"><span>3</span>Values still tied · fixed rule</p>
      <p class="bf-step__note">Checked from the top; the first row that differs determines the choice.</p>
      <table class="bf-t"><thead><tr><th></th><th>${a.id} (${a.at.join(', ')})</th><th>${b.id} (${b.at.join(', ')})</th></tr></thead>
        <tbody>${ruleRows}
          <tr class="bf-t__total"><th scope="row">Selected</th><td class="is-best"><span class="bf-t__val">${winner.id}</span></td><td><span class="bf-t__val">—</span></td></tr>
        </tbody></table>
      <p class="bf-step__result">→ ${winner.id} (${winner.at.join(', ')}) is chosen: lower, on the cardboard box floor</p></div>`;
  const [blue, tan] = BOXES;
  return `<div class="bf-case">
      <div class="bf-case__top"><div>${figure()}${catalogTable()}
          <p class="bf-cat__note">${lines('The order has no cold products, so only AMB types may be used.',
            `A new cardboard box is opened with the largest type that can hold the product, namely ${CARTON.type}.`)}</p></div>
        <dl class="bf-facts">
          <dt>Product order</dt><dd>${lines('Decreasing volume:',
            `${blue.name} ${times(blue.content)} → ${tan.name} ${times(tan.content)} → new product ${times(NEW)}.`)}</dd>
          <dt>Cardboard box 2 is opened</dt><dd>${lines(`The ${tan.name} does not fit in cardboard box 1.`,
            `On top of the blue product: ${blue.content[2]} + ${tan.content[2]} = ${blue.content[2] + tan.content[2]} &gt; height ${CARTON.size[2]}.`,
            `Beside it: ${blue.content[0]} + ${tan.content[0]} = ${blue.content[0] + tan.content[0]} &gt; length ${CARTON.size[0]}.`,
            'Products may only be rotated horizontally, not laid on their side.')}</dd>
          <dt>New product</dt><dd>${lines('Fits in both cardboard boxes.', 'Candidate positions in cardboard box 1:',
            ...scored.map((p, i) => `${p.id} (${p.at.join(', ')}) ${p.where} the ${blue.name}${i < scored.length - 1 ? ',' : '.'}`))}</dd>
        </dl>
      </div>
      <div class="bf-case__steps">${step1}${step2}${step3}</div>
    </div>`;
}

// ------------------------------------------------------------------ slides
const question = (title, text, formula) =>
  `<li><b>${title}</b><span>${text}</span>${formula ? `<div class="bf-eq">${formula}</div>` : ''}</li>`;

export default {
  number: '8.1.2',
  title: 'Best Fit Decreasing',
  slides: [{
    subtitle: 'scoring function',
    body: () => `<p class="lead" style="max-width:none;font-size:23px;margin-bottom:18px">First Fit takes the <b>first</b> feasible position. Best Fit Decreasing evaluates <b>all</b> feasible positions in all open cardboard boxes
        and then selects the best one using the following three questions, checked in order.</p>
      <div class="cols bf-layout">
        <ol class="ffd-steps bf-questions">
          ${question('Which cardboard box is the fullest?',
            'Compute the empty volume of the cardboard box after the product is inserted. Choose the smallest.',
            eq`V_b^{\mathrm{kos}}(i)=L_bW_bH_b-\sum_{j\in J_b}l_jw_jh_j-l_iw_ih_i`)}
          ${question('Which position is the most compact?',
            'Among the positions that pass Question 1, compute the arrangement’s length × width × height, measured from point (0, 0, 0) to the farthest edge of the products. Choose the smallest.',
            eq`\begin{aligned}V_b^{\mathrm{sus}}(i,e,r)={}&\max\{\ell_b^{\mathrm{sus}},x_e+l_{ir}\}\\&\times\max\{w_b^{\mathrm{sus}},y_e+w_{ir}\}\\&\times\max\{h_b^{\mathrm{sus}},z_e+h_{ir}\}\end{aligned}`)}
          ${question('What if the values are still equal?',
            'Choose the cardboard box opened earlier, then the point with the smallest z, x, y, then orientation 0° before 90°.')}
        </ol>
        <div class="bf-why">
          <p class="label label--accent">Why this order</p>
          <div><b>Question 1 selects the cardboard box.</b> Empty volume depends only on the cardboard box's contents, not on where the product is placed.
            Therefore, all positions within one cardboard box have the same value.
            <blockquote>“Moreover, each EP in the bin has the same merit value.”
              <cite>Crainic et al. (2008, p. 373)</cite></blockquote></div>
          <div><b>Question 2 selects the position.</b> Positions are distinguished by the length, width, and height of the arrangement after
            placement. A smaller value means that the products sit more tightly toward the cardboard box corner.</div>
          <div><b>Question 3 ensures a single choice.</b> Each subsequent criterion is used only if the previous
            criterion yields equal values.</div>
          <p class="tiny">The use of empty volume and arrangement size as scoring functions is discussed by Crainic, Perboli,
            and Tadei (2008), <i>INFORMS Journal on Computing</i> 20(3), 368–384.</p>
        </div>
      </div>`,
  }, {
    subtitle: 'worked example',
    body: exampleSlide,
  }],
};
