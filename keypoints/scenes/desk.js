// 1 大綱醒了 — a writing desk at night. b0: the outline stack under a dark lamp, a window of night sky.
// b1 HERO: the lamp clicks on; the top sheet lifts, spins and folds into the paper magpie (bamboo frame → papered).
// b2: the bird hops onto the stack and tilts its head at you.
import * as THREE from 'three';
import { stage } from '@engine/scene.js';
import { rng } from '@engine/engine/util.js';
import { byId } from '../script.js';
import { shell } from './lib/shell.js';
import { paperWorld, paperMat, card, backdrop, magpie, V3, blob } from './lib/paper.js';
import { sheets, linC } from './lib/paper-water.js';
import { camPath, bump, E, clamp, lerp, ink, hopTo } from './lib/kp.js';

const S = byId('desk');
export const desk = {
  id: S.id, title: S.title, enterWith: S.enterWith, bed: S.bed, beats: S.beats, notes: S.notes,
  create(ctx) {
    const st = stage(ctx, { sky: null, fov: 34, near: 0.03, far: 200,
      look: { exposure: 0.95, bloom: 0.7, threshold: 0.95, contrast: 1.1, saturation: 1.05, vignette: 0.5, grain: 0.04, halation: 0.4, warm: 0.05 } });
    const { scene, cam } = st; scene.add(cam);
    const LAMP = [0.78, 1.32, -0.28];
    const W = paperWorld(scene, { key: '#8fa2d8', keyDir: [-0.6, 0.5, 0.4], keyI: 0.55, sky: '#3a4670', ground: '#1c1612', hemiI: 0.3, fog: '#141a2c', density: 0.05,
      lamp: '#ffb45e', lampI: 0.2, lampR: 2.6, lampP: LAMP });
    scene.add(backdrop(W, { top: '#060a1c', mid: '#121a3a', bottom: '#2a2f4e', horizon: 0.3, stars: 1 }));

    // the room: back wall with a window cut-out (night sky + a paper moon + distant roofs beyond), a desk
    const wallM = paperMat(W, { color: '#5a4a3c', color2: '#6a5846', trans: 0.05, mottle: 2 });
    // window: the wall in four pieces around the opening x −1.2..0.2, y 1.1..2.4
    [[[-6, -1], [-1.2, -1], [-1.2, 4], [-6, 4]], [[0.2, -1], [6, -1], [6, 4], [0.2, 4]], [[-1.25, -1], [0.25, -1], [0.25, 1.1], [-1.25, 1.1]], [[-1.25, 2.4], [0.25, 2.4], [0.25, 4], [-1.25, 4]]]
      .forEach((pts) => { const m = new THREE.Mesh(card(pts, 0.04), wallM); m.position.z = -1.4; scene.add(m); });
    const frameM = paperMat(W, { color: '#3a2c22', trans: 0, solid: true });
    [[-0.5, 1.1, 1.5, 0.05], [-0.5, 2.4, 1.5, 0.05], [-1.2, 1.75, 0.05, 1.35], [0.2, 1.75, 0.05, 1.35], [-0.5, 1.75, 0.03, 1.3], [-0.5, 1.75, 1.4, 0.03]].forEach(([x, y, w, h]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.08), frameM); m.position.set(x, y, -1.36); scene.add(m); });
    const moon = new THREE.Mesh(new THREE.CircleGeometry(0.16, 32), paperMat(W, { color: '#fff2cc', emit: '#ffe9b0', emitK: 1.6, trans: 1 })); moon.position.set(-0.85, 2.1, -6); scene.add(moon);
    const roofM = paperMat(W, { color: '#1d2440', trans: 0 });
    { const R = rng(3), pts = [[-5, 0]]; for (let x = -5; x < 5; x += 0.35) { const h = 0.6 + R() * 0.8; pts.push([x, h], [x + 0.3, h]); } pts.push([5, 0]); const m = new THREE.Mesh(card(pts, 0.02), roofM); m.position.set(0, 0.4, -7); scene.add(m); }

    const woodM = paperMat(W, { color: '#7a5236', color2: '#8c6040', trans: 0.05, mottle: 5, grain: 1.6, solid: true });
    const top = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.06, 1.3), woodM); top.position.set(0, 0.72, -0.4); scene.add(top);
    for (const [x, z] of [[-1.3, 0.15], [1.3, 0.15], [-1.3, -0.95], [1.3, -0.95]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.72, 0.07), woodM); l.position.set(x, 0.36, z - 0.1); scene.add(l); }
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 8), paperMat(W, { color: '#3a2c22', color2: '#45342a', trans: 0 })); floor.rotation.x = -Math.PI / 2; floor.position.z = 1; scene.add(floor);
    const Y = 0.75;

    // the lamp: weighted base, two-part arm, a cone shade, a bulb that glows
    const brass = paperMat(W, { color: '#b98a3e', color2: '#d4a654', trans: 0, gold: 0.8, solid: true });
    const shadeM = paperMat(W, { color: '#2f5a4a', color2: '#3c6a58', trans: 0.15, solid: true });
    { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.04, 20), brass); b.position.set(LAMP[0] + 0.25, Y + 0.02, LAMP[2] - 0.1); scene.add(b);
      const a1 = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.42, 6), brass); a1.position.set(LAMP[0] + 0.25, Y + 0.24, LAMP[2] - 0.1); a1.rotation.z = 0.15; scene.add(a1);
      const a2 = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 6), brass); a2.position.set(LAMP[0] + 0.12, Y + 0.5, LAMP[2] - 0.05); a2.rotation.z = 1.0; scene.add(a2);
      const sh = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.18, 20, 1, true), shadeM); sh.position.set(...LAMP); sh.position.y += 0.08; sh.rotation.z = -0.35; scene.add(sh); }
    const bulbM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0, 0, 0), fog: false }); const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), bulbM); bulb.position.set(LAMP[0], LAMP[1] + 0.02, LAMP[2]); scene.add(bulb);
    const pool = blob(0.75, 0.0, '#ffb45e'); pool.position.set(0.15, Y + 0.002, -0.2); scene.add(pool);

    // props: a mug with pencils, a closed notebook, a clock
    { const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.065, 0.15, 18), paperMat(W, { color: '#c9573a', color2: '#d86a48', trans: 0.1, solid: true })); mug.position.set(-0.95, Y + 0.075, -0.55); scene.add(mug);
      const pm = paperMat(W, { color: '#e8c04a', trans: 0, solid: true }); for (let i = 0; i < 3; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.26, 6), pm); p.position.set(-0.95 + (i - 1) * 0.025, Y + 0.2, -0.55); p.rotation.set((i - 1) * 0.15, 0, (i - 1) * 0.2); scene.add(p); }
      const nb = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.3), paperMat(W, { color: '#2e4a7a', color2: '#3a5a8e', trans: 0.05, solid: true })); nb.position.set(-0.7, Y + 0.02, -0.05); nb.rotation.y = 0.3; scene.add(nb); }

    // the outline: a stack of written sheets; the top one becomes the bird
    const NS = 14, SH = sheets(W, NS, { w: 0.42, d: 0.58, ink: '#2b3550' }); scene.add(SH.mesh);
    const SJ = []; { const R = rng(9); for (let i = 0; i < NS; i++) SJ.push({ dx: (R() - 0.5) * 0.03, dz: (R() - 0.5) * 0.03, ry: (R() - 0.5) * 0.16 }); }
    const STACK = new THREE.Vector3(0.0, Y, -0.15), PAPERC = linC('#f4ecd8');
    const title = ink(ctx, '大綱', { size: 64, color: '#2b3550', scale: 0.0016 }); title.group.rotation.set(-Math.PI / 2, 0, Math.PI); title.group.scale.x *= -1; scene.add(title.group);

    const bird = magpie(W, { scale: 0.34 }); scene.add(bird.group);
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), EU = new THREE.Euler(), V = new THREE.Vector3(), SCL = new THREE.Vector3(1, 1, 1);
    const TOP = STACK.clone().add(new THREE.Vector3(0, NS * 0.008 + 0.0, 0));
    const MAKE = new THREE.Vector3(0.0, Y + 0.45, -0.1), PERCH = TOP.clone().add(new THREE.Vector3(0.02, 0.27 * 0.34 + 0.004, 0.05));

    const cut = camPath(cam, { p: [-1.9, 1.85, 2.3], t: [0.0, 0.95, -0.35], fov: 34 }, [
      [0, 0, 5.5, { p: [-1.3, 1.6, 1.7], t: [0.05, 0.95, -0.3], fov: 34 }, E.io2],
      [1, 0, 3.0, { p: [-0.95, 1.42, 1.6], t: [0.0, 1.02, -0.15], fov: 32 }],
      [1, 7.0, 11, { p: [-0.7, 1.25, 1.3], t: [0.0, 1.0, -0.1], fov: 30 }, E.io2],
      [2, 0, 2.5, { p: [0.6, 1.15, 1.05], t: [-0.02, 0.86, -0.12], fov: 30 }],
    ], { sway: 0.012 });
    const sh = shell(ctx, st, 'desk');
    return {
      update(s) {
        cut(s); W.tick(s, cam); const t = s.t;
        // lamp: click on at b1 start, a short flicker
        const on = s.k(1, 0.2, 0.5, E.lin), fl = on > 0 && on < 1 ? 0.5 + 0.5 * Math.sin(t * 60) : 1;
        const lampK = lerp(0.15, 3.0, on) * fl; W.set({ lampI: lampK });
        bulbM.color.copy(V3('#ffd9a0', 0.2 + 4 * on * fl)); pool.material.uniforms.uA.value = 0.35 * on;
        // the stack; the top sheet (index NS−1) lifts, spins and shrinks into the bird
        const lift = s.k(1, 1.0, 3.2, E.io3), fold = s.k(1, 3.0, 5.5, E.io2);
        for (let i = 0; i < NS; i++) {
          const j = SJ[i]; V.set(STACK.x + j.dx, STACK.y + 0.004 + i * 0.008, STACK.z + j.dz); Q.setFromEuler(EU.set(0, j.ry, 0)); SCL.set(1, 1, 1);
          let glow = null;
          if (i === NS - 1 && lift > 0) {
            V.lerp(MAKE, lift); Q.setFromEuler(EU.set(lift * 0.9 + Math.sin(t * 2.5) * 0.2 * lift, j.ry + lift * 6.3 * (0.4 + fold), Math.sin(t * 3.1) * 0.25 * lift));
            SCL.setScalar(Math.max(0.001, 1 - fold)); glow = [1.2 * lift, 0.8 * lift, 0.35 * lift];
            if (fold >= 1) { SH.set(i, null); continue; }
          }
          M.compose(V, Q, SCL); SH.set(i, M, PAPERC, glow);
        }
        SH.commit();
        title.group.position.set(STACK.x, STACK.y + NS * 0.008 + 0.006 - (lift > 0 ? 0.008 : 0), STACK.z + 0.05); title.show(1 - s.k(1, 0.6, 1.2) + s.k(1, 1.2, 2.0));
        // the bird: appears where the sheet folds (bamboo frame first, then paper), then lands on the stack in b2
        const born = s.k(1, 3.2, 4.0, E.out2), skin = s.k(1, 4.2, 7.2, E.io2), land = s.k(2, 0.6, 1.6, E.io2);
        bird.group.visible = born > 0.001;
        hopTo(V, MAKE, PERCH, land, 0.18); V.y += (1 - land) * Math.sin(t * 2.0) * 0.02; bird.group.position.copy(V);
        bird.group.scale.setScalar(0.34 * lerp(0.4, 1, born));
        bird.group.rotation.set(0, -Math.PI / 2 + 0.9 + 0.3 * Math.sin(t * 0.7) * (1 - land) + land * 0.25, 0);
        bird.skin(Math.max(0.0, skin));
        const hov = (1 - land) * clamp(born * 2);
        bird.pose(t, { flap: hov * 0.6 + bump(land) * 0.5, fold: 1 - hov, glow: 0.3 + 0.7 * skin });
        bird.body.rotation.z = s.k(2, 1.8, 2.6, E.io2) * 0.3 * Math.sin(t * 1.3);
        sh.update(s);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
