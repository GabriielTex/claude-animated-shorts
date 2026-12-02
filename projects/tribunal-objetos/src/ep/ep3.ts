// Ep. 3 "A Resistência Emendada": the shower heating coil testifies. Sets: court, the opened electric shower on a
// tiled wall ("shower", x = +300), and the void (x = -300) with the manual page, the rope + piano, the scale and the finale.
import * as THREE from "three";
import { Pen, faceFront, INK, rrect, ellPts, mix } from "../t/toon";
import { ctex, rep } from "../t/paint";
import { NOINK } from "../t/ink";
import WORDS from "../../eps/ep3/words.json";
import {
  Wd, V3, Shot, Cam, C, creep, glideCam, kickAt, CP, COURT_CAMS, Court, Card, Board, Motes, lam, box, plane, glow, backdropTex,
  txt, docTex, limb, hand, legs, sweat, blink, strike, clamp01, smooth, lerp, S0, CharState, wordFrame, lineStart, lineEnd, COURT_TINT,
} from "./kit";
import type { Episode, EpWorld } from "./Shell";

const words = WORDS as Wd[];
const wf = (re: string, n = 0, end = false) => wordFrame(words, re, n, end);
type P2 = [number, number];
const L = (i: number) => lineStart(words, i);
const norm = (x: string) => x.replace(/[^\p{L}\p{N}-]/gu, "").toLowerCase();
/** start frame of the n-th word equal to w in line l */
const wl = (l: number, w: string, n = 0) => Math.round(words.filter((x) => x.line === l && norm(x.w) === w.toLowerCase())[n].s * 30);
const K = {
  crime: wf("Crime"), e0: wl(0, "e"), gavel1: lineEnd(words, 0) + 3, testemunha: wf("Testemunha"), molinha: wf("molinha"),
  corrente: wl(2, "corrente"), mas: wl(3, "mas"), estalo: wf("estalo"), outro: wf("outro"), ate: wf("Até"), gelada: wf("gelada"), arrebentou: wf("arrebentou"),
  voce5: wl(5, "você"), emendou: wf("emendou"), mais2: wl(6, "mais", 1), esquenta2: wl(6, "esquenta"), derrete: wf("derrete"), fiacao: wf("fiação"),
  nela: wf("nela"), ela8: wl(8, "ela"), culpado: wf("culpado"), emendada2: wl(9, "emendada"), lixo: wf("lixo"), uma9: wl(9, "uma"), olho: wf("olho"),
};
export const TOTAL = lineEnd(words, 9) + 38;
const S = (id: string, a: number, b: number, set: string): Shot => ({ id, a, b, set });
const SHOTS: Shot[] = [
  S("crane", 0, K.crime, "court"), S("you", K.crime, K.e0, "court"), S("judge", K.e0, L(1), "court"),
  S("wide", L(1), K.testemunha, "court"), S("walk", K.testemunha, K.molinha, "court"), S("wit", K.molinha, L(2), "court"),
  S("open", L(2), K.corrente - 4, "shower"), S("glow", K.corrente - 4, L(3), "shower"),
  S("manual", L(3), K.mas - 4, "void"), S("knob", K.mas - 4, L(4), "shower"),
  S("spark", L(4), K.ate - 4, "shower"), S("cold", K.ate - 4, K.arrebentou - 6, "shower"), S("snap", K.arrebentou - 6, L(5), "shower"),
  S("knot", L(5), K.voce5 - 2, "court"), S("you2", K.voce5 - 2, L(6), "court"),
  S("short", L(6), K.mais2 - 2, "shower"), S("hot", K.mais2 - 2, K.esquenta2 - 2, "shower"), S("melt", K.esquenta2 - 2, K.fiacao - 6, "shower"),
  S("door", K.fiacao - 6, L(7), "court"), S("piano", L(7), L(8), "void"),
  S("paper", L(8), K.ela8 - 3, "court"), S("scale", K.ela8 - 3, L(9), "void"),
  S("gavel", L(9), K.emendada2 - 4, "court"), S("bin", K.emendada2 - 4, K.uma9 - 3, "court"), S("new", K.uma9 - 3, wl(9, "e") - 2, "shower"),
  S("end", wl(9, "e") - 2, TOTAL, "void"),
];
const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
const FLASHES = [K.gavel1, K.culpado];
const KICKS: [number, number][] = [[K.gavel1, 1], [K.culpado, 1], [K.estalo, 0.6], [K.outro, 0.6], [K.arrebentou, 0.8], [K.nela + 8, 1], [K.derrete, 0.4]];
const UX = 300, VX = -300;
// shower: body centre at (0, 3.4, 0), coil ring radius 0.62 on top at y = 3.62; knob on the front at (0.95, 3.35, 0.55)
const SH: V3 = [0, 3.4, 0];

const camAt = (f: number, s: Shot): Cam => {
  const cc = COURT_CAMS[({ crane: "crane", you: "you", judge: "judgeLow", wide: "wide", walk: "witnessMid", wit: "witness", knot: "witnessX", you2: "you",
    door: "door", paper: "paper", gavel: "gavel", bin: "bin" } as Record<string, string>)[s.id] ?? ""];
  if (s.id === "crane" || s.id === "wide") return glideCam(f, s.a, s.b, cc[0], cc[1]);
  if (cc) return creep(f, s, cc[0], cc[1]);
  const u = (a: V3): V3 => [a[0] + UX, a[1], a[2]], v = (a: V3): V3 => [a[0] + VX, a[1], a[2]];
  switch (s.id) {
    case "open": return glideCam(f, s.a, s.b, C(u([0.8, 2.2, 5.6]), u([0, 3.2, 0]), 42, -2), C(u([0.6, 5.0, 2.6]), u([0, 3.55, 0]), 40, -1));
    case "glow": case "short": case "hot": return creep(f, s, C(u([0.5, 5.0, 2.2]), u([0, 3.6, 0]), 38, 2), C(u([0.35, 4.75, 1.8]), u([0, 3.6, 0]), 34, 3));
    case "knob": return creep(f, s, C(u([2.2, 3.5, 2.6]), u([0.9, 3.3, 0.5]), 36, -3), C(u([1.9, 3.45, 2.2]), u([0.9, 3.3, 0.5]), 32, -4));
    case "spark": return creep(f, s, C(u([1.6, 4.4, 2.0]), u([0.3, 3.6, 0.2]), 36, 3), C(u([1.4, 4.3, 1.7]), u([0.3, 3.6, 0.2]), 32, 4));
    case "cold": return creep(f, s, C(u([0.4, 1.6, 4.4]), u([0, 2.6, 0]), 42, -2), C(u([0.3, 1.7, 3.8]), u([0, 2.7, 0]), 38, -3));
    case "snap": return creep(f, s, C(u([-0.9, 4.3, 1.3]), u([-0.35, 3.62, 0.45]), 34, -3), C(u([-0.8, 4.15, 1.1]), u([-0.35, 3.62, 0.45]), 28, -5));
    case "melt": return creep(f, s, C(u([1.3, 4.3, 2.4]), u([0, 3.45, 0]), 40, 3), C(u([1.1, 4.1, 2.0]), u([0, 3.45, 0]), 36, 5));
    case "new": return creep(f, s, C(u([0.4, 4.9, 2.0]), u([0, 3.62, 0]), 36, 0), C(u([0.3, 4.7, 1.7]), u([0, 3.62, 0]), 32, 0));
    case "manual": return creep(f, s, C(v([0.2, 3.0, 3.2]), v([0, 3.0, 0]), 40, -2), C(v([0.1, 3.0, 2.7]), v([0, 3.0, 0]), 38, -3));
    case "piano": return creep(f, s, C(v([2.4, 2.2, -35.2]), v([0, 2.6, -40]), 48, 2), C(v([2.2, 2.0, -35.6]), v([0, 2.4, -40]), 46, 3));
    case "scale": return creep(f, s, C(v([0, 2.7, -70.6]), v([0, 2.7, -80]), 40, 1), C(v([0, 2.7, -71.2]), v([0, 2.7, -80]), 38, 2));
    default: return creep(f, s, C(v([0, 1.0, -116.6]), v([0, 0.95, -120]), 34, 0), C(v([0, 0.98, -117.6]), v([0, 0.95, -120]), 28, 0));
  }
};

// ---------------- paint ----------------
/** the coil character: a copper spring with terminal legs; prop "knot" | "new" | "broken" */
const drawCoil = (p: Pen, st: CharState) => {
  p.ol = 8;
  const bob = st.walk ? 8 * Math.abs(Math.sin(Math.PI * 2 * st.phase)) : 0;
  const knot = st.prop === "knot", shiny = st.prop === "new";
  const top = 330 - bob, bot = 760 - bob;
  legs(p, 300, bot - 4, 30, st, 975 - bot);
  const cu = shiny ? "#f2a25a" : knot ? "#9a6a48" : "#c98048", dark = shiny ? "#b8652a" : "#6b4430";
  const n = knot ? 7 : 11, h = (bot - top - 150) / n;
  for (let i = 0; i < n; i++) {
    const y = top + 160 + i * h;
    p.ell(300, y + h / 2, 120, h * 0.7, null, 0, 180, 360); p.arc(300, y + h / 2, 120, h * 0.7, 180, 360, 16, dark);
    p.arc(300, y + h / 2, 120, h * 0.7, 0, 180, 22, INK); p.arc(300, y + h / 2, 120, h * 0.7, 0, 180, 14, cu);
  }
  if (knot) { // the knot + tape
    const ky = top + 160 + 3.5 * h;
    p.ell(300, ky, 70, 55, dark); p.ell(285, ky - 10, 40, 30, cu, 6);
    p.rot = [-0.3, 300, ky]; p.poly(rrect(200, ky - 22, 400, ky + 22, 8), "#d9d4c0", 6); p.rot = null;
  }
  // arms
  const sh: P2 = [190, top + 220], sh2: P2 = [410, top + 220];
  if (st.scream > 0.3) { const hA: P2 = [130, top + 70], hB: P2 = [470, top + 70]; limb(p, [sh, [150, top + 150], hA]); limb(p, [sh2, [450, top + 150], hB]); hand(p, hA); hand(p, hB); }
  else {
    const w = Math.sin(Math.PI * 2 * st.phase) * 30 * st.walk;
    const hA: P2 = [150 + w, top + 400], hB: P2 = [450 - w, top + 400 - st.arm * 220];
    limb(p, [sh, [150, top + 320], hA]); limb(p, [sh2, [450, top + 320 - st.arm * 120], hB]); hand(p, hA); hand(p, hB);
  }
  // head: the terminal cap
  p.ell(300, top + 70, 130, 110, shiny ? "#d9dde2" : "#aab2bc");
  p.poly(rrect(200, top + 150, 400, top + 175, 8), "#7d858f", 5);
  faceFront(p, 300, top + 75, 170, st.expr, st.facing ?? 0, st.look, st.lid, false, shiny ? "#d9dde2" : "#aab2bc");
  if (knot) sweat(p, 430, top + 20, 1);
  if (shiny) for (const [x, y] of [[150, top - 10], [460, top + 10], [470, top + 300]] as P2[]) { p.stroke([[x - 18, y], [x + 18, y]], 7, "#fff6b0"); p.stroke([[x, y - 18], [x, y + 18]], 7, "#fff6b0"); }
};

/** the victim: the wiring (two twisted wires, scorched at the top) */
const drawWire = (p: Pen, st: CharState) => {
  p.ol = 10;
  const bob = st.walk ? 10 * Math.abs(Math.sin(Math.PI * 2 * st.phase)) : 0;
  legs(p, 300, 760 - bob, 46, { ...st, walk: st.walk * 0.7 }, 210);
  const top = 260 - bob;
  for (let k = 0; k < 2; k++) {
    const pts: P2[] = []; for (let i = 0; i <= 30; i++) { const y = top + 60 + i * 15; pts.push([300 + 70 * Math.sin(i * 0.5 + k * Math.PI), y]); }
    p.stroke(pts, 70, INK); p.stroke(pts, 54, k ? "#2b2b30" : "#c8302a");
  }
  p.ell(300, top + 90, 150, 120, "#3a3330");
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; p.stroke([[300 + 140 * Math.cos(a), top + 90 + 110 * Math.sin(a)], [300 + 175 * Math.cos(a + 0.2), top + 90 + 140 * Math.sin(a + 0.2)]], 8, "#c98048"); }
  faceFront(p, 300, top + 100, 190, st.expr, 0, st.look, st.lid, false, "#3a3330");
  p.rot = [0.5, 380, top + 20]; p.poly(rrect(320, top, 450, top + 40, 14), "#e9c8a0", 6); p.rot = null;
  for (let i = 0; i < 3; i++) { const k = ((st.phase * 0.5 + i / 3) % 1); p.ell(300 + 40 * Math.sin(k * 6), top - 40 - 160 * k, 30 + 40 * k, 26 + 30 * k, mix("#6a6560", "#2a2828", k), 0); }
  const sw = Math.sin(Math.PI * 2 * st.phase) * 40 * st.walk;
  limb(p, [[240, top + 300], [170, top + 360], [170 + sw, top + 440]]); hand(p, [170 + sw, top + 440]);
  limb(p, [[360, top + 300], [430, top + 360], [430 - sw, top + 440]]); hand(p, [430 - sw, top + 440]);
};
/** jury: towel, soap, rubber duck, shampoo */
const drawTowel = (p: Pen, st: CharState) => {
  p.ol = 9; legs(p, 300, 820, 50, st, 150);
  p.poly(rrect(150, 220, 450, 830, 30), "#5aa9a0");
  for (const y of [300, 330, 720, 750]) p.stroke([[160, y], [440, y]], 10, "#f1ece0");
  faceFront(p, 300, 500, 200, st.expr, 0, st.look, st.lid, false, "#5aa9a0");
};
const drawSoap = (p: Pen, st: CharState) => {
  p.ol = 9; legs(p, 300, 720, 70, st, 250);
  p.poly(rrect(80, 440, 520, 730, 120), "#f2a6c0");
  for (const [x, y, r] of [[120, 420, 30], [170, 390, 22], [470, 410, 26]]) p.ell(x, y, r, r, "#ffffff", 5);
  faceFront(p, 300, 580, 210, st.expr, 0, st.look, st.lid, false, "#f2a6c0");
};
const drawDuck = (p: Pen, st: CharState) => {
  p.ol = 9; legs(p, 300, 800, 50, st, 170, INK, "#f08a2c");
  p.ell(300, 640, 220, 170, "#ffd23f"); p.ell(330, 380, 140, 130, "#ffd23f");
  p.poly([[440, 380], [540, 400], [440, 430]], "#f08a2c");
  faceFront(p, 330, 380, 150, st.expr, 0, st.look, st.lid, false, "#ffd23f");
};
const drawShampoo = (p: Pen, st: CharState) => {
  p.ol = 9; legs(p, 300, 860, 40, st, 110);
  p.poly(rrect(200, 300, 400, 870, 60), "#6a5acd"); p.poly(rrect(255, 200, 345, 300, 14), "#f1ece0");
  p.poly(rrect(220, 560, 380, 760, 12), "#f1ece0", 6);
  faceFront(p, 300, 430, 170, st.expr, 0, st.look, st.lid, false, "#6a5acd");
};
const tileTex = () => ctex("tiles", 512, 512, (g, r) => {
  g.fillStyle = "#1c2a30"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = `rgb(${200 + r() * 20},${214 + r() * 16},${220 + r() * 14})`; g.fillRect(i * 128 + 4, j * 128 + 4, 120, 120); }
});
const knobTex = () => ctex("knob", 600, 300, (g) => {
  g.fillStyle = "#f1f3f5"; g.fillRect(0, 0, 600, 300);
  txt(g, "DESLIGA", 110, 150, 46, "#555", "Montserrat", 800); txt(g, "VERÃO", 300, 80, 52, "#2a6fd0", "Montserrat", 900); txt(g, "INVERNO", 480, 150, 50, "#d0402a", "Montserrat", 900);
}, false);
const manualTex = () => ctex("manualW", 900, 1200, (g) => {
  const p = new Pen(g); p.ol = 8;
  g.fillStyle = "#f4f1e8"; g.fillRect(0, 0, 900, 1200);
  g.fillStyle = "#2a6fd0"; g.fillRect(0, 0, 900, 150); txt(g, "MANUAL DO CHUVEIRO", 450, 78, 58, "#ffffff");
  p.poly([[450, 230], [640, 560], [260, 560]], "#ffd23f"); txt(g, "!", 450, 450, 200, INK, "Anton", 400);
  txt(g, "ATENÇÃO", 450, 650, 90, "#c0281f", "Anton", 400);
  ["Mude a temperatura", "SÓ com o registro", "FECHADO."].forEach((l, i) => txt(g, l, 450, 770 + i * 80, 60, "#222", "Montserrat", i ? 900 : 700));
}, false);
const scaleTex = () => ctex("scale3", 1000, 900, (g) => {
  const p = new Pen(g); p.ol = 9;
  g.fillStyle = "rgba(0,0,0,0)"; g.clearRect(0, 0, 1000, 900);
  p.poly([[470, 820], [530, 820], [515, 300], [485, 300]], "#c9a24e"); p.poly(rrect(380, 800, 620, 850, 16), "#c9a24e");
  p.rot = [0.18, 500, 300]; p.poly(rrect(120, 285, 880, 315, 10), "#c9a24e"); p.rot = null;
  // left pan (light, up): coil; right pan (heavy, down): pizza
  const ly = 300 - 380 * Math.sin(0.18), ry = 300 + 380 * Math.sin(0.18);
  for (const [x, y] of [[125, ly], [875, ry]] as P2[]) { p.stroke([[x, y], [x - 90, y + 200]], 6, INK); p.stroke([[x, y], [x + 90, y + 200]], 6, INK); p.ell(x, y + 205, 130, 34, "#c9a24e", 8, 0, 180); }
  for (let i = 0; i < 5; i++) p.ell(125, ly + 175 - i * 14, 50, 12, null, 0); for (let i = 0; i < 5; i++) p.arc(125, ly + 175 - i * 14, 50, 12, 0, 180, 9, "#c98048");
  p.poly(ellPts(875, ry + 165, 120, 45), "#e9b25a"); p.poly(ellPts(875, ry + 160, 100, 36), "#d9482f", 0);
  for (const [dx, dy] of [[-40, -6], [30, 4], [0, -16], [50, -12]]) p.ell(875 + dx, ry + 160 + dy, 12, 6, "#f6d36a", 0);
  txt(g, "<", 500, 160, 200, "#ffd23f", "Anton", 400);
  txt(g, "RESISTÊNCIA", 160, 70, 48, "#ffffff", "Montserrat", 900); txt(g, "PIZZA", 860, 70, 56, "#ffffff", "Montserrat", 900);
}, false);
const docManual = (key: string) => docTex("ep3doc", ["MANUAL DO", "CHUVEIRO"], "Resistência queimada?", ["Troque pela", "resistência de", "reposição original.", "Nunca emende."], "ATENÇÃO", Number(key));

/** a helix wound around a ring (the shower coil), from angle a0 to a1 */
class CoilCurve extends THREE.Curve<THREE.Vector3> {
  constructor(private a0: number, private a1: number, private R = 0.62, private r = 0.07, private turns = 70) { super(); }
  getPoint(t: number, target = new THREE.Vector3()) {
    const th = this.a0 + (this.a1 - this.a0) * t, ph = (this.turns * (this.a1 - this.a0) * t) / 1;
    const rr = this.R + this.r * Math.cos(ph);
    return target.set(rr * Math.cos(th), this.r * Math.sin(ph), rr * Math.sin(th));
  }
}

class World implements EpWorld {
  root = new THREE.Group();
  court: Court; shower = new THREE.Group(); voidG = new THREE.Group();
  witness: Card; victim: Card;
  coilMat: THREE.MeshLambertMaterial; coilFull: THREE.Mesh; coilBroken: THREE.Group = new THREE.Group(); coilKnot: THREE.Group = new THREE.Group();
  cover: THREE.Mesh; knob = new THREE.Group(); water: Motes; sparks: Motes; current: Motes; smoke: Motes; drips: Motes; steam: Motes; frost: THREE.Mesh;
  body: THREE.Mesh; bodyMat: THREE.MeshLambertMaterial; coilLight: THREE.PointLight;
  manual: Board; piano = new THREE.Group(); ropeTop: THREE.Mesh; ropeBot: THREE.Mesh; knotM: THREE.Mesh; dustP: Motes; scale: Board; finale: Card;

  constructor() {
    this.court = new Court([drawTowel, drawSoap, drawDuck, drawShampoo], docManual);
    this.root.add(this.court.g, this.shower, this.voidG);
    this.witness = new Card(this.court.g, 1.1, drawCoil, 1.4, COURT_TINT, 0.6);
    this.victim = new Card(this.court.g, 1.9, drawWire, 1.3, COURT_TINT);
    // ---- shower set ----
    const s = this.shower; s.position.set(UX, 0, 0);
    plane(s, 14, 10, lam({ map: rep(tileTex(), 7, 5) }), [0, 4, -1.4]);
    plane(s, 14, 8, lam({ map: rep(tileTex(), 7, 4) }), [0, 0, 2], [-Math.PI / 2, 0, 0]);
    box(s, [0.28, 0.28, 1.4], [0, 3.45, -0.7], lam({ color: "#c9ced4" }));
    this.bodyMat = lam({ color: "#eef1f4" });
    this.body = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, 0.4, 48), this.bodyMat); this.body.position.set(...SH); this.body.castShadow = this.body.receiveShadow = true; s.add(this.body);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.04, 48), lam({ color: "#2a2f36" })); base.position.set(0, 3.61, 0); s.add(base);
    const spray = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.03, 48), lam({ color: "#9aa3ad" })); spray.position.set(0, 3.19, 0); s.add(spray);
    this.cover = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.86, 0.12, 48, 1, false), lam({ color: "#f4f6f8" })); this.cover.castShadow = true; s.add(this.cover);
    this.coilMat = lam({ color: "#c98048", emissive: new THREE.Color("#ff5a1a"), emissiveIntensity: 0 });
    const tube = (a0: number, a1: number) => { const m = new THREE.Mesh(new THREE.TubeGeometry(new CoilCurve(a0, a1), Math.round(900 * (a1 - a0) / (2 * Math.PI)) + 40, 0.014, 6), this.coilMat); m.castShadow = true; return m; };
    const coilY = 3.7;
    this.coilFull = tube(0.3, 2 * Math.PI - 0.3); this.coilFull.position.y = coilY; s.add(this.coilFull);
    this.coilBroken.add(tube(0.3, 3.95), tube(4.12, 2 * Math.PI - 0.3)); this.coilBroken.position.y = coilY; s.add(this.coilBroken);
    this.coilKnot.add(tube(1.1, 2 * Math.PI - 1.1)); this.coilKnot.position.y = coilY; s.add(this.coilKnot);
    this.knotM = new THREE.Mesh(new THREE.TorusKnotGeometry(0.06, 0.022, 48, 8), this.coilMat); this.knotM.position.set(0.62 * Math.cos(Math.PI), coilY, 0.62 * Math.sin(Math.PI)); this.coilKnot.add(this.knotM); this.knotM.position.y = 0;
    for (const a of [0.3, 2 * Math.PI - 0.3]) box(s, [0.08, 0.1, 0.08], [0.62 * Math.cos(a), coilY, 0.62 * Math.sin(a)], lam({ color: "#aab2bc" }));
    this.coilLight = new THREE.PointLight("#ff7a2a", 0, 4, 2); this.coilLight.position.set(0, 4.1, 0.2); s.add(this.coilLight);
    // knob with labels
    this.knob.position.set(0.95, 3.35, 0.45); this.knob.rotation.y = 0.9; s.add(this.knob);
    const lbl = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.3), lam({ map: knobTex(), transparent: true })); lbl.position.set(0, 0.02, 0.02); this.knob.add(lbl);
    const lever = box(this.knob, [0.06, 0.24, 0.06], [0, 0.0, 0.08], lam({ color: "#2a2f36" })); lever.geometry.translate(0, 0.1, 0);
    (this as unknown as { lever: THREE.Mesh }).lever = lever;
    this.water = new Motes(s, 500, "#bfe6ff", 0.03, 2.0, true, 0.8);
    this.sparks = new Motes(s, 120, "#ffd27a", 0.04, 3, true);
    this.current = new Motes(s, 160, "#fff3a0", 0.035, 3, true);
    this.smoke = new Motes(s, 140, "#8a8580", 0.16, 1, false, 0.5);
    this.drips = new Motes(s, 60, "#e8e0d0", 0.05, 1, false, 1);
    this.steam = new Motes(s, 120, "#ffffff", 0.12, 0.9, false, 0.25);
    this.frost = plane(s, 1.4, 1.4, new THREE.MeshBasicMaterial({ color: "#bfe6ff", transparent: true, opacity: 0, depthWrite: false }), [0, 3.66, 0], [-Math.PI / 2, 0, 0]); this.frost.layers.set(NOINK);
    s.add(new THREE.HemisphereLight("#9ab0c8", "#1a1614", 0.65));
    const key = new THREE.SpotLight("#fff2e0", 80, 16, 0.6, 0.6, 1.4); key.position.set(2.5, 8, 4); key.target.position.set(0, 3.4, 0); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); s.add(key, key.target);
    const rim = new THREE.DirectionalLight("#7f9fff", 0.9); rim.position.set(-4, 5, -2); s.add(rim);
    // ---- void ----
    const v = this.voidG; v.position.set(VX, 0, 0);
    const bd = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshBasicMaterial({ map: backdropTex("bdV3", "#2a2233", "#060508") })); bd.position.set(0, 3, -8); v.add(bd);
    v.add(new THREE.HemisphereLight("#6a6a8a", "#151018", 0.7));
    this.manual = new Board(v, 2.0, 2.67, () => manualTex()); this.manual.show("m"); this.manual.mesh.position.set(0, 3, 0); this.manual.mesh.rotation.z = 0.03;
    { const sp = new THREE.SpotLight("#ffe2c0", 40, 10, 0.4, 0.6, 1.5); sp.position.set(0, 6.5, 3); sp.target.position.set(0, 3, 0); v.add(sp, sp.target); }
    // rope + piano
    const bdP = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.MeshBasicMaterial({ map: backdropTex("bdP", "#5a4636", "#0c0908") })); bdP.position.set(0, 4, -48); v.add(bdP);
    plane(v, 20, 14, lam({ color: "#2a2523" }), [0, 0, -40], [-Math.PI / 2, 0, 0]);
    const rope = lam({ color: "#c8a46a" });
    this.ropeTop = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 8), rope); v.add(this.ropeTop);
    this.ropeBot = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 8), rope); v.add(this.ropeBot);
    const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.08, 0.03, 48, 8), rope); (this as unknown as { pknot: THREE.Mesh }).pknot = knot; v.add(knot);
    const black = lam({ color: "#4a3328" });
    box(this.piano, [1.8, 1.1, 0.8], [0, 0.55, 0], black);
    box(this.piano, [1.7, 0.08, 0.3], [0, 0.75, 0.48], lam({ color: "#f2efe6" }));
    for (let i = 0; i < 10; i++) box(this.piano, [0.06, 0.05, 0.18], [-0.75 + i * 0.17, 0.8, 0.42], black, false);
    box(this.piano, [1.8, 0.7, 0.08], [0, 1.4, -0.36], black);
    for (const x of [-0.8, 0.8]) box(this.piano, [0.12, 0.3, 0.12], [x, -0.15, 0.2], black);
    v.add(this.piano);
    this.dustP = new Motes(v, 160, "#cbb89a", 0.06, 1.2, false, 0.8);
    { const sp = new THREE.SpotLight("#ffd6b0", 120, 16, 0.5, 0.6, 1.4); sp.position.set(2.5, 8, -35); sp.target.position.set(0, 2.0, -40); sp.castShadow = true; v.add(sp, sp.target); }
    // scale + finale
    this.scale = new Board(v, 3.2, 2.88, () => scaleTex(), false, true); this.scale.show("s"); this.scale.mesh.position.set(0, 3, -80);
    const bdS = new THREE.Mesh(new THREE.PlaneGeometry(30, 20), new THREE.MeshBasicMaterial({ map: backdropTex("bdS3", "#3a2f20", "#070505") })); bdS.position.set(0, 3, -84); v.add(bdS);
    this.finale = new Card(v, 1.6, drawCoil, 1.4, "#ffffff", 0); (this.finale.mesh.material as THREE.MeshBasicMaterial).color.setScalar(1.15);
    { const sp = new THREE.SpotLight("#cfdcff", 30, 8, 0.3, 0.8, 1.5); sp.position.set(0, 4, -118); sp.target.position.set(0, 0.8, -120); v.add(sp, sp.target); }
  }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const s = shotAt(f), k = camAt(f, s), kick = kickAt(KICKS, f);
    cam.position.set(k.pos[0], k.pos[1] + kick * 0.02, k.pos[2]);
    cam.up.set(0, 1, 0); cam.lookAt(k.look[0], k.look[1], k.look[2]);
    cam.rotateZ(((k.roll + kick * 2.2) * Math.PI) / 180);
    cam.fov = k.fov; cam.updateProjectionMatrix();
    this.court.g.visible = s.set === "court"; this.shower.visible = s.set === "shower"; this.voidG.visible = s.set === "void";
    scene.background = new THREE.Color(s.set === "court" ? "#0b0d14" : s.set === "shower" ? "#0a0e12" : "#060508");
    scene.fog = s.set === "court" ? new THREE.Fog("#141826", 16, 55) : null;
    const cp = cam.position;
    if (s.set === "court") this.poseCourt(f, s, cp);
    if (s.set === "shower") this.poseShower(f, s);
    if (s.set === "void") this.poseVoid(f, s, cp.clone().sub(this.voidG.position));
  }

  poseCourt(f: number, s: Shot, cp: THREE.Vector3) {
    const gavel = f < 900 ? Math.max(0, strike(f, K.gavel1)) : Math.max(0, strike(f, K.culpado));
    this.court.pose(f, cp, {
      youExpr: f < K.crime ? "whistle" : s.id === "you2" ? "shock" : f < K.culpado ? "nervous" : "shock", youLook: s.id === "you" || s.id === "you2" ? -0.6 : 0, gavel, reading: s.id === "paper",
      juryExpr: (i) => (s.id === "door" || s.id === "knot" ? "shock" : i % 2 ? "stern" : "neutral"),
    });
    this.court.docBoard.show("0.00");
    const knotted = f >= L(5);
    let tp: V3 = CP.witness, tst: CharState = { ...S0, expr: "nervous", lid: blink(f, 3), prop: knotted ? "knot" : "" };
    if (s.id === "walk") {
      const walkU = clamp01((f - s.a) / 14), jump = clamp01((f - s.a - 15) / 14);
      if (f < s.a + 15) { tp = [lerp(-3.4, -3.95, walkU), 0.3, -7.6]; tst = { ...tst, walk: 1, phase: f / 14 }; }
      else { const x = lerp(-3.95, -4.6, jump), z = lerp(-7.6, -8, jump), y = lerp(0.3, 1.62, jump) + 1.1 * Math.sin(Math.PI * jump); tp = [x, y, z]; tst = { ...tst, expr: jump < 1 ? "shock" : "nervous" }; }
    }
    if (s.id === "wit") tst = { ...tst, look: 0.5, expr: "smile" };
    if (s.id === "knot") tst = { ...tst, expr: f < K.emendou - 30 ? "pained" : "dazed", look: 0.3 };
    if (s.id === "bin") {
      const u = clamp01((f - s.a - 2) / 26), j = clamp01((f - K.lixo + 4) / 16);
      tp = [lerp(-4.0, -3.0, u), 0, lerp(-6.0, -6.45, u)]; tst = { ...tst, walk: u < 1 ? 1 : 0, phase: f / 14, expr: "pained" };
      if (j > 0) { tp = [lerp(-3.0, CP.bin[0], j), 1.2 * Math.sin(Math.PI * j) - 0.9 * j, lerp(-6.45, CP.bin[2], j)]; tst = { ...tst, walk: 0, expr: "relief" }; }
    }
    const tremble = s.id === "knot" ? 0.006 * Math.sin(f * 2.7) : 0;
    this.witness.set([tp[0] + tremble, tp[1], tp[2]], cp, tst, "", ["crane", "wide", "walk", "wit", "knot", "gavel", "bin"].includes(s.id) && !(s.id === "bin" && f > K.lixo + 14));
    let dp: V3 = CP.victim, dst: CharState = { ...S0, expr: "pained", lid: blink(f, 5), phase: f / 30 };
    if (s.id === "door") { const u = clamp01((f - s.a) / 40); dp = [lerp(8.3, 5.3, u), 0, -1]; dst = { ...dst, walk: u < 1 ? 1 : 0, phase: f / 16 }; }
    this.victim.set(dp, cp, dst, "", s.id === "door");
  }

  poseShower(f: number, s: Shot) {
    const t = f / 30, id = s.id;
    // cover: lifted off in "open", gone afterwards
    const lift = id === "open" ? smooth((f - s.a - 6) / 30) : 1;
    this.cover.position.set(lerp(0, -1.6, lift), lerp(3.66, 4.4, lift) - 0.6 * smooth((f - s.a - 30) / 20) * (id === "open" ? 1 : 1), lerp(0, -0.6, lift));
    this.cover.rotation.set(0, 0, lerp(0, 0.6, lift)); this.cover.visible = id === "open" || id === "knob" || id === "cold";
    if (id === "knob" || id === "cold") { this.cover.position.set(0, 3.66, 0); this.cover.rotation.set(0, 0, 0); }
    // coil variants
    const broken = id === "snap" || id === "cold" && f > K.gelada, knotted = ["short", "hot", "melt"].includes(id);
    this.coilFull.visible = !broken && !knotted; this.coilBroken.visible = broken; this.coilKnot.visible = knotted;
    // heat
    let heat = 0;
    if (id === "open") heat = 0.3 * smooth((f - s.a - 20) / 30);
    if (id === "glow") heat = lerp(0.35, 0.75, smooth((f - s.a) / 40));
    if (id === "knob" || id === "spark") heat = 0.6;
    if (id === "cold") heat = lerp(0.6, 0, smooth((f - s.a) / 20));
    if (id === "short") heat = 0.6;
    if (id === "hot") heat = lerp(0.7, 1.3, smooth((f - s.a) / 50));
    if (id === "melt") heat = 1.4 + 0.1 * Math.sin(f * 0.7);
    if (id === "new") heat = 0.5;
    this.coilMat.color.set(id === "new" ? "#f2a25a" : id === "melt" ? "#6b4430" : "#c98048");
    this.coilMat.emissive.set(heat > 1.1 ? "#ffd0a0" : "#ff5a1a"); this.coilMat.emissiveIntensity = heat * 1.6;
    this.coilLight.intensity = heat * 5;
    this.bodyMat.color.set(id === "melt" ? mix("#eef1f4", "#6b5a48", smooth((f - s.a) / 40)) : "#eef1f4");
    // knob lever
    const lever = (this as unknown as { lever: THREE.Mesh }).lever;
    lever.rotation.z = id === "knob" ? lerp(0.8, -0.8, smooth((f - K.mas - 10) / 14)) : -0.8;
    // water from the spray plate (cold = more blue, warm = steam)
    const flowing = id !== "snap" && id !== "melt";
    this.water.pts.visible = flowing;
    if (flowing) this.water.update((i, r) => {
      const life = 0.7 + 0.3 * r(1), p = (t / life + r(2)) % 1, a = r(3) * Math.PI * 2, rr = 0.65 * Math.sqrt(r(4));
      return [rr * Math.cos(a) * (1 + p * 0.5), 3.15 - p * 3.2, rr * Math.sin(a) * (1 + p * 0.5)];
    });
    (this.water.pts.material as THREE.PointsMaterial).color.set(id === "cold" && f > K.gelada - 8 ? "#7fc8ff" : "#d6eeff").multiplyScalar(2);
    this.steam.pts.visible = heat > 0.3 && flowing && id !== "cold";
    this.steam.update((i, r) => { const life = 2 + r(1), p = (t / life + r(2)) % 1; return [-1.2 + 2.4 * r(3) + 0.3 * Math.sin(t + i), 0.5 + p * 3.0, -0.6 + 1.6 * r(4)]; });
    (this.frost.material as THREE.MeshBasicMaterial).opacity = id === "cold" ? 0.35 * smooth((f - K.gelada + 6) / 16) : 0;
    // sparks at the knob contact / the break
    const sparkAt = (f0: number) => f >= f0 - 2 && f < f0 + 10;
    const sOn = (id === "spark" && (sparkAt(K.estalo) || sparkAt(K.outro))) || (id === "knob" && sparkAt(K.mas + 22)) || (id === "snap" && sparkAt(K.arrebentou));
    const so: V3 = id === "snap" ? [0.62 * Math.cos(4.03), 3.7, 0.62 * Math.sin(4.03)] : id === "knob" ? [0.95, 3.4, 0.55] : [0.62 * Math.cos(4.03), 3.72, 0.62 * Math.sin(4.03)];
    this.sparks.pts.visible = sOn;
    if (sOn) this.sparks.update((i, r) => { const age = ((f % 12) + r(1) * 6) / 30, vx = (r(2) - 0.5) * 3, vy = 1 + 2 * r(3), vz = (r(4) - 0.2) * 2; return [so[0] + vx * age, so[1] + vy * age - 4.9 * age * age, so[2] + vz * age]; });
    // current pulses along the coil
    const cur = id === "glow" ? 1 : id === "short" ? 0.8 : id === "hot" ? 2.2 : id === "new" ? 0.8 : 0;
    this.current.pts.visible = cur > 0;
    if (cur) { const a0 = knotted ? 1.1 : 0.3, a1 = knotted ? 2 * Math.PI - 1.1 : 2 * Math.PI - 0.3; this.current.update((i, r) => { const u = (r(1) + t * 0.25 * cur) % 1, th = a0 + (a1 - a0) * u; return [0.62 * Math.cos(th), 3.7 + 0.08 * Math.sin(i), 0.62 * Math.sin(th)]; }); }
    // melt: smoke + drips
    this.smoke.pts.visible = id === "melt" || (id === "hot" && f > s.b - 20);
    this.smoke.update((i, r) => { const life = 1.6 + r(1), p = (t / life + r(2)) % 1, th = r(3) * Math.PI * 2; return [0.62 * Math.cos(th) + 0.3 * p * Math.sin(t + i), 3.75 + p * 2.2, 0.62 * Math.sin(th)]; });
    this.drips.pts.visible = id === "melt";
    this.drips.update((i, r) => { const life = 0.9 + r(1), p = (t / life + r(2)) % 1, th = r(3) * Math.PI * 2; return [0.9 * Math.cos(th), 3.2 - p * p * 2.5, 0.9 * Math.sin(th)]; });
  }

  poseVoid(f: number, s: Shot, cp: THREE.Vector3) {
    // piano hanging on a knotted rope; it drops on "nela"
    const fall = Math.max(0, (f - K.nela - 2) / 30), drop = Math.min(4.9 * fall * fall, 3.5);
    const knotY = 4.35, pianoTop = 3.1 - drop;
    const rT = this.ropeTop, rB = this.ropeBot, kn = (this as unknown as { pknot: THREE.Mesh }).pknot;
    rT.scale.y = 9 - knotY; rT.position.set(0, (9 + knotY) / 2, -40);
    const kY = knotY - (drop > 0 ? drop : 0);
    rB.scale.y = Math.max(0.01, kY - pianoTop); rB.position.set(0, (kY + pianoTop) / 2, -40);
    kn.position.set(0, kY, -40); kn.rotation.set(t2(f), 0.4, 0);
    const sway = drop > 0 ? 0 : 0.04 * Math.sin(f * 0.08);
    this.piano.position.set(sway, pianoTop - 1.55, -40); this.piano.rotation.z = sway * 0.5 + (drop >= 3.5 ? 0.04 : 0);
    const land = K.nela + 2 + Math.sqrt(3.5 / 4.9) * 30;
    this.dustP.pts.visible = s.id === "piano" && f > land;
    if (f > land) this.dustP.update((i, r) => { const age = (f - land) / 30, a = r(1) * Math.PI * 2, sp = 0.6 + 1.5 * r(2); return [Math.cos(a) * sp * age * 1.5, 0.05 + (0.8 * r(3)) * age * (2 - age), -40 + Math.sin(a) * sp * age]; });
    // finale coil opens its eyes
    const openE = smooth((f - (K.olho - 18)) / 10);
    this.finale.set([0, 0, -120], cp, { ...S0, prop: "new", expr: openE > 0.5 ? "stern" : "neutral", lid: 1 - Math.round(openE * 4) / 4 }, "", s.id === "end");
  }
}
const t2 = (f: number) => 0.2 * Math.sin(f * 0.05);

export const EP3: Episode = { total: TOTAL, flashes: FLASHES, words, makeWorld: () => new World() };
