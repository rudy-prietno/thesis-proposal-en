// 8.1 Extreme Point (EP) — the FFD / BF overview, then the feasibility check items (Bab III §3.3.3).
import { m } from '../../../src/deck/markup.js';

// ------------------------------------------- feasibility check illustrations
// Side view of a carton (dashed); red = the candidate that violates the check.
const BIN = '<rect x="8" y="6" width="96" height="70" class="ck-bin"/>';
const BAD = 'class="ck-bad"';
const OK = 'class="ck-ok"';

const CHECKS = [
  { title: 'Cardboard box dimension limits', ref: '3.11',
    text: 'The product exceeds the length, width, or height of the cardboard box.',
    art: `${BIN}<rect x="70" y="40" width="52" height="36" ${BAD}/><line x1="104" y1="40" x2="104" y2="76" class="ck-cut"/>` },
  { title: 'Overlap', ref: '3.12',
    text: 'The product occupies part of the space already occupied by another product.',
    art: `${BIN}<rect x="18" y="34" width="54" height="42" ${OK}/><rect x="50" y="14" width="50" height="38" ${BAD}/>` },
  { title: 'Product orientation', ref: '3.10',
    text: 'The product is rotated in a way other than the permitted horizontal rotation (0° or 90°); its height must not change.',
    art: `${BIN}<rect x="34" y="26" width="46" height="30" transform="rotate(-32 57 41)" ${BAD}/>` },
  { title: 'Incomplete support', ref: '3.13–3.15',
    text: "Part of the product's base is not supported by the cardboard box floor or by the product beneath it; support must be 100%.",
    art: `${BIN}<rect x="14" y="48" width="52" height="28" ${OK}/><rect x="36" y="20" width="62" height="28" ${BAD}/>
      <line x1="67" y1="52" x2="98" y2="52" class="ck-gap"/>` },
  { title: 'Fragility', ref: '3.16',
    text: 'The product is placed on top of another product that is fragile.',
    art: `${BIN}<rect x="18" y="50" width="76" height="26" class="ck-fragile"/>
      <text x="56" y="68" text-anchor="middle" class="ck-label">fragile</text>
      <rect x="30" y="22" width="52" height="28" ${BAD}/>
      <path d="M50,30 l12,12 M62,30 l-12,12" class="ck-x"/>` },
];

const checkItem = ({ title, ref, text, art }, i) => `<li class="checklist__item">
    <svg viewBox="0 0 128 82" class="checklist__art" aria-hidden="true">${art}</svg>
    <div><h3>${i + 1}. ${title} <span class="eq-ref">(${ref})</span></h3>
      <p>${text}</p><p class="checklist__verdict">Infeasible</p></div>
  </li>`;

export default {
  number: '8.1',
  title: 'Extreme Point (EP)',
  slides: [
    {
      body: () => `<p class="lead" style="max-width:none;font-size:23px;margin-bottom:16px">Extreme Point (EP) is used to determine where objects are placed in three-dimensional space, both when packing products into cardboard boxes and when loading cardboard boxes into vehicles.</p>
        <div class="ep-head"><b>Extreme Point (EP)</b><span>Strategies for selecting product placement positions</span></div>
        <div class="ep-branch" aria-hidden="true"><i></i><i></i></div>
        <div class="ep-cards">
          <div class="ep-card">
            <h3>First Fit Decreasing</h3>
            <p>Products are sorted (non-fragile first, then largest volume) and then placed at the <b>first</b> feasible candidate position found.</p>
            <p class="label label--accent">Point-checking priority</p>
            <dl class="ep-keys">
              <div><dt>Wall-building</dt><dd>${m`(z, x, y)`}</dd></div>
              <div><dt>Layer-building</dt><dd>${m`(y, x, z)`}</dd></div>
              <div><dt>Column-building</dt><dd>${m`(x, y, z)`}</dd></div>
            </dl>
          </div>
          <div class="ep-card">
            <h3>Best Fit Decreasing</h3>
            <p>All feasible candidate positions and orientations are evaluated to determine the <b>best</b> placement position.</p>
            <p class="label label--accent">Position selection criterion</p>
            <div class="ep-criteria"><b>Efficiency of packing space utilization</b>
              <span>Selects the position based on an evaluation of the space volume occupied by the arrangement of products/cardboard boxes.</span></div>
          </div>
        </div>
        <div class="ep-diff">
          <p class="label label--accent">Key difference</p>
          <div><h3>First Fit Decreasing</h3><p>Stops at the first feasible placement candidate.</p></div>
          <div><h3>Best Fit Decreasing</h3><p>Compares all feasible placement candidates.</p></div>
        </div>`,
    },
    {
      subtitle: 'feasibility check items',
      body: () => `<p class="lead" style="max-width:none;font-size:23px;margin-bottom:10px">Each candidate position
${m`(e, r)`} is checked before it is selected. A candidate is rejected if any of the following conditions occurs.</p>
        <p class="small muted" style="margin:0 0 4px;max-width:none">${m`e`} = extreme point, i.e., the candidate point where a product corner is placed,
          ${m`(x_e, y_e, z_e)`}.<br>
          ${m`r`} = orientation: ${m`r=0`} original orientation ${m`(l, w, h)`}; ${m`r=1`} rotated 90° horizontally
          ${m`(w, l, h)`}.</p>
        <ol class="checklist checklist--wide">${CHECKS.map(checkItem).join('')}</ol>`,
    },
  ],
};
