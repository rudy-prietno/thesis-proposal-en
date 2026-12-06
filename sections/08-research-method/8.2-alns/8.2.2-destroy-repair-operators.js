// 8.2.2 Destroy & Repair Operators — Tabel 3.4 (destroy) and 3.5 (repair), regret formula (Bab III).
// One card per operator with a small numeric illustration; the numbers are teaching examples, not engine output.
import { m } from '../../../src/deck/markup.js';

const chips = (items) => `<div class="drop-chips">${items.map(([id, value, tone = '']) =>
  `<span class="${tone}"><b>${id}</b>${value ? `<em>${value}</em>` : ''}</span>`).join('')}</div>`;

const card = (title, text, exampleLabel, example, result, extra = '') => `<article class="drop-card">
  <h3>${title}</h3><p class="drop-card__text">${text}</p>
  <div class="drop-card__example"><p class="drop-card__label">${exampleLabel}</p>${example}</div>
  <p class="drop-card__result">${result}</p>${extra}</article>`;

const DESTROY = [
  card('Random Removal', 'Selects customers at random with equal probability, without replacement.',
    'Random selection example',
    chips([['C02', '', 'is-out'], ['C04'], ['C05'], ['C08', '', 'is-out'], ['C13']]),
    '<b>Removed:</b> C02 and C08.'),
  card('Cost-based Worst Removal',
    'Selects the customer whose removal gives the largest cost reduction, then recalculates after each removal.',
    'Example of removal cost reductions',
    chips([['C02', 'Rp6,000'], ['C04', 'Rp12,000', 'is-out'], ['C08', 'Rp9,000']]),
    '<b>Removed first:</b> C04.', '<p class="drop-card__note">The cost reductions of the remaining customers are recalculated.</p>'),
  card('Related Removal',
    'Selects a reference customer at random, then removes customers according to their distance to that reference.',
    'Example · C04 as the reference customer',
    chips([['C02', '2 km', 'is-out'], ['C05', '5 km'], ['C08', '9 km']]),
    '<b>Removed:</b> C04 as the reference, then C02.'),
];

const REGRET = [['C02', 3, 4, 5], ['C04', 5, 9, 12], ['C08', 7, 8, 10]];
const regret = ([, a, b, c]) => (b - a) + (c - a);

const REPAIR = [
  card('Greedy Insertion', 'Selects the customer and visit position with the smallest added cost.',
    'Example of insertion cost increases',
    chips([['C02', 'Rp3,000', 'is-in'], ['C04', 'Rp5,000'], ['C08', 'Rp7,000']]),
    '<b>Inserted first:</b> C02.'),
  card('Regret-3 Insertion',
    'Prioritizes the customer with the greatest risk of a cost increase if its insertion is postponed.',
    'Example costs for three alternative vehicles (thousand Rp)',
    `<table class="drop-regret"><thead><tr><th>Customer</th><th>K1</th><th>K2</th><th>K3</th><th>Regret</th></tr></thead>
      <tbody>${REGRET.map((r) => `<tr class="${r[0] === 'C04' ? 'is-in' : ''}"><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td>
        <td>${r[3]}</td><td><b>${regret(r)}</b></td></tr>`).join('')}</tbody></table>`,
    `<b>Inserted first:</b> C04 in K1. <span class="drop-card__eq">${m`\mathrm{reg}_{C04}=(9-5)+(12-5)=11`}</span>`),
  card('Random-order Cheapest Insertion',
    'Shuffles the customer order once, then selects the insertion position with the smallest added cost for each customer.',
    'Example order after shuffling',
    `<div class="drop-order">${['C08', 'C02', 'C04'].map((id, i) => `<span><b>${id}</b><em>Order ${i + 1}</em></span>`).join('<i>→</i>')}</div>`,
    '<b>Inserted first:</b> C08, at the position with the smallest added cost.'),
];

const INFO = `<svg class="alns-ico alns-ico--info" viewBox="0 0 24 24" aria-hidden="true">
  <circle cx="12" cy="12" r="9.5"/><path d="M12 11v6"/><circle cx="12" cy="7.6" r="0.6"/></svg>`;

export default {
  number: '8.2.2',
  title: 'Destroy & Repair Operators',
  slides: [{
    body: `<div class="drop">
      <p class="rwm-lead">Generates alternative solutions by removing and reinserting customers to improve
        vehicle assignment and visit sequences.</p>
      <div class="drop-grid">
        <div class="drop-head"><b>Destroy</b><span>Determines which customers are removed</span></div>${DESTROY.join('')}
        <div class="drop-head"><b>Repair</b><span>Determines how customers are reinserted</span></div>${REPAIR.join('')}
      </div>
      <p class="drop-foot">${INFO}<span>In each iteration, the Roulette Wheel selects one Destroy operator and one Repair operator.
        A successfully constructed candidate solution is then checked for feasibility.</span></p>
    </div>`,
  }],
};
