// Ep. 5 "O Pneu Careca": the tread-wear indicator (TWI) testifies. Sets: court; "tire" (x = +300) with the giant tread
// close-up (z = 0) and the tyre on the road (z = -30); void (x = -300) with the slipper on wet tiles and the finale.
import * as THREE from "three";
import { Pen, faceFront, INK, rrect, ellPts, mix } from "../t/toon";
import { ctex, rep } from "../t/paint";
import { NOINK } from "../t/ink";
import WORDS from "../../eps/ep5/words.json";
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
  crime: wl(0, "crime"), sem: wl(0, "sem"), gavel1: lineEnd(words, 0) + 3, testemunha: wl(1, "testemunha"), calombinho: wl(1, "calombinho"),
  quando: wl(2, "quando"), um2: wl(2, "um"), acabou: wl(2, "acabou"), ele3: wl(3, "ele"), carro3: wl(3, "carro"),
  com20: wl(4, "com", 1), com40: wl(4, "com", 2), sem5: wl(5, "sem"), flutua: wl(5, "flutua"), molhado: wl(6, "molhado"),
  pneu7: wl(7, "pneu"), infracao: wl(7, "infração"), culpado: wl(8, "culpado"), pena: wl(8, "pena"), e8: wl(8, "e", 1), olho: wl(8, "olho"),
};
export const TOTAL = lineEnd(words, 8) + 38;
const S = (id: string, a: number, b: number, set: string): Shot => ({ id, a, b, set });
const SHOTS: Shot[] = [
  S("crane", 0, K.crime, "court"), S("you", K.crime, K.sem, "court"), S("judge", K.sem, L(1), "court"),
  S("wide", L(1), K.testemunha, "court"), S("walk", K.testemunha, K.calombinho, "court"), S("wit", K.calombinho, L(2), "court"),
  S("tread", L(2), K.um2 - 4, "tire"), S("ruler", K.um2 - 4, L(3), "tire"),
  S("door", L(3), K.ele3 - 3, "court"), S("flat", K.ele3 - 3, K.carro3 - 3, "tire"), S("fuel", K.carro3 - 3, L(4), "tire"),
  S("k10", L(4), K.com20 - 3, "tire"), S("k20", K.com20 - 3, K.com40 - 3, "tire"), S("k40", K.com40 - 3, L(5), "tire"),
  S("rain", L(5), K.sem5 - 3, "tire"), S("aqua", K.sem5 - 3, L(6), "tire"), S("slip", L(6), L(7), "void"),
  S("read", L(7), K.pneu7 - 3, "court"), S("paper", K.pneu7 - 3, L(8), "court"),
  S("gavel", L(8), K.pena - 2, "court"), S("new", K.pena - 2, K.e8 - 3, "tire"), S("end", K.e8 - 3, TOTAL, "void"),
];
const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
const FLASHES = [K.gavel1, K.culpado];
const KICKS: [number, number][] = [[K.gavel1, 1], [K.culpado, 1], [K.acabou, 0.6], [K.flutua, 0.7], [K.molhado + 6, 0.8], [K.infracao, 0.8]];
const UX = 300, VX = -300;
const ROAD = -30;

const camAt = (f: number, s: Shot): Cam => {
  const cc = COURT_CAMS[({ crane: "crane", you: "you", judge: "judgeLow", wide: "wide", walk: "witnessMid", wit: "witness", door: "door",
    read: "judgeRead", paper: "paper", gavel: "gavel" } as Record<string, string>)[s.id] ?? ""];
  if (s.id === "crane" || s.id === "wide") return glideCam(f, s.a, s.b, cc[0], cc[1]);
  if (cc) return creep(f, s, cc[0], cc[1]);
  const u = (a: V3): V3 => [a[0] + UX, a[1], a[2]], v = (a: V3): V3 => [a[0] + VX, a[1], a[2]];
  switch (s.id) {
    case "tread": return glideCam(f, s.a, s.b, C(u([3.5, 4.5, 6.0]), u([0, 1.2, 0]), 40, -3), C(u([0.5, 1.6, 3.6]), u([0.0, 1.0, 0.8]), 38, -2));
    case "ruler": case "k10": case "k20": case "k40": case "new": return creep(f, s, C(u([0.25, 1.45, 3.4]), u([0.1, 1.0, 1.0]), 40, 2), C(u([0.2, 1.4, 3.0]), u([0.1, 1.0, 1.0]), 36, 3));
    case "flat": return creep(f, s, C(u([0.9, 0.9, ROAD + 3.6]), u([0, 0.7, ROAD]), 40, -2), C(u([0.8, 0.85, ROAD + 3.2]), u([0, 0.7, ROAD]), 38, -3));
    case "fuel": return creep(f, s, C(u([2.4, 1.6, ROAD + 2.4]), u([1.1, 1.5, ROAD + 1.0]), 38, 2), C(u([2.2, 1.55, ROAD + 2.1]), u([1.1, 1.5, ROAD + 1.0]), 35, 3));
    case "rain": return creep(f, s, C(u([1.2, 1.1, ROAD + 5.0]), u([0, 0.9, ROAD]), 42, -2), C(u([0.9, 1.0, ROAD + 4.4]), u([0, 0.9, ROAD]), 40, -3));
    case "aqua": return creep(f, s, C(u([0.4, 0.5, ROAD + 3.8]), u([0, 0.6, ROAD]), 42, 2), C(u([0.3, 0.45, ROAD + 3.4]), u([0, 0.6, ROAD]), 40, 6));
    case "slip": return creep(f, s, C(v([0, 1.4, 4.2]), v([0, 0.5, 0]), 42, 0), C(v([0, 1.3, 3.7]), v([0, 0.5, 0]), 40, 2));
    default: return creep(f, s, C(v([0, 0.75, -36.6]), v([0, 0.7, -40]), 34, 0), C(v([0, 0.73, -37.6]), v([0, 0.7, -40]), 28, 0));
  }
};

// ---------------- paint ----------------
/** the TWI: a small rubber bump with a face (prop "top" = worn level with the tread, "new" = fresh) */
const drawTWI = (p: Pen, st: CharState) => {
  p.ol = 9;
  const bob = st.walk ? 8 * Math.abs(Math.sin(Math.PI * 2 * st.phase)) : 0;
  const top = 430 - bob, bot = 780 - bob;
  legs(p, 300, bot - 6, 60, st, 975 - bot);
  const col = st.prop === "new" ? "#3a3a42" : "#2a2a30";
  const sh: P2 = [110, top + 170], sh2: P2 = [490, top + 170], w = Math.sin(Math.PI * 2 * st.phase) * 30 * st.walk;
  if (st.scream > 0.3) { const hA: P2 = [70, top - 20], hB: P2 = [530, top - 20]; limb(p, [sh, [70, top + 80], hA]); limb(p, [sh2, [530, top + 80], hB]); hand(p, hA); hand(p, hB); }
  else { const hA: P2 = [70 + w, top + 330], hB: P2 = [530 - w, top + 330 - st.arm * 220]; limb(p, [sh, [70, top + 260], hA]); limb(p, [sh2, [530, top + 260 - st.arm * 120], hB]); hand(p, hA); hand(p, hB); }
  p.poly([[100, bot], [130, top + 40], [200, top], [400, top], [470, top + 40], [500, bot]], col);
  p.poly([[140, top + 50], [200, top + 20], [230, top + 20], [170, top + 60]], "#55555e", 0);
  p.poly([[100, bot], [130, top + 40], [200, top], [400, top], [470, top + 40], [500, bot]], null);
  for (let i = 0; i < 4; i++) p.stroke([[150 + i * 100, bot - 40], [190 + i * 100, bot - 90]], 6, "#1a1a1e");
  txt(p.g, "TWI", 300, top + 60, 46, "#c9ced4", "Montserrat", 900);
  faceFront(p, 300, top + 170, 200, st.expr, st.facing ?? 0, st.look, st.lid, false, col);
  if (st.prop === "new") for (const [x, y] of [[90, top - 40], [510, top - 20], [530, top + 260]] as P2[]) { p.stroke([[x - 18, y], [x + 18, y]], 7, "#fff6b0"); p.stroke([[x, y - 18], [x, y + 18]], 7, "#fff6b0"); }
};
/** the victim: the bald, under-inflated tyre, squashed and wobbling */
const drawTyre = (p: Pen, st: CharState) => {
  p.ol = 10;
  const bob = st.walk ? 10 * Math.abs(Math.sin(Math.PI * 2 * st.phase)) : 0, lean = st.walk ? 0.12 * Math.sin(Math.PI * 2 * st.phase) : 0;
  legs(p, 300, 800 - bob, 70, { ...st, walk: st.walk * 0.7 }, 170);
  p.rot = [lean, 300, 800];
  const cy = 560 - bob;
  p.poly(ellPts(300, cy, 270, 230), "#2b2b30");
  p.poly(ellPts(300, cy + 10, 150, 125), "#b8bec6"); p.poly(ellPts(300, cy + 10, 150, 125), null);
  p.poly(ellPts(300, cy + 215, 230, 30), "#1d1d22", 0);
  faceFront(p, 300, cy + 10, 200, st.expr, 0, st.look, st.lid, false, "#b8bec6");
  p.rot = [lean - 0.5, 450, cy - 170]; p.poly(rrect(380, cy - 195, 520, cy - 145, 18), "#e9c8a0", 6);
  p.rot = [lean + 0.5, 450, cy - 170]; p.poly(rrect(380, cy - 195, 520, cy - 145, 18), "#e9c8a0", 6);
  p.rot = null;
  sweat(p, 70, cy - 120, 1.1);
  const sw = Math.sin(Math.PI * 2 * st.phase) * 40 * st.walk;
  limb(p, [[40, cy + 40], [0, cy + 120], [20 + sw, cy + 200]]); hand(p, [20 + sw, cy + 200]);
  limb(p, [[560, cy + 40], [600, cy + 120], [580 - sw, cy + 200]]); hand(p, [580 - sw, cy + 200]);
};
/** jury: jack, hubcap, air pump, warning triangle */
const drawJack = (p: Pen, st: CharState) => {
  p.ol = 9; legs(p, 300, 830, 60, st, 140);
  p.poly(rrect(140, 780, 460, 840, 10), "#c8302a");
  p.stroke([[170, 790], [300, 560], [430, 790]], 26, "#c8302a"); p.stroke([[170, 790], [300, 560], [430, 790]], 10, "#e86058");
  p.poly(rrect(220, 420, 380, 560, 20), "#c8302a");
  faceFront(p, 300, 490, 130, st.expr, 0, st.look, st.lid, false, "#c8302a");
};
const drawHubcap = (p: Pen, st: CharState) => {
  p.ol = 9; legs(p, 300, 790, 50, st, 180);
  p.ell(300, 540, 240, 240, "#c9ced4"); p.ell(300, 540, 190, 190, "#9aa3ad");
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; p.stroke([[300 + 60 * Math.cos(a), 540 + 60 * Math.sin(a)], [300 + 185 * Math.cos(a), 540 + 185 * Math.sin(a)]], 18, "#c9ced4"); }
  p.ell(300, 540, 90, 90, "#c9ced4");
  faceFront(p, 300, 540, 150, st.expr, 0, st.look, st.lid, false, "#c9ced4");
};
const drawPump = (p: Pen, st: CharState) => {
  p.ol = 9; legs(p, 300, 860, 40, st, 110);
  p.poly(rrect(190, 220, 410, 870, 30), "#2f6fd0");
  p.ell(300, 380, 90, 90, "#f6f2e6"); p.stroke([[300, 380], [350, 330]], 8, "#d0402a");
  p.stroke([[410, 600], [500, 650], [520, 800]], 14, INK);
  faceFront(p, 300, 560, 150, st.expr, 0, st.look, st.lid, false, "#2f6fd0");
};
const drawTriangle = (p: Pen, st: CharState) => {
  p.ol = 9; legs(p, 300, 800, 60, st, 170);
  p.poly([[300, 260], [530, 800], [70, 800]], "#d0402a"); p.poly([[300, 400], [430, 720], [170, 720]], "#f6f2e6");
  faceFront(p, 300, 600, 140, st.expr, 0, st.look, st.lid, false, "#f6f2e6");
};
/** a smooth flip-flop sliding on wet tiles */
const drawSlipper = (p: Pen, st: CharState) => {
  p.ol = 9;
  p.rot = [st.arm, 300, 700];
  p.poly(rrect(110, 380, 490, 880, 180), "#e9c46a"); p.poly(rrect(140, 410, 460, 850, 160), "#f4dc8e", 0); p.poly(rrect(110, 380, 490, 880, 180), null);
  p.stroke([[180, 520], [300, 440], [420, 520]], 26, "#2f6fd0");
  faceFront(p, 300, 660, 200, st.expr, 0, st.look, st.lid, false, "#f4dc8e");
  p.rot = null;
  if (st.scream > 0) for (let i = 0; i < 4; i++) p.stroke([[40 + i * 30, 900 - i * 60], [10 + i * 30, 950 - i * 60]], 8, "#9fd8ff");
};
const odoTex = (key: string) => ctex("odo" + key, 700, 260, (g) => {
  g.fillStyle = "#121216"; g.fillRect(0, 0, 700, 260); g.fillStyle = "#1e2a22"; g.fillRect(20, 20, 660, 220);
  g.shadowColor = "#7cff9a"; g.shadowBlur = 20; txt(g, key, 350, 135, 130, "#7cff9a", "Anton", 400); g.shadowBlur = 0;
}, false);
const rulerTex = () => ctex("ruler16", 600, 1000, (g) => {
  const p = new Pen(g); p.ol = 8;
  p.poly(rrect(40, 380, 560, 620, 20), "#ffe14d");
  for (let i = 0; i <= 20; i++) p.stroke([[70 + i * 23, 380], [70 + i * 23, 380 + (i % 5 ? 50 : 90)]], 6, INK);
  txt(g, "1,6 mm", 300, 545, 130, INK, "Anton", 400);
}, false);
const fuelTex = (key: string) => ctex("fuel" + key, 600, 600, (g) => {
  const p = new Pen(g); p.ol = 8;
  p.ell(300, 330, 260, 260, "#16161a"); p.ell(300, 330, 230, 230, "#22222a", 4);
  txt(g, "E", 110, 330, 60, "#d0402a", "Anton", 400); txt(g, "F", 490, 330, 60, "#ffffff", "Anton", 400);
  
  const a = Math.PI * (0.15 + 0.75 * Number(key)); // needle falls from F toward E
  p.stroke([[300, 330], [300 + 190 * Math.cos(a), 330 - 190 * Math.sin(a)]], 12, "#ff6a3a"); p.dot(300, 330, 22, "#cfd6dc");
}, false);
const docLaw = (key: string) => docTex("ep5doc", ["CÓDIGO DE TRÂNSITO", "BRASILEIRO"], "Art. 230, XVIII", ["Pneu com sulco", "abaixo de 1,6 mm:", "veículo em mau", "estado de conservação."], "INFRAÇÃO GRAVE", Number(key));
const roadTex = () => ctex("roadW", 512, 512, (g, r) => {
  g.fillStyle = "#4a5260"; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 500; k++) { g.fillStyle = `rgba(${r() < .5 ? "255,255,255" : "0,0,0"},${0.04 + r() * 0.06})`; g.fillRect(r() * 512, r() * 512, 2 + r() * 4, 2 + r() * 4); }
  g.fillStyle = "#d8cf9a"; g.fillRect(0, 236, 200, 16); g.fillRect(300, 236, 200, 16);
});
const tileTex = () => ctex("tileW", 512, 512, (g, r) => {
  g.fillStyle = "#24303a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = `rgb(${105 + r() * 20},${125 + r() * 16},${140 + r() * 14})`; g.fillRect(i * 128 + 3, j * 128 + 3, 122, 122); }
});

class World implements EpWorld {
  root = new THREE.Group();
  court: Court; tire = new THREE.Group(); voidG = new THREE.Group();
  witness: Card; victim: Card;
  blocks: THREE.Mesh[] = []; twi: Card; ruler: THREE.Mesh; odo: Board; wheel = new THREE.Group(); tyre: THREE.Mesh; rim: THREE.Mesh; shoulders: THREE.Mesh[] = [];
  fuel: Board; heatM: Motes; rain: Motes; spray: Motes; wedge: THREE.Mesh; road: THREE.Mesh; slipper: Card; drops: Motes; finale: Card;

  constructor() {
    this.court = new Court([drawJack, drawHubcap, drawPump, drawTriangle], docLaw);
    this.root.add(this.court.g, this.tire, this.voidG);
    this.witness = new Card(this.court.g, 0.85, drawTWI, 1.4, COURT_TINT, 0.6);
    this.victim = new Card(this.court.g, 1.9, drawTyre, 1.3, COURT_TINT);
    // ---- tread close-up ----
    const t = this.tire; t.position.set(UX, 0, 0);
    const bd = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.MeshBasicMaterial({ map: backdropTex("bdT", "#2a2f3a", "#050608") })); bd.position.set(0, 3, -8); t.add(bd);
    const rub = lam({ color: "#4a4a54" });
    box(t, [6, 0.6, 5], [0, 0.3, 0], rub);
    for (let i = 0; i < 4; i++) { const b = box(t, [1.0, 1, 2.0], [-2.1 + i * 1.4, 0.6, 0], lam({ color: "#5a5a66" })); b.geometry.translate(0, 0.5, 0); b.position.y = 0.6; this.blocks.push(b); }
    // the TWI bump itself (3D) in the groove between blocks 1 and 2
    box(t, [0.4, 0.2, 0.35], [0.0, 0.7, 0.85], lam({ color: "#6a6a76" }));
    this.twi = new Card(t, 0.55, drawTWI, 0.8, "#ffffff", 0);
    const rm = new THREE.MeshBasicMaterial({ map: rulerTex(), transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.ruler = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.7), rm); this.ruler.layers.set(NOINK); t.add(this.ruler);
    this.odo = new Board(t, 0.5, 0.19, odoTex, false); this.odo.mesh.position.set(0.12, 1.5, 1.5);
    t.add(new THREE.HemisphereLight("#a8b6d0", "#2a2420", 1.3));
    { const sp = new THREE.SpotLight("#fff2e0", 90, 16, 0.6, 0.6, 1.4); sp.position.set(3, 7, 5); sp.target.position.set(0, 1, 0); sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); t.add(sp, sp.target); }
    // ---- road + tyre ----
    this.road = plane(t, 40, 12, lam({ map: rep(roadTex(), 6, 2), color: "#9aa6b8" }), [0, 0, ROAD], [-Math.PI / 2, 0, 0]);
    const bdR = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), new THREE.MeshBasicMaterial({ map: backdropTex("bdR5", "#1c2433", "#030406") })); bdR.position.set(0, 4, ROAD - 6); t.add(bdR);
    this.wheel.position.set(0, 0.9, ROAD); t.add(this.wheel);
    this.tyre = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.3, 24, 64), lam({ color: "#26262c" })); this.tyre.castShadow = true; this.wheel.add(this.tyre);
    this.rim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.4, 32), lam({ color: "#b8bec6" })); this.rim.rotation.x = Math.PI / 2; this.wheel.add(this.rim);
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; const sp = box(this.wheel, [0.08, 0.34, 0.05], [0.2 * Math.cos(a), 0.2 * Math.sin(a), 0.21], lam({ color: "#7a808a" }), false); sp.rotation.z = a + Math.PI / 2; }
    for (const z of [-0.22, 0.22]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.05, 0.1), glow("#ff5a2a", 2.5)); m.position.set(0, 0.06, ROAD + z); m.layers.set(NOINK); t.add(m); this.shoulders.push(m); }
    this.fuel = new Board(t, 0.9, 0.9, fuelTex, false); this.fuel.mesh.position.set(1.1, 1.5, ROAD + 1.0); this.fuel.mesh.rotation.y = 0.6;
    this.heatM = new Motes(t, 120, "#ff8a4a", 0.03, 2, true, 0.7);
    this.rain = new Motes(t, 900, "#cfe2ff", 0.03, 1.8, true, 0.8);
    this.spray = new Motes(t, 300, "#cfe6ff", 0.035, 1.8, true, 0.8);
    this.wedge = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.06, 0.7), new THREE.MeshBasicMaterial({ color: "#7fc8ff", transparent: true, opacity: 0.55, depthWrite: false })); this.wedge.layers.set(NOINK); t.add(this.wedge);
    { const hl = new THREE.SpotLight("#ffe8c0", 80, 14, 0.6, 0.6, 1.4); hl.position.set(2.5, 5, ROAD + 4); hl.target.position.set(0, 0.6, ROAD); hl.castShadow = true; t.add(hl, hl.target); }
    { const rim2 = new THREE.DirectionalLight("#7f9fff", 1.0); rim2.position.set(-4, 4, ROAD - 4); t.add(rim2); }
    // ---- void: slipper on wet tiles + finale ----
    const v = this.voidG; v.position.set(VX, 0, 0);
    const bdV = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.MeshBasicMaterial({ map: backdropTex("bdV5", "#22303a", "#050608") })); bdV.position.set(0, 3, -8); v.add(bdV);
    plane(v, 12, 10, lam({ map: rep(tileTex(), 4, 4) }), [0, 0, 0], [-Math.PI / 2, 0, 0]);
    plane(v, 2.2, 1.6, new THREE.MeshBasicMaterial({ color: "#9fd8ff", transparent: true, opacity: 0.25, depthWrite: false }), [0.3, 0.01, 0.2], [-Math.PI / 2, 0, 0]).layers.set(NOINK);
    this.slipper = new Card(v, 1.3, drawSlipper, 1.0, "#ffffff", 0.4);
    this.drops = new Motes(v, 160, "#bfe6ff", 0.04, 1.8, true, 0.8);
    v.add(new THREE.HemisphereLight("#8a9ab8", "#151018", 0.7));
    { const sp = new THREE.SpotLight("#ffffff", 22, 10, 0.5, 0.6, 1.4); sp.position.set(1, 5, 3); sp.target.position.set(0, 0, 0); sp.castShadow = true; v.add(sp, sp.target); }
    this.finale = new Card(v, 1.1, drawTWI, 1.4, "#ffffff", 0); (this.finale.mesh.material as THREE.MeshBasicMaterial).color.setScalar(1.15);
    { const sp = new THREE.SpotLight("#cfdcff", 30, 8, 0.3, 0.8, 1.5); sp.position.set(0, 4, -38); sp.target.position.set(0, 0.6, -40); v.add(sp, sp.target); }
  }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const s = shotAt(f), k = camAt(f, s), kick = kickAt(KICKS, f);
    cam.position.set(k.pos[0], k.pos[1] + kick * 0.02, k.pos[2]);
    cam.up.set(0, 1, 0); cam.lookAt(k.look[0], k.look[1], k.look[2]);
    cam.rotateZ(((k.roll + kick * 2.2) * Math.PI) / 180);
    cam.fov = k.fov; cam.updateProjectionMatrix();
    this.court.g.visible = s.set === "court"; this.tire.visible = s.set === "tire"; this.voidG.visible = s.set === "void";
    scene.background = new THREE.Color(s.set === "court" ? "#0b0d14" : s.set === "tire" ? "#07090d" : "#060508");
    scene.fog = s.set === "court" ? new THREE.Fog("#141826", 16, 55) : null;
    const cp = cam.position;
    if (s.set === "court") this.poseCourt(f, s, cp);
    if (s.set === "tire") this.poseTire(f, s, cp.clone().sub(this.tire.position));
    if (s.set === "void") this.poseVoid(f, s, cp.clone().sub(this.voidG.position));
  }

  poseCourt(f: number, s: Shot, cp: THREE.Vector3) {
    const gavel = f < 900 ? Math.max(0, strike(f, K.gavel1)) : Math.max(0, strike(f, K.culpado));
    this.court.pose(f, cp, {
      youExpr: f < K.crime ? "whistle" : f < K.culpado ? "nervous" : "shock", youLook: s.id === "you" ? -0.6 : 0, gavel, reading: s.id === "read" || s.id === "paper",
      juryExpr: (i) => (s.id === "door" ? "shock" : i % 2 ? "stern" : "neutral"),
    });
    const stamp = s.id === "paper" && f >= K.infracao ? Math.round(clamp01((f - K.infracao) / 4) * 4) / 4 : 0;
    this.court.docBoard.show(stamp.toFixed(2));
    let tp: V3 = CP.witness, tst: CharState = { ...S0, expr: "nervous", lid: blink(f, 3) };
    if (s.id === "walk") {
      const walkU = clamp01((f - s.a) / 12), jump = clamp01((f - s.a - 13) / 12);
      if (f < s.a + 13) { tp = [lerp(-3.4, -3.95, walkU), 0.3, -7.6]; tst = { ...tst, walk: 1, phase: f / 12 }; }
      else { const x = lerp(-3.95, -4.6, jump), z = lerp(-7.6, -8, jump), y = lerp(0.3, 1.62, jump) + 1.1 * Math.sin(Math.PI * jump); tp = [x, y, z]; tst = { ...tst, expr: jump < 1 ? "shock" : "nervous" }; }
    }
    if (s.id === "wit") tst = { ...tst, look: 0.5, expr: f < K.calombinho + 25 ? "smile" : "nervous" };
    this.witness.set(tp, cp, tst, "", ["crane", "wide", "walk", "wit", "gavel"].includes(s.id));
    let dp: V3 = CP.victim, dst: CharState = { ...S0, expr: "pained", lid: blink(f, 5) };
    if (s.id === "door") { const u = clamp01((f - s.a) / (s.b - s.a - 6)); dp = [lerp(8.3, 5.9, u), 0, -1]; dst = { ...dst, walk: u < 1 ? 1 : 0, phase: f / 18 }; }
    this.victim.set(dp, cp, dst, "", s.id === "door");
  }

  poseTire(f: number, s: Shot, cp: THREE.Vector3) {
    const t = f / 30, id = s.id;
    // tread depth: 1 = new (8 mm), 0.2 = TWI level (1.6 mm)
    let d = 0.75;
    if (id === "tread") d = 0.75; if (id === "ruler") d = lerp(0.75, 0.2, smooth((f - K.acabou + 20) / 20));
    if (id === "k10") d = 0.8; if (id === "k20") d = lerp(0.8, 0.45, smooth((f - s.a) / 30)); if (id === "k40") d = lerp(0.45, 0.2, smooth((f - s.a) / 30));
    if (id === "new") d = lerp(0.2, 1.0, smooth((f - s.a - 5) / 25));
    this.blocks.forEach((b) => { b.scale.y = Math.max(0.01, d); });
    const atTop = d <= 0.22;
    this.twi.set([0.0, 0.8, 1.15], cp, { ...S0, expr: atTop ? "shock" : id === "new" ? "smile" : "nervous", lid: blink(f, 9), look: 0, prop: id === "new" ? "new" : "" }, "", ["tread", "ruler", "k10", "k20", "k40", "new"].includes(id));
    this.ruler.visible = id === "ruler" && f > K.um2 - 2; this.ruler.position.set(0.32, 1.05, 1.3); this.ruler.rotation.set(0, 0, 0.12);
    this.ruler.scale.setScalar(Math.max(0.001, smooth((f - K.um2 + 2) / 8)));
    this.odo.mesh.visible = ["k10", "k20", "k40"].includes(id);
    this.odo.show(id === "k10" ? "10.000 km" : id === "k20" ? "20.000 km" : "40.000 km");
    // tyre on the road
    const flat = id === "flat" || id === "fuel";
    this.tyre.scale.set(flat ? 1.08 : 1, flat ? 0.9 : 1, flat ? 1.25 : 1);
    this.wheel.position.y = flat ? 0.82 : 0.9;
    const rolling = id === "rain" || id === "aqua";
    const lift = id === "aqua" ? 0.16 * smooth((f - K.flutua + 10) / 15) : 0;
    this.wheel.position.y += lift; this.wheel.rotation.z = rolling ? -t * 6 : flat ? -t * 1.5 : 0;
    this.wheel.rotation.y = id === "aqua" ? 0.25 * smooth((f - K.flutua) / 20) : 0;
    ((this.road.material as THREE.MeshLambertMaterial).map as THREE.Texture).offset.x = rolling ? t * 0.6 : flat ? t * 0.15 : 0;
    this.shoulders.forEach((m) => { m.visible = flat; (m.material as THREE.MeshBasicMaterial).color.setRGB(2.5, 0.6, 0.2).multiplyScalar(0.7 + 0.3 * Math.sin(f * 0.5)); });
    this.fuel.mesh.visible = id === "fuel"; this.fuel.show((Math.round(smooth((f - K.carro3) / 25) * 6) / 6).toFixed(2));
    this.heatM.pts.visible = flat;
    this.heatM.update((i, r) => { const life = 1.2 + r(1), p = (t / life + r(2)) % 1, z = r(3) < 0.5 ? -0.22 : 0.22; return [-0.25 + 0.5 * r(4), 0.05 + p * 0.9, ROAD + z + 0.05 * Math.sin(t * 3 + i)]; });
    this.rain.pts.visible = rolling;
    if (rolling) this.rain.update((i, r) => { const p = (t * (1.5 + r(1)) + r(2)) % 1; return [-4 + 8 * r(3) - p * 0.4, 4.5 - p * 4.5, ROAD - 3 + 6 * r(4)]; });
    this.spray.pts.visible = rolling;
    if (rolling) {
      const grooves = id === "rain";
      this.spray.update((i, r) => {
        const life = 0.5 + 0.4 * r(1), p = (t / life + r(2)) % 1;
        if (grooves) { const side = r(3) < 0.5 ? -1 : 1; return [0.6 + p * 1.6, 0.05 + 0.6 * p * (1 - p) * 2, ROAD + side * (0.2 + p * 1.0)]; }
        return [-0.9 - p * 0.2, 0.03 + 0.05 * r(4), ROAD - 0.35 + 0.7 * r(5)]; // water piling up ahead of the tyre
      });
    }
    this.wedge.visible = id === "aqua"; this.wedge.position.set(-0.35, 0.03 + lift * 0.4, ROAD); this.wedge.scale.y = 1 + lift * 8;
  }

  poseVoid(f: number, s: Shot, cp: THREE.Vector3) {
    const t = f / 30;
    // slipper slides across the puddle and spins out on "molhado"
    const u = s.id === "slip" ? clamp01((f - s.a) / (s.b - s.a)) : 0, spin = smooth((f - K.molhado + 4) / 12);
    this.slipper.set([lerp(-1.4, 1.2, u), 0.02 + 0.3 * spin * (1 - spin) * 4 * 0.25, 0.2], cp, { ...S0, expr: spin > 0.2 ? "shock" : "nervous", lid: blink(f, 4), arm: -0.15 - 1.3 * spin, scream: u > 0.1 ? 1 : 0 }, "", s.id === "slip");
    this.drops.pts.visible = s.id === "slip";
    this.drops.update((i, r) => { const life = 0.5 + 0.3 * r(1), p = (t / life + r(2)) % 1; const x0 = lerp(-1.4, 1.2, u); return [x0 - 0.3 - p * 0.6 * r(3), 0.05 + 0.5 * p * (1 - p) * 2 * r(4), 0.2 + (r(5) - 0.5) * 0.8]; });
    const openE = smooth((f - (K.olho - 18)) / 10);
    this.finale.set([0, 0, -40], cp, { ...S0, prop: "new", expr: openE > 0.5 ? "stern" : "neutral", lid: 1 - Math.round(openE * 4) / 4 }, "", s.id === "end");
  }
}

export const EP5: Episode = { total: TOTAL, flashes: FLASHES, words, makeWorld: () => new World() };
