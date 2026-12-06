// EP-assisted construction of the initial solution X0 (thesis Eq. 3.27–3.30).
// Port of ep_alns/routing/construction/ep_insertion.py.

import { RoutingProblem, loadingUtilization } from './routing.js';
import { compareTuples, minBy, product, sortedBy } from './numeric.js';

/**
 * Fixed priority key: fewest eligible vehicles |A_c| (weight, reefer and each
 * cardboard fitting alone), larger exterior volume V_c, shorter round trip, ID.
 */
export function customerPriority(problem, customer) {
  const boxes = problem.groups.get(customer);
  const eligible = problem.fleet.filter((v) => {
    if (problem.mass.get(customer) > v.maxGrams || (problem.cold.get(customer) && !v.reefer)) return false;
    return boxes.every((b) => {
      const [l, w, h] = b.kind.outer;
      return [[l, w, h], [w, l, h]].some((s) => s.every((d, i) => d <= v.size[i]));
    });
  });
  const volume = boxes.reduce((s, b) => s + product(b.kind.outer), 0);
  return { key: [eligible.length, -volume, problem.distance([customer]), customer], eligible: eligible.map((v) => v.id), volume };
}

class EPInsertionSearch {
  constructor(instance, packing) {
    this.problem = new RoutingProblem(instance, packing.cardboards, packing.config);
    this.fleet = this.problem.fleet;
    this.attempts = [];
    this.cache = new Map();
    this.epCalls = 0;
  }

  load(vehicleId, visits) {
    const key = `${vehicleId}|${visits.join(',')}`;
    if (!this.cache.has(key)) {
      this.epCalls++;
      this.cache.set(key, this.problem.load(vehicleId, visits));
    }
    return this.cache.get(key);
  }

  /** Screen the closed route, then run EP on a separate load (Eq. 3.27–3.28). */
  probe(customer, vehicle, visits, plans, phase, { position = null, displaced = null } = {}) {
    const p = this.problem;
    const oldVisits = plans[vehicle.id] ? plans[vehicle.id].route.slice(1, -1) : [];
    const cost = p.routeCost(vehicle.id, visits);
    const reasons = p.screenReasons(vehicle.id, visits);
    if (!Number.isFinite(cost)) reasons.push('nonfinite cost');
    let load = null;
    if (!reasons.length) {
      load = this.load(vehicle.id, visits);
      reasons.push(...load.errors);
    }
    const attempt = {
      customer, vehicle: vehicle.id, phase, position, displaced, route: ['0', ...visits, '0'],
      distance: p.distance(visits),
      deltaCost: cost - p.routeCost(vehicle.id, oldVisits),
      deltaDistance: p.distance(visits) - p.distance(oldVisits),
      status: reasons.length ? 'rejected' : 'feasible',
      reason: reasons.join('; '),
    };
    this.attempts.push(attempt);
    return reasons.length ? null : { load, attempt };
  }

  /** Every vehicle (by ID) and every insertion position, including unused units. */
  options(customer, plans, phase, displaced = null) {
    const result = [];
    for (const vehicle of this.fleet) {
      const visits = plans[vehicle.id] ? plans[vehicle.id].route.slice(1, -1) : [];
      for (let position = 0; position <= visits.length; position++) {
        const candidate = [...visits.slice(0, position), customer, ...visits.slice(position)];
        const option = this.probe(customer, vehicle, candidate, plans, phase, { position, displaced });
        if (option) result.push(option);
      }
    }
    return result;
  }

  static insertionKey(o) {
    const a = o.attempt;
    return [a.deltaCost, a.deltaDistance, a.vehicle, a.position];
  }

  static commit(plans, option) {
    return { ...plans, [option.load.vehicle.id]: option.load };
  }

  totals(plans) {
    const routes = Object.fromEntries(Object.entries(plans).map(([k, l]) => [k, l.route.slice(1, -1)]));
    return [this.problem.totalCost(routes), this.problem.totalDistance(routes)];
  }

  /** Remove one served customer, insert the pending one, reinsert the removed one. */
  recover(customer, plans) {
    const [beforeCost, beforeDistance] = this.totals(plans);
    const served = Object.values(plans).flatMap((l) => l.route.slice(1, -1)).sort();
    let best = null;
    let bestKey = null;
    let selected = [];
    for (const displaced of served) {
      const source = Object.values(plans).find((l) => l.route.includes(displaced));
      const visits = source.route.slice(1, -1).filter((c) => c !== displaced);
      let reduced = { ...plans };
      let removal = null;
      if (visits.length) {
        removal = this.probe(displaced, source.vehicle, visits, plans, 'recovery-remove', { displaced });
        if (!removal) continue;
        reduced = EPInsertionSearch.commit(reduced, removal);
      } else {
        delete reduced[source.vehicle.id];
      }
      for (const first of this.options(customer, reduced, 'recovery-pending', displaced)) {
        const intermediate = EPInsertionSearch.commit(reduced, first);
        for (const second of this.options(displaced, intermediate, 'recovery-reinsert', displaced)) {
          const complete = EPInsertionSearch.commit(intermediate, second);
          const [cost, distance] = this.totals(complete);
          const key = [cost - beforeCost, distance - beforeDistance];
          if (bestKey === null || compareTuples(key, bestKey) < 0) {
            best = complete;
            bestKey = key;
            selected = [removal, first, second].filter(Boolean).map((o) => o.attempt);
          }
        }
      }
    }
    for (const row of selected) row.status = 'selected';
    return best;
  }
}

/**
 * Build X0 deterministically: fixed customer priority, cheapest EP-feasible
 * insertion by (ΔF, ΔD, vehicle ID, position), bounded one-customer recovery.
 * `steps` records, per customer, every probe and the committed plan for playback.
 */
export function constructInitialSolution(instance, packing) {
  const search = new EPInsertionSearch(instance, packing);
  const order = sortedBy(search.problem.customers, (c) => customerPriority(search.problem, c).key);
  let plans = {};
  const steps = [];
  let recoveries = 0;
  const unserved = new Set(order);
  for (const customer of order) {
    const first = search.attempts.length;
    const options = search.options(customer, plans, 'direct');
    let recovered = false;
    if (options.length) {
      const chosen = minBy(options, EPInsertionSearch.insertionKey);
      chosen.attempt.status = 'selected';
      plans = EPInsertionSearch.commit(plans, chosen);
    } else {
      const result = search.recover(customer, plans);
      if (!result) break;
      plans = result;
      recovered = true;
      recoveries++;
    }
    unserved.delete(customer);
    steps.push({ customer, recovered, attempts: search.attempts.slice(first), routes: routesOf(plans) });
  }
  const loads = Object.keys(plans).sort().map((k) => plans[k]);
  const [cost, distance] = search.totals(plans);
  const errors = unserved.size ? [`Heuristic construction failure: unserved customers ${[...unserved].sort()}`] : [];
  return {
    order, steps, loads, cost, distance, errors, recoveries,
    attempts: search.attempts.length, epCalls: search.epCalls,
    PRM: errors.length ? null : loadingUtilization(packing.cardboards, loads),
  };
}

const routesOf = (plans) =>
  Object.fromEntries(Object.keys(plans).sort().map((k) => [k, plans[k].route.slice(1, -1)]));
