// Shared helpers for the keypoints deck: camera paths, paper hills, glowing stones/cards, labels.
import * as THREE from 'three';
import { E, lerp, clamp } from '@engine/scene.js';
import { paperMat, card, ridge, V3 } from './paper.js';

export const bump = (x) => (x <= 0 || x >= 1 ? 0 : Math.sin(Math.PI * x));
export { E, lerp, clamp };

// camera: start pose, then moves [beat, from s, to s, {p, t, fov}, ease] eased in one after another (pure function of s)
export function camPath(cam, start, moves, { sway = 0.03, follow = null } = {}) {
  const P = new THREE.Vector3(), T = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3();
  return (s) => {
    P.set(...start.p); T.set(...start.t); let fov = start.fov ?? 32;
    for (const [b, a, z, key, ease] of moves) {
      if (b >= s.n) continue; const k = s.k(b, a, z, ease || E.io3); if (k <= 0) continue;
      P.lerp(A.set(...key.p), k); T.lerp(B.set(...key.t), k); if (key.fov) fov = lerp(fov, key.fov, k);
    }
    if (follow) follow(P, T, s);
    P.x += Math.sin(s.t * 0.19) * sway; P.y += Math.sin(s.t * 0.23) * sway * 0.7;
    cam.position.copy(P); cam.lookAt(T); if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
  };
}

// layered cut-paper ridges: [[color, width, height, z, seed, y]]
export function hills(scene, W, layers, { trans = 0.1 } = {}) {
  for (const [c, w, h, z, sd, y = -0.4] of layers) {
    const m = new THREE.Mesh(ridge({ w, h, seed: sd, rough: 1.1, peaks: 1.7 }), paperMat(W, { color: c, color2: c, trans, grain: 0.6 }));
    m.position.set(0, y, z); scene.add(m);
  }
}

// a paper card that can glow: returns { mesh, glow(k) }
export function glowCard(W, pts, { color = '#efe4cc', color2 = null, emit = '#ffc46a', depth = 0.02, gold = 0.3, trans = 0.4 } = {}) {
  const mat = paperMat(W, { color, color2: color2 || color, trans, gold, emit, emitK: 0, mottle: 3 });
  const mesh = new THREE.Mesh(card(pts, depth), mat);
  return { mesh, mat, glow(k) { mat.uniforms.uEmit.value.copy(V3(emit, k)); } };
}
export const rectPts = (w, h, y0 = 0) => [[-w / 2, y0], [w / 2, y0], [w / 2 + 0.006, y0 + h - 0.01], [w / 2 - 0.01, y0 + h], [-w / 2, y0 + h + 0.005], [-w / 2 - 0.008, y0 + h - 0.02]];

// 3D paper-ink text, centred; returns { group, text, show(a) }
export function ink(ctx, str, { size = 64, weight = 700, font = 'serif', color = '#2b2520', scale = 0.003, gain = 1.3 } = {}) {
  const t = ctx.text(str, { size, weight, font, color, align: 'center', valign: 'middle', shadow: 0 });
  const g = t.in3D(scale, { gain });
  return { group: g, text: t, show(a, style = 'fade') { g.visible = a > 0.002; t.show(a, { style, by: 'line', stagger: 0 }); } };
}

// the bird hops from a to b (arc height h) over k 0..1 → writes into out
export function hopTo(out, a, b, k, h = 0.4) { out.lerpVectors(a, b, k); out.y += bump(k) * h; return out; }
