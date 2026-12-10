// 2 Celah Penelitian (research gap) — source: Bab II, Tabel 2.1 (Tinjauan pustaka) and Bab I P10.
import { table } from '../src/deck/markup.js';

const Y = '<span class="yes">✓</span>';
const N = '<span class="no">✗</span>';
const D = '<span class="na">–</span>';

const review = table(
  ['Study', 'Decisions and items loaded', 'Method', 'Scope limitations'],
  [
    ['Lee &amp; Kim (2024)', 'Grouping of pharmaceutical orders by temperature and weight', 'MILP, hybrid GA', 'Homogeneous fleet; no cardboard box formation or 3D arrangement'],
    ['Gendreau et al. (2006)', "Routes and arrangement of customers' cuboid items", 'Nested Tabu Search', 'Homogeneous fleet; item quantities and dimensions as inputs'],
    ['Krebs et al. (2021)', 'Routing with practical loading constraints', 'ALNS, DBLF', 'No cardboard box formation from products'],
    ['Wei et al. (2014)', 'Heterogeneous vehicles, routes, box loading', 'AVNS, EP-based first fit', 'Boxes as inputs; unlimited fleet per vehicle type; no refrigeration'],
    ['Meliani et al. (2022)', 'Routing and loading with heterogeneous vehicles', 'Tabu Search, EP–FFD', 'Fixed box quantities and dimensions'],
    ['Tsao et al. (2024)', 'Packaging container size and arrangement of ordered products', 'FFD, SA, hybrid', 'No routing'],
    ['Liu et al. (2024)', 'Boxes → pallets → trucks, and routing', 'MILP, constructive heuristic', 'No LIFO or stability; geometry at the box level'],
  ],
  { className: 'table' },
);

const matrix = table(
  ['Study', 'Products → cardboard boxes', '3D loading', 'LIFO', 'Heterogeneous fleet', 'Refrigerated', 'Routing'],
  [
    ['Lee &amp; Kim (2024)', N, N, D, N, Y, Y],
    ['Gendreau et al. (2006)', N, Y, Y, N, D, Y],
    ['Krebs et al. (2021)', N, Y, Y, D, D, Y],
    ['Wei et al. (2014)', N, `${Y}<sup>a</sup>`, D, `${Y}<sup>b</sup>`, N, Y],
    ['Meliani et al. (2022)', N, Y, D, Y, D, Y],
    ['Tsao et al. (2024)', Y, N, N, N, D, N],
    ['Liu et al. (2024)', `${Y}<sup>c</sup>`, `${Y}<sup>d</sup>`, N, D, D, Y],
    ['<b>This study</b>', Y, Y, Y, Y, Y, Y],
  ],
  { className: 'table table--compact' },
);

export default {
  number: '2',
  title: 'Research Gap',
  slides: [
    {
      subtitle: 'literature review',
      body: `${review}<p class="source">Wei et al. (2014) serves as the basis of the formulation.<br>
        Liu et al. (2024) serves as the comparison baseline for packing–routing integration.</p>`,
    },
    {
      subtitle: 'research position',
      body: `<div class="cols cols--60">
        <div>${matrix}
          <p class="label" style="margin-top:16px">Legend</p>
          <dl class="legend-list">
            <dt>${Y}</dt><dd>studied</dd>
            <dt>${N}</dt><dd>stated as out of scope</dd>
            <dt>${D}</dt><dd>not a focus</dd>
            <dt><sup>a</sup></dt><dd>75% support ratio; different fragility rule</dd>
            <dt><sup>b</sup></dt><dd>number of vehicles per type not limited</dd>
            <dt><sup>c</sup></dt><dd>packing boxes → pallets, not products → cardboard boxes</dd>
            <dt><sup>d</sup></dt><dd>pallets to trucks; no LIFO or stability</dd>
          </dl></div>
        <div>
          <p class="label">Gap statement</p>
          <p class="lead" style="font-size:25px">In the reviewed studies, cardboard box formation from orders has not been studied together with three-dimensional loading, a heterogeneous fleet with refrigerated vehicles, and the LIFO requirement in <b>a single model</b>.</p>
          <p class="small muted">In Wei et al. and Meliani et al., box quantities and dimensions are fixed inputs. In pharmaceutical distribution, however, both result from packing each customer's order. Therefore, packing decisions need to be linked to vehicle selection and route construction.</p>
        </div></div>`,
    },
  ],
};
