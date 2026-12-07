// 8.1.1 First Fit Decreasing — ordering, first-fit selection and the three point-priority rules,
// plus a side-by-side comparison of the three FF modes.
import { tex } from '../../../../src/deck/markup.js';
import { fillRuleArt } from '../../../../src/deck/illustrations.js';
import { mountPackingCompare } from '../../../../src/simulations/packing-compare.js';

const NUMBER = '8.1.1';
const TITLE = 'First Fit Decreasing';

const numbered = (items) => `<ol class="ffd-steps">${items.map(([title, text]) =>
  `<li><b>${title}</b><span>${text}</span></li>`).join('')}</ol>`;

const ruleCard = (kind, title, key, text) => `<div class="ffd-rule">
    <div class="ffd-rule__art">${fillRuleArt(kind)}</div>
    <div><h3>${title}<span>${tex(key)}</span></h3><p>${text}</p></div>
  </div>`;

export default {
  number: NUMBER,
  title: TITLE,
  slides: [{
    body: () => `<p class="lead" style="max-width:none;font-size:22px;margin-bottom:14px">Pharmaceutical products are sorted by packing priority and then placed at the first position and orientation that satisfy all constraints.</p>
      <div class="ffd">
        <div>
          <p class="label label--accent">Decreasing — product sorting</p>
          ${numbered([
            ['Fragility priority', 'Non-fragile products are processed first, followed by fragile products.'],
            ['Volume priority', 'Within the same fragility group, products are sorted from largest to smallest volume.'],
            ['Product identity priority', 'If volumes are equal, the order is determined by product ID and then by unit number.'],
          ])}
          <p class="label label--accent ffd-rule-top">Feasibility check</p>
          <ul class="ffd-checks">
            <li>The product lies entirely within the dimension limits of the cardboard box.</li>
            <li>Products do not overlap one another.</li>
            <li>Only horizontal product orientations of 0° or 90° are permitted.</li>
            <li>The entire base surface of the product receives full (100%) support.</li>
            <li>Products are not placed on top of fragile products.</li>
          </ul>
        </div>
        <div>
          <p class="label label--accent">First fit — position selection</p>
          ${numbered([
            ['Cardboard box check', 'Checks the opened cardboard boxes in the order in which they were opened.'],
            ['EP point sorting', 'Sorts the candidate points according to the placement rule in use.'],
            ['Orientation check', 'At each point, checks the 0° product orientation first, then 90°.'],
            ['Product placement', 'Places the product at the first position and orientation that satisfy all constraints. If none is found, the next cardboard box is checked.'],
          ])}
        </div>
        <div>
          <p class="label label--accent">Three placement priority rules</p>
          ${ruleCard('wall', 'Wall-building', '(z, x, y)', 'Prioritizes the point with the smallest z coordinate, then x and y.')}
          ${ruleCard('layer', 'Layer-building', '(y, x, z)', 'Prioritizes the point with the smallest y coordinate, then x and z.')}
          ${ruleCard('column', 'Column-building', '(x, y, z)', 'Prioritizes the point with the smallest x coordinate, then y and z.')}
          <p class="label label--accent ffd-rule-top">Cardboard type selection</p>
          <ul class="ffd-carton">
            <li><b>Catalog ${tex('G_c')}:</b> if there is a refrigerated product, all of the customer's products are packed in COLD-S or COLD-M; otherwise, only in AMB-S, AMB-M, or AMB-T.</li>
            <li><b>New cardboard box:</b> the first type in ${tex('G_c')}, starting from the largest inner volume, that can hold the product at (0, 0, 0).</li>
            <li><b>Recursion ${tex('\\eta')}:</b> a cardboard box whose utilization is below ${tex('\\eta')} is repacked with a smaller type from ${tex('G_c')}.</li>
          </ul>
        </div>
      </div>`,
  }],
};

/** Shown after 8.1.1.3: the same order under all three FF rules, and which rule is recommended. */
export const comparison = {
  number: NUMBER,
  title: TITLE,
  slides: [{
    subtitle: 'comparison of wall · layer · column',
    layout: 'sim',
    body: '',
    mount: (el, ctx) => mountPackingCompare(el, ctx, {
      configs: [['first', 'wall'], ['first', 'layer'], ['first', 'column']], customer: 'DEMO17', recursive: true,
    }),
  }],
};
