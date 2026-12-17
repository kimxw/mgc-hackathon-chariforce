import { box, cyl, strut, at } from './geo.js';
import { matFrame, matAcc, matGrip, matRail2, matSeat } from './materials.js';
import { store } from '../config/store.js';

const THREE = window.THREE;
let root, cyclePivot, crank;
let legPivots = [];

export function buildRehab(parent, W, D) {
  root = new THREE.Group(); root.name = 'Rehab modules'; parent.add(root);
  cyclePivot = crank = null; legPivots = [];
  const acc = store.get().cfg.acc;
  if (acc.handcycle) {
    const x = -W / 2 - 65;
    root.add(at(box(100, 34, 50, matAcc), x + 35, 150, 115));
    root.add(at(cyl(18, 240, matRail2), x, 265, 115));
    cyclePivot = at(new THREE.Group(), x, 370, 115);
    root.add(cyclePivot);
    const reach = -x;
    cyclePivot.add(strut({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 245 }, matFrame, 14));
    cyclePivot.add(strut({ x: 0, y: 0, z: 245 }, { x: reach, y: 0, z: 245 }, matFrame, 14));
    const hub = cyl(46, 110, matAcc, 28); hub.rotation.z = Math.PI / 2;
    cyclePivot.add(at(hub, reach, 0, 245));
    crank = at(new THREE.Group(), reach, 0, 245); cyclePivot.add(crank);
    [-1, 1].forEach(s => {
      crank.add(at(box(18, 100, 20, matRail2), s * 65, s * 50, 0));
      const grip = cyl(17, 100, matGrip); grip.rotation.z = Math.PI / 2;
      crank.add(at(grip, s * 110, s * 100, 0));
    });
  }
  if (acc.knee) {
    [-1, 1].forEach(s => {
      root.add(strut({ x: s * (W / 2 - 25), y: -30, z: D / 2 - 30 }, { x: s * 105, y: 10, z: 330 }, matFrame, 13));
      const joint = at(new THREE.Group(), s * 105, 10, 330);
      root.add(joint); legPivots.push(joint);
      const hinge = cyl(30, 150, matAcc); hinge.rotation.z = Math.PI / 2; joint.add(hinge);
      joint.add(at(box(24, 310, 26, matRail2), 0, -155, -36));
      joint.add(at(box(138, 170, 40, matSeat), 0, -170, -12));
      joint.add(at(box(146, 20, 150, matGrip), 0, -350, 52));
      joint.add(at(box(146, 42, 16, matAcc), 0, -323, -17));
    });
  }
  updateRehab();
}

export function updateRehab(dt = 0) {
  if (!root) return false;
  const s = store.get();
  // Detachable attachments are removed from the transfer demonstration.
  root.visible = s.phase !== 1;
  let moving = false;
  for (const id of ['handcycle', 'knee']) {
    const r = s.rehab[id];
    if (s.phase === 3 && document.body.classList.contains('phases-active') && s.cfg.acc[id]) {
      r.time += dt; moving = true;
    }
  }
  const hand = s.rehab.handcycle;
  if (cyclePivot) {
    crank.rotation.x = hand.time * 1.8;
  }
  const leg = s.rehab.knee;
  const angle = -(20 + 45 * (1 - Math.cos(leg.time * 1.5)) / 2) * Math.PI / 180;
  legPivots.forEach(p => { p.rotation.x = angle; });
  return moving;
}
