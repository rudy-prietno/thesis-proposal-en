// The three instances offered on every ALNS slide (8.2.1–8.2.7). All come from ep-alns and are verified by
// tests/verify_engine.sh. The X0 notes are checked there too (strategy that gives X0 and the vehicles it uses).
import sim from './demo-instance.js';
import n021 from './demo-instance-n021.js';
import n015 from './demo-instance-n015.js';

/** Customers, distinct products ordered (and how many of them are refrigerated) and units in primary packs. */
function summary(data) {
  const products = new Map(data.products.map((p) => [p.id, p]));
  const ordered = new Set(data.orders.map((o) => o.product));
  return {
    customers: data.customers.filter((c) => c.id !== '0').length,
    products: ordered.size,
    cold: [...ordered].filter((id) => products.get(id).cold).length,
    units: data.orders.reduce((s, o) => s + o.quantity, 0),
  };
}

export const INSTANCES = [
  { key: 'sim', data: sim, name: '25-customer example', x0: 'X₀ vans only; both strategies equal' },
  { key: 'n021', data: n021, name: 'N025-021', x0: 'X₀ motorcycles + vans, from the first strategy' },
  { key: 'n015', data: n015, name: 'N025-015', x0: 'X₀ vans, from the second strategy (lower cost)' },
].map((r, i) => ({ ...r, no: i + 1, ...summary(r.data) }));

export const DEFAULT_INSTANCE = 'sim';
export const instanceInfo = (key) => INSTANCES.find((r) => r.key === key) ?? INSTANCES[0];
export const instanceData = (key) => instanceInfo(key).data;

/** Option text: "2 · N025-021 · 57 pharmaceutical products, 5 refrigerated" */
export const instanceOption = (r) => `${r.no} · ${r.name} · ${r.products} pharmaceutical products, ${r.cold} refrigerated`;

/** Detail line: "25 customers · 818 units · X₀ motorcycles + vans, from the first strategy" */
export const instanceDetail = (r) => `${r.customers} customers · ${r.units.toLocaleString('en-US')} units · ${r.x0}`;
