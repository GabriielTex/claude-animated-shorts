// Ep. 10 "A Tomada Sobrecarregada": the wall outlet testifies. Sets: court; "wall" (x = +300) with the outlet, the
// benjamim (T adapter), three plugs and cables to the air fryer, heater and microwave, plus an x-ray of the wire in the
// wall; void (x = -300) with the bridge and the three trucks (z = 0) and the finale (z = -40).
import * as THREE from "three";
import { Pen, faceFront, INK, rrect, ellPts } from "../t/toon";
import { ctex, rep } from "../t/paint";
import { NOINK } from "../t/ink";
import WORDS from "../../eps/ep10/words.json";
import {
  Wd, V3, Shot, Cam, C, creep, glideCam, kickAt, CP, COURT_CAMS, Court, Card, Board, Motes, lam, box, plane, glow, backdropTex,
  txt, docTex, limb, hand, legs, sweat, blink, strike, clamp01, smooth, lerp, S0, CharState, lineStart, lineEnd, COURT_TINT,
} from "./kit";
import type { Episode, EpWorld } from "./Shell";

const words = WORDS as Wd[];
type P2 = [number, number];
const L = (i: number) => lineStart(words, i);
const norm = (x: string) => x.replace(/[^\p{L}\p{N}-]/gu, "").toLowerCase();
const wl = (l: number, w: string, n = 0) => Math.round(words.filter((x) => x.line === l && norm(x.w) === w.toLowerCase())[n].s * 30);
const K = {
  crime: wl(0, "crime"), air: wl(0, "air"), micro: wl(0, "micro-ondas"), aquecedor: wl(0, "aquecedor"), gavel1: lineEnd(words, 0) + 3,
  testemunha: wl(1, "testemunha"), tomada1: wl(1, "tomada"), ela1: wl(1, "ela"), dez: wl(2, "dez"), vinte: wl(2, "vinte"), ela2: wl(2, "ela"),
  tres: wl(3, "três"), mas: wl(3, "mas"), esquenta: wl(4, "esquenta"), plugue: wl(4, "plugue"), amolece: wl(4, "amolece"), fio: wl(4, "fio"), derrete: wl(4, "derrete"),
  cheiro: wl(5, "cheiro"), marca5: wl(5, "marca"), estalo: wl(5, "estalo"), proximo: wl(5, "próximo"), fogo: wl(5, "fogo"),
  caminhoes: wl(6, "caminhões"), ponte: wl(6, "ponte"), carro: wl(6, "carro"), filtro: wl(7, "filtro"), eletricista: wl(7, "eletricista"),
  culpado: wl(8, "culpado"), pena: wl(8, "pena"), lixo: wl(8, "lixo"), e8: wl(8, "e"), olho: wl(8, "olho"),
};
export const TOTAL = lineEnd(words, 8) + 38;
const S = (id: string, a: number, b: number, set: string): Shot => ({ id, a, b, set });
const SHOTS: Shot[] = [
  S("crane", 0, K.crime, "court"), S("plugs", K.crime, L(1), "wall"),
  S("wide", L(1), K.testemunha, "court"), S("walk", K.testemunha, K.tomada1 + 1, "court"), S("wit", K.tomada1 + 1, K.ela1 - 3, "court"), S("scorch", K.ela1 - 3, L(2), "wall"),
  S("rated", L(2), K.ela2 - 3, "wall"), S("judge", K.ela2 - 3, L(3), "court"),
  S("three", L(3), K.mas - 3, "wall"), S("current", K.mas - 3, L(4), "wall"),
  S("heat", L(4), K.fio - 3, "wall"), S("xray", K.fio - 3, L(5), "wall"),
  S("signs", L(5), K.proximo - 3, "wall"), S("fire", K.proximo - 3, L(6), "wall"), S("bridge", L(6), L(7), "void"),
  S("read", L(7), K.filtro - 4, "court"), S("paper", K.filtro - 4, L(8), "court"),
  S("gavel", L(8), K.pena - 2, "court"), S("bin", K.pena - 2, K.e8 - 3, "court"), S("end", K.e8 - 3, TOTAL, "void"),
];
const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
const FLASHES = [K.gavel1, K.culpado];
const KICKS: [number, number][] = [[K.gavel1, 1], [K.culpado, 1], [K.esquenta, 0.6], [K.estalo, 0.8], [K.fogo, 1], [K.ponte + 10, 0.8], [K.filtro, 0.6]];
const UX = 300, VX = -300, OY = 1.6;

const camAt = (f: number, s: Shot): Cam => {
  const cc = COURT_CAMS[({ crane: "crane", judge: "judgeLow", wide: "wide", walk: "witnessMid", wit: "witness",
    read: "judgeRead", paper: "paper", gavel: "gavel", bin: "bin" } as Record<string, string>)[s.id] ?? ""];
  if (s.id === "crane" || s.id === "wide") return glideCam(f, s.a, s.b, cc[0], cc[1]);
  if (cc) return creep(f, s, cc[0], cc[1]);
  const u = (a: V3): V3 => [a[0] + UX, a[1], a[2]], v = (a: V3): V3 => [a[0] + VX, a[1], a[2]];
  switch (s.id) {
    case "plugs": return glideCam(f, s.a, s.b, C(u([0.6, 1.6, 4.6]), u([-0.6, 1.3, 0]), 50, -2), C(u([0.4, 1.7, 3.4]), u([-0.3, 1.4, 0]), 46, -1));
    case "scorch": case "rated": return creep(f, s, C(u([0.75, 2.15, 1.45]), u([0.05, OY + 0.05, 0.05]), 40, 2), C(u([0.65, 2.1, 1.25]), u([0.05, OY + 0.05, 0.05]), 36, 3));
    case "three": case "current": return creep(f, s, C(u([0.4, 1.8, 3.2]), u([-0.3, 1.35, 0]), 46, -2), C(u([0.35, 1.75, 2.8]), u([-0.3, 1.35, 0]), 44, -3));
    case "heat": case "signs": case "fire": return creep(f, s, C(u([0.8, 2.1, 1.7]), u([0, OY, 0.1]), 42, 2), C(u([0.7, 2.05, 1.5]), u([0, OY, 0.1]), 38, 3));
    case "xray": return creep(f, s, C(u([0.6, 2.3, 1.6]), u([0, 2.25, -0.08]), 44, -2), C(u([0.5, 2.3, 1.35]), u([0, 2.25, -0.08]), 40, -3));
    case "bridge": return creep(f, s, C(v([0.9, 1.7, 3.6]), v([0, 1.25, 0]), 46, -2), C(v([0.8, 1.6, 3.2]), v([0, 1.2, 0]), 44, -3));
    default: return creep(f, s, C(v([0, 0.75, -36.6]), v([0, 0.7, -40]), 34, 0), C(v([0, 0.73, -37.6]), v([0, 0.7, -40]), 28, 0));
  }
};

// ---------------- paint ----------------
/** the witness: a Brazilian 3-pin outlet plate (prop "new" = clean, else scorched) */
const drawOutlet = (p: Pen, st: CharState) => {
  p.ol = 10;
  const bob = st.walk ? 8 * Math.abs(Math.sin(Math.PI * 2 * st.phase)) : 0, nw = st.prop === "new";
  legs(p, 300, 820 - bob, 70, st, 155);
  p.poly(rrect(120, 160 - bob, 480, 830 - bob, 40), "#f6f4ee");
  p.poly(ellPts(300, 520 - bob, 140, 150), "#e8e5dc");
  if (!nw) { p.poly(ellPts(380, 380 - bob, 90, 70), "rgba(40,30,20,0.55)", 0); p.poly(ellPts(400, 360 - bob, 50, 40), "rgba(20,15,10,0.6)", 0); }
  faceFront(p, 300, 500 - bob, 200, st.expr, st.facing ?? 0, st.look, st.lid, false, "#e8e5dc");
  const sw = Math.sin(Math.PI * 2 * st.phase) * 30 * st.walk;
  limb(p, [[120, 520 - bob], [60, 640], [70 + sw, 730]]); hand(p, [70 + sw, 730]);
  limb(p, [[480, 520 - bob], [540, 640], [530 - sw, 730]]); hand(p, [530 - sw, 730]);
  if (!nw) sweat(p, 500, 240 - bob, 1);
  if (nw) for (const [x, y] of [[80, 120], [520, 160], [530, 600]] as P2[]) { p.stroke([[x - 18, y], [x + 18, y]], 7, "#fff6b0"); p.stroke([[x, y - 18], [x, y + 18]], 7, "#fff6b0"); }
};
/** the benjamim (T adapter) as a card, for the bin shot */
const drawBenj = (p: Pen, st: CharState) => {
  p.ol = 10;
  p.poly(rrect(150, 300, 450, 700, 40), "#f2efe6");
  for (const [x, y] of [[300, 360], [200, 560], [400, 560]] as P2[]) { p.dot(x - 22, y, 12, INK); p.dot(x + 22, y, 12, INK); }
  p.poly(rrect(260, 700, 340, 800, 10), "#f2efe6");
  faceFront(p, 300, 470, 120, st.expr, 0, st.look, st.lid, false, "#f2efe6");
};
const drawFryer = (p: Pen, st: CharState) => {
  p.ol = 9; legs(p, 300, 860, 70, st, 110);
  p.poly(rrect(140, 300, 460, 870, 70), "#26262c"); p.poly(rrect(180, 560, 420, 820, 30), "#3a3a42"); p.poly(rrect(250, 650, 350, 690, 10), "#9aa3ad");
  faceFront(p, 300, 430, 140, st.expr, 0, st.look, st.lid, false, "#26262c");
};
const drawMicro = (p: Pen, st: CharState) => {
  p.ol = 9; legs(p, 300, 800, 120, st, 170);
  p.poly(rrect(60, 420, 540, 810, 30), "#e6e8ea"); p.poly(rrect(90, 450, 400, 780, 16), "#2a2d33");
  for (let i = 0; i < 4; i++) p.dot(470, 480 + i * 70, 14, "#9aa3ad");
  faceFront(p, 245, 615, 150, st.expr, 0, st.look, st.lid, false, "#2a2d33");
};
const drawHeater = (p: Pen, st: CharState) => {
  p.ol = 9; legs(p, 300, 850, 90, st, 120);
  for (let i = 0; i < 5; i++) p.poly(rrect(120 + i * 75, 320, 180 + i * 75, 860, 24), "#e9e3d6");
  p.poly(rrect(120, 560, 480, 620, 10), "#ff7a3a", 0);
  faceFront(p, 300, 450, 150, st.expr, 0, st.look, st.lid, false, "#e9e3d6");
};
const drawLamp = (p: Pen, st: CharState) => {
  p.ol = 9; legs(p, 300, 860, 60, st, 110);
  p.poly([[180, 460], [420, 460], [360, 240], [240, 240]], "#f2c94c"); p.poly(rrect(285, 460, 315, 800, 6), "#7a808a"); p.poly(rrect(200, 790, 400, 870, 14), "#7a808a");
  faceFront(p, 300, 370, 110, st.expr, 0, st.look, st.lid, false, "#f2c94c");
};
const drawTruck = (p: Pen, st: CharState) => {
  p.ol = 9;
  p.poly(rrect(40, 380, 400, 720, 16), st.prop === "b" ? "#2f6fd0" : st.prop === "c" ? "#3a9a5a" : "#d0402a");
  p.poly(rrect(400, 480, 560, 720, 24), "#e9c46a"); p.poly(rrect(440, 510, 540, 590, 10), "#bfe6ff");
  for (const x of [120, 300, 480]) { p.ell(x, 740, 55, 55, "#26262c"); p.ell(x, 740, 22, 22, "#b8bec6"); }
  faceFront(p, 490, 640, 90, st.expr, 0, st.look, st.lid, false, "#e9c46a");
};
/** amps label: key "10" or "20" */
const ampTex = (key: string) => ctex("amp10" + key, 500, 260, (g) => {
  const p = new Pen(g); p.ol = 8;
  p.poly(rrect(20, 20, 480, 240, 30), key === "20" ? "#e9a23b" : "#ffe14d");
  txt(g, `${key} A`, 250, 155, 130, INK, "Anton", 400);
}, false);
const smellTex = () => ctex("smell10", 500, 500, (g) => {
  const p = new Pen(g); p.ol = 0;
  for (let i = 0; i < 3; i++) { const pts: P2[] = []; for (let k = 0; k <= 20; k++) pts.push([130 + i * 120 + 30 * Math.sin(k * 0.7 + i), 460 - k * 20]); p.stroke(pts, 18, "#9acd5a"); }
}, false);
const docSafety = (key: string) => docTex("ep10doc", ["SEGURANÇA", "ELÉTRICA"], "Tomadas e benjamins", ["Aparelho potente:", "direto na tomada.", "Filtro de linha com", "selo do Inmetro."], "CHAME UM ELETRICISTA", Number(key));
const wallTex = () => ctex("wall10", 512, 512, (g, r) => {
  g.fillStyle = "#b9c8c2"; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 220; k++) { g.fillStyle = `rgba(${r() < .5 ? "255,255,255" : "0,0,0"},${0.02 + r() * 0.03})`; g.beginPath(); g.arc(r() * 512, r() * 512, 6 + r() * 26, 0, 7); g.fill(); }
});

class World implements EpWorld {
  root = new THREE.Group();
  court: Court; wall = new THREE.Group(); voidG = new THREE.Group();
  witness: Card; victim: Card; benjCard: Card;
  wallMat: THREE.MeshLambertMaterial; scorch: THREE.Mesh; benj: THREE.Mesh; plugs: THREE.Mesh[] = []; curves: THREE.CatmullRomCurve3[] = []; cables: THREE.Mesh[] = [];
  current: Motes; heatM: Motes; sparks: Motes; fire: Motes; smoke: Motes; amp: Board; smell: Board; outletChar: Card;
  ins: THREE.Mesh; insMat: THREE.MeshLambertMaterial; core: THREE.Mesh; wireSmoke: Motes;
  deck = new THREE.Group(); trucks: Card[] = []; finale: Card;

  constructor() {
    this.court = new Court([drawFryer, drawMicro, drawHeater, drawLamp], docSafety);
    this.root.add(this.court.g, this.wall, this.voidG);
    this.witness = new Card(this.court.g, 0.95, drawOutlet, 1.4, COURT_TINT, 0.6);
    this.victim = new Card(this.court.g, 1.9, drawFryer, 1.3, COURT_TINT);
    this.benjCard = new Card(this.court.g, 0.45, drawBenj, 0.8, COURT_TINT, 0.3);
    // ---- wall ----
    const w = this.wall; w.position.set(UX, 0, 0);
    this.wallMat = new THREE.MeshLambertMaterial({ map: rep(wallTex(), 3, 2), transparent: true, opacity: 1 });
    plane(w, 10, 5, this.wallMat, [0, 2.5, 0]);
    plane(w, 10, 6, lam({ color: "#6a5240" }), [0, 0, 2.5], [-Math.PI / 2, 0, 0]);
    box(w, [5.6, 0.08, 0.8], [-0.6, 0.9, 0.42], lam({ color: "#d8d2c4" })); box(w, [5.6, 0.86, 0.75], [-0.6, 0.43, 0.4], lam({ color: "#7a5a3a" }));
    // outlet plate + scorch mark
    box(w, [0.42, 0.62, 0.04], [0, OY, 0.02], lam({ color: "#f6f4ee" }));
    const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.03, 32), lam({ color: "#e8e5dc" })); sock.rotation.x = Math.PI / 2; sock.position.set(0, OY, 0.05); w.add(sock);
    this.scorch = new THREE.Mesh(new THREE.CircleGeometry(0.16, 32), new THREE.MeshBasicMaterial({ color: "#0a0604", transparent: true, opacity: 0.0, depthWrite: false }));
    this.scorch.position.set(0.08, OY + 0.21, 0.045); this.scorch.scale.set(1.1, 0.6, 1); this.scorch.layers.set(NOINK); w.add(this.scorch);
    // benjamim (T adapter) and plugs
    this.benj = box(w, [0.3, 0.3, 0.24], [0, OY, 0.2], lam({ color: "#f2efe6" }));
    const plugM = lam({ color: "#26262c" });
    const ends: V3[] = [[0, OY, 0.4], [-0.2, OY, 0.2], [0.2, OY, 0.2]];
    for (const e of ends) { const pl = box(w, [0.12, 0.16, 0.12], e, plugM); this.plugs.push(pl); }
    // appliances on the counter: air fryer, heater, microwave
    box(w, [0.55, 0.65, 0.5], [-1.2, 1.27, 0.45], lam({ color: "#26262c" }));
    for (let i = 0; i < 5; i++) box(w, [0.1, 0.7, 0.4], [-2.6 + i * 0.14, 1.3, 0.45], lam({ color: "#e9e3d6" }));
    box(w, [0.85, 0.48, 0.5], [1.2, 1.18, 0.42], lam({ color: "#e6e8ea" })); box(w, [0.5, 0.36, 0.02], [1.08, 1.18, 0.68], lam({ color: "#2a2d33" }));
    const targets: V3[][] = [
      [[0, OY, 0.46], [0, OY - 0.22, 0.5], [0, 1.12, 0.3], [-0.6, 0.97, 0.3], [-2.3, 0.97, 0.3], [-2.35, 1.1, 0.45]],
      [[-0.26, OY, 0.2], [-0.5, 1.4, 0.3], [-0.9, 0.98, 0.55], [-1.2, 1.0, 0.7]],
      [[0.26, OY, 0.2], [0.5, 1.4, 0.3], [0.8, 0.98, 0.55], [1.2, 1.0, 0.62]],
    ];
    for (const pts of targets) {
      const cv = new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q)));
      const m = new THREE.Mesh(new THREE.TubeGeometry(cv, 40, 0.018, 8), lam({ color: "#1d1d22" })); w.add(m); this.curves.push(cv); this.cables.push(m);
    }
    this.current = new Motes(w, 240, "#ffe14d", 0.05, 2.5, true, 1);
    this.heatM = new Motes(w, 120, "#ff7a3a", 0.04, 2.2, true, 0.7);
    this.sparks = new Motes(w, 80, "#fff1a0", 0.04, 3, true, 1);
    this.fire = new Motes(w, 300, "#ff6a1a", 0.09, 2.4, true, 0.85);
    this.smoke = new Motes(w, 200, "#7a7a80", 0.12, 1, false, 0.5);
    this.amp = new Board(w, 0.42, 0.22, ampTex, false); this.amp.mesh.position.set(0.1, OY + 0.42, 0.06);
    this.smell = new Board(w, 0.4, 0.4, () => smellTex(), false, true); this.smell.mesh.position.set(-0.2, OY + 0.35, 0.3);
    this.outletChar = new Card(w, 0.45, drawOutlet, 0.8, "#ffffff", 0);
    // x-ray: the wire behind the wall
    this.insMat = new THREE.MeshLambertMaterial({ color: "#f2efe6", transparent: true, opacity: 0.9 });
    this.ins = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.4, 16), this.insMat); this.ins.position.set(0, OY + 0.72, -0.08); w.add(this.ins);
    this.core = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.42, 12), lam({ color: "#d07a3a", emissive: "#000000" })); this.core.position.copy(this.ins.position); w.add(this.core);
    this.wireSmoke = new Motes(w, 120, "#6a6a70", 0.08, 1, false, 0.6);
    w.add(new THREE.HemisphereLight("#d8e0ff", "#2a2018", 1.0));
    { const sp = new THREE.SpotLight("#fff0d8", 70, 14, 0.6, 0.6, 1.4); sp.position.set(2, 4.5, 4); sp.target.position.set(0, 1.4, 0); sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); w.add(sp, sp.target); }
    // ---- void: bridge + trucks ----
    const v = this.voidG; v.position.set(VX, 0, 0);
    const bd = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), new THREE.MeshBasicMaterial({ map: backdropTex("bdV10", "#22303a", "#050608") })); bd.position.set(0, 3, -50); v.add(bd);
    box(v, [0.4, 1.0, 0.8], [-1.6, 0.5, 0], lam({ color: "#8a8478" })); box(v, [0.4, 1.0, 0.8], [1.6, 0.5, 0], lam({ color: "#8a8478" }));
    this.deck.position.set(0, 1.0, 0); v.add(this.deck);
    box(this.deck, [3.6, 0.1, 0.9], [0, 0.05, 0], lam({ color: "#b8a07a" }));
    for (let i = 0; i < 8; i++) box(this.deck, [0.06, 0.3, 0.06], [-1.6 + i * 0.45, 0.25, 0.42], lam({ color: "#7a5a3a" }), false);
    plane(v, 20, 10, new THREE.MeshLambertMaterial({ color: "#2a4a6a" }), [0, 0.02, 0], [-Math.PI / 2, 0, 0]);
    for (let i = 0; i < 3; i++) this.trucks.push(new Card(v, 0.6, drawTruck, 0.6, "#ffffff", 0, false));
    v.add(new THREE.HemisphereLight("#8a9aaa", "#151018", 1.0));
    { const sp = new THREE.SpotLight("#fff4e0", 50, 10, 0.6, 0.6, 1.4); sp.position.set(1, 5, 4); sp.target.position.set(0, 1, 0); sp.castShadow = true; v.add(sp, sp.target); }
    this.finale = new Card(v, 1.1, drawOutlet, 1.4, "#ffffff", 0); (this.finale.mesh.material as THREE.MeshBasicMaterial).color.setScalar(1.15);
    { const sp = new THREE.SpotLight("#cfdcff", 30, 8, 0.3, 0.8, 1.5); sp.position.set(0, 4, -38); sp.target.position.set(0, 0.6, -40); v.add(sp, sp.target); }
  }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const s = shotAt(f), k = camAt(f, s), kick = kickAt(KICKS, f);
    cam.position.set(k.pos[0], k.pos[1] + kick * 0.02, k.pos[2]);
    cam.up.set(0, 1, 0); cam.lookAt(k.look[0], k.look[1], k.look[2]);
    cam.rotateZ(((k.roll + kick * 2.2) * Math.PI) / 180);
    cam.fov = k.fov; cam.updateProjectionMatrix();
    this.court.g.visible = s.set === "court"; this.wall.visible = s.set === "wall"; this.voidG.visible = s.set === "void";
    scene.background = new THREE.Color(s.set === "court" ? "#0b0d14" : s.set === "wall" ? "#0c0a08" : "#060508");
    scene.fog = s.set === "court" ? new THREE.Fog("#141826", 16, 55) : null;
    const cp = cam.position;
    if (s.set === "court") this.poseCourt(f, s, cp);
    if (s.set === "wall") this.poseWall(f, s, cp.clone().sub(this.wall.position));
    if (s.set === "void") this.poseVoid(f, s, cp.clone().sub(this.voidG.position));
  }

  poseCourt(f: number, s: Shot, cp: THREE.Vector3) {
    const gavel = f < 900 ? Math.max(0, strike(f, K.gavel1)) : Math.max(0, strike(f, K.culpado));
    this.court.pose(f, cp, {
      youExpr: f < K.crime ? "whistle" : f < K.culpado ? "nervous" : "shock", youLook: 0, gavel, reading: s.id === "read" || s.id === "paper",
      juryExpr: (i) => (i % 2 ? "stern" : "neutral"),
    });
    const stamp = s.id === "paper" && f >= K.eletricista ? Math.round(clamp01((f - K.eletricista) / 4) * 4) / 4 : 0;
    this.court.docBoard.show(stamp.toFixed(2));
    let tp: V3 = CP.witness, tst: CharState = { ...S0, expr: "pained", lid: blink(f, 3) };
    if (s.id === "walk") {
      const walkU = clamp01((f - s.a) / 12), jump = clamp01((f - s.a - 13) / 12);
      if (f < s.a + 13) { tp = [lerp(-3.4, -3.95, walkU), 0.3, -7.6]; tst = { ...tst, walk: 1, phase: f / 12 }; }
      else { const x = lerp(-3.95, -4.6, jump), z = lerp(-7.6, -8, jump), y = lerp(0.3, 1.62, jump) + 1.1 * Math.sin(Math.PI * jump); tp = [x, y, z]; tst = { ...tst, expr: jump < 1 ? "shock" : "pained" }; }
    }
    if (s.id === "wit") tst = { ...tst, look: 0.5, expr: "dazed" };
    this.witness.set(tp, cp, tst, "", ["crane", "wide", "walk", "wit", "gavel"].includes(s.id));
    this.victim.set(CP.victim, cp, { ...S0, expr: "pained", lid: blink(f, 5) }, "", false);
    // the benjamim hops into the bin on "lixo"
    const j = clamp01((f - K.lixo + 8) / 16);
    const bp: V3 = [lerp(-3.3, CP.bin[0], j), 0.0 + 1.0 * Math.sin(Math.PI * j) - 0.8 * j * j, lerp(-5.8, CP.bin[2], j)];
    this.benjCard.set(bp, cp, { ...S0, expr: j > 0.2 ? "shock" : "nervous", lid: blink(f, 2) }, "", s.id === "bin" && f < K.lixo + 10);
  }

  poseWall(f: number, s: Shot, cp: THREE.Vector3) {
    const t = f / 30, id = s.id;
    // plugs go in one by one (opening montage and "três")
    const plugIn = id === "plugs" ? [K.air, K.micro, K.aquecedor].map((a) => smooth((f - a + 4) / 8)) : id === "three" ? [K.tres - 8, K.tres, K.tres + 8].map((a) => smooth((f - a) / 6)) : [1, 1, 1];
    const order = [1, 2, 0]; // fryer (left), microwave (right), heater (front)
    order.forEach((pi, k2) => { const u = plugIn[k2], d = [[0, 0, 0.3], [-0.3, 0, 0], [0.3, 0, 0]][pi]; this.plugs[pi].position.set([0, -0.2, 0.2][pi] + d[0] * (1 - u), OY, [0.4, 0.2, 0.2][pi] + d[2] * (1 - u)); this.cables[pi].visible = u > 0.02; });
    // current: dots run along all three cables into the outlet
    const cur = id === "current" || id === "heat" || id === "signs" || id === "fire" ? 1 : id === "plugs" ? 0.5 : 0;
    this.current.pts.visible = cur > 0 && id !== "fire";
    this.current.update((i, r) => { const c = this.curves[i % 3], p = 1 - ((t * (0.5 + 0.3 * r(1)) + r(2)) % 1), q = c.getPoint(p); if (r(3) > cur) return null; return [q.x, q.y + 0.02 * (r(4) - 0.5), q.z]; });
    // heat: plugs and benjamim glow, adapter sags (softens)
    const heat = id === "heat" ? smooth((f - K.esquenta) / 20) : id === "signs" || id === "fire" || id === "xray" ? 1 : 0;
    for (const pl of this.plugs) (pl.material as THREE.MeshLambertMaterial).emissive.setRGB(0.6 * heat, 0.1 * heat, 0);
    (this.benj.material as THREE.MeshLambertMaterial).emissive.setRGB(0.3 * heat, 0.08 * heat, 0);
    const soft = id === "heat" ? smooth((f - K.amolece) / 12) : heat;
    this.benj.scale.set(1 + 0.08 * soft, 1 - 0.12 * soft, 1); this.benj.rotation.z = 0.08 * soft;
    this.heatM.pts.visible = heat > 0.05;
    this.heatM.update((i, r) => { const life = 1 + r(1), p = (t / life + r(2)) % 1; return [(r(3) - 0.5) * 0.5 + 0.03 * Math.sin(t * 5 + i), OY + p * 0.8, 0.25 + 0.2 * r(4)]; });
    // scorch mark (already there in "scorch"; grows on "marca")
    const sc = id === "scorch" ? 0.85 : id === "signs" ? lerp(0.85, 1, smooth((f - K.marca5) / 10)) : id === "fire" ? 1 : id === "heat" ? 0.85 : 0;
    (this.scorch.material as THREE.MeshBasicMaterial).opacity = sc;
    this.amp.mesh.visible = id === "rated"; this.amp.show(f < K.vinte - 1 ? "10" : "20");
    this.smell.show("s"); this.smell.mesh.visible = id === "signs" && f < K.marca5 + 6; this.smell.mesh.position.y = OY + 0.3 + 0.05 * Math.sin(t * 3);
    this.smell.mesh.lookAt(cp.x + UX, cp.y, cp.z);
    this.sparks.pts.visible = (id === "signs" && f > K.estalo - 2) || id === "fire";
    this.sparks.update((i, r) => { const life = 0.3 + 0.3 * r(1), p = (t / life + r(2)) % 1, a = r(3) * Math.PI * 2; return [0.15 * Math.cos(a) * (0.3 + p * 2), OY + 0.1 + 0.4 * p - p * p * 0.6, 0.3 + 0.2 * Math.sin(a) * p]; });
    const fire = id === "fire" ? smooth((f - K.fogo + 12) / 14) : 0;
    this.fire.pts.visible = fire > 0.02;
    this.fire.update((i, r) => { if (r(9) > fire) return null; const life = 0.6 + 0.5 * r(1), p = (t / life + r(2)) % 1; return [(r(3) - 0.5) * 0.4 * (1 - p), OY + 0.05 + p * (0.6 + 0.4 * r(4)), 0.25 + 0.1 * (r(5) - 0.5)]; });
    this.smoke.pts.visible = id === "fire" || (id === "signs" && f > K.cheiro);
    this.smoke.update((i, r) => { const life = 2 + r(1), p = (t / life + r(2)) % 1; return [(r(3) - 0.5) * (0.2 + p), OY + 0.2 + p * 2, 0.25 + (r(4) - 0.5) * p]; });
    this.outletChar.set([0.32, OY - 0.62, 0.15], cp, { ...S0, expr: id === "fire" ? "shock" : id === "scorch" ? "pained" : "nervous", lid: blink(f, 7) }, "", id === "scorch" || id === "rated");
    // x-ray: wall fades, insulation browns, shrinks and smokes
    this.wallMat.opacity = id === "xray" ? 0.25 : 1; this.wallMat.depthWrite = id !== "xray";
    const melt = id === "xray" ? smooth((f - K.derrete + 8) / 20) : 0;
    this.ins.visible = this.core.visible = id === "xray";
    this.insMat.color.set("#f2efe6").lerp(new THREE.Color("#2a1a10"), melt); this.ins.scale.set(1 - 0.35 * melt, 1, 1 - 0.35 * melt);
    (this.core.material as THREE.MeshLambertMaterial).emissive.setRGB(0.8 * (0.4 + 0.6 * melt), 0.25 * melt, 0);
    this.wireSmoke.pts.visible = id === "xray" && melt > 0.1;
    this.wireSmoke.update((i, r) => { const life = 1.5 + r(1), p = (t / life + r(2)) % 1; return [(r(3) - 0.5) * 0.3 * (1 + p), OY + 0.1 + 1.2 * r(4) + p * 0.5, -0.08 + (r(5) - 0.5) * 0.2]; });
  }

  poseVoid(f: number, s: Shot, cp: THREE.Vector3) {
    // the bridge sags under three trucks
    const load = smooth((f - K.caminhoes + 4) / 14), sag = smooth((f - K.ponte - 6) / 10);
    this.deck.position.y = 1.0 - 0.18 * sag; this.deck.rotation.z = 0.05 * sag;
    this.trucks.forEach((tr, i) => {
      const u = smooth((f - K.caminhoes + 4 - i * 5) / 10);
      tr.set([lerp(-3.2, -0.7 + i * 0.7, u), 1.1 - 0.18 * sag + 0.05 * (i - 1) * sag, 0.05], cp, { ...S0, prop: ["", "b", "c"][i], expr: sag > 0.3 ? "shock" : "nervous", lid: blink(f, i) }, "", s.id === "bridge" && load > 0);
      tr.mesh.rotation.set(0, 0, 0.05 * sag);
    });
    const openE = smooth((f - (K.olho - 18)) / 10);
    this.finale.set([0, 0, -40], cp, { ...S0, prop: "new", expr: openE > 0.5 ? "stern" : "neutral", lid: 1 - Math.round(openE * 4) / 4 }, "", s.id === "end");
  }
}

export const EP10: Episode = { total: TOTAL, flashes: FLASHES, words, makeWorld: () => new World() };
