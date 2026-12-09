// 3 停在投影片上 — a river ferry landing in the morning. Paper boats drift down, each carrying ONE card.
// b0: the bird rides a boat in; it docks.  b1 HERO: the card stands up and grows into a slide on the landing; the bird
// hops to the post beside it and holds still while the other boats keep drifting.  b2: a closer, quiet hold.
import * as THREE from 'three';
import { stage } from '@engine/scene.js';
import { rng } from '@engine/engine/util.js';
import { byId } from '../script.js';
import { shell } from './lib/shell.js';
import { paperWorld, paperMat, backdrop, scatter, magpie, broadleaf, bambooStalk, cloudCard } from './lib/paper.js';
import { clearWater, stoneGeo, reedGeos } from './lib/paper-water.js';
import { origamiBoat } from './lib/props-water.js';
import { camPath, hills, glowCard, rectPts, ink, bump, E, clamp, lerp, hopTo } from './lib/kp.js';

const S = byId('river');
const CARDS = ['一個重點', '一個重點', '一個重點', '一個重點'];
export const river = {
  id: S.id, title: S.title, enterWith: S.enterWith, bed: S.bed, beats: S.beats, notes: S.notes,
  create(ctx) {
    const st = stage(ctx, { sky: null, fov: 32, near: 0.05, far: 600,
      look: { exposure: 0.95, bloom: 0.55, threshold: 1.0, contrast: 1.1, saturation: 1.1, vignette: 0.38, grain: 0.035, halation: 0.3, warm: 0.03 } });
    const { scene, cam } = st; scene.add(cam);
    const W = paperWorld(scene, { key: '#fff0d6', keyDir: [0.5, 0.75, 0.4], keyI: 2.3, sky: '#a9c7e6', ground: '#6c6250', hemiI: 0.55, fog: '#c8d8de', density: 0.008 });
    scene.add(backdrop(W, { top: '#4f86c8', mid: '#a7c8e0', bottom: '#e2ece6', horizon: 0.05 }));
    hills(scene, W, [['#7d97ad', 240, 22, -160, 51], ['#6a8a92', 160, 13, -110, 52], ['#56786c', 110, 7, -75, 53], ['#4b6a55', 70, 3.5, -45, 54]]);
    const cm = paperMat(W, { color: '#ffffff', trans: 0.9, opacity: 0.85, grain: 0.4 });
    [[-25, 20, -140, 30, 5], [30, 26, -160, 40, 6]].forEach(([x, y, z, w, h], i) => { const c = new THREE.Mesh(cloudCard({ w, h, seed: 70 + i }), cm); c.position.set(x, y, z); scene.add(c); });

    // river: sandy bed seen through clear water; gravel banks; pebbles
    const RX = -1.2;
    const bed = new THREE.Mesh(new THREE.PlaneGeometry(9, 160), paperMat(W, { color: '#9d8f72', color2: '#8a8064', trans: 0, mottle: 1.5 })); bed.rotation.x = -Math.PI / 2; bed.position.set(RX, -0.3, -50); scene.add(bed);
    scene.add(clearWater(W, { size: [7.4, 160], center: [RX, -50], color: '#3f8e96', color2: '#e8f7f1', depth: '#21606c', flow: [0, 0.45], alpha: 0.55 }));
    const gravel = paperMat(W, { color: '#988c72', color2: '#a89c80', trans: 0, mottle: 1.2 });
    for (const [x, w] of [[RX + 3.7 + 6, 12], [RX - 3.7 - 6, 12]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, 160, 0.16), gravel); b.rotation.x = -Math.PI / 2; b.position.set(x, 0.02, -50); scene.add(b); }
    const stM = paperMat(W, { color: '#c9c3b5', color2: '#b3ad9e', trans: 0.05, inst: true, ic: true, mottle: 3 });
    const SC = ['#ffffff', '#c7ccd2', '#d9cdb8', '#9fa6a8', '#e6e1d6'];
    scene.add(scatter(stoneGeo(3, 1), stM, 260, (i, R) => ({ p: [RX - 3.4 + R() * 6.8, -0.28, 8 - R() * 40], r: R() * 6.28, s: 0.05 + R() * R() * 0.2, c: SC[i % 5] }), 41));
    scene.add(scatter(stoneGeo(7, 1), stM, 200, (i, R) => { const side = R() > 0.5 ? 1 : -1; return { p: [RX + side * (3.8 + R() * 6), 0.1, 8 - R() * 40], r: R() * 6.28, s: 0.06 + R() * R() * 0.35, c: SC[(i + 2) % 5] }; }, 47));
    const rg = reedGeos({ h: 1.4, seed: 4 });
    const RP = []; { const R = rng(91); for (let i = 0; i < 150; i++) { const side = R() > 0.5 ? 1 : -1; const x = RX + side * (3.75 + R() * 2.2), z = 6 - R() * 40; if (side > 0 && z > -2.5) continue; RP.push({ p: [x, 0.08, z], r: R() * 6.28, s: 0.7 + R() * 0.6, c: ['#ffffff', '#dbe4c0'][i % 2] }); } }
    scene.add(scatter(rg.blades, paperMat(W, { color: '#4f733a', color2: '#6a8a46', trans: 0.5, sway: 0.7, inst: true, ic: true }), RP.length, (i) => RP[i], 1));
    scene.add(scatter(rg.plume, paperMat(W, { color: '#f3efe2', color2: '#e3dcc6', trans: 0.9, sway: 0.7, inst: true }), RP.length, (i) => ({ ...RP[i], c: null }), 1));
    const treeM = paperMat(W, { color: '#3f6a3e', color2: '#55804a', trans: 0.35, sway: 0.2, inst: true, ic: true, mottle: 3 });
    scene.add(scatter(broadleaf({ h: 3.4, r: 1.5, seed: 21 }), treeM, 50, (i, R) => { const side = i % 2 ? 1 : -1; return { p: [RX + side * (7 + R() * 10), 0.05, -6 - R() * 36], r: R() * 6.28, s: 0.7 + R() * 0.8, c: ['#ffffff', '#cfe0c0'][i % 2] }; }, 23));
    scene.add(scatter(bambooStalk({ h: 7, r: 0.06, leaves: 8, seed: 5 }), paperMat(W, { color: '#5f8a44', color2: '#7a9e52', trans: 0.4, sway: 0.4, inst: true, ic: true, mottle: 4 }), 24,
      (i, R) => ({ p: [5.5 + (R() - 0.5) * 2, 0.05, -3 - R() * 4], r: [(R() - 0.5) * 0.2, R() * 6, (R() - 0.5) * 0.2], s: [1, 0.7 + R() * 0.5, 1], c: '#ffffff' }), 25));

    // the landing: a plank deck on posts reaching into the river, a mooring post for the bird
    const woodM = paperMat(W, { color: '#8a6440', color2: '#9c7450', trans: 0.05, mottle: 5, grain: 1.6, solid: true });
    const DX0 = 2.6, DX1 = 0.55, DZ = -0.6, DY = 0.22;
    for (let x = DX1; x < DX0; x += 0.2) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 1.4), woodM); p.position.set(x + 0.1, DY, DZ); p.rotation.y = (Math.sin(x * 9) * 0.01); scene.add(p); }
    for (const [x, z] of [[DX1 + 0.08, DZ - 0.62], [DX1 + 0.08, DZ + 0.62], [1.6, DZ - 0.62], [1.6, DZ + 0.62]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.8, 7), woodM); p.position.set(x, -0.1, z); scene.add(p); }
    const POST = new THREE.Vector3(DX1 + 0.08, DY + 0.3, DZ + 0.62); { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.62, 8), woodM); p.position.set(POST.x, DY, POST.z); scene.add(p); }

    // boats with one card each; boat 0 is the hero that docks
    const BOATS = CARDS.map((w, i) => {
      const b = origamiBoat(W); scene.add(b.group, b.refl, b.wake);
      const c = glowCard(W, rectPts(0.34, 0.24, -0.12), { color: '#fbf3e0', emit: '#ffd88a', depth: 0.01, gold: 0.3, trans: 0.5 });
      const label = ink(ctx, w, { size: 54, scale: 0.0012, color: '#3a2a18' }); label.group.position.z = 0.012; c.mesh.add(label.group);
      scene.add(c.mesh); return { ...b, card: c, label, ph: i * 1.7 };
    });
    const DOCK = new THREE.Vector3(DX1 - 0.25, 0, DZ + 0.05);
    // the slide panel (grows from boat 0's card)
    const SLIDE_AT = new THREE.Vector3(1.3, DY + 0.72, DZ - 0.15), SLIDE_W = 1.5, SLIDE_H = 0.9;

    const bird = magpie(W, { scale: 0.32 }); scene.add(bird.group);
    const FOOT = 0.27 * 0.32, A = new THREE.Vector3(), B = new THREE.Vector3(), V = new THREE.Vector3();

    const cut = camPath(cam, { p: [4.4, 1.9, 6.0], t: [-0.6, 0.3, -3.0], fov: 32 }, [
      [0, 0.5, 5.5, { p: [3.7, 1.55, 4.6], t: [0.2, 0.4, -1.0], fov: 32 }, E.io2],
      [1, 0, 3.0, { p: [3.4, 1.35, 3.6], t: [1.1, 0.85, -0.6], fov: 32 }],
      [2, 0, 3.0, { p: [2.9, 1.2, 2.8], t: [1.15, 0.92, -0.6], fov: 30 }],
    ], { sway: 0.015 });
    const sh = shell(ctx, st, 'river');
    const DUR = S.beats.map((b) => b.dur), T = (s) => { let t = 0; for (let b = 0; b < s.n; b++) t += s.p[b] * DUR[b]; return t; };
    return {
      update(s) {
        cut(s); W.tick(s, cam); const t = s.t, TT = T(s);
        // hero boat: drifts down from upstream and noses in to the landing by the end of b0
        const arrive = s.k(0, 0, 5.2, E.out3);
        BOATS.forEach((b, i) => {
          if (i === 0) { b.group.position.set(lerp(RX + 0.3, DOCK.x, arrive), Math.sin(t * 1.3) * 0.006, lerp(-14, DOCK.z, arrive)); b.group.rotation.set(Math.sin(t * 0.9) * 0.01, Math.PI / 2 + 0.25 * (1 - arrive), Math.sin(t * 1.1) * 0.015); }
          else { const z = -26 + ((TT * 0.55 + i * 9) % 34); b.group.position.set(RX - 0.6 - (i % 2) * 1.2, Math.sin(t * 1.2 + i) * 0.006, z); b.group.rotation.set(0, Math.PI / 2 + Math.sin(t * 0.3 + i) * 0.08, Math.sin(t * 1.0 + i) * 0.015); }
          b.group.updateMatrixWorld(); b.sync({ move: i === 0 ? (arrive < 1 ? 1 - arrive : 0) : 0.7, dir: 1 });
          // the card stands in the boat (boat 0's card becomes the slide in b1)
          V.set(0, 0.32, 0).applyMatrix4(b.group.matrixWorld);
          if (i === 0) {
            const up = s.k(1, 0.3, 3.4, E.io3), grow = s.k(1, 1.2, 4.2, E.io3);
            b.card.mesh.position.lerpVectors(V, SLIDE_AT, up); b.card.mesh.position.y -= 0; b.card.mesh.rotation.set(0, lerp(0.4, 0.06, up), 0);
            b.card.mesh.scale.set(lerp(1, SLIDE_W / 0.34, grow), lerp(1, SLIDE_H / 0.24, grow), 1);
            b.card.glow(0.25 + 0.9 * grow + 0.1 * Math.sin(t * 2) * grow);
            b.label.show(1);
          } else { b.card.mesh.position.copy(V); b.card.mesh.rotation.set(0, Math.PI / 2 - b.group.rotation.y + 0.3, 0); b.card.glow(0.15); b.label.show(1); }
        });
        // the bird: rides boat 0's bow, hops to the post at b1, then holds perfectly still
        V.set(0.42, 0.33, 0).applyMatrix4(BOATS[0].group.matrixWorld);
        const hop = s.k(1, 0.6, 1.5, E.io2); A.copy(V); B.copy(POST).setY(DY + 0.31 + FOOT);
        hopTo(V, A, B, hop, 0.5); bird.group.position.copy(V);
        bird.group.rotation.set(0, lerp(Math.PI, -Math.PI / 2 - 0.5, hop), 0);
        const still = s.k(1, 2.0, 3.0);
        bird.pose(t, { flap: bump(hop) * 0.8, fold: 1 - bump(hop), bob: 1 - 0.85 * still, glow: 0.6 + 0.3 * still });
        sh.update(s);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
