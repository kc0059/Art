// 4 九站製作線 — a mountain railway in the afternoon: nine signboards along the line, one per production phase.
// b0: the little train waits, the bird on its roof.  b1 HERO: the train runs the line; each signboard lights as it
// passes.  b2: a high wide shot of all nine lit boards.
import * as THREE from 'three';
import { stage } from '@engine/scene.js';
import { byId } from '../script.js';
import { shell } from './lib/shell.js';
import { paperWorld, paperMat, backdrop, scatter, magpie, conifer, broadleaf, cloudCard } from './lib/paper.js';
import { trackGeo, tag, ballastMat, RAIL_TOP } from './lib/paper-alishan.js';
import { trainCar, kit } from './lib/props-alishan.js';
import { camPath, hills, bump, E, clamp, lerp } from './lib/kp.js';

const S = byId('rail');
const PHASES = ['0 骨架', '1 故事', '2 腳本', '3 美術', '4 場景', '5 審查', '6 教學層', '7 效能', '8 發布'];
const SX = (i) => -12 + i * 3.2;
export const rail = {
  id: S.id, title: S.title, enterWith: S.enterWith, bed: S.bed, cut: S.cut, beats: S.beats, notes: S.notes,
  create(ctx) {
    const st = stage(ctx, { sky: null, fov: 32, near: 0.05, far: 700,
      look: { exposure: 0.97, bloom: 0.55, threshold: 1.0, contrast: 1.08, saturation: 1.08, vignette: 0.35, grain: 0.035, halation: 0.3, warm: 0.05 } });
    const { scene, cam } = st; scene.add(cam);
    const W = paperWorld(scene, { key: '#ffe6c0', keyDir: [-0.5, 0.6, 0.5], keyI: 2.3, sky: '#a8c0e0', ground: '#5a5a40', hemiI: 0.5, fog: '#d8dccc', density: 0.006 });
    scene.add(backdrop(W, { top: '#4a78c0', mid: '#a6c4e2', bottom: '#f0e4c8', horizon: 0.08 }));
    hills(scene, W, [['#8a9cc0', 380, 34, -210, 61], ['#7790a6', 260, 20, -150, 62], ['#62806c', 170, 10, -95, 63], ['#4f6e50', 110, 5, -55, 64]]);
    const cm = paperMat(W, { color: '#ffffff', trans: 0.9, opacity: 0.85, grain: 0.4 });
    [[-60, 22, -170, 40, 6], [30, 30, -190, 50, 7], [70, 18, -150, 30, 4]].forEach(([x, y, z, w, h], i) => { const c = new THREE.Mesh(cloudCard({ w, h, seed: 80 + i }), cm); c.position.set(x, y, z); scene.add(c); });

    const grass = new THREE.Mesh(new THREE.PlaneGeometry(400, 200), paperMat(W, { color: '#7d9a52', color2: '#8fae60', trans: 0, mottle: 1.5 })); grass.rotation.x = -Math.PI / 2; scene.add(grass);
    const railM = paperMat(W, { color: '#3a3330', color2: '#4a403a', trans: 0.05, solid: true });
    const slpM = paperMat(W, { color: '#7e5a3a', color2: '#9a7048', trans: 0.08, mottle: 5, grain: 1.6, solid: true });
    { const t = trackGeo([[-60, 0], [60, 0]], { gauge: 0.45, every: 0.22, ballast: 0.3 }); scene.add(new THREE.Mesh(t.rails, railM), new THREE.Mesh(t.sleepers, slpM), new THREE.Mesh(t.ballast, ballastMat(W))); }
    const conM = paperMat(W, { color: '#2f5a3c', color2: '#40704a', trans: 0.3, sway: 0.15, inst: true, ic: true, mottle: 3 });
    scene.add(scatter(conifer({ h: 4, r: 1.1, tiers: 5, seed: 2 }), conM, 160, (i, R) => ({ p: [(R() - 0.5) * 110, 0, -4 - R() * 40], r: R() * 6.28, s: 0.6 + R() * 0.9, c: ['#ffffff', '#d8e8d0', '#c8dcc0'][i % 3] }), 7));
    const bM = paperMat(W, { color: '#4f7a42', color2: '#65904e', trans: 0.35, sway: 0.2, inst: true, ic: true, mottle: 3 });
    scene.add(scatter(broadleaf({ h: 2.6, r: 1.3, seed: 8 }), bM, 30, (i, R) => ({ p: [(R() > 0.5 ? 1 : -1) * (24 + R() * 30), 0, 3 + R() * 6], r: R() * 6.28, s: 0.6 + R() * 0.6, c: '#ffffff' }), 9));

    // the nine signboards: a post, a paper board with the phase name, a lamp on top
    const postM = paperMat(W, { color: '#5a3e28', color2: '#6a4a30', trans: 0, solid: true });
    const signs = PHASES.map((w, i) => {
      const G = new THREE.Group(); G.position.set(SX(i), 0, -1.15); scene.add(G);
      for (const dx of [-0.42, 0.42]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.2, 0.06), postM); p.position.set(dx, 0.6, 0); G.add(p); }
      const tg = tag(ctx, W, w, { w: 1.1, h: 0.42, size: 80, scale: 0.0034, color: '#f6ecd4', ink: '#3a2412', gold: 0.5, glow: '#ffbf60', glowK: 0 });
      tg.group.position.set(0, 1.05, 0.04); G.add(tg.group);
      const lampM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.05, 0.04, 0.03), fog: false });
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), lampM); lamp.position.set(0, 1.42, 0.02); G.add(lamp);
      return { tg, lampM };
    });

    // the train: a diesel + two coaches; the bird rides the loco's roof
    const train = new THREE.Group(); scene.add(train);
    { const K = kit(); trainCar(W, K, { x0: 0, L: 1.5, loco: true, G: 0.45 }); trainCar(W, K, { x0: -1.6, L: 1.7, G: 0.45 }); trainCar(W, K, { x0: -3.4, L: 1.7, G: 0.45 }); K.build(train); }
    train.position.y = 0.022;
    const bird = magpie(W, { scale: 0.3 }); train.add(bird.group);
    bird.group.position.set(-0.55, RAIL_TOP + 0.2 + 0.62 + 0.035 + 0.27 * 0.3, 0); bird.group.rotation.y = 0;
    const X0 = -15.5, X1 = SX(8) + 4.5;

    const cut = camPath(cam, { p: [-17.5, 1.4, 4.6], t: [-14.2, 0.75, -0.4], fov: 32 }, [
      [0, 0.5, 5.5, { p: [-16.6, 1.15, 3.6], t: [-14.6, 0.95, -0.2], fov: 30 }, E.io2],
      [2, 0, 3.8, { p: [1.0, 3.0, 9.0], t: [0.6, 0.9, -1.2], fov: 42 }],
    ], { sway: 0.02, follow: (P, T, s) => {
      const k = s.k(1, 0, 1.2, E.io2) * (1 - s.k(2, 0, 3.8, E.io3)); if (k <= 0) return;
      const x = train.position.x; P.lerp(new THREE.Vector3(x - 3.4, 1.45, 4.4), k); T.lerp(new THREE.Vector3(x + 1.2, 0.9, -0.8), k);
    } });
    const sh = shell(ctx, st, 'rail');
    return {
      update(s) {
        const t = s.t, run = s.k(1, 0.3, 10.6, E.io2), tail = s.k(2, 0, 4.5, E.lin);
        const x = lerp(X0, X1, run) + tail * 3.0; train.position.x = x;
        train.position.y = 0.022 + (run > 0 && run < 1 ? Math.sin(t * 22) * 0.002 : 0);
        cut(s); W.tick(s, cam);
        const moving = run > 0 && run < 1 ? 1 : 0;
        bird.pose(t, { flap: moving * 0.15, fold: 1 - moving * 0.3, glow: 0.4 + 0.6 * run, tail: moving * 0.2 });
        signs.forEach((q, i) => {
          const lit = clamp((x - SX(i) + 0.2) / 0.9);
          q.tg.mat.uniforms.uEmit.value.set(1, 0.62, 0.25).multiplyScalar(0.55 * lit);
          q.lampM.color.setRGB(0.05 + 3.2 * lit, 0.04 + 2.0 * lit, 0.03 + 0.7 * lit);
          q.tg.show(1);
        });
        sh.update(s);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
