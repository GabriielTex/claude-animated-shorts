// Shared kit for the Tribunal episodes 2+: the courtroom set, character cards, particles, timing helpers and the
// recurring court cameras. Each episode (ep2.ts, ...) adds its witness, victim, jury, close-up set and timeline.
import * as THREE from "three";
import { NOINK } from "../t/ink";
import { Pen, INK } from "../t/toon";
import { CharState, S0, drawJudge, drawYou } from "../t/chars";
import { woodPanel, floorTex, plaster, windowTex, emblemTex, rep, ctex } from "../t/paint";

export type V3 = [number, number, number];
export type Wd = { w: string; s: number; e: number; line: number };
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const L3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export { S0 };
export type { CharState };

/** frame (30 fps) where the n-th word matching `re` starts (or ends) */
export const wordFrame = (words: Wd[], re: string, n = 0, end = false) => {
  const rx = new RegExp("^" + re, "i");
  const hits = words.filter((w) => rx.test(w.w.replace(/[^\p{L}\p{N}-]/gu, "")));
  const w = hits[Math.min(n, hits.length - 1)];
  if (!w) throw new Error("word not found: " + re);
  return Math.round((end ? w.e : w.s) * 30);
};
export const lineStart = (words: Wd[], l: number) => Math.round(words.find((w) => w.line === l)!.s * 30);
export const lineEnd = (words: Wd[], l: number) => Math.round(words.filter((w) => w.line === l).slice(-1)[0].e * 30);

export type Shot = { id: string; a: number; b: number; set: string };
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export const C = (pos: V3, look: V3, fov = 40, roll = 0): Cam => ({ pos, look, fov, roll });
export const mixCam = (a: Cam, b: Cam, t: number): Cam => ({ pos: L3(a.pos, b.pos, t), look: L3(a.look, b.look, t), fov: lerp(a.fov, b.fov, t), roll: lerp(a.roll, b.roll, t) });
export const creep = (f: number, s: Shot, a: Cam, b: Cam) => mixCam(a, b, (f - s.a) / Math.max(1, s.b - s.a));
export const glideCam = (f: number, f0: number, f1: number, a: Cam, b: Cam) => mixCam(a, b, glide((f - f0) / Math.max(1, f1 - f0)));
export const kickAt = (kicks: [number, number][], f: number) => {
  let k = 0;
  for (const [t, a] of kicks) { const d = f - t; if (d >= 0 && d < 8) k += a * (Math.floor(d) % 2 ? -1 : 1) * (1 - d / 8); }
  return k;
};

// courtroom stage positions (same room as ep. 1)
export const CP = {
  you: [4.6, 0.25, -5] as V3, judge: [0, 2.1, -12.2] as V3, witness: [-4.6, 1.62, -8] as V3, bin: [-2.6, 0, -6.6] as V3,
  door: [8.6, 0, -1] as V3, victim: [5.3, 0, -1] as V3,
};
/** the recurring court framings; each is [start, end] of a slow creep */
export const COURT_CAMS: Record<string, [Cam, Cam]> = {
  crane: [C([0, 9.5, 9], [1.5, 2, -8], 46, -2), C([2.8, 3.2, 1.5], [4.6, 1.8, -5], 40, 2)],
  you: [C([3.2, 2.0, -1.9], [4.6, 1.45, -5], 36, 1.5), C([3.45, 1.98, -2.5], [4.6, 1.45, -5], 32, 3)],
  judgeLow: [C([1.4, 3.7, -6.6], [0.5, 3.75, -12], 36, -3), C([1.3, 3.7, -7.1], [0.5, 3.75, -12], 34, -4)],
  wide: [C([0, 2.2, 8.5], [0, 3.2, -10], 52, 0), C([0, 4.6, 5], [0, 3.2, -10], 48, 0)],
  witnessMid: [C([-2.6, 2.3, -4.6], [-4.6, 1.9, -8], 40, -1), C([-2.9, 2.2, -5.2], [-4.6, 2.0, -8], 38, -2)],
  witness: [C([-4.1, 2.15, -6.6], [-4.6, 2.1, -8], 36, 2), C([-4.25, 2.12, -7.0], [-4.6, 2.08, -8], 34, 4)],
  witnessX: [C([-4.2, 2.1, -6.3], [-4.6, 2.08, -8], 36, 0), C([-4.42, 2.08, -7.1], [-4.6, 2.07, -8], 30, 0)],
  door: [C([3.4, 1.3, 3.2], [7.0, 1.05, -1], 40, 0), C([3.6, 1.3, 2.7], [6.2, 1.05, -1], 38, 1)],
  victim: [C([3.6, 1.35, 1.2], [5.3, 1.25, -1], 36, -2), C([3.9, 1.35, 0.6], [5.3, 1.25, -1], 32, -3)],
  judgeRead: [C([0.9, 3.4, -7.2], [0, 3.7, -12], 38, 1), C([0.6, 3.5, -8.4], [0, 3.8, -12], 34, 2)],
  paper: [C([0, 4.35, -9.2], [0, 2.95, -10.35], 40, 0), C([0, 4.2, -9.5], [0, 2.95, -10.35], 37, 0)],
  gavel: [C([-0.4, 3.7, -6.8], [0.5, 3.75, -12], 34, 4), C([-0.3, 3.7, -7.3], [0.5, 3.75, -12], 32, 5)],
  bin: [C([-1.7, 1.05, -3.9], [-3.1, 0.45, -6.5], 40, -1), C([-1.9, 1.0, -4.3], [-3.0, 0.45, -6.5], 38, -2)],
};

export const lam = (o: THREE.MeshLambertMaterialParameters) => new THREE.MeshLambertMaterial(o);
export const box = (parent: THREE.Object3D, size: V3, pos: V3, mat: THREE.Material | THREE.Material[], shadow = true) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(...size), mat);
  m.position.set(...pos); m.castShadow = shadow; m.receiveShadow = true; parent.add(m); return m;
};
export const plane = (parent: THREE.Object3D, w: number, h: number, mat: THREE.Material, pos: V3, rot: V3 = [0, 0, 0]) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.position.set(...pos); m.rotation.set(...rot); m.receiveShadow = true; parent.add(m); return m;
};
export const glow = (col: THREE.ColorRepresentation, k: number) => { const m = new THREE.MeshBasicMaterial({ color: col }); m.color.multiplyScalar(k); return m; };
export const rayTex = () => ctex("ray", 128, 256, (g) => {
  const gy = g.createLinearGradient(0, 0, 0, 256); gy.addColorStop(0, "rgba(255,255,255,1)"); gy.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gy; g.fillRect(0, 0, 128, 256);
  g.globalCompositeOperation = "destination-in";
  const gx = g.createLinearGradient(0, 0, 128, 0); gx.addColorStop(0, "rgba(0,0,0,0)"); gx.addColorStop(0.5, "rgba(0,0,0,1)"); gx.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gx; g.fillRect(0, 0, 128, 256);
}, false);
export const blobTex = () => ctex("blob", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(0,0,0,0.85)"); gr.addColorStop(0.6, "rgba(0,0,0,0.5)"); gr.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
}, false);
export const backdropTex = (key: string, inner: string, outer: string) => ctex(key, 512, 512, (g) => {
  const gr = g.createRadialGradient(256, 256, 0, 256, 256, 360); gr.addColorStop(0, inner); gr.addColorStop(1, outer);
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
}, false);
export const txt = (g: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, col: string, font = "Montserrat", weight = 900, align: CanvasTextAlign = "center") => {
  g.font = `${weight} ${size}px ${font}`; g.textAlign = align; g.textBaseline = "middle"; g.fillStyle = col; g.fillText(s, x, y);
};

/** a camera-facing character card with its own canvas, redrawn only when its state key changes */
export class Card {
  mesh: THREE.Mesh; shadow: THREE.Mesh; cv: HTMLCanvasElement; tex: THREE.CanvasTexture; key = "";
  constructor(parent: THREE.Object3D, public h: number, private draw: (p: Pen, st: CharState) => void, res = 1, tint: THREE.ColorRepresentation = "#ffffff", private sh = 0.5, private face = true) {
    this.cv = document.createElement("canvas"); this.cv.width = 600 * res; this.cv.height = 1000 * res;
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    const geo = new THREE.PlaneGeometry(0.6, 1); geo.translate(0, 0.5 - 0.025, 0);
    const mat = new THREE.MeshBasicMaterial({ map: this.tex, alphaTest: 0.5, side: THREE.DoubleSide, color: tint });
    this.mesh = new THREE.Mesh(geo, mat); this.mesh.scale.setScalar(h); this.mesh.layers.set(NOINK);
    const sm = new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false, opacity: 0.7 });
    this.shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.5), sm); this.shadow.rotation.x = -Math.PI / 2; this.shadow.layers.set(NOINK);
    parent.add(this.mesh); parent.add(this.shadow);
  }
  set(pos: V3, cam: THREE.Vector3, st: CharState, extra = "", visible = true) {
    this.mesh.visible = visible; this.shadow.visible = visible && this.sh > 0;
    if (!visible) return;
    this.mesh.position.set(...pos);
    if (this.face) this.mesh.rotation.set(0, Math.atan2(cam.x - pos[0], cam.z - pos[2]), 0);
    this.shadow.position.set(pos[0], pos[1] + 0.01, pos[2]); this.shadow.scale.setScalar(this.h * this.sh);
    const key = JSON.stringify(st) + extra;
    if (key !== this.key) {
      this.key = key;
      const g = this.cv.getContext("2d")!; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.cv.width, this.cv.height);
      const k = this.cv.width / 600; g.setTransform(k, 0, 0, k, 0, 0);
      this.draw(new Pen(g), st); this.tex.needsUpdate = true;
    }
  }
}

/** a flat painted card (prop, sign, document) whose texture is chosen per frame by key */
export class Board {
  mesh: THREE.Mesh; key = "";
  constructor(parent: THREE.Object3D, w: number, h: number, private tex: (key: string) => THREE.Texture, lit = true, alpha = false) {
    const mat = lit ? new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, transparent: alpha, alphaTest: alpha ? 0.3 : 0 }) : new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: alpha, alphaTest: alpha ? 0.3 : 0 });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); this.mesh.castShadow = lit; parent.add(this.mesh);
    if (!lit) this.mesh.layers.set(NOINK);
  }
  show(key: string) {
    if (key !== this.key) { this.key = key; const m = this.mesh.material as THREE.MeshLambertMaterial; m.map = this.tex(key); m.needsUpdate = true; }
  }
}

/** deterministic particle cloud (additive points); per-particle update callback */
export class Motes {
  pts: THREE.Points; pos: Float32Array;
  constructor(parent: THREE.Object3D, public N: number, col: THREE.ColorRepresentation, size = 0.05, k = 3, additive = true, opacity = 1) {
    this.pos = new Float32Array(N * 3);
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(this.pos, 3));
    const m = new THREE.PointsMaterial({ color: col, size, transparent: true, opacity, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: false, sizeAttenuation: true });
    m.color.multiplyScalar(k);
    this.pts = new THREE.Points(g, m); this.pts.frustumCulled = false; this.pts.layers.set(NOINK); parent.add(this.pts);
  }
  static h(i: number, x: number) { const s = Math.sin(i * 12.9898 + x * 78.233) * 43758.5453; return s - Math.floor(s); }
  /** fn returns a position or null (hidden) */
  update(fn: (i: number, h: (x: number) => number) => V3 | null) {
    let k = 0;
    for (let i = 0; i < this.N; i++) {
      const p = fn(i, (x) => Motes.h(i, x));
      if (!p) { this.pos[k++] = 0; this.pos[k++] = -999; this.pos[k++] = 0; } else { this.pos[k++] = p[0]; this.pos[k++] = p[1]; this.pos[k++] = p[2]; }
    }
    (this.pts.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
  }
}

export const COURT_TINT = new THREE.Color(0.86, 0.88, 1.0);
export const blink = (f: number, seed: number) => { const per = 50 + (seed * 37) % 40, ph = (f + seed * 13) % per; return ph < 2 ? 1 : ph < 4 ? 0.5 : 0; };
export const strike = (f: number, hit: number) => (f < hit - 10 ? 0 : f < hit - 1 ? -0.15 * smooth((f - hit + 10) / 6) : f <= hit ? 1 : 1 - smooth((f - hit) / 20));

/** the courtroom with its standing cast (judge, defendant, jury of four) */
export class Court {
  g = new THREE.Group(); dust: THREE.Points; you: Card; judge: Card; jury: Card[]; docBoard: Board;
  constructor(juryDraws: ((p: Pen, st: CharState) => void)[], doc: (key: string) => THREE.Texture) {
    const c = this.g;
    const wood = lam({ map: rep(woodPanel(), 3, 1) }), woodS = lam({ map: rep(woodPanel(), 1, 1) });
    plane(c, 18, 26, lam({ map: rep(floorTex(), 7.5, 10.8) }), [0, 0, -3], [-Math.PI / 2, 0, 0]);
    plane(c, 18, 26, lam({ color: "#121117" }), [0, 10, -3], [Math.PI / 2, 0, 0]);
    const pl = lam({ map: rep(plaster(), 4, 2) });
    plane(c, 18, 3, wood, [0, 1.5, -16]); plane(c, 18, 7, pl, [0, 6.5, -16]);
    for (const s of [-1, 1]) {
      plane(c, 26, 3, lam({ map: rep(woodPanel(), 4, 1) }), [s * 9, 1.5, -3], [0, -s * Math.PI / 2, 0]);
      plane(c, 26, 7, pl, [s * 9, 6.5, -3], [0, -s * Math.PI / 2, 0]);
      box(c, [0.2, 0.25, 26], [s * 8.9, 3.05, -3], lam({ color: "#2a1910" }));
    }
    box(c, [18, 0.25, 0.2], [0, 3.05, -15.9], lam({ color: "#2a1910" }));
    const win = new THREE.MeshBasicMaterial({ map: windowTex(), transparent: true, alphaTest: 0.1 }); win.color.setScalar(1.7);
    const rayM = new THREE.MeshBasicMaterial({ map: rayTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: "#7f9fe0", opacity: 0.16, side: THREE.DoubleSide });
    for (const x of [-4.6, 4.6]) {
      plane(c, 2.6, 5.2, win, [x, 6.3, -15.95]);
      for (const dx of [-0.5, 0.5]) { const r = plane(c, 2.4, 12, rayM, [x + dx * 0.4, 3.3, -10.5], [-0.93, dx * 0.25, 0]); r.layers.set(NOINK); r.receiveShadow = false; }
    }
    const em = new THREE.Mesh(new THREE.CircleGeometry(1.5, 64), lam({ map: emblemTex() })); em.position.set(0, 7.4, -15.9); c.add(em);
    for (const x of [-7.6, -1.8, 1.8, 7.6]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 10, 20), lam({ color: "#3b3a44" })); col.position.set(x, 5, -15.4); col.castShadow = col.receiveShadow = true; c.add(col);
      box(c, [1.2, 0.5, 1.2], [x, 0.25, -15.4], lam({ color: "#2b2a32" }));
    }
    box(c, [8, 1.2, 4.2], [0, 0.6, -13.2], woodS);
    box(c, [6.6, 1.8, 0.7], [0, 2.1, -10.9], wood);
    box(c, [7.0, 0.14, 1.2], [0, 3.06, -11.0], lam({ color: "#2b1810" }));
    box(c, [0.5, 0.12, 0.35], [-2.2, 3.19, -11.1], lam({ color: "#2b2b30" }));
    const shadeM = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.32, 0.22, 16, 1, true), lam({ color: "#1f6a45", side: THREE.DoubleSide }));
    shadeM.position.set(-2.2, 3.6, -11.1); c.add(shadeM);
    box(c, [0.04, 0.4, 0.04], [-2.2, 3.4, -11.1], lam({ color: "#c9a24e" }));
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), glow("#ffd9a0", 6)); bulb.position.set(-2.2, 3.5, -11.1); c.add(bulb);
    const lampL = new THREE.PointLight("#ffc27a", 6, 6, 2); lampL.position.set(-2.2, 3.4, -10.8); c.add(lampL);
    box(c, [0.35, 0.1, 0.35], [1.6, 3.18, -10.9], lam({ color: "#5a3a22" }));
    box(c, [2, 0.3, 2], [-4.6, 0.15, -8], woodS);
    box(c, [2, 1.2, 0.12], [-4.6, 0.9, -7.05], wood); box(c, [0.12, 1.2, 2], [-3.65, 0.9, -8], wood);
    box(c, [0.45, 1.32, 0.45], [-4.6, 0.96, -8], lam({ color: "#3a2418" }));
    box(c, [2.4, 0.25, 2.4], [4.6, 0.125, -5], woodS);
    for (const [x, z] of [[3.45, -3.85], [5.75, -3.85], [3.45, -6.15], [5.75, -6.15]]) box(c, [0.12, 1.15, 0.12], [x, 0.8, z], lam({ color: "#2a1910" }));
    box(c, [2.4, 0.1, 0.1], [4.6, 1.05, -3.85], lam({ color: "#5a3a22" })); box(c, [0.1, 0.1, 2.4], [3.45, 1.05, -5], lam({ color: "#5a3a22" }));
    box(c, [2.4, 0.6, 0.08], [4.6, 0.55, -3.85], wood);
    box(c, [2.8, 0.9, 6.5], [-7.5, 0.45, -1.8], woodS); box(c, [0.14, 0.9, 6.5], [-6.1, 1.35, -1.8], wood);
    for (const z of [2.2, 3.8, 5.4]) for (const s of [-1, 1]) {
      box(c, [4.6, 0.1, 0.55], [s * 3.6, 0.5, z], lam({ color: "#3a2418" })); box(c, [4.6, 0.6, 0.08], [s * 3.6, 0.85, z + 0.3], lam({ color: "#3a2418" }));
      for (const dx of [-2.1, 2.1]) box(c, [0.1, 0.5, 0.5], [s * 3.6 + dx, 0.25, z], lam({ color: "#24160e" }));
    }
    box(c, [0.2, 4.4, 2.8], [8.9, 2.2, -1], lam({ color: "#1a110b" }));
    plane(c, 2.2, 4, glow("#ffb070", 1.6), [8.78, 2.0, -1], [0, -Math.PI / 2, 0]);
    const door = box(c, [0.08, 4, 1.1], [8.5, 2.0, -0.05], lam({ map: rep(woodPanel(), 0.4, 1) })); door.rotation.y = 0.9;
    const doorL = new THREE.PointLight("#ffa060", 10, 7, 2); doorL.position.set(8.0, 2.2, -1); c.add(doorL);
    const bin = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.28, 0.75, 24, 1, true), lam({ color: "#4a4f57", side: THREE.DoubleSide }));
    bin.position.set(CP.bin[0], 0.375, CP.bin[2]); bin.castShadow = bin.receiveShadow = true; c.add(bin);
    const inner = new THREE.Mesh(new THREE.CircleGeometry(0.3, 24), lam({ color: "#0d0d10" })); inner.rotation.x = -Math.PI / 2; inner.position.set(CP.bin[0], 0.6, CP.bin[2]); c.add(inner);
    { const sp = new THREE.SpotLight("#ffd0a0", 30, 6, 0.45, 0.6, 1.5); sp.position.set(CP.bin[0] + 0.5, 4, CP.bin[2] + 1.5); sp.target.position.set(CP.bin[0] - 0.4, 0.3, CP.bin[2]); c.add(sp, sp.target); }
    for (const [x, z] of [[-3.5, -6], [3.5, -6], [0, -1]] as [number, number][]) {
      box(c, [0.03, 2.8, 0.03], [x, 8.6, z], lam({ color: "#111" }), false);
      const sh = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.4, 20, 1, true), lam({ color: "#2b2d33", side: THREE.DoubleSide })); sh.position.set(x, 7.1, z); c.add(sh);
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), glow("#ffcf8a", 5)); b.position.set(x, 6.92, z); c.add(b);
      const l = new THREE.PointLight("#ffb866", 22, 14, 1.6); l.position.set(x, 6.7, z); c.add(l);
    }
    c.add(new THREE.HemisphereLight("#55618a", "#1c1414", 0.55));
    const moon = new THREE.DirectionalLight("#a9c0ff", 1.5); moon.position.set(3, 14, -22); moon.target.position.set(0, 0, -4);
    moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); Object.assign(moon.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 50 }); moon.shadow.bias = -0.0008; moon.shadow.normalBias = 0.02;
    c.add(moon, moon.target);
    const fill = new THREE.DirectionalLight("#ffcf9a", 0.35); fill.position.set(-2, 5, 12); c.add(fill);
    for (const [pos, tgt, col, k] of [[[4.6, 7.5, -4.2], [4.6, 0, -5], "#d6e0ff", 55], [[-4.6, 7.5, -7.3], [-4.6, 1.5, -8], "#d6e0ff", 45], [[0, 8, -9], [0, 3, -12], "#ffd8a8", 40], [[6, 6, 1.5], [5.3, 0.5, -1], "#ffe0c0", 30]] as [V3, V3, string, number][]) {
      const sp = new THREE.SpotLight(col, k, 14, 0.36, 0.7, 1.5); sp.position.set(...pos); sp.target.position.set(...tgt); c.add(sp, sp.target);
    }
    const N = 500, dp = new Float32Array(N * 3); this.dust = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: "#cfdcff", size: 0.035, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending }));
    this.dust.geometry.setAttribute("position", new THREE.BufferAttribute(dp, 3)); this.dust.layers.set(NOINK); this.dust.frustumCulled = false; c.add(this.dust);
    this.docBoard = new Board(c, 0.9, 1.2, doc); this.docBoard.mesh.rotation.set(-Math.PI / 2, 0, 0.04); this.docBoard.mesh.position.set(0, 3.135, -10.95); this.docBoard.mesh.castShadow = false;
    this.you = new Card(c, 2.25, drawYou, 1.4, COURT_TINT);
    this.judge = new Card(c, 3.1, drawJudge, 1.4, COURT_TINT, 0);
    this.jury = juryDraws.map((d) => new Card(c, 1.55, d, 0.8, COURT_TINT, 0));
  }
  /** dust drift + standing cast */
  pose(f: number, cp: THREE.Vector3, o: { youExpr: CharState["expr"]; youLook?: number; gavel: number; reading: boolean; juryExpr: (i: number) => CharState["expr"] }) {
    const a = this.dust.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < a.count; i++) {
      const h = (k: number) => { const v = Math.sin(i * 12.99 + k * 78.23) * 43758.5; return v - Math.floor(v); };
      a.setXYZ(i, -7 + h(1) * 14 + 0.2 * Math.sin(f * 0.01 + i), ((h(2) * 9 + f * 0.002 * (0.5 + h(4))) % 9), -15 + h(3) * 18 + 0.2 * Math.cos(f * 0.013 + i));
    }
    a.needsUpdate = true;
    this.you.set(CP.you, cp, { ...S0, expr: o.youExpr, lid: blink(f, 1), look: o.youLook ?? 0, facing: -1 });
    this.judge.set(CP.judge, cp, { ...S0, expr: "stern", lid: o.reading ? 0.5 : blink(f, 2), look: o.reading ? 0 : 0.2, arm: o.gavel, prop: o.reading ? "paper" : undefined });
    const jz = [-4.2, -2.6, -1.0, 0.6];
    this.jury.forEach((j, i) => j.set([-7.4, 1.3, jz[i]], cp, { ...S0, expr: o.juryExpr(i), lid: blink(f, 7 + i), look: 0.7 }));
  }
}

/** painted polaroid with a caption; draw() paints inside the 800x820 photo area at (50,50) */
export const polaroid = (key: string, label: string, draw: (p: Pen, g: CanvasRenderingContext2D, r: () => number) => void) => ctex(key, 900, 1100, (g, r) => {
  g.fillStyle = "#e9e3d3"; g.fillRect(0, 0, 900, 1100);
  g.save(); g.beginPath(); g.rect(50, 50, 800, 820); g.clip();
  const p = new Pen(g); p.ol = 8; draw(p, g, r);
  g.restore();
  g.strokeStyle = "rgba(0,0,0,0.5)"; g.lineWidth = 4; g.strokeRect(50, 50, 800, 820);
  txt(g, label, 450, 980, 80, "#2a2420", "Anton", 400);
  g.fillStyle = "rgba(230,220,170,0.75)"; g.save(); g.translate(450, 30); g.rotate(0.05 * (r() - 0.5)); g.fillRect(-110, -28, 220, 56); g.restore();
}, false);

/** court document on aged paper: title lines, body lines, red stamp (stamp 0..1 slam) */
export const docTex = (key: string, title: string[], sub: string, body: string[], stampText: string, stamp: number, foot?: string) => ctex(`${key}${stamp.toFixed(2)}`, 900, 1200, (g, r) => {
  g.fillStyle = "#ece4cf"; g.fillRect(0, 0, 900, 1200);
  for (let k = 0; k < 300; k++) { g.fillStyle = `rgba(120,90,50,${r() * 0.05})`; g.beginPath(); g.arc(r() * 900, r() * 1200, 10 + r() * 50, 0, 7); g.fill(); }
  title.forEach((l, i) => txt(g, l, 450, 120 + i * 65, 58, "#2a2420"));
  const ty = 120 + title.length * 65 - 10;
  g.fillStyle = "#2a2420"; g.fillRect(120, ty, 660, 6);
  txt(g, sub, 450, ty + 70, 50, "#7a1a14", "Montserrat", 800);
  body.forEach((l, i) => txt(g, l, 450, ty + 170 + i * 62, 46, "#3a332c", "Montserrat", 600));
  if (foot) txt(g, foot, 450, 1110, 40, "#5a1712");
  if (stamp > 0) {
    g.save(); g.translate(450, 900); g.rotate(-0.16); const s = 1 + 1.5 * (1 - stamp); g.scale(s, s); g.globalAlpha = Math.min(1, stamp * 1.5);
    g.strokeStyle = "#c0281f"; g.lineWidth = 14; g.strokeRect(-330, -95, 660, 190); g.strokeRect(-312, -77, 624, 154);
    txt(g, stampText, 0, 4, 76, "#c0281f", "Anton", 400);
    g.restore();
  }
}, false);

/** sound / emphasis lines around a point (yellow arcs) */
export const soundLines = (p: Pen, cx: number, cy: number, s: number, k: number, col = "#ffe14d") => {
  if (k <= 0) return;
  for (let i = 0; i < 3; i++) {
    const r = (90 + i * 55) * s * (0.8 + 0.2 * k);
    for (const side of [-1, 1]) {
      const a0 = side > 0 ? -45 : 135, a1 = side > 0 ? 45 : 225;
      const pts: [number, number][] = [];
      for (let j = 0; j <= 14; j++) { const a = ((a0 + ((a1 - a0) * j) / 14) * Math.PI) / 180, z = j % 2 ? 1.08 : 0.94; pts.push([cx + r * z * Math.cos(a), cy + r * z * Math.sin(a)]); }
      p.stroke(pts, 16 * s, INK); p.stroke(pts, 9 * s, col);
    }
  }
};
type P2 = [number, number];
export const limb = (p: Pen, pts: P2[], w = 11, col = INK) => p.stroke(pts, w, col);
export const hand = (p: Pen, q: P2, r = 13) => p.dot(q[0], q[1], r);
export const legs = (p: Pen, hipX: number, hipY: number, spread: number, st: CharState, len: number, col = INK, foot = "#2a2230") => {
  const two = Math.PI * 2;
  for (const s of [-1, 1]) {
    const sw = st.walk * Math.sin(two * st.phase + (s > 0 ? Math.PI : 0)) * 0.32 * len;
    const lift = st.walk * Math.max(0, Math.sin(two * st.phase + (s > 0 ? Math.PI : 0))) * 0.12 * len;
    const h: P2 = [hipX + s * spread, hipY], f: P2 = [hipX + s * spread * 1.3 + sw, hipY + len - lift];
    limb(p, [h, [(h[0] + f[0]) / 2 + s * 4, (h[1] + f[1]) / 2], f], 12, col);
    p.poly([[f[0] - 22 + s * 10, f[1] - 8], [f[0] + 22 + s * 10, f[1] - 8], [f[0] + 22 + s * 10, f[1] + 14], [f[0] - 22 + s * 10, f[1] + 14]], foot, 6);
  }
};
export const sweat = (p: Pen, x: number, y: number, s = 1) => {
  p.poly([[x, y - 30 * s], [x + 14 * s, y], [x + 10 * s, y + 14 * s], [x - 10 * s, y + 14 * s], [x - 14 * s, y]], "#8fd3ff", 5);
};
