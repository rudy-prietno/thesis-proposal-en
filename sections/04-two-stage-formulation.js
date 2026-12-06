// 4 Optimasi Dua Tahap — source: Bab III §3.3.2. Follows from the two linked
// sub-problems of slide 3; the packing profile is fixed input for Stage 2.
import { productCubes, openCarton, closedCartons, truckAndRoute } from '../src/deck/illustrations.js';

const step = ({ tag = '', art, title, text, profile = false }) => `<div class="stage-card${profile ? ' is-profile' : ''}">
    ${tag ? `<p class="stage-card__tag">${tag}</p>` : ''}
    <div class="stage-card__art">${art}</div>
    <h3>${title}</h3><p>${text}</p>
  </div>`;

export default {
  number: '4',
  title: 'Two-Stage Optimization',
  slides: [{
    body: () => `<p class="lead" style="max-width:none;font-size:24px;margin-bottom:22px">The problem is solved sequentially, from the packing of pharmaceutical products to vehicle selection and distribution route construction.</p>
      <div class="stages">
        ${step({ art: productCubes(), title: 'Orders', text: "Each customer's pharmaceutical products" })}<i>→</i>
        ${step({ tag: 'Stage 1', art: openCarton(), title: 'Product packing',
          text: 'Determines the cardboard types and the arrangement of products inside the cardboard boxes' })}<i>→</i>
        ${step({ art: closedCartons(), title: 'Cardboard profile', text: 'Quantity, dimensions, weight, and attributes', profile: true })}<i>→</i>
        ${step({ tag: 'Stage 2', art: truckAndRoute(), title: 'Loading and routing',
          text: 'Determines the load arrangement, vehicles, and routes with the lowest cost found' })}
        <p class="stage-note">The cardboard profile is a fixed input throughout Stage 2 optimization.</p>
      </div>
      <div class="why">
        <p class="label label--accent">Why two stages?</p>
        <div class="why__items">
          <div><h3><b>01</b>Inter-stage dependency</h3>
            <p>The packing result determines the load characteristics on which vehicle selection and route construction are based.</p></div>
          <div><h3><b>02</b>Separation of optimization processes</h3>
            <p>Changes to vehicles and routes do not require the products to be repacked.</p></div>
        </div>
      </div>`,
  }],
};
