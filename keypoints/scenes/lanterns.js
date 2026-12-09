// 6 一盞帶得走的燈 — an old street at night. Everything from the journey folds into ONE sky lantern: index.html.
// b0: four paper slips (故事・場景・字型・音樂) drift in from the street and fly into the lantern; the bird watches.
// b1 HERO: the lantern lights and rises with the bird beside it; other lanterns rise all over the valley.
// b2: looking up — one small warm light among many.
import * as THREE from 'three';
import { stage } from '@engine/scene.js';
import { rng } from '@engine/engine/util.js';
import { byId } from '../script.js';
import { shell } from './lib/shell.js';
import { paperWorld, paperMat, backdrop, magpie, card } from './lib/paper.js';
import { skyLanternGeo, lanternMat } from './lib/props-lanterns.js';
import { lantern } from './lib/props-taroko.js';
import { tag } from './lib/paper-alishan.js';
import { camPath, hills, ink, bump, E, clamp, lerp } from './lib/kp.js';

const S = byId('lanterns');
const ITEMS = ['故事', '場景', '字型', '音樂'];
export const lanterns = {
  id: S.id, title: S.title, enterWith: S.enterWith, bed: S.bed, beats: S.beats, notes: S.notes,
  create(ctx) {
    const st = stage(ctx, { sky: null, fov: 34, near: 0.05, far: 700,
      look: { exposure: 1.0, bloom: 0.9, threshold: 0.9, contrast: 1.1, saturation: 1.08, vignette: 0.45, grain: 0.04, halation: 0.5, warm: 0.06 } });
    const { scene, cam } = st; scene.add(cam);
    const W = paperWorld(scene, { key: '#8ea0e0', keyDir: [-0.4, 0.6, 0.5], keyI: 0.6, sky: '#34406e', ground: '#1e1a1c', hemiI: 0.45, fog: '#1a2040', density: 0.012,
      lamp: '#ffa050', lampI: 0, lampR: 3, lampP: [0, 1, 0] });
    scene.add(backdrop(W, { top: '#070b22', mid: '#1c2450', bottom: '#3a3460', horizon: 0.12, stars: 1.2 }));
    hills(scene, W, [['#1c2244', 300, 28, -170, 71], ['#182040', 200, 16, -110, 72], ['#141a34', 130, 8, -60, 73]]);

    // the street: two rows of paper shophouses with warm windows, red lanterns strung across, stone paving
    const R = rng(5);
    const pave = new THREE.Mesh(new THREE.PlaneGeometry(10, 80), paperMat(W, { color: '#4a4448', color2: '#565054', trans: 0, mottle: 3 })); pave.rotation.x = -Math.PI / 2; pave.position.z = -20; scene.add(pave);
    const wallC = ['#c9b89a', '#b8a284', '#d4c2a2', '#a89274'], roofM = paperMat(W, { color: '#2a2a30', color2: '#34343a', trans: 0, solid: true });
    const winM = paperMat(W, { color: '#ffd9a0', emit: '#ffa850', emitK: 1.4, trans: 1 });
    for (const side of [-1, 1]) for (let z = 2, i = 0; z > -40; i++) {
      const w = 2.2 + R() * 0.8, h = 2.4 + R() * 1.2, x = side * 3.2;
      const wm = paperMat(W, { color: wallC[i % 4], trans: 0.1, mottle: 3, solid: true });
      const house = new THREE.Mesh(new THREE.BoxGeometry(1.6, h, w - 0.08), wm); house.position.set(x + side * 0.8, h / 2, z - w / 2); scene.add(house);
      const roof = new THREE.Mesh(card([[-1.2, 0], [1.2, 0], [0, 0.7]], w), roofM); roof.rotation.y = Math.PI / 2; roof.position.set(x + side * 0.8, h, z); scene.add(roof);
      for (const wy of [0.9, h - 0.8]) { const wn = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.55), winM); wn.position.set(x - side * 0.01, wy, z - w / 2); wn.rotation.y = -side * Math.PI / 2; scene.add(wn); }
      z -= w;
    }
    const reds = []; for (let i = 0; i < 10; i++) { const l = lantern(W, { r: 0.15, h: 0.32, cord: 0.3, k: 1.8 }); l.group.position.set((i % 2 ? 1 : -1) * 1.9, 2.6 + (i % 3) * 0.08, -2 - i * 3.2); scene.add(l.group); reds.push(l); }

    // the sky lanterns: the hero (index.html) + many rising in the distance
    const LG = skyLanternGeo({ h: 1, w0: 0.42, w1: 0.6 }).geo;
    const NSL = 60, skyL = new THREE.InstancedMesh(LG, lanternMat(W, { inst: true, ic: true, multi: 0.3, glowK: 1.6, glow: '#ff9a48', inkK: 0.9 }), NSL); skyL.frustumCulled = false; scene.add(skyL);
    const SL = []; { const Q = rng(9); for (let i = 0; i < NSL; i++) { SL.push({ x: (Q() - 0.5) * 50, z: -12 - Q() * 60, y0: Q() * 30, sp: 0.35 + Q() * 0.4, s: 0.6 + Q() * 0.6, ph: Q() * 6.28 }); skyL.setColorAt(i, new THREE.Color().setHSL(0.08 + Q() * 0.04, 0.7, 0.7)); } }
    const hero = new THREE.Mesh(skyLanternGeo({ h: 1, w0: 0.42, w1: 0.6, rows: 12, cols: 6, hoopSeg: 32, lash: 8 }).geo, lanternMat(W, { seed: 4.2, color: '#f2c27a', glowK: 1.6, glow: '#ffa050', ink: [0, 0, 0, 0] }));
    scene.add(hero);
    const name = ink(ctx, 'index.html', { size: 60, weight: 700, font: 'mono', color: '#4a2410', scale: 0.0016, gain: 1.4 }); hero.add(name.group); name.group.position.set(0, 0.5, 0.42);
    const HERO0 = new THREE.Vector3(0, 0.02, -1.2);
    const slips = ITEMS.map((w, i) => { const tg = tag(ctx, W, w, { h: 0.2, size: 64, scale: 0.0026, color: '#f6ecd4', ink: '#3a2412', glow: '#ffc060', glowK: 0.6 }); scene.add(tg.group);
      const a = (i / ITEMS.length) * Math.PI * 2 + 0.4; return { tg, from: new THREE.Vector3(Math.cos(a) * 2.4, 0.6 + i * 0.35, -1.2 + Math.sin(a) * 1.6 - 0.5) }; });

    const bird = magpie(W, { scale: 0.3 }); scene.add(bird.group);
    const FOOT = 0.27 * 0.3, V = new THREE.Vector3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), EU = new THREE.Euler(), SC = new THREE.Vector3();

    const cut = camPath(cam, { p: [1.8, 1.3, 4.2], t: [0, 0.7, -1.2], fov: 34 }, [
      [0, 0, 5.5, { p: [1.3, 1.05, 3.0], t: [0, 0.65, -1.2], fov: 32 }, E.io2],
      [1, 3.5, 10.5, { p: [1.0, 1.4, 3.6], t: [0, 4.2, -1.8], fov: 38 }, E.io2],
      [2, 0, 4.0, { p: [0.2, 1.2, 4.5], t: [0, 9, -12], fov: 46 }],
    ], { sway: 0.015 });
    const sh = shell(ctx, st, 'lanterns');
    return {
      update(s) {
        cut(s); W.tick(s, cam); const t = s.t;
        // slips fly into the lantern's mouth (b0 1.0 … b1 1.5), shrinking as they go
        slips.forEach((q, i) => {
          const a = 0.8 + i * 1.0, k = i < 3 ? s.k(0, a, a + 1.8, E.io2) : s.k(1, 0, 1.8, E.io2);
          const into = V.copy(HERO0).setY(0.1); const p = q.tg.group.position.lerpVectors(q.from, into, k); p.y += bump(k) * 0.4 + Math.sin(t * 1.5 + i) * 0.03 * (1 - k);
          q.tg.group.scale.setScalar(Math.max(0.001, 1 - k * k)); q.tg.group.rotation.set(0, Math.sin(t + i) * 0.2, (1 - k) * Math.sin(t * 0.7 + i) * 0.1); q.tg.show(k < 0.98 ? 1 : 0);
        });
        // the hero lantern lights, then rises with a gentle sway
        const lit = s.k(1, 1.4, 2.6, E.io2), rise = s.k(1, 3.0, 11, E.in2) + s.k(2, 0, 5, E.lin) * 0.9;
        hero.position.set(HERO0.x + Math.sin(t * 0.6) * 0.15 * rise, HERO0.y + rise * 9, HERO0.z - rise * 2);
        hero.rotation.set(Math.sin(t * 0.8) * 0.04 * rise, t * 0.12 * rise, Math.sin(t * 0.7) * 0.05 * rise);
        hero.material.uniforms.uLit.value = 0.15 + 0.85 * lit;
        W.set({ lampI: 2.2 * lit, lampP: [hero.position.x, hero.position.y + 0.2, hero.position.z] });
        name.show(1);
        // the bird: watches from the paving, then flies up beside the lantern, circling
        const up = s.k(1, 3.2, 4.4, E.io2);
        const ang = t * 0.9, orbit = V.set(hero.position.x + Math.cos(ang) * 0.9, hero.position.y + 0.5 + Math.sin(t * 1.3) * 0.1, hero.position.z + Math.sin(ang) * 0.9);
        const ground = new THREE.Vector3(0.75, FOOT + 0.02, -0.6);
        bird.group.position.lerpVectors(ground, orbit, up);
        bird.group.rotation.set(0, up > 0.5 ? -ang : -Math.PI / 2 - 0.6, 0);
        bird.pose(t, { flap: up > 0 ? 0.8 : 0, fold: up > 0 ? 0 : 1, glow: 0.5 + 0.5 * lit });
        // distant lanterns rise forever
        for (let i = 0; i < NSL; i++) { const L = SL[i], y = (L.y0 + t * L.sp) % 34; V.set(L.x + Math.sin(t * 0.3 + L.ph) * 0.6, y + 1, L.z); Q.setFromEuler(EU.set(0, L.ph + t * 0.1, Math.sin(t * 0.5 + L.ph) * 0.05)); SC.setScalar(L.s * clamp(y / 2) * clamp((34 - y) / 3)); M.compose(V, Q, SC); skyL.setMatrixAt(i, M); }
        skyL.instanceMatrix.needsUpdate = true;
        reds.forEach((l, i) => { l.group.rotation.z = Math.sin(t * 1.2 + i) * 0.05; });
        sh.update(s);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
