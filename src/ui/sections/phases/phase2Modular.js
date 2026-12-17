import { el } from '../../dom.js';
import { store } from '../../../config/store.js';
import { CFG } from '../../../config/options.js';
import { buildSeatParts } from '../../../engine/seat.js';
import { apply } from '../../../engine/apply.js';
import { renderOptionList } from './optionList.js';
import { moduleCount } from '../../../config/pricing.js';

export function buildPhase2() {
  const countEl = el('b', {}, '0');
  function syncCount() { countEl.textContent = String(moduleCount(store.get().cfg)); }
  const list = renderOptionList({
    list: CFG.acc,
    isSelected: id => store.get().cfg.acc[id],
    onSelect: id => {
      store.get().cfg.acc[id] = !store.get().cfg.acc[id];
      buildSeatParts(); apply(); store.set({}); syncCount();
    },
  });

  const rehabCards = CFG.rehab.map(([id, name, desc]) => {
    const select = el('button', { type: 'button', class: 'cf-opt cf-rehab-select', 'aria-pressed': 'false' }, [
      el('span', { class: 'cf-dot' }),
      el('span', {}, [el('span', { class: 'n' }, name), el('span', { class: 's' }, desc)]),
    ]);
    function sync() {
      const on = store.get().cfg.acc[id];
      select.classList.toggle('on', on); select.setAttribute('aria-pressed', String(on));
    }
    select.onclick = () => {
      const s = store.get(); s.cfg.acc[id] = !s.cfg.acc[id];
      s.rehab[id].time = 0;
      buildSeatParts(); store.set({ spin: false, patient: false }); apply(); syncCount(); sync();
    };
    sync(); store.subscribe(sync);
    return select;
  });
  syncCount();

  const leftContent = el('div', {}, [
    el('div', { class: 'cf-grp first' }, [el('h2', {}, 'Attachments'), list]),
    el('div', { class: 'cf-grp' }, [el('h2', {}, 'Rehab modules'), ...rehabCards]),
  ]);
  const rightContent = el('div', {}, [
    el('h2', {}, 'Modules'),
    el('div', { class: 'cf-fitted', style: 'margin-top:0;padding-top:0;border-top:0' }, ['Modules fitted beyond base: ', countEl]),
    el('p', { class: 'cf-note' }, 'Select a rehab module to preview its movement automatically.'),
    el('p', { class: 'cf-note' }, 'Concept preview · rehab pricing pending. Attachments are shown detached during the transfer sequence.'),
    el('p', { class: 'cf-note' }, 'Chassis, lift column and transfer rails are identical in every configuration.'),
  ]);
  return { leftContent, rightContent, refresh: syncCount };
}
