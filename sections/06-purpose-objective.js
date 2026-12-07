// 6 Tujuan Penelitian dan Fungsi Tujuan — source: Bab I §1.4–1.5, Bab III Pers. 3.1.
import { eq } from '../src/deck/markup.js';

/** Line icons for the three constraint groups (stroke only, accent colour). */
const icon = (paths) => `<svg viewBox="0 0 48 48" width="44" height="44" fill="none" stroke="currentColor"
  stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const ICONS = {
  carton: icon('<path d="M24 6 40 14v20L24 42 8 34V14z"/><path d="M8 14l16 8 16-8M24 22v20"/>'),
  truck: icon('<path d="M5 13h24v20H5zM29 20h8l6 7v6H29z"/><circle cx="13" cy="35" r="4" fill="var(--paper)"/><circle cx="35" cy="35" r="4" fill="var(--paper)"/>'),
  route: icon('<circle cx="11" cy="36" r="5"/><circle cx="37" cy="12" r="5"/><path d="M15 33l18-18"/><circle cx="29" cy="30" r="4"/>'),
};


export default {
  number: '6',
  title: 'Research Objective and Objective Function',
  slides: [
    {
      body: `<div class="obj">
        <div class="obj__left">
          <p class="label label--accent">Research objective</p>
          <p class="obj__aim">To minimize the total cost of pharmaceutical distribution with a heterogeneous fleet through a two-stage optimization approach.</p>
          <p class="small" style="margin:0 0 10px">Taking into account three main constraints:</p>
          <div class="obj__icons">
            <div>${ICONS.carton}<span>Product packing</span></div>
            <div>${ICONS.truck}<span>3D loading</span></div>
            <div>${ICONS.route}<span>Vehicle routing</span></div>
          </div>
          <p class="label label--accent obj__rule">Research benefits</p>
          <ul class="list small">
            <li>Understanding the effect of packing configurations on space utilization, loading feasibility, and total distribution cost.</li>
            <li>Providing a reference for pharmaceutical wholesalers (PBF) in planning packing, loading, vehicle selection, and route construction.</li>
          </ul>
        </div>
        <div class="obj__right">
          <p class="label label--accent">Objective function (3.1)</p>
          ${eq`\min f(\mathbf x)=\underbrace{\sum_{(i,j)\in E}\sum_{k\in K}x_{ijk}\,d_{ij}\,c_{k2}}_{\text{Travel cost}}
            +\underbrace{\sum_{j\in C}\sum_{k\in K}x_{0jk}\,c_{k1}}_{\text{Vehicle fixed cost}}`}
          <p class="small" style="margin:0 0 6px">The total distribution cost is calculated from two components:</p>
          <div class="obj__terms">
            <div>
              <h3>Travel cost</h3>
              <p class="small">Non-fuel cost based on the distance traveled on all routes, including the return trip to the depot. The rate c<sub>k2</sub> is a simulation parameter (IDR 500, 1,700, 1,850/km).</p>
              ${eq`T_k=Q_k^{\mathrm{BBM}}\,e_k`}
              <p class="small">A vehicle's maximum travel distance is determined by its tank capacity and fuel efficiency.</p>
            </div>
            <div>
              <h3>Vehicle fixed cost</h3>
              <p class="small">Charged once for each vehicle used and includes one full tank of fuel, with no deduction for remaining fuel.</p>
              ${eq`m_k^{\mathrm{BBM}}=Q_k^{\mathrm{BBM}}p_k,\qquad c_{k1}=m_k^{\mathrm{BBM}}+h_k`}
            </div>
          </div>
        </div>
      </div>
      <div class="obj__link">
        <p class="label label--accent">Link between packing and the objective function</p>
        <div class="obj__linkrow">
          <div class="chain">
            <span>Product packing</span><i>→</i><span>Cardboard profile</span><i>→</i><span>Vehicles and routes</span><i>→</i>
            <span class="is-end">Total distribution cost</span>
          </div>
          <p class="small">Cardboard cost is not included directly in the objective function. However, the number, dimensions, weight, and characteristics of the cardboard boxes affect vehicle selection and route construction and therefore affect the total distribution cost.</p>
        </div>
      </div>`,
    },
  ],
};
