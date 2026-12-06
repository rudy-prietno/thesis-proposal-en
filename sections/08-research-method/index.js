// 8 Metode Penelitian — overview of EP (Stage 1) and EP + ALNS (Stage 2).
// One SVG on a three-column grid so every arrow runs straight between aligned boxes.
// Stage labels sit above the middle column so the hand-off arrow (left) never crosses them.

const COLS = { a: [0, 290], b: [350, 1110], c: [1170, 1424] }; // left, middle group, right
const mid = ([x0, x1]) => (x0 + x1) / 2;

const rect = (x, y, w, h, kind = 'card') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" class="m-${kind}"/>`;
const text = (x, y, value, cls = 'm-text') => `<text x="${x}" y="${y}" text-anchor="middle" class="${cls}">${value}</text>`;
const lines = (x, y, values, gap = 22, cls = 'm-text') => values.map((v, i) => text(x, y + i * gap, v, cls)).join('');
const arrow = (d) => `<path d="${d}" class="m-edge" marker-end="url(#m-arr)"/>`;
const line = (d) => `<path d="${d}" class="m-edge"/>`;

/** Stage 1: instance → EP (FFD | BF) → cardboard profile. */
function stage1() {
  const [ax0, ax1] = COLS.a; const [bx0, bx1] = COLS.b; const [cx0, cx1] = COLS.c;
  const y = 34; const h = 130; const cy = y + h / 2;
  return `${text(bx0, 18, 'Stage 1 — Packing of pharmaceutical products', 'm-stage')}
    ${rect(ax0, y, ax1 - ax0, h)}
    ${text(mid(COLS.a), y + 44, 'Research instance', 'm-title')}
    ${lines(mid(COLS.a), y + 78, ['Pharmaceutical orders', 'Cardboard catalog'])}

    ${rect(bx0, y, bx1 - bx0, h, 'group')}
    ${text(mid(COLS.b), y + 30, 'Extreme Point (EP)', 'm-title')}
    ${rect(bx0 + 20, y + 46, 460, 70)}
    ${text(bx0 + 250, y + 74, 'First Fit Decreasing', 'm-strong')}
    ${text(bx0 + 250, y + 98, 'wall · layer · column building')}
    ${rect(bx0 + 500, y + 46, 240, 70)}
    ${text(bx0 + 620, y + 74, 'Best Fit Decreasing', 'm-strong')}
    ${text(bx0 + 620, y + 98, 'best candidate')}

    ${rect(cx0, y, cx1 - cx0, h, 'result')}
    ${text(mid(COLS.c), y + 44, 'Cardboard profile', 'm-title')}
    ${lines(mid(COLS.c), y + 78, ['Cardboard quantity, dimensions,', 'weight, and attributes'])}

    ${arrow(`M${ax1},${cy} H${bx0 - 3}`)}${arrow(`M${bx1},${cy} H${cx0 - 3}`)}`;
}

/** Hand-off: the fixed profile drops from Stage 1 (right) to Stage 2 (left); the line breaks around its label. */
function handoff() {
  const yLine = 200;
  const labelX = 720; const half = 205;
  return `${line(`M${mid(COLS.c)},164 V${yLine} H${labelX + half}`)}
    ${text(labelX, yLine + 5, 'the cardboard profile becomes a fixed input to Stage 2', 'm-note')}
    ${arrow(`M${labelX - half},${yLine} H${mid(COLS.a)} V${262}`)}`;
}

/** Stage 2: initial solution → ALNS loop of five steps → best solution found. */
function stage2() {
  const [ax0, ax1] = COLS.a; const [bx0, bx1] = COLS.b; const [cx0, cx1] = COLS.c;
  const y = 266; const h = 214;
  const steps = [
    ['Operator', 'selection', '(roulette wheel)'],
    ['Destroy–', 'repair'],
    ['Feasibility', 'check'],
    ['Evaluation and', 'acceptance'],
    ['Operator weight', 'adjustment'],
  ];
  const w = 124; const gap = 24; const sx = bx0 + 20; const sy = y + 46; const sh = 104;
  const boxes = steps.map((label, i) => {
    const x = sx + i * (w + gap);
    const top = sy + sh / 2 - ((label.length - 1) * 19) / 2 + 9;
    return `${rect(x, sy, w, sh)}${lines(x + w / 2, top, label, 19, 'm-small')}`
      + (i < steps.length - 1 ? arrow(`M${x + w},${sy + sh / 2} H${x + w + gap - 3}`) : '');
  }).join('');
  const first = sx + w / 2;
  const last = sx + 4 * (w + gap) + w / 2;
  const loopY = sy + sh + 32;
  const loopLabel = (first + last) / 2;
  const lastRight = sx + 4 * (w + gap) + w;
  return `${text(bx0, y - 16, 'Stage 2 — Loading and routing', 'm-stage')}
    ${rect(ax0, y, ax1 - ax0, h)}
    ${lines(mid(COLS.a), y + 50, ['Initial solution', 'construction'], 26, 'm-title')}
    ${lines(mid(COLS.a), y + 120, ['Fleet and distance data', 'EP loading with the', 'LIFO constraint'])}

    ${rect(bx0, y, bx1 - bx0, h, 'group')}
    ${text(mid(COLS.b), y + 30, 'Solution improvement with ALNS', 'm-title')}
    ${boxes}
    ${line(`M${last},${sy + sh} V${loopY} H${loopLabel + 78}`)}
    ${text(loopLabel, loopY + 5, 'next iteration', 'm-loop')}
    ${arrow(`M${loopLabel - 78},${loopY} H${first} V${sy + sh + 3}`)}

    ${rect(cx0, y, cx1 - cx0, h, 'result')}
    ${lines(mid(COLS.c), y + 50, ['Best solution', 'found'], 26, 'm-title')}
    ${lines(mid(COLS.c), y + 120, ['Vehicles and routes', 'Load arrangement', 'Total distribution cost'])}
    ${text(mid(COLS.c), y + h - 14, 'independent verification', 'm-note')}

    ${arrow(`M${ax1},${sy + sh / 2} H${bx0 - 3}`)}
    ${text((bx1 + cx0) / 2, sy + sh / 2 - 10, 'stop', 'm-note')}
    ${arrow(`M${lastRight},${sy + sh / 2} H${cx0 - 3}`)}`;
}

const diagram = () => `<figure class="figure method-map">
  <svg viewBox="0 0 1424 490" role="img" aria-label="Research method: Stage 1 EP and Stage 2 EP with ALNS">
    <defs><marker id="m-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto">
      <path d="M0,1 L10,5 L0,9 z" fill="#5f5a50"/></marker></defs>
    ${stage1()}${handoff()}${stage2()}
  </svg>
  <figcaption>The ALNS process repeats until a stopping criterion is met: H iterations are reached, or L consecutive iterations pass without improvement.</figcaption>
</figure>`;

export default {
  number: '8',
  title: 'Research Method',
  slides: [{
    body: () => `<p class="lead" style="max-width:none;font-size:23px;margin-bottom:18px"><i>Extreme Point</i> (EP)
        is used for three-dimensional packing and loading, whereas <i>Adaptive Large Neighborhood Search</i> (ALNS) is used to improve vehicle selection and distribution routes.</p>
      ${diagram()}`,
  }],
};
