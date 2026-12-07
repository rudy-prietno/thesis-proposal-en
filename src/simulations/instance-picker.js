// Instance choice shared by every ALNS simulation (8.2.1, 8.2.4–8.2.7), shown in the slide header.
// Changing it switches X0 and the shared ALNS run on all those slides.

import { INSTANCES, instanceInfo, instanceOption, instanceDetail } from '../data/instances.js';
import { alnsSession } from './shared-runs.js';

const LABEL = 'Instance';

/** Put the picker in the header of the slide that holds `root`; returns a dispose function. */
export function mountInstancePicker(root) {
  const head = root.closest('.slide')?.querySelector('.slide__head');
  if (!head) return () => {};
  const el = document.createElement('div');
  el.className = 'inst-pick';
  el.innerHTML = `<label><span class="label">${LABEL}</span><select>${INSTANCES.map((r) =>
    `<option value="${r.key}">${instanceOption(r)}</option>`).join('')}</select></label>
    <small></small>`;
  head.append(el);
  const select = el.querySelector('select');
  const note = el.querySelector('small');
  const sync = () => {
    const r = instanceInfo(alnsSession.params.instance);
    select.value = r.key;
    note.textContent = instanceDetail(r);
  };
  select.addEventListener('change', () => alnsSession.setInstance(select.value));
  sync();
  const off = alnsSession.subscribe(sync);
  return () => { off(); el.remove(); };
}
