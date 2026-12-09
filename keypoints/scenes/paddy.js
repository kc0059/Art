// 2 會長大的夥伴 — rice paddies at dawn. A row of stepping stones runs along the dyke; each stone is one ability.
// b0: the bird glides in and lands on the first stone, which lights.  b1 HERO: it hops stone to stone; each lights and
// raises a paper tag with the scene's key word.  b2: a high wide shot of the lit path, the bird at the far end.
import * as THREE from 'three';
import { stage } from '@engine/scene.js';
import { rng } from '@engine/engine/util.js';
import { byId } from '../script.js';
import { shell } from './lib/shell.js';
import { paperWorld, paperMat, backdrop, scatter, magpie, cloudCard, broadleaf } from './lib/paper.js';
import { riceTuft, flock } from './lib/paper-water.js';
import { paddyWater } from './lib/props-water.js';
import { tag } from './lib/paper-alishan.js';
import { camPath, hills, glowCard, bump, E, clamp, lerp, hopTo } from './lib/kp.js';

const S = byId('paddy');
const WORDS = ['醒來', '帶路', '停住', '走流程', '考效能', '帶著走'];
export const paddy = {
  id: S.id, title: S.title, enterWith: S.enterWith, bed: S.bed, beats: S.beats, notes: S.notes,
  create(ctx) {
    const st = stage(ctx, { sky: null, fov: 32, near: 0.05, far: 600,
      look: { exposure: 0.98, bloom: 0.6, threshold: 1.0, contrast: 1.08, saturation: 1.18, vignette: 0.35, grain: 0.035, halation: 0.35, warm: 0.06 } });
    const { scene, cam } = st; scene.add(cam);
    const W = paperWorld(scene, { key: '#ffd9a8', keyDir: [0.35, 0.35, -0.8], keyI: 2.2, sky: '#a9bde0', ground: '#5a5040', hemiI: 0.5, fog: '#f6cfa8', density: 0.0055 });
    scene.add(backdrop(W, { top: '#5b78b8', mid: '#e8b9a0', bottom: '#ffd9a6', horizon: 0.06, sun: true, sunDir: [0.25, 0.07, -1], sunSize: 0.035, sunColor: '#fff0c8', sunK: 4 }));
    hills(scene, W, [['#8a8fb8', 320, 26, -190, 11], ['#7a8aa4', 220, 15, -130, 12], ['#6f8a7c', 150, 7, -80, 13], ['#5d7a5c', 90, 3.2, -45, 14]]);
    const cm = paperMat(W, { color: '#fff1e2', trans: 0.9, opacity: 0.8, grain: 0.4 });
    [[-30, 18, -150, 30, 4], [40, 24, -170, 36, 5], [5, 12, -120, 20, 3]].forEach(([x, y, z, w, h], i) => { const c = new THREE.Mesh(cloudCard({ w, h, seed: 30 + i }), cm); c.position.set(x, y, z); scene.add(c); });

    // fields: mud under shallow sky-coloured water; the dyke path; rice in rows; a few trees and a farm shed far off
    const mud = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), paperMat(W, { color: '#6b5c44', color2: '#5e5040', trans: 0 })); mud.rotation.x = -Math.PI / 2; mud.position.y = -0.06; scene.add(mud);
    scene.add(paddyWater(W, { size: [200, 200], y: 0.0, color: '#7f9cd0', color2: '#ffc88c', depth: '#4a5f88', sky: '#ffb889', alpha: 0.8 }));
    const dykeM = paperMat(W, { color: '#8f7a58', color2: '#a08a66', trans: 0, mottle: 2 });
    const dyke = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.12, 60), dykeM); dyke.position.set(0, 0.0, -22); scene.add(dyke);
    for (const z of [-6, -14]) { const d = new THREE.Mesh(new THREE.BoxGeometry(40, 0.1, 0.5), dykeM); d.position.set(0, -0.01, z); scene.add(d); }
    const grassM = paperMat(W, { color: '#6f9a4a', color2: '#88ad58', trans: 0.5, sway: 0.4, inst: true, ic: true });
    scene.add(scatter(riceTuft({ h: 0.28, seed: 7 }), grassM, 2600, (i, R) => {
      const side = R() > 0.5 ? 1 : -1, x = side * (0.75 + Math.floor(R() * 26) * 0.34 + (R() - 0.5) * 0.04), z = 4 - Math.floor(R() * 70) * 0.34;
      return { p: [x, -0.02, z], r: R() * 6.28, s: 0.8 + R() * 0.5, c: ['#ffffff', '#e8f0c8', '#d8e6b0'][i % 3] }; }, 5));
    const treeM = paperMat(W, { color: '#3f6a3e', color2: '#55804a', trans: 0.35, sway: 0.2, inst: true, ic: true, mottle: 3 });
    scene.add(scatter(broadleaf({ h: 3.2, r: 1.5, seed: 31 }), treeM, 18, (i, R) => ({ p: [(R() - 0.5) * 60, 0, -26 - R() * 14], r: R() * 6.28, s: 0.7 + R() * 0.6, c: '#ffffff' }), 33));
    const eg = flock(W, 4); scene.add(eg.group);

    // stepping stones + their tags
    const STONES = WORDS.map((w, i) => new THREE.Vector3((i % 2 ? 0.16 : -0.16), 0.1, 2.0 - i * 2.1));
    const stones = STONES.map((p, i) => {
      const g = glowCard(W, [...Array(9)].map((_, k) => { const a = (k / 9) * Math.PI * 2; return [Math.cos(a) * 0.24 * (1 + 0.08 * Math.sin(k * 3 + i)), Math.sin(a) * 0.2]; }),
        { color: '#cfc6b6', color2: '#b8ae9c', emit: '#ffcf7a', depth: 0.08, gold: 0.2, trans: 0.2 });
      g.mesh.rotation.x = -Math.PI / 2; g.mesh.position.copy(p); scene.add(g.mesh);
      const tg = tag(ctx, W, WORDS[i], { h: 0.2, size: 72, scale: 0.0026, color: '#f6ecd4', ink: '#4a2e14', gold: 0.4, glow: '#ffc060', glowK: 0.4 });
      tg.group.position.set(p.x + (i % 2 ? 0.42 : -0.42), 0.55, p.z); scene.add(tg.group);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.45, 5), paperMat(W, { color: '#8a6a44', trans: 0 })); post.position.set(tg.group.position.x, 0.25, p.z - 0.01); scene.add(post);
      return { g, tg, post };
    });

    const bird = magpie(W, { scale: 0.3 }); scene.add(bird.group);
    const FOOT = 0.27 * 0.3, on = (i, out) => out.copy(STONES[i]).setY(STONES[i].y + 0.045 + FOOT);
    const SKY = new THREE.Vector3(-3, 3.2, 6), A = new THREE.Vector3(), B = new THREE.Vector3(), V = new THREE.Vector3();
    const HOP = (i) => [1.0 + i * 1.6, 1.0 + i * 1.6 + 0.85];       // b1: hop from stone i to i+1

    const cut = camPath(cam, { p: [1.6, 1.3, 5.6], t: [0, 0.4, 0.5], fov: 34 }, [
      [0, 0, 5, { p: [1.0, 0.85, 4.3], t: [-0.1, 0.3, 1.2], fov: 32 }, E.io2],
      [2, 0, 3.5, { p: [4.2, 3.6, 5.2], t: [0, 0.0, -4.5], fov: 34 }],
    ], { sway: 0.02, follow: (P, T, s) => {
      // b1: ride along behind the bird
      const k = s.k(1, 0, 1.4, E.io2) * (1 - s.k(2, 0, 3.5, E.io3)); if (k <= 0) return;
      P.lerp(A.set(bird.group.position.x + 1.1, 0.95, bird.group.position.z + 2.9), k); T.lerp(B.set(bird.group.position.x * 0.5, 0.35, bird.group.position.z - 0.8), k);
    } });
    const sh = shell(ctx, st, 'paddy');
    return {
      update(s) {
        const t = s.t;
        // the bird's path
        const land = s.k(0, 0.4, 3.2, E.io2); let at = 0;
        if (land < 1) { on(0, B); V.lerpVectors(SKY, B, land); V.y += bump(land) * 0.6; }
        else { on(0, V); for (let i = 0; i < 5; i++) { const [a, z] = HOP(i), k = s.k(1, a, z, E.io2); if (k > 0) { on(i, A); on(i + 1, B); hopTo(V, A, B, k, 0.45); at = i + (k >= 1 ? 1 : 0); } } }
        bird.group.position.copy(V);
        const flying = land < 1 ? 1 : 0, hopping = [0, 1, 2, 3, 4].reduce((m, i) => Math.max(m, bump(s.k(1, ...HOP(i), E.lin))), 0);
        bird.group.rotation.set(0, Math.PI / 2 + (land < 1 ? -0.4 : 0) + s.k(2, 1.0, 2.0, E.io2) * 1.2, 0);
        bird.pose(t, { flap: flying * (0.6 + 0.3 * (1 - land)) + hopping * 0.7, fold: 1 - Math.max(flying, hopping), glow: 0.4 + 0.15 * at });
        cut(s); W.tick(s, cam);
        // stones light as the bird lands; tags rise
        stones.forEach((q, i) => {
          const lit = i === 0 ? s.k(0, 3.0, 3.8, E.out2) : s.k(1, HOP(i - 1)[1] - 0.1, HOP(i - 1)[1] + 0.6, E.out2);
          q.g.glow(1.4 * lit); const r = E.outBack(clamp(lit)); q.tg.group.scale.setScalar(Math.max(0.001, r)); q.tg.show(lit); q.post.scale.y = Math.max(0.001, r);
          q.tg.group.rotation.y = Math.sin(t * 0.8 + i) * 0.06;
        });
        eg.set(0, [-2.4, 0.02, -1.5], { yaw: 0.8 + Math.sin(t * 0.3) * 0.2, pitch: -0.5 * Math.max(0, Math.sin(t * 0.8)) ** 8 });
        eg.set(1, [3.1, 0.02, -5], { yaw: 2.6 });
        eg.set(2, [-4.2, 0.02, -8], { yaw: 4.0, pitch: -0.4 * Math.max(0, Math.sin(t * 0.7 + 2)) ** 8 });
        { const f = clamp((t % 18) / 9); eg.set(3, [lerp(-12, 10, f), 2.5 + f, -12], { yaw: 0, s: f > 0 && f < 1 ? 1 : 0, flap: 0.8 * Math.sin(t * 7), fly: 1 }); }
        eg.commit();
        sh.update(s);
      },
      render(rt, s) { st.render(rt, s); },
    };
  },
};
