// 1 Background — source: Bab I, Latar Belakang Masalah (P01–P09).
import { svg, node, arrow, note } from '../src/deck/diagram.js';

const chain = svg(1424, 250, `
  ${node(0, 70, 236, 110, 'Orders', { lines: ['many pharmaceutical types,', 'small quantity per type'] })}
  ${node(297, 70, 236, 110, 'Packing', { kind: 'key', lines: ['products → cardboard boxes', 'type & arrangement'] })}
  ${node(594, 70, 236, 110, 'Vehicles', { lines: ['heterogeneous fleet,', 'refrigerated / non-refrigerated'] })}
  ${node(891, 70, 236, 110, '3D load', { lines: ['cardboard box arrangement', 'in the cargo space'] })}
  ${node(1188, 70, 236, 110, 'Routes', { lines: ['visit sequence', '& travel distance'] })}
  ${arrow([236, 125], [295, 125])}${arrow([533, 125], [592, 125])}${arrow([830, 125], [889, 125])}${arrow([1127, 125], [1186, 125])}
  <path class="edge" d="M1306,70 C1306,22 1009,22 1009,68" marker-end="url(#arr)"/>
  ${note(1157, 16, 'visit sequence determines unloading access (LIFO)', 'middle')}
  ${note(415, 212, 'quantity, dimensions, weight,', 'middle')}${note(415, 230, 'fragile, requires refrigeration', 'middle')}
  ${note(712, 212, 'weight & space capacity,', 'middle')}${note(712, 230, 'fixed & per-km cost', 'middle')}
  ${note(1009, 212, 'orientation, no overlap,', 'middle')}${note(1009, 230, 'support, fragility', 'middle')}`);

// Outline icons (24×24, stroke = currentColor) for the operating conditions.
const ICON = {
  order: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 2.5h6v3H9z"/><path d="M8.5 10h.01M11 10h4.5M8.5 13.5h.01M11 13.5h4.5M8.5 17h.01M11 17h4.5"/>',
  box: '<path d="M12 2.8l8 4.4v9.6l-8 4.4-8-4.4V7.2z"/><path d="M4 7.2l8 4.4 8-4.4M12 11.6v9.6"/>',
  truck: '<path d="M2.5 6.5h11v9.5h-11z"/><path d="M13.5 9.5h4l3 3.5v3h-7"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
  shield: '<path d="M12 2.8l7.5 3v5.6c0 4.6-3.2 8.3-7.5 9.8-4.3-1.5-7.5-5.2-7.5-9.8V5.8z"/><path d="M8.8 12.2l2.2 2.2 4.2-4.4"/>',
};
const icon = (name) => `<svg class="bg-cond__icon" viewBox="0 0 24 24" aria-hidden="true">${ICON[name]}</svg>`;

const CONDITIONS = [
  ['order', 'Order receipt', 'The customers served in each delivery period are determined by the orders received.'],
  ['box', 'Order characteristics', 'Customers may order many types of pharmaceutical products in small quantities, so the products need to be packed into cardboard boxes before shipment.'],
  ['truck', 'Distribution requirements', 'Packed products need to be delivered by vehicles suited to the characteristics of their load.'],
  ['shield', 'Operational demands', 'Distribution needs to maintain pharmaceutical quality and delivery accuracy at a controlled cost.'],
];

export default {
  number: '1',
  title: 'Background',
  slides: [
    {
      body: `<div class="bg">
        <div class="bg-fact">
          <div class="bg-fact__number">1,076</div>
          <p class="bg-fact__caption">Healthcare facilities as potential customers in the Special Region of Yogyakarta (DIY)</p>
          <dl class="bg-fact__rows">
            <div><dt>Pharmacies</dt><dd>559</dd></div>
            <div><dt>Primary clinics</dt><dd>335</dd></div>
            <div><dt>Main clinics</dt><dd>102</dd></div>
            <div><dt>Hospitals</dt><dd>80</dd></div>
          </dl>
          <p class="bg-fact__source">Source: Dinas Kesehatan DIY (2024), 2023 data.</p>
        </div>
        <div class="bg-cond">
          <h2>Operating Conditions of Pharmaceutical Distribution</h2>
          <ul>
            ${CONDITIONS.map(([k, t, d]) => `<li>${icon(k)}<b>${t}</b><span>${d}</span></li>`).join('')}
          </ul>
        </div>
      </div>`,
    },
    {
      subtitle: 'interrelated decisions',
      body: `
        ${chain}
        <div class="cols--3 cols" style="margin-top:6px">
          <div><p class="label">Packing affects cost</p>
            <p class="small">In a one-dimensional test (80 boxes, 50 destinations), <i>mean best fit</i> yielded a 21.8% lower cost than <i>separated packing and routing</i>. Its 3D model does not yet include LIFO or load stability.</p>
            <p class="source">Liu et al. (2024)</p></div>
          <div><p class="label">Sufficient capacity ≠ feasible load</p>
            <p class="small">Sufficient weight and volume capacity does not guarantee that all cardboard boxes can be placed. Dimensions, orientation, overlap, fragility, and support surfaces restrict the possible positions.</p>
            <p class="source">Wei et al. (2014); Krebs et al. (2021)</p></div>
          <div><p class="label">Visit sequence changes access</p>
            <p class="small">LIFO: the cardboard boxes of the customer being served must be removable without moving the cardboard boxes of subsequent customers. The same route determines both the distance <i>and</i> the feasibility of the arrangement.</p>
            <p class="source">Gendreau et al. (2006)</p></div>
        </div>`,
    },
  ],
};
