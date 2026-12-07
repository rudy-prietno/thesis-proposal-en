// Toolbar under the title rule of the ALNS slides 8.2.4–8.2.7: the instance buttons and, on slides that draw vehicles,
// the "Vehicles used" buttons. The chosen vehicle is shared, so it stays selected between 8.2.4 and 8.2.5;
// choosing another instance clears it.

import { alnsSession } from './shared-runs.js';
import { mountInstancePicker } from './instance-picker.js';

const VEHICLES = 'Vehicles used';
const ALL = 'All';

const shared = { vehicle: null, instance: null, listeners: new Set() };

/** Vehicle chosen with the buttons, or null for all vehicles (also null after the instance changed). */
export const vehicleFocus = () => (shared.instance === alnsSession.params.instance ? shared.vehicle : null);

function setVehicleFocus(vehicle) {
  shared.vehicle = vehicle;
  shared.instance = alnsSession.params.instance;
  shared.listeners.forEach((fn) => fn());
}

/**
 * Prepend the toolbar to the slide content in `root`. With `onVehicle`, the vehicle buttons are shown and the callback
 * runs when the choice changes. Returns { setVehicles(ids, colorOf?), dispose }.
 */
export function mountAlnsToolbar(root, { onVehicle = null } = {}) {
  const bar = document.createElement('div');
  bar.className = 'alns-bar';
  bar.innerHTML = `<div class="alns-bar__inst"></div>${onVehicle ? `<div class="alns-bar__veh">
    <span class="label">${VEHICLES}</span><div class="alns-bar__btns"></div></div>` : ''}`;
  root.firstElementChild.prepend(bar);
  const offPick = mountInstancePicker(root, { host: bar.querySelector('.alns-bar__inst') });
  const btns = bar.querySelector('.alns-bar__btns');
  let ids = [];
  let colorOf = null;

  const paint = () => {
    if (!btns) return;
    const focus = vehicleFocus();
    btns.innerHTML = [['', ALL], ...ids.map((v) => [v, v])].map(([id, text]) =>
      `<button class="btn veh-btn${(focus ?? '') === id ? ' is-on' : ''}" data-veh="${id}">${id && colorOf
        ? `<i style="background:${colorOf(id)}"></i>` : ''}${text}</button>`).join('');
  };
  btns?.addEventListener('click', (e) => {
    const button = e.target.closest('button[data-veh]');
    if (button) setVehicleFocus(button.dataset.veh || null);
  });
  const listener = () => { paint(); onVehicle?.(vehicleFocus()); };
  if (onVehicle) shared.listeners.add(listener);

  return {
    /** Vehicles offered for this iteration; a chosen vehicle that is not among them still gets its button. */
    setVehicles(list, colors = null) {
      const focus = vehicleFocus();
      ids = focus && !list.includes(focus) ? [...list, focus] : list;
      colorOf = colors;
      paint();
    },
    dispose() { shared.listeners.delete(listener); offPick(); bar.remove(); },
  };
}
