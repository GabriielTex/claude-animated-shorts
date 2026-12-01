// The three sets (courtroom, inside the wheel, the dark void with memories and the pencil) and per-frame posing.
import * as THREE from "three";
import { NOINK } from "./ink";
import { Pen } from "./toon";
import { CharState, S0, drawTab, drawJudge, drawDisc, drawYou, drawTyre, drawMirror, drawExt, drawRuler } from "./chars";
import { woodPanel, floorTex, plaster, windowTex, emblemTex, liningTex, rotorTex, woodDesk, paperTex, lawTex, billTex, memoryTex, rep, ctex } from "./paint";
import { P, W, V3, camAt, shotAt, kickAt, clamp01, smooth, lerp, Shot } from "./story";

const lam = (o: THREE.MeshLambertMaterialParameters) => new THREE.MeshLambertMaterial(o);
const box = (parent: THREE.Object3D, size: V3, pos: V3, mat: THREE.Material | THREE.Material[], shadow = true) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(...size), mat);
  m.position.set(...pos); m.castShadow = shadow; m.receiveShadow = true; parent.add(m); return m;
};
const plane = (parent: THREE.Object3D, w: number, h: number, mat: THREE.Material, pos: V3, rot: V3 = [0, 0, 0]) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.position.set(...pos); m.rotation.set(...rot); m.receiveShadow = true; parent.add(m); return m;
};
const glow = (col: THREE.ColorRepresentation, k: number) => { const m = new THREE.MeshBasicMaterial({ color: col }); m.color.multiplyScalar(k); return m; };

/** soft gradient textures for god rays and contact shadows */
const rayTex = () => ctex("ray", 128, 256, (g) => {
  const gy = g.createLinearGradient(0, 0, 0, 256); gy.addColorStop(0, "rgba(255,255,255,1)"); gy.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gy; g.fillRect(0, 0, 128, 256);
  g.globalCompositeOperation = "destination-in";
  const gx = g.createLinearGradient(0, 0, 128, 0); gx.addColorStop(0, "rgba(0,0,0,0)"); gx.addColorStop(0.5, "rgba(0,0,0,1)"); gx.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gx; g.fillRect(0, 0, 128, 256);
}, false);
const blobTex = () => ctex("blob", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(0,0,0,0.85)"); gr.addColorStop(0.6, "rgba(0,0,0,0.5)"); gr.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
}, false);
const backdropTex = (key: string, inner: string, outer: string) => ctex(key, 512, 512, (g) => {
  const gr = g.createRadialGradient(256, 256, 0, 256, 256, 360); gr.addColorStop(0, inner); gr.addColorStop(1, outer);
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
}, false);

/** a camera-facing character card with its own canvas, redrawn only when its state key changes */
class Card {
  mesh: THREE.Mesh; shadow: THREE.Mesh; cv: HTMLCanvasElement; tex: THREE.CanvasTexture; key = "";
  constructor(parent: THREE.Object3D, public h: number, private draw: (p: Pen, st: CharState) => void, res = 1, tint: THREE.ColorRepresentation = "#ffffff", private sh = 0.5) {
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
    this.mesh.rotation.set(0, Math.atan2(cam.x - pos[0], cam.z - pos[2]), 0);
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

/** deterministic spark cloud (additive points) */
class Sparks {
  pts: THREE.Points; pos: Float32Array; N = 260;
  constructor(parent: THREE.Object3D, col = "#ffb347", size = 0.05) {
    this.pos = new Float32Array(this.N * 3);
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(this.pos, 3));
    const m = new THREE.PointsMaterial({ color: col, size, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true });
    m.color.multiplyScalar(3);
    this.pts = new THREE.Points(g, m); this.pts.frustumCulled = false; this.pts.layers.set(NOINK); parent.add(this.pts);
  }
  /** rate 0..1 of the stream; origin and tangent direction in the parent's space */
  update(t: number, rate: number, o: V3, tan: V3, spread = 1) {
    let k = 0;
    for (let i = 0; i < this.N; i++) {
      const h = (x: number) => { const s = Math.sin(i * 12.9898 + x * 78.233) * 43758.5453; return s - Math.floor(s); };
      const life = 0.35 + 0.3 * h(1), birth = Math.floor((t - h(2) * life) / life) * life + h(2) * life, age = t - birth;
      const alive = h(3) < rate && age >= 0 && age < life;
      if (!alive) { this.pos[k++] = 0; this.pos[k++] = -999; this.pos[k++] = 0; continue; }
      const v = (2 + 3 * h(4)) * spread, vx = tan[0] * v + (h(5) - 0.5) * 1.5, vy = tan[1] * v + (h(6) - 0.5) * 1.5, vz = tan[2] * v + h(7) * 1.2;
      this.pos[k++] = o[0] + vx * age; this.pos[k++] = o[1] + vy * age - 4.9 * age * age; this.pos[k++] = o[2] + vz * age;
    }
    (this.pts.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
  }
}

const COURT_TINT = new THREE.Color(0.86, 0.88, 1.0);

export class World {
  root = new THREE.Group();
  court = new THREE.Group(); wheel = new THREE.Group(); voidG = new THREE.Group();
  you: Card; judge: Card; tab: Card; disc: Card; jury: Card[] = []; tabW: Card; tabNew: Card; ruler: THREE.Mesh;
  rotor: THREE.Mesh; rotorCaps: Record<string, THREE.Material> = {}; padLining: THREE.Mesh; padPlate: THREE.Mesh; tabMesh: THREE.Mesh; caliper: THREE.Group;
  padGroup = new THREE.Group(); groove: THREE.Mesh; contactLight: THREE.PointLight;
  sparks: Sparks; dust: THREE.Points; bill: THREE.Mesh;
  pencil = new THREE.Group(); eraser: THREE.Mesh; paper: THREE.Mesh; lawPaper: THREE.Mesh; lawKey = ""; paperKey = "";
  memos: THREE.Mesh[] = []; trashLid: THREE.Mesh;
  scene?: THREE.Scene;

  constructor() {
    this.root.add(this.court, this.wheel, this.voidG);
    this.buildCourt(); this.buildWheel(); this.buildVoid();
    this.you = new Card(this.court, 2.25, drawYou, 1.4, COURT_TINT);
    this.judge = new Card(this.court, 3.1, drawJudge, 1.4, COURT_TINT, 0);
    this.tab = new Card(this.court, 0.9, (p, s) => drawTab(p, s, false, s.prop === "pad"), 1.6, COURT_TINT, 0.6);
    this.disc = new Card(this.court, 1.95, drawDisc, 1.4, COURT_TINT);
    this.jury = [drawTyre, drawMirror, drawExt, drawTyre].map((d) => new Card(this.court, 1.55, d, 0.8, COURT_TINT, 0));
    this.tabW = new Card(this.wheel, 0.5, (p, s) => drawTab(p, s), 1.2, "#ffffff", 0);
    this.tabNew = new Card(this.wheel, 0.95, (p, s) => drawTab(p, s, true), 1.8, "#ffffff", 0); (this.tabNew.mesh.material as THREE.MeshBasicMaterial).color.setScalar(1.15);
    const rm = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide });
    const rc = document.createElement("canvas"); rc.width = 600; rc.height = 1000; drawRuler(new Pen(rc.getContext("2d")!));
    rm.map = new THREE.CanvasTexture(rc); rm.map.colorSpace = THREE.SRGBColorSpace;
    this.ruler = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.6), rm); this.ruler.layers.set(NOINK); this.wheel.add(this.ruler);
  }

  buildCourt() {
    const c = this.court;
    const wood = lam({ map: rep(woodPanel(), 3, 1) }), woodS = lam({ map: rep(woodPanel(), 1, 1) });
    plane(c, 18, 26, lam({ map: rep(floorTex(), 7.5, 10.8) }), [0, 0, -3], [-Math.PI / 2, 0, 0]);
    plane(c, 18, 26, lam({ color: "#121117" }), [0, 10, -3], [Math.PI / 2, 0, 0]);
    // walls: panelling to 3 m, plaster above
    const pl = lam({ map: rep(plaster(), 4, 2) });
    plane(c, 18, 3, wood, [0, 1.5, -16]); plane(c, 18, 7, pl, [0, 6.5, -16]);
    for (const s of [-1, 1]) {
      plane(c, 26, 3, lam({ map: rep(woodPanel(), 4, 1) }), [s * 9, 1.5, -3], [0, -s * Math.PI / 2, 0]);
      plane(c, 26, 7, pl, [s * 9, 6.5, -3], [0, -s * Math.PI / 2, 0]);
      box(c, [0.2, 0.25, 26], [s * 8.9, 3.05, -3], lam({ color: "#2a1910" }));
    }
    box(c, [18, 0.25, 0.2], [0, 3.05, -15.9], lam({ color: "#2a1910" }));
    // tall windows + god rays
    const win = new THREE.MeshBasicMaterial({ map: windowTex(), transparent: true, alphaTest: 0.1 }); win.color.setScalar(1.7);
    const rayM = new THREE.MeshBasicMaterial({ map: rayTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: "#7f9fe0", opacity: 0.16, side: THREE.DoubleSide });
    for (const x of [-4.6, 4.6]) {
      plane(c, 2.6, 5.2, win, [x, 6.3, -15.95]);
      for (const dx of [-0.5, 0.5]) {
        const r = plane(c, 2.4, 12, rayM, [x + dx * 0.4, 3.3, -10.5], [-0.93, dx * 0.25, 0]); r.layers.set(NOINK); r.receiveShadow = false;
      }
    }
    // emblem
    const em = new THREE.Mesh(new THREE.CircleGeometry(1.5, 64), lam({ map: emblemTex() })); em.position.set(0, 7.4, -15.9); c.add(em);
    // columns
    for (const x of [-7.6, -1.8, 1.8, 7.6]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 10, 20), lam({ color: "#3b3a44" })); col.position.set(x, 5, -15.4); col.castShadow = col.receiveShadow = true; c.add(col);
      box(c, [1.2, 0.5, 1.2], [x, 0.25, -15.4], lam({ color: "#2b2a32" }));
    }
    // judge platform + bench + lamp
    box(c, [8, 1.2, 4.2], [0, 0.6, -13.2], woodS);
    box(c, [6.6, 1.8, 0.7], [0, 2.1, -10.9], wood);
    box(c, [7.0, 0.14, 1.2], [0, 3.06, -11.0], lam({ color: "#2b1810" }));
    box(c, [0.5, 0.12, 0.35], [-2.2, 3.19, -11.1], lam({ color: "#2b2b30" }));
    const shadeM = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.32, 0.22, 16, 1, true), lam({ color: "#1f6a45", side: THREE.DoubleSide }));
    shadeM.position.set(-2.2, 3.6, -11.1); c.add(shadeM);
    box(c, [0.04, 0.4, 0.04], [-2.2, 3.4, -11.1], lam({ color: "#c9a24e" }));
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), glow("#ffd9a0", 6)); bulb.position.set(-2.2, 3.5, -11.1); c.add(bulb);
    const lampL = new THREE.PointLight("#ffc27a", 6, 6, 2); lampL.position.set(-2.2, 3.4, -10.8); c.add(lampL);
    box(c, [0.35, 0.1, 0.35], [1.6, 3.18, -10.9], lam({ color: "#5a3a22" })); // gavel block
    // witness stand: enclosure + pedestal
    box(c, [2, 0.3, 2], [-4.6, 0.15, -8], woodS);
    box(c, [2, 1.2, 0.12], [-4.6, 0.9, -7.05], wood); box(c, [0.12, 1.2, 2], [-3.65, 0.9, -8], wood);
    box(c, [0.45, 1.32, 0.45], [-4.6, 0.96, -8], lam({ color: "#3a2418" }));
    // dock (defendant)
    box(c, [2.4, 0.25, 2.4], [4.6, 0.125, -5], woodS);
    for (const [x, z] of [[3.45, -3.85], [5.75, -3.85], [3.45, -6.15], [5.75, -6.15]]) box(c, [0.12, 1.15, 0.12], [x, 0.8, z], lam({ color: "#2a1910" }));
    box(c, [2.4, 0.1, 0.1], [4.6, 1.05, -3.85], lam({ color: "#5a3a22" })); box(c, [0.1, 0.1, 2.4], [3.45, 1.05, -5], lam({ color: "#5a3a22" }));
    box(c, [2.4, 0.6, 0.08], [4.6, 0.55, -3.85], wood);
    // jury box
    box(c, [2.8, 0.9, 6.5], [-7.5, 0.45, -1.8], woodS); box(c, [0.14, 0.9, 6.5], [-6.1, 1.35, -1.8], wood);
    // gallery benches
    for (const z of [2.2, 3.8, 5.4]) for (const s of [-1, 1]) {
      box(c, [4.6, 0.1, 0.55], [s * 3.6, 0.5, z], lam({ color: "#3a2418" })); box(c, [4.6, 0.6, 0.08], [s * 3.6, 0.85, z + 0.3], lam({ color: "#3a2418" }));
      for (const dx of [-2.1, 2.1]) box(c, [0.1, 0.5, 0.5], [s * 3.6 + dx, 0.25, z], lam({ color: "#24160e" }));
    }
    // doors on the right wall with warm light behind
    box(c, [0.2, 4.4, 2.8], [8.9, 2.2, -1], lam({ color: "#1a110b" }));
    plane(c, 2.2, 4, glow("#ffb070", 1.6), [8.78, 2.0, -1], [0, -Math.PI / 2, 0]);
    const door = box(c, [0.08, 4, 1.1], [8.5, 2.0, -0.05], lam({ map: rep(woodPanel(), 0.4, 1) })); door.rotation.y = 0.9;
    const doorL = new THREE.PointLight("#ffa060", 10, 7, 2); doorL.position.set(8.0, 2.2, -1); c.add(doorL);
    // trash bin
    const bin = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.28, 0.75, 24, 1, true), lam({ color: "#4a4f57", side: THREE.DoubleSide }));
    bin.position.set(P.bin[0], 0.375, P.bin[2]); bin.castShadow = bin.receiveShadow = true; c.add(bin);
    const inner = new THREE.Mesh(new THREE.CircleGeometry(0.3, 24), lam({ color: "#0d0d10" })); inner.rotation.x = -Math.PI / 2; inner.position.set(P.bin[0], 0.6, P.bin[2]); c.add(inner);
    this.trashLid = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.05, 24), lam({ color: "#5a6068" }));
    this.trashLid.position.set(P.bin[0] + 0.3, 0.6, P.bin[2] - 0.25); this.trashLid.rotation.set(-0.9, 0, 0.3); c.add(this.trashLid);
    { const sp = new THREE.SpotLight("#ffd0a0", 30, 6, 0.45, 0.6, 1.5); sp.position.set(P.bin[0] + 0.5, 4, P.bin[2] + 1.5); sp.target.position.set(P.bin[0] - 0.4, 0.3, P.bin[2]); c.add(sp, sp.target); }
    // pendant lamps
    for (const [x, z] of [[-3.5, -6], [3.5, -6], [0, -1]] as [number, number][]) {
      box(c, [0.03, 2.8, 0.03], [x, 8.6, z], lam({ color: "#111" }), false);
      const sh = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.4, 20, 1, true), lam({ color: "#2b2d33", side: THREE.DoubleSide })); sh.position.set(x, 7.1, z); c.add(sh);
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), glow("#ffcf8a", 5)); b.position.set(x, 6.92, z); c.add(b);
      const l = new THREE.PointLight("#ffb866", 22, 14, 1.6); l.position.set(x, 6.7, z); c.add(l);
    }
    // lights
    c.add(new THREE.HemisphereLight("#55618a", "#1c1414", 0.55));
    const moon = new THREE.DirectionalLight("#a9c0ff", 1.5); moon.position.set(3, 14, -22); moon.target.position.set(0, 0, -4);
    moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); Object.assign(moon.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 50 }); moon.shadow.bias = -0.0008; moon.shadow.normalBias = 0.02;
    c.add(moon, moon.target);
    const fill = new THREE.DirectionalLight("#ffcf9a", 0.35); fill.position.set(-2, 5, 12); c.add(fill);
    for (const [pos, tgt, col, k] of [[[4.6, 7.5, -4.2], [4.6, 0, -5], "#d6e0ff", 55], [[-4.6, 7.5, -7.3], [-4.6, 1.5, -8], "#d6e0ff", 45], [[0, 8, -9], [0, 3, -12], "#ffd8a8", 40]] as [V3, V3, string, number][]) {
      const sp = new THREE.SpotLight(col, k, 14, 0.36, 0.7, 1.5); sp.position.set(...pos); sp.target.position.set(...tgt); c.add(sp, sp.target);
    }
    // dust motes in the light
    const N = 500, dp = new Float32Array(N * 3); this.dust = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: "#cfdcff", size: 0.035, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending }));
    this.dust.geometry.setAttribute("position", new THREE.BufferAttribute(dp, 3)); this.dust.layers.set(NOINK); this.dust.frustumCulled = false; c.add(this.dust);
    // law page on the bench (insert shot)
    this.lawPaper = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.2), lam({ map: lawTex(0, 0) })); this.lawPaper.rotation.set(-Math.PI / 2, 0, 0.04); this.lawPaper.position.set(0, 3.135, -10.95); c.add(this.lawPaper);
  }

  buildWheel() {
    const w = this.wheel; w.position.set(P.wheel[0], 0, 0);
    const bd = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshBasicMaterial({ map: backdropTex("bdW", "#1d2433", "#040406") })); bd.position.set(0, 2, -7); w.add(bd);
    const fl = plane(w, 40, 40, lam({ color: "#121216" }), [0, -0.05, 0], [-Math.PI / 2, 0, 0]); fl.receiveShadow = true;
    const side = lam({ color: "#5e636b" });
    for (const s of [0, 0.5, 1]) { const m = lam({ map: rotorTex(s) }); this.rotorCaps[s.toFixed(1)] = m; }
    this.rotor = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.32, 96), [side, this.rotorCaps["0.0"], this.rotorCaps["0.0"]]);
    this.rotor.rotation.x = Math.PI / 2; this.rotor.position.set(0, 2, 0); this.rotor.castShadow = this.rotor.receiveShadow = true;
    const rg = new THREE.Group(); rg.position.set(0, 2, 0); w.add(rg); // spinning frame
    this.rotor.position.set(0, 0, 0); rg.add(this.rotor);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.6, 0.5, 40), lam({ color: "#3a3d44" })); hub.rotation.x = Math.PI / 2; hub.position.set(0, 0, 0.3); rg.add(hub);
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.12, 6), lam({ color: "#9aa0a8" })); nut.rotation.x = Math.PI / 2; nut.position.set(0.33 * Math.cos(a), 0.33 * Math.sin(a), 0.58); rg.add(nut); }
    (this as unknown as { spin: THREE.Group }).spin = rg;
    // glowing groove (grinding)
    this.groove = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.025, 8, 120), glow("#ff7a2a", 3)); this.groove.position.set(0, 2, 0.17); this.groove.layers.set(NOINK); w.add(this.groove);
    // pad assembly at 58 deg on the front face
    const ang = (58 * Math.PI) / 180, R = 1.33;
    this.padGroup.position.set(R * Math.cos(ang), 2 + R * Math.sin(ang), 0.16); this.padGroup.rotation.z = ang - Math.PI / 2; w.add(this.padGroup);
    this.padLining = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.42, 1), lam({ map: liningTex() })); this.padLining.castShadow = true; this.padGroup.add(this.padLining);
    this.padPlate = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.5, 0.06), lam({ color: "#5d636b" })); this.padPlate.castShadow = true; this.padGroup.add(this.padPlate);
    this.tabMesh = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.025, 0.11), lam({ color: "#d0d6de" })); this.padGroup.add(this.tabMesh);
    this.caliper = new THREE.Group(); this.padGroup.add(this.caliper);
    const red = lam({ color: "#b3261e" });
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.18, 0.9), red); bridge.position.set(0, 0.5, -0.45); this.caliper.add(bridge);
    this.sparks = new Sparks(w);
    this.contactLight = new THREE.PointLight("#ff8a3a", 0, 4, 2); w.add(this.contactLight);
    // lights
    w.add(new THREE.HemisphereLight("#4a5878", "#120e0e", 0.6));
    const key = new THREE.SpotLight("#f2f0ff", 90, 16, 0.55, 0.6, 1.4); key.position.set(3, 7, 5); key.target.position.set(0.6, 2.8, 0); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); w.add(key, key.target);
    const rim = new THREE.DirectionalLight("#7f9fff", 1.2); rim.position.set(-4, 5, -5); w.add(rim);
    const spotNew = new THREE.SpotLight("#cfdcff", 30, 8, 0.3, 0.8, 1.5); spotNew.position.set(3.6, 4.5, 1.5); spotNew.target.position.set(3.6, 0, 0); w.add(spotNew, spotNew.target);
    // bill
    this.bill = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.5), new THREE.MeshLambertMaterial({ map: billTex(), side: THREE.DoubleSide })); w.add(this.bill);
  }

  buildVoid() {
    const v = this.voidG; v.position.set(P.memo[0], 0, 0);
    const bd = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshBasicMaterial({ map: backdropTex("bdV", "#2a2233", "#060508") })); bd.position.set(0, 3, -14); v.add(bd);
    v.add(new THREE.HemisphereLight("#6a6a8a", "#151018", 0.7));
    const spots: V3[] = [[0, 3, 0], [4, 3, -4], [-4, 3, -8]];
    spots.forEach((s, k) => {
      const wd = [1.9, 2.3, 2.9][k];
      const m = new THREE.Mesh(new THREE.PlaneGeometry(wd, wd * 1100 / 900), lam({ map: memoryTex(k) }));
      m.position.set(...s); m.rotation.set(0, [0.05, -0.35, 0.3][k], [0.03, -0.04, 0.05][k]); m.castShadow = true; v.add(m); this.memos.push(m);
      const sp = new THREE.SpotLight("#ffe2c0", 40, 10, 0.4, 0.6, 1.5); sp.position.set(s[0], s[1] + 3.5, s[2] + 3); sp.target.position.set(...s); v.add(sp, sp.target);
    });
    // desk + paper + pencil
    const d: V3 = [0, P.desk[1], P.desk[2]];
    plane(v, 5, 4, lam({ map: woodDesk() }), [d[0], d[1], d[2]], [-Math.PI / 2, 0, 0]);
    const bd2 = new THREE.Mesh(new THREE.PlaneGeometry(30, 20), new THREE.MeshBasicMaterial({ map: backdropTex("bdD", "#2c1f1a", "#070505") })); bd2.position.set(0, 3, d[2] - 6); v.add(bd2);
    this.paper = plane(v, 1.3, 1.3, lam({ map: paperTex(0) }), [d[0] - 0.05, d[1] + 0.003, d[2]], [-Math.PI / 2, 0, 0.1]);
    const yel = lam({ color: "#f2c230" }), pink = lam({ color: "#ee8f9c" }), silver = lam({ color: "#b9bfc7" });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.1, 6), yel); body.position.y = 0.09 + 0.55; body.castShadow = true;
    const fer = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.09, 16), silver); fer.position.y = 0.045; fer.castShadow = true;
    const tipW = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.16, 6), lam({ color: "#e6c49a" })); tipW.position.y = 0.09 + 1.1 + 0.08;
    this.eraser = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 1, 16), pink); this.eraser.castShadow = true;
    const inner = new THREE.Group(); inner.add(body, fer, tipW, this.eraser); this.pencil.add(inner);
    (this as unknown as { pencilInner: THREE.Group; ferrule: THREE.Mesh }).pencilInner = inner;
    (this as unknown as { ferrule: THREE.Mesh }).ferrule = fer;
    v.add(this.pencil);
    const lampD = new THREE.SpotLight("#ffd6a0", 50, 8, 0.5, 0.6, 1.4); lampD.position.set(d[0] - 1.2, d[1] + 3, d[2] + 1); lampD.target.position.set(d[0], d[1], d[2]); lampD.castShadow = true; v.add(lampD, lampD.target);
    // crumbs
    const cm = new THREE.InstancedMesh(new THREE.BoxGeometry(0.012, 0.006, 0.01), pink, 40); const o = new THREE.Object3D();
    for (let i = 0; i < 40; i++) { const h = (k: number) => { const s = Math.sin(i * 91.7 + k * 13.3) * 4375.5; return s - Math.floor(s); }; o.position.set(d[0] - 0.25 + h(1) * 0.5, d[1] + 0.006, d[2] - 0.2 + h(2) * 0.4); o.rotation.y = h(3) * 6; o.updateMatrix(); cm.setMatrixAt(i, o.matrix); }
    (this as unknown as { crumbs: THREE.InstancedMesh }).crumbs = cm; v.add(cm);
  }

  /** pose everything for frame f; returns the camera look target and lens values */
  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const s = shotAt(f), t = f / 30;
    const k = camAt(f), kick = kickAt(f);
    cam.position.set(k.pos[0], k.pos[1] + kick * 0.02, k.pos[2]);
    cam.up.set(0, 1, 0); cam.lookAt(k.look[0], k.look[1], k.look[2]);
    cam.rotateZ(((k.roll + kick * 2.2) * Math.PI) / 180);
    cam.fov = k.fov; cam.updateProjectionMatrix();
    this.court.visible = s.set === "court"; this.wheel.visible = s.set === "wheel"; this.voidG.visible = s.set === "void";
    const bg = s.set === "court" ? "#0b0d14" : s.set === "wheel" ? "#040406" : "#060508";
    scene.background = new THREE.Color(bg);
    scene.fog = s.set === "court" ? new THREE.Fog("#141826", 16, 55) : null;
    const cp = cam.position;
    if (s.set === "court") this.poseCourt(f, s, cp);
    if (s.set === "wheel") this.poseWheel(f, s, cp, t);
    if (s.set === "void") this.poseVoid(f, s);
    return k;
  }

  blink(f: number, seed: number) { const per = 50 + (seed * 37) % 40, ph = (f + seed * 13) % per; return ph < 2 ? 1 : ph < 4 ? 0.5 : 0; }

  poseCourt(f: number, s: Shot, cp: THREE.Vector3) {
    // dust drift
    const a = this.dust.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < a.count; i++) {
      const h = (k: number) => { const v = Math.sin(i * 12.99 + k * 78.23) * 43758.5; return v - Math.floor(v); };
      a.setXYZ(i, -7 + h(1) * 14 + 0.2 * Math.sin(f * 0.01 + i), ((h(2) * 9 + f * 0.002 * (0.5 + h(4))) % 9), -15 + h(3) * 18 + 0.2 * Math.cos(f * 0.013 + i));
    }
    a.needsUpdate = true;
    // defendant
    const youExpr = f < W.barulho ? "whistle" : f < 1000 ? "nervous" : f < 1640 ? "nervous" : "shock";
    this.you.set(P.you, cp, { ...S0, expr: youExpr, lid: this.blink(f, 1), look: s.id === 2 ? -0.6 : 0, facing: -1 }, "", true);
    // judge
    const strike = (hit: number) => (f < hit - 10 ? 0 : f < hit - 1 ? -0.15 * smooth((f - hit + 10) / 6) : f <= hit ? 1 : 1 - smooth((f - hit) / 20));
    let arm = 0;
    if (f < 400) arm = Math.max(0, strike(W.gavel1)); else arm = Math.max(0, strike(W.culpado));
    const reading = s.id === 20 || s.id === 21;
    this.judge.set(P.judge, cp, { ...S0, expr: "stern", lid: reading ? 0.5 : this.blink(f, 2), look: reading ? 0 : 0.2, arm, prop: reading ? "paper" : undefined });
    // witness tab
    let tp: V3 = P.witness, tst: CharState = { ...S0, expr: "nervous", lid: this.blink(f, 3) };
    if (s.id === 5) {
      const walkU = clamp01((f - 246) / 16), jump = clamp01((f - 263) / 18);
      if (f < 263) { tp = [lerp(-3.4, -3.95, walkU), 0.3, -7.6]; tst = { ...tst, walk: 1, phase: f / 14 }; }
      else { const x = lerp(-3.95, -4.6, jump), z = lerp(-7.6, -8, jump), y = lerp(0.3, 1.62, jump) + 1.1 * Math.sin(Math.PI * jump); tp = [x, y, z]; tst = { ...tst, expr: jump < 1 ? "shock" : "nervous" }; }
    }
    const tremble = s.id === 6 || s.id === 14 ? 0.006 * Math.sin(f * 2.7) : 0;
    tp = [tp[0] + tremble, tp[1], tp[2]];
    if (s.id === 14) {
      const sc = f < W.parou + 6 ? 1 : 0;
      tst = { ...tst, expr: sc ? "shock" : f < W.parou + 20 ? "dazed" : "pained", scream: sc * (0.7 + 0.3 * Math.abs(Math.sin(f * 0.9))), lid: sc ? 0 : tst.lid };
    }
    if (s.id === 6) tst = { ...tst, look: 0.5, expr: f < W.unha ? "nervous" : "smile" };
    if (s.id === 23) {
      const u = clamp01((f - 1672) / 40), j = clamp01((f - 1722) / 16);
      tp = [lerp(-4.0, -3.0, u), 0, lerp(-6.0, -6.45, u)]; tst = { ...tst, walk: u < 1 ? 1 : 0, phase: f / 14, prop: "pad", expr: "pained" };
      if (j > 0) { tp = [lerp(-3.0, P.bin[0], j), 1.2 * Math.sin(Math.PI * j) - 0.9 * j, lerp(-6.45, P.bin[2], j)]; tst = { ...tst, walk: 0, expr: "relief" }; }
    }
    const showTab = [1, 4, 5, 6, 14, 15, 23].includes(s.id) && !(s.id === 23 && f > 1740);
    this.tab.set(tp, cp, tst, "", showTab);
    // victim disc
    let dp: V3 = [5.3, 0, -1], dst: CharState = { ...S0, expr: "pained", lid: this.blink(f, 5) };
    if (s.id === 15) { const u = clamp01((f - 1000) / 48); dp = [lerp(8.3, 5.3, u), 0, -1]; dst = { ...dst, walk: u < 1 ? 1 : 0, phase: f / 16 }; }
    if (s.id === 16) dst = { ...dst, expr: f < W.infelizmente + 30 ? "pained" : "dazed" };
    this.disc.set(dp, cp, dst, "", s.id >= 15 && s.id <= 16);
    // jury
    const jz = [-4.2, -2.6, -1.0, 0.6];
    this.jury.forEach((j, i) => j.set([-7.4, 1.3, jz[i]], cp, { ...S0, expr: s.id >= 15 && s.id <= 16 ? "shock" : i % 2 ? "stern" : "neutral", lid: this.blink(f, 7 + i), look: 0.7 }, "", true));
    // law page
    const stamp = f < W.stamp ? 0 : Math.round(clamp01((f - W.stamp) / 4) * 4) / 4;
    const pts = f < W.multa + 6 ? 0 : 5;
    const lk = `${stamp}_${pts}`;
    if (lk !== this.lawKey) { this.lawKey = lk; (this.lawPaper.material as THREE.MeshLambertMaterial).map = lawTex(stamp, pts); (this.lawPaper.material as THREE.MeshLambertMaterial).needsUpdate = true; }
  }

  poseWheel(f: number, s: Shot, cpw: THREE.Vector3, t: number) {
    const cp = cpw.clone().sub(this.wheel.position);
    const spin = (this as unknown as { spin: THREE.Group }).spin;
    const speed = s.id === 19 || s.id === 25 ? 0.2 : s.id === 24 ? 0.6 : 2.2;
    spin.rotation.z = -t * speed;
    // pad wear: thickness t of the lining
    let th = 0.36;
    if (s.id === 8) th = lerp(0.36, 0.14, smooth((f - 470) / 55));
    else if (s.id === 9) th = 0.12;
    else if (s.id === 10) th = lerp(0.12, 0.1, smooth((f - 580) / 14));
    else if (s.id === 17 || s.id === 19) th = 0.0;
    else if (s.id === 24) th = 0.36;
    const slide = s.id === 24 ? 1 - smooth((f - 1758) / 26) : 0;
    this.padLining.visible = th > 0.005;
    this.padLining.scale.set(1, 1, Math.max(th, 0.001)); this.padLining.position.set(0, 0, th / 2);
    this.padPlate.position.set(0, 0, th + 0.03);
    this.tabMesh.position.set(0.47, 0.18, th - 0.055 + 0.0);
    this.caliper.position.set(0, 0, th + 0.06 + 0.17); this.caliper.visible = s.id === 7 || s.id === 19;
    this.padGroup.position.z = 0.16 + slide * 1.2;
    const scored = s.id === 17 || s.id === 19 ? "1.0" : "0.0";
    (this.rotor.material as THREE.Material[])[1] = this.rotorCaps[scored];
    this.groove.visible = s.id === 17;
    (this.groove.material as THREE.MeshBasicMaterial).color.setRGB(3, 1.1, 0.35).multiplyScalar(0.6 + 0.4 * Math.sin(f * 0.8));
    // world positions of the tab tip and pad centre (wheel-group space)
    this.padGroup.updateMatrixWorld(true);
    const tip = new THREE.Vector3(0.47, 0.18, -0.02).applyMatrix4(this.padGroup.matrix);
    const cen = new THREE.Vector3(0, 0, 0).applyMatrix4(this.padGroup.matrix);
    const touching = s.id === 10 && f >= W.encosta;
    const grinding = s.id === 17;
    const ang = (58 * Math.PI) / 180, tan: V3 = [Math.sin(ang), -Math.cos(ang), 0.15];
    this.sparks.update(t, touching ? 0.35 + (f >= W.grita ? 0.4 : 0) : grinding ? 1 : 0, grinding ? [cen.x, cen.y, 0.2] : [tip.x, tip.y, 0.18], tan, grinding ? 1.4 : 0.8);
    this.contactLight.position.set(cen.x + 0.2, cen.y, 0.6);
    this.contactLight.intensity = grinding ? 6 + 2 * Math.sin(f * 1.3) : touching ? 2 : 0;
    // tab character beside the pad
    const tw: V3 = [cen.x + 0.62, cen.y + 0.05, 0.55];
    const scream = s.id === 10 && f >= W.grita - 2 ? 0.7 + 0.3 * Math.abs(Math.sin(f * 0.9)) : 0;
    const twSt: CharState = { ...S0, expr: scream ? "shock" : s.id === 7 ? "smile" : s.id === 10 ? "nervous" : "neutral", lid: this.blink(f, 9), scream, arm: s.id === 7 ? 0.6 : 0, look: -0.5 };
    this.tabW.set(tw, cp, twSt, "", [7, 10].includes(s.id));
    this.tabW.mesh.position.x += s.id === 10 && f >= W.encosta ? 0.004 * Math.sin(f * 3) : 0;
    // ruler
    this.ruler.visible = s.id === 9;
    { const rp = new THREE.Vector3(-0.15, 0.85, 0.3).applyMatrix4(this.padGroup.matrix); this.ruler.position.copy(rp); } this.ruler.lookAt(cpw.x, cpw.y, cpw.z);
    const rs = smooth((f - 532) / 8); this.ruler.scale.setScalar(Math.max(0.001, rs));
    // bill
    this.bill.visible = s.id === 19;
    const bu = smooth((f - (W.conta - 14)) / 26);
    this.bill.position.set(0.4 + 0.3 * Math.sin(f * 0.15) * (1 - bu), lerp(6.5, 1.2, bu), 1.1); this.bill.rotation.set(-0.15, 0.2 * Math.sin(f * 0.12) * (1 - bu), 0.3 * Math.sin(f * 0.17) * (1 - bu) + 0.08);
    // the new tab in the dark
    const open = smooth((f - (W.olho - 18)) / 10);
    const nst: CharState = { ...S0, expr: open > 0.5 ? "stern" : "neutral", lid: 1 - open, look: 0 };
    this.tabNew.set([3.6, 0, 0], cp, nst, "", s.id === 25);
    if (s.id === 24) this.tabW.set([cen.x + 0.62, cen.y + 0.05, 0.55 + slide * 1.2], cp, { ...S0, expr: "smile", lid: this.blink(f, 4) }, "new", true);
  }

  poseVoid(f: number, s: Shot) {
    const d = P.desk, dz = d[2], dy = d[1];
    const inner = (this as unknown as { pencilInner: THREE.Group }).pencilInner;
    // eraser shrinks 0.14 -> 0 between 1213 and 1268; pencil lifts after 1300
    const e = 0.14 * (1 - smooth((f - 1213) / 55));
    this.eraser.scale.set(1, Math.max(e, 0.0001), 1); this.eraser.position.y = e / 2 - e; this.eraser.visible = e > 0.002;
    inner.position.y = e; // eraser tip stays at the contact point
    const rub = f < 1300 ? 0.13 * Math.sin(f * 0.55) : 0, lift = smooth((f - 1302) / 20) * 0.25;
    const tearU = clamp01((f - (W.rasga - 4)) / 18);
    this.pencil.position.set(-0.05 + rub + tearU * 0.4, dy + lift, dz - 0.0);
    const dir = new THREE.Vector3(-0.55, 0.8, 0.25).normalize();
    this.pencil.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    const tk = (Math.round(tearU * 8) / 8).toFixed(2);
    if (tk !== this.paperKey) { this.paperKey = tk; (this.paper.material as THREE.MeshLambertMaterial).map = paperTex(Number(tk)); (this.paper.material as THREE.MeshLambertMaterial).needsUpdate = true; }
    const crumbs = (this as unknown as { crumbs: THREE.InstancedMesh }).crumbs;
    crumbs.count = Math.round(40 * clamp01((f - 1205) / 60));
  }
}
