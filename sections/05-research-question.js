// 5 Pertanyaan Penelitian — one main question and three sub-questions, one per stage.
// Derived from Rumusan Masalah (§1.2) and the test design (§3.4).

import { openCarton, boxTruck } from '../src/deck/illustrations.js';

/** PP3: final cost without vs with Stage 1 (conceptual bars, no data). */
function barsArt() {
  return `<svg viewBox="0 0 300 190" class="art-svg" aria-hidden="true">
    <defs><marker id="rq-arr" viewBox="0 0 10 10" refX="5" refY="9" markerWidth="9" markerHeight="9" orient="auto">
      <path d="M1,0 L5,9 L9,0" fill="none" stroke="#2f6f4f" stroke-width="1.8"/></marker></defs>
    <line x1="40" y1="20" x2="40" y2="150" stroke="#a7a294" stroke-width="2"/>
    <line x1="40" y1="150" x2="280" y2="150" stroke="#a7a294" stroke-width="2"/>
    <rect x="66" y="52" width="72" height="98" fill="#aaa69c"/>
    <rect x="182" y="86" width="72" height="64" fill="#2f6f4f" opacity="0.8"/>
    <path d="M102,38 H218 V72" fill="none" stroke="#2f6f4f" stroke-width="2" stroke-dasharray="6 5"/>
    <path d="M211,68 L218,78 L225,68" fill="none" stroke="#2f6f4f" stroke-width="2"/>
    <text x="102" y="172" text-anchor="middle" class="rq-axis">Without Stage 1</text>
    <text x="218" y="172" text-anchor="middle" class="rq-axis">With Stage 1</text>
  </svg>`;
}

// ------------------------------------------------------------------- cards

const card = ({ tag, art, title, question, method, measure }) => `<article class="rq-card">
    <p class="rq-tag">${tag}</p>
    <div class="rq-art">${art}</div>
    <h3>${title}</h3>
    <p class="rq-question">${question}</p>
    <dl class="rq-meta"><dt>Method</dt><dd>${method}</dd><dt>Measure</dt><dd>${measure}</dd></dl>
  </article>`;

export default {
  number: '5',
  title: 'Research Questions',
  slides: [{
    body: () => `<p class="rq-main">How can the total pharmaceutical distribution cost be minimized while satisfying packing, three-dimensional loading, and routing constraints?</p>
      <div class="rq-cards">
        ${card({ tag: 'RQ1 · Stage 1', art: openCarton(), title: 'Product packing',
          question: 'How does the EP configuration affect the number of cardboard boxes and their volume utilization for pharmaceutical orders?',
          method: 'EP with <i>First Fit Decreasing</i> (FFD) and <i>Best Fit Decreasing</i> (BFD)', measure: 'Number of cardboard boxes and cardboard volume utilization' })}
        ${card({ tag: 'RQ2 · Stage 2', art: boxTruck(), title: 'Loading and routing',
          question: 'How can the vehicles and routes with the lowest cost found be determined while satisfying all constraints?',
          method: 'EP-based construction + ALNS', measure: 'Total cost, feasibility, and cargo space utilization' })}
        ${card({ tag: 'RQ3 · Stage 1 + 2', art: barsArt(), title: 'Effect of two-stage optimization',
          question: 'How large is the difference in total distribution cost without and with Stage 1 optimization?',
          method: 'Paired comparison', measure: 'Relative difference in total distribution cost' })}
      </div>
      <dl class="rq-terms">
        <div><dt><i>Extreme Point</i> (EP)</dt><dd>A three-dimensional placement heuristic in which objects are placed at candidate points (extreme points) generated from the corners of objects already placed (Crainic et al., 2008).</dd></div>
        <div><dt><i>Adaptive Large Neighborhood Search</i> (ALNS)</dt><dd>A metaheuristic that improves a solution by removing some customers and then reinserting them; operators are selected adaptively according to their performance (Ropke &amp; Pisinger, 2006).</dd></div>
      </dl>`,
  }],
};
