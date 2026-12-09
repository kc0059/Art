// 5 效能是一場考試 — a marble gorge at dusk, a red suspension bridge hung with a row of lanterns: one lantern = one frame.
// b0: the bird walks onto the bridge; the lanterns glow steady.  b1 HERO: it checks them one by one; one flickers
// (a dropped frame), the bird flies to it and the flicker stops.  b2: wide — every lantern steady, the river far below.
import * as THREE from 'three';
import { stage } from '@engine/scene.js';
import { byId } from '../script.js';
import { shell } from './lib/shell.js';
import { paperWorld, paperMat, backdrop, scatter, magpie, conifer, cloudCard } from './lib/paper.js';
import { marbleMat, crag } from './lib/paper-taroko.js';
import { lantern, suspensionBridge } from './lib/props-taroko.js';
import { clearWater } from './lib/paper-water.js';
import { camPath, ink, bump, E, clamp, lerp, hopTo } from './lib/kp.js';

const S = byId('gorge');
const NL = 9, BAD = 5;
export const gorge = {
  id: S.id, title: S.title, enterWith: S.enterWith, bed: S.bed, beats: S.beats, notes: S.notes,
  create(ctx) {
    const st = stage(ctx, { sky: null, fov: 34, near: 0.05, far: 700,
      look: { exposure: 0.95, bloom: 0.75, threshold: 0.95, contrast: 1.1, saturation: 1.1, vignette: 0.42, grain: 0.04, halation: 0.4, warm: 0.07 } });
    const { scene, cam } = st; scene.add(cam);
    const W = paperWorld(scene, { key: '#ffb889', keyDir: [0.6, 0.25, -0.6], keyI: 1.9, sky: '#8a86b8', ground: '#4a3a40', hemiI: 0.55, fog: '#c89a9a', density: 0.012 });
    scene.add(backdrop(W, { top: '#2c2f6a', mid: '#c87f86', bottom: '#ffc08a', horizon: 0.1, sun: true, sunDir: [0.25, 0.05, -1], sunSize: 0.04, sunColor: '#ffe0b0', sunK: 3.5, stars: 0.4 }));
    const cm = paperMat(W, { color: '#ffd8c0', trans: 0.9, opacity: 0.8, grain: 0.4 });
    [[-20, 16, -120, 34, 4], [25, 22, -140, 40, 5]].forEach(([x, y, z, w, h], i) => { const c = new THREE.Mesh(cloudCard({ w, h, seed: 90 + i }), cm); c.position.set(x, y, z); scene.add(c); });

    // the gorge: layered marble walls receding along −z on both sides, a river far below
    const marble = marbleMat(W, { c: ['#ebe6dc', '#c9c2b6', '#a29b92', '#676870'] });
    const GW = 4.35;
    [[3.2, 0, 4.5], [-2, 1.2, 5], [-8, 2.6, 6], [-16, 4.5, 8], [-28, 7, 10], [-45, 10, 12]].forEach(([z, open, top], i) => {
      for (const side of [-1, 1]) {
        const w = 14, m = new THREE.Mesh(crag({ w, h: 14 + top, seed: 10 + i * 2 + (side > 0 ? 1 : 0), jag: 0.9, below: 4, depth: 0.5 }), marble);
        m.position.set(side > 0 ? GW + open : -GW - open - w, -14, z); scene.add(m);
      }
    });
    const back = new THREE.Mesh(crag({ w: 40, h: 22, seed: 99, jag: 1.2, below: 4, depth: 0.5 }), marbleMat(W, { c: ['#b9b0b4', '#9a919a', '#7d7686', '#5e5a6a'] })); back.position.set(-20, -14, -70); scene.add(back);
    scene.add(clearWater(W, { size: [30, 140], center: [0, -50], color: '#3f9aa6', color2: '#d8f6ee', depth: '#1f5a6a', flow: [0, 0.6], y: -9, alpha: 0.85 }));
    const conM = paperMat(W, { color: '#2f5a3c', color2: '#40704a', trans: 0.3, sway: 0.15, inst: true, ic: true, mottle: 3 });
    scene.add(scatter(conifer({ h: 2.2, r: 0.7, tiers: 4, seed: 4 }), conM, 40, (i, R) => { const side = i % 2 ? 1 : -1; return { p: [side * (GW + 0.5 + R() * 6), 0.3 + R() * 1.5, -R() * 16], r: R() * 6.28, s: 0.6 + R() * 0.7, c: '#ffffff' }; }, 11));

    // the bridge + its lanterns (one lantern = one frame)
    const bridge = suspensionBridge(W, { span: GW * 2 }); bridge.group.position.set(-GW, 0, 0); scene.add(bridge.group);
    const LX = (i) => -GW + 0.75 + i * ((GW * 2 - 1.5) / (NL - 1));
    const lamps = [...Array(NL)].map((_, i) => { const l = lantern(W, { r: 0.13, h: 0.3, cord: 0.25, k: 1.6 }); l.group.position.set(LX(i), 0.55, 0.86); scene.add(l.group); return l; });
    const mark = ink(ctx, '掉格', { size: 60, color: '#ffe2b0', scale: 0.0034 }); scene.add(mark.group);

    const bird = magpie(W, { scale: 0.3 }); scene.add(bird.group);
    const FOOT = 0.27 * 0.3, A = new THREE.Vector3(), B = new THREE.Vector3(), V = new THREE.Vector3();
    const START = new THREE.Vector3(-GW + 0.2, FOOT + 0.02, 0.35), WALK = new THREE.Vector3(-GW + 1.6, FOOT + 0.02, 0.35);
    const AT_BAD = new THREE.Vector3(LX(BAD), 0.86 + FOOT, 0.86);

    const cut = camPath(cam, { p: [-1.5, 1.6, 9.5], t: [-2.6, 0.5, 0], fov: 34 }, [
      [0, 0, 5.5, { p: [-1.6, 1.15, 4.6], t: [-2.6, 0.45, 0.3], fov: 32 }, E.io2],
      [1, 0, 3.5, { p: [1.0, 1.35, 4.8], t: [0.3, 0.75, 0.4], fov: 32 }],
      [1, 5.0, 8.0, { p: [1.6, 1.25, 3.6], t: [LX(BAD), 0.85, 0.7], fov: 30 }],
      [2, 0, 4.0, { p: [0.5, 2.8, 12.5], t: [0, -0.6, -4], fov: 38 }],
    ], { sway: 0.02 });
    const sh = shell(ctx, st, 'gorge');
    return {
      update(s) {
        cut(s); W.tick(s, cam); const t = s.t;
        // the bird: walks on in b0, flies to the bad lantern's rail in b1, back to the deck in b2
        const walk = s.k(0, 0.6, 5.0, E.io2), fly = s.k(1, 5.2, 6.8, E.io2), back = s.k(2, 0.4, 2.0, E.io2);
        V.lerpVectors(START, WALK, walk); V.y += Math.abs(Math.sin(walk * 18)) * 0.03 * (walk > 0 && walk < 1 ? 1 : 0);
        if (fly > 0) { A.copy(V); hopTo(V, A, AT_BAD, fly, 0.9); }
        if (back > 0) { A.copy(V); B.set(LX(BAD) + 0.6, FOOT + 0.02, 0.1); hopTo(V, A, B, back, 0.5); }
        bird.group.position.copy(V);
        const facing = fly > 0 && back <= 0 ? lerp(0, -0.9, fly) : 0;
        bird.group.rotation.set(0, facing + (walk >= 1 && fly <= 0 ? Math.sin(t * 0.8) * 0.5 : 0), 0);
        const air = Math.max(bump(fly), bump(back));
        bird.pose(t, { flap: air * 0.9, fold: 1 - air, glow: 0.5 + 0.5 * s.k(1, 7.0, 8.0) });
        // lanterns: a soft wave of checking light; the bad one flickers until fixed
        const scan = s.k(1, 0.4, 5.0, E.lin) * (NL + 1) - 0.5, fixed = s.k(1, 7.0, 7.8, E.lin);
        lamps.forEach((l, i) => {
          let k = 1.5 + 0.9 * Math.exp(-((scan - i) ** 2) * 1.5);
          if (i === BAD && s.n > 1 && s.k(1, 1.5, 2.0) > 0) { const fl = Math.sin(t * 37) * Math.sin(t * 11.3) > 0.1 ? 1 : 0.05; k = lerp(k * fl, 2.2, fixed); }
          l.set(k); l.group.rotation.z = Math.sin(t * 1.1 + i) * 0.04;
        });
        const bad = s.k(1, 2.0, 2.6) * (1 - fixed);
        mark.group.position.set(LX(BAD), 1.35 + Math.sin(t * 2) * 0.02, 0.9); mark.show(bad);
        sh.update(s);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
