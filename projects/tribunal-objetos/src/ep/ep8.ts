// Ep. 8 "A Borracha Cansada": the pressure-cooker gasket testifies. Sets: court; "stove" (x = +300) with the 3D
// pressure cooker (z = 0) and the giant gasket close-up (z = -30); void (x = -300) with the cracked-cork bottle (z = 0)
// and the finale (z = -40).
import * as THREE from "three";
import { Pen, faceFront, INK, rrect, ellPts } from "../t/toon";
import { ctex, rep } from "../t/paint";
import { NOINK } from "../t/ink";
import WORDS from "../../eps/ep8/words.json";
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
  crime: wl(0, "crime"), usar: wl(0, "usar"), gavel1: lineEnd(words, 0) + 3, testemunha: wl(1, "testemunha"), ressecada: wl(1, "ressecada"),
  pressao2: wl(2, "pressão"), a2: wl(2, "a", 2), valvula: wl(2, "válvula"), resseca: wl(3, "resseca"), endurece: wl(3, "endurece"), racha: wl(3, "racha"), perde: wl(3, "perde"),
  escapa: wl(4, "escapa"), chiado: wl(4, "chiado"), agua: wl(4, "água"), feijao: wl(4, "feijão"), queima: wl(5, "queima"), quem: wl(5, "quem"),
  trocar7: wl(7, "trocar"), selo: wl(7, "selo"), culpado: wl(8, "culpado"), pena: wl(8, "pena"), e8: wl(8, "e"), olho: wl(8, "olho"),
};
export const TOTAL = lineEnd(words, 8) + 38;
const S = (id: string, a: number, b: number, set: string): Shot => ({ id, a, b, set });
const SHOTS: Shot[] = [
  S("crane", 0, K.crime, "court"), S("you", K.crime, K.usar + 30, "court"), S("judge", K.usar + 30, L(1), "court"),
  S("wide", L(1), K.testemunha, "court"), S("walk", K.testemunha, K.ressecada - 10, "court"), S("wit", K.ressecada - 10, L(2), "court"),
  S("seal", L(2), K.a2 - 3, "stove"), S("valve", K.a2 - 3, L(3), "stove"),
  S("ring", L(3), L(4), "stove"),
  S("leak", L(4), K.agua - 3, "stove"), S("drip", K.agua - 3, L(5), "stove"), S("burn", L(5), L(6), "stove"),
  S("bottle", L(6), L(7), "void"), S("read", L(7), K.trocar7 - 4, "court"), S("paper", K.trocar7 - 4, L(8), "court"),
  S("gavel", L(8), K.pena - 2, "court"), S("new", K.pena - 2, K.e8 - 3, "stove"), S("end", K.e8 - 3, TOTAL, "void"),
];
const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
const FLASHES = [K.gavel1, K.culpado];
const KICKS: [number, number][] = [[K.gavel1, 1], [K.culpado, 1], [K.racha, 0.6], [K.chiado, 0.5], [K.queima, 0.8], [K.selo, 0.7]];
const UX = 300, VX = -300, RING = -30;

const camAt = (f: number, s: Shot): Cam => {
  const cc = COURT_CAMS[({ crane: "crane", you: "you", judge: "judgeLow", wide: "wide", walk: "witnessMid", wit: "witness",
    read: "judgeRead", paper: "paper", gavel: "gavel" } as Record<string, string>)[s.id] ?? ""];
  if (s.id === "crane" || s.id === "wide") return glideCam(f, s.a, s.b, cc[0], cc[1]);
  if (cc) return creep(f, s, cc[0], cc[1]);
  const u = (a: V3): V3 => [a[0] + UX, a[1], a[2]], v = (a: V3): V3 => [a[0] + VX, a[1], a[2]];
  switch (s.id) {
    case "seal": return glideCam(f, s.a, s.b, C(u([2.2, 3.4, 4.6]), u([0, 1.4, 0]), 42, -2), C(u([1.2, 2.6, 3.4]), u([0, 1.4, 0]), 40, -1));
    case "valve": return creep(f, s, C(u([0.6, 2.6, 1.6]), u([0, 2.05, 0]), 40, 2), C(u([0.5, 2.5, 1.35]), u([0, 2.05, 0]), 36, 3));
    case "ring": return creep(f, s, C(u([0, 1.7, RING + 5.8]), u([0, 1.2, RING]), 42, -2), C(u([0, 1.6, RING + 5.0]), u([0, 1.2, RING]), 40, -4));
    case "leak": case "new": return creep(f, s, C(u([1.6, 2.4, 3.6]), u([0, 1.5, 0]), 42, -2), C(u([1.4, 2.3, 3.2]), u([0, 1.5, 0]), 40, -3));
    case "drip": return creep(f, s, C(u([1.6, 1.55, 1.6]), u([0.7, 1.4, 0.2]), 40, 2), C(u([1.45, 1.5, 1.4]), u([0.7, 1.35, 0.2]), 36, 3));
    case "burn": return creep(f, s, C(u([0.1, 2.0, 3.2]), u([1.0, 1.8, 0.3]), 42, 0), C(u([0.2, 1.95, 2.8]), u([1.0, 1.8, 0.3]), 38, 2));
    case "bottle": return creep(f, s, C(v([0.9, 1.9, 5.0]), v([0, 1.7, 0]), 44, -2), C(v([0.7, 1.9, 4.4]), v([0, 1.75, 0]), 42, -3));
    default: return creep(f, s, C(v([0, 0.75, -36.6]), v([0, 0.7, -40]), 34, 0), C(v([0, 0.73, -37.6]), v([0, 0.7, -40]), 28, 0));
  }
};

// ---------------- paint ----------------
/** the witness: the gasket ring (prop "new" = smooth and black) */
const drawGasket = (p: Pen, st: CharState) => {
  p.ol = 10;
  const bob = st.walk ? 8 * Math.abs(Math.sin(Math.PI * 2 * st.phase)) : 0, nw = st.prop === "new";
  legs(p, 300, 820 - bob, 70, st, 155);
  const col = nw ? "#4a4a56" : "#6d6660", cy = 500 - bob;
  p.poly(ellPts(300, cy, 250, 270), col);
  p.poly(ellPts(300, cy + 10, 140, 160), "#00000000"); // hole drawn as background-coloured ring below
  p.g.save(); p.g.globalCompositeOperation = "destination-out"; p.g.beginPath(); p.g.ellipse(300, cy + 40, 110, 120, 0, 0, Math.PI * 2); p.g.fill(); p.g.restore();
  p.poly(ellPts(300, cy + 40, 110, 120), null);
  if (!nw) for (const [x, y, a] of [[90, cy - 60, 0.4], [480, cy + 30, -0.5], [160, cy + 200, 1.1], [420, cy - 170, 2.2], [300, cy - 230, 1.6]] as [number, number, number][]) {
    p.stroke([[x, y], [x + 30 * Math.cos(a), y + 30 * Math.sin(a)], [x + 18 * Math.cos(a) + 18, y + 40 * Math.sin(a) + 12]], 6, "#2a2420");
  }
  faceFront(p, 300, cy - 150, 140, st.expr, st.facing ?? 0, st.look, st.lid, false, col);
  const sw = Math.sin(Math.PI * 2 * st.phase) * 30 * st.walk;
  limb(p, [[60, cy + 20], [10, cy + 140], [30 + sw, cy + 230]]); hand(p, [30 + sw, cy + 230]);
  limb(p, [[540, cy + 20], [590, cy + 140], [570 - sw, cy + 230]]); hand(p, [570 - sw, cy + 230]);
  if (!nw) sweat(p, 520, cy - 200, 1);
  if (nw) for (const [x, y] of [[90, 120], [510, 160], [520, 600]] as P2[]) { p.stroke([[x - 18, y], [x + 18, y]], 7, "#fff6b0"); p.stroke([[x, y - 18], [x, y + 18]], 7, "#fff6b0"); }
};
/** the victim: the pressure cooker, steam leaking at the sides */
const drawCooker = (p: Pen, st: CharState) => {
  p.ol = 10;
  const bob = st.walk ? 10 * Math.abs(Math.sin(Math.PI * 2 * st.phase)) : 0;
  legs(p, 300, 860 - bob, 90, st, 120);
  p.poly(rrect(110, 420 - bob, 490, 870 - bob, 40), "#c9ced4");
  p.poly(rrect(90, 360 - bob, 510, 430 - bob, 30), "#aab2bc");
  p.poly(rrect(250, 300 - bob, 350, 365 - bob, 14), "#3a3a42"); p.poly(rrect(285, 250 - bob, 315, 300 - bob, 8), "#3a3a42");
  p.poly(rrect(450, 380 - bob, 590, 420 - bob, 14), "#2a2a30");
  faceFront(p, 300, 620 - bob, 210, st.expr, 0, st.look, st.lid, false, "#c9ced4");
  for (const [x, d] of [[90, -1], [510, 1]] as [number, number][]) for (let i = 0; i < 3; i++) p.ell(x + d * (40 + i * 40), 390 - bob - i * 30, 26 + i * 8, 20 + i * 6, "#f2f4f6", 5);
  limb(p, [[110, 600 - bob], [50, 700], [70, 790]]); hand(p, [70, 790]);
};
const drawSpoon = (p: Pen, st: CharState) => {
  p.ol = 9; legs(p, 300, 860, 40, st, 110);
  p.poly(ellPts(300, 330, 110, 160), "#c8925a"); p.poly(rrect(270, 460, 330, 870, 20), "#c8925a");
  faceFront(p, 300, 330, 120, st.expr, 0, st.look, st.lid, false, "#c8925a");
};
const drawTowel = (p: Pen, st: CharState) => {
  p.ol = 9; legs(p, 300, 840, 60, st, 130);
  p.poly(rrect(140, 300, 460, 850, 20), "#f6f2e6");
  for (let i = 0; i < 4; i++) p.stroke([[140, 360 + i * 140], [460, 360 + i * 140]], 16, "#d0402a");
  faceFront(p, 300, 560, 150, st.expr, 0, st.look, st.lid, false, "#f6f2e6");
};
const drawLadle = (p: Pen, st: CharState) => {
  p.ol = 9; legs(p, 300, 860, 50, st, 110);
  p.stroke([[300, 120], [300, 560]], 30, "#9aa3ad"); p.poly(ellPts(300, 680, 170, 120, 0, 180), "#c9ced4"); p.stroke([[130, 680], [470, 680]], 10, INK);
  faceFront(p, 300, 740, 110, st.expr, 0, st.look, st.lid, false, "#c9ced4");
};
const drawBeans = (p: Pen, st: CharState) => {
  p.ol = 9; legs(p, 300, 850, 60, st, 120);
  p.poly([[160, 860], [140, 360], [200, 300], [400, 300], [460, 360], [440, 860]], "#e9dcc0");
  p.poly(rrect(180, 520, 420, 640, 10), "#5a3020"); txt(p.g, "FEIJÃO", 300, 600, 50, "#f6f2e6", "Anton", 400);
  faceFront(p, 300, 430, 130, st.expr, 0, st.look, st.lid, false, "#e9dcc0");
};
/** a cartoon hand that pulls back from the steam */
const drawHand = (p: Pen, st: CharState) => {
  p.ol = 9;
  p.poly(rrect(40, 420, 330, 560, 60), "#e7b38c");
  for (let i = 0; i < 4; i++) p.poly(rrect(300, 420 + i * 36, 470 - Math.abs(i - 1.5) * 30, 452 + i * 36, 16), "#e7b38c");
  p.poly(rrect(220, 360, 300, 430, 20), "#e7b38c");
  if (st.scream > 0) { p.poly(ellPts(380, 490, 90, 70), "rgba(255,60,40,0.45)", 0); for (let i = 0; i < 4; i++) p.stroke([[420 + i * 20, 360 - i * 10], [450 + i * 26, 300 - i * 16]], 8, "#d0402a"); }
};
/** the pressure gauge (illustrative): key = needle 0..1 */
const gaugeTex = (key: string) => ctex("gau8" + key, 600, 600, (g) => {
  const p = new Pen(g); p.ol = 8;
  p.ell(300, 320, 260, 260, "#2a2d33"); p.ell(300, 320, 225, 225, "#f6f2e6", 4);
  for (let i = 0; i <= 10; i++) { const a = Math.PI * (1.15 - 1.3 * i / 10); p.stroke([[300 + 180 * Math.cos(a), 320 - 180 * Math.sin(a)], [300 + 210 * Math.cos(a), 320 - 210 * Math.sin(a)]], i > 7 ? 10 : 7, i > 7 ? "#d0402a" : INK); }
  txt(g, "PRESSÃO", 300, 450, 48, INK, "Anton", 400);
  const a = Math.PI * (1.15 - 1.3 * Number(key));
  p.stroke([[300, 320], [300 + 170 * Math.cos(a), 320 - 170 * Math.sin(a)]], 12, "#d0402a"); p.dot(300, 320, 22, INK);
}, false);
const docCare = (key: string) => docTex("ep8doc", ["PANELA DE", "PRESSÃO"], "Anel de vedação", ["Ressecou ou rachou:", "troque a borracha.", "Use panela com", "selo do Inmetro."], "SELO INMETRO", Number(key));
const stoveTex = () => ctex("stove8", 512, 512, (g) => { g.fillStyle = "#1c1d21"; g.fillRect(0, 0, 512, 512); g.strokeStyle = "#2c2d33"; g.lineWidth = 6; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(0, i * 64); g.lineTo(512, i * 64); g.stroke(); } });
const tileTex = () => ctex("tile8", 512, 512, (g, r) => {
  g.fillStyle = "#2a3a38"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = `rgb(${190 + r() * 12},${206 + r() * 10},${196 + r() * 8})`; g.fillRect(i * 128 + 3, j * 128 + 3, 122, 122); }
});

class World implements EpWorld {
  root = new THREE.Group();
  court: Court; stove = new THREE.Group(); voidG = new THREE.Group();
  witness: Card; victim: Card;
  cooker = new THREE.Group(); lid = new THREE.Group(); weight: THREE.Mesh; gasketEdge: THREE.Mesh; flames: Motes; valveSteam: Motes; sideSteam: Motes; drops: Motes;
  gauge: Board; hand: Card; ring = new THREE.Group(); ringMesh: THREE.Mesh; ringMat: THREE.MeshLambertMaterial; cracks: THREE.Mesh[] = []; ringChar: Card;
  sparkle: Motes; bottleFizz: Motes; finale: Card;

  constructor() {
    this.court = new Court([drawSpoon, drawTowel, drawLadle, drawBeans], docCare);
    this.root.add(this.court.g, this.stove, this.voidG);
    this.witness = new Card(this.court.g, 0.95, drawGasket, 1.4, COURT_TINT, 0.6);
    this.victim = new Card(this.court.g, 2.0, drawCooker, 1.3, COURT_TINT);
    // ---- stove ----
    const s = this.stove; s.position.set(UX, 0, 0);
    plane(s, 14, 6, lam({ map: rep(tileTex(), 5, 2) }), [0, 3.2, -1.4]);
    box(s, [6, 1.0, 2.6], [0, 0.5, -0.1], lam({ color: "#e9e6e0" }));
    box(s, [2.6, 0.06, 2.0], [0, 1.03, 0], lam({ map: stoveTex() }));
    const metal = new THREE.MeshStandardMaterial({ color: "#c9ced4", metalness: 0.6, roughness: 0.35 });
    this.cooker.position.set(0, 1.06, 0); s.add(this.cooker);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.6, 0.75, 48), metal); pot.position.y = 0.42; pot.castShadow = true; this.cooker.add(pot);
    const hdl = box(this.cooker, [0.6, 0.07, 0.14], [-0.95, 0.72, 0], lam({ color: "#1d1d22" }));
    this.gasketEdge = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.035, 8, 64), lam({ color: "#3a3430" })); this.gasketEdge.rotation.x = Math.PI / 2; this.gasketEdge.position.y = 0.81; this.cooker.add(this.gasketEdge);
    this.lid.position.y = 0.83; this.cooker.add(this.lid);
    const lidM = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.66, 0.12, 48), metal); lidM.castShadow = true; this.lid.add(lidM);
    box(this.lid, [0.6, 0.07, 0.14], [0.95, 0.0, 0], lam({ color: "#1d1d22" }));
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.16, 12), lam({ color: "#7a808a" })); stem.position.y = 0.13; this.lid.add(stem);
    this.weight = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.1, 16), lam({ color: "#3a3a42" })); this.weight.position.y = 0.24; this.lid.add(this.weight);
    void hdl;
    this.flames = new Motes(s, 220, "#4a8cff", 0.05, 2.5, true, 0.9);
    this.valveSteam = new Motes(s, 200, "#ffffff", 0.06, 1.4, true, 0.6);
    this.sideSteam = new Motes(s, 400, "#ffffff", 0.07, 1.4, true, 0.55);
    this.drops = new Motes(s, 40, "#bfe6ff", 0.05, 2, true, 0.9);
    this.gauge = new Board(s, 0.6, 0.6, gaugeTex, false); this.gauge.mesh.position.set(-0.55, 2.6, -1.3);
    this.hand = new Card(s, 0.9, drawHand, 0.6, "#ffffff", 0, false);
    this.sparkle = new Motes(s, 60, "#fff6b0", 0.05, 2.5, true, 1);
    s.add(new THREE.HemisphereLight("#c8d6ff", "#2a2018", 1.0));
    { const sp = new THREE.SpotLight("#fff0d8", 80, 16, 0.6, 0.6, 1.4); sp.position.set(2.5, 6, 4.5); sp.target.position.set(0, 1.3, 0); sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); s.add(sp, sp.target); }
    { const fl = new THREE.PointLight("#5a8cff", 3, 3, 2); fl.position.set(0, 1.1, 0.6); s.add(fl); }
    // ---- giant gasket close-up ----
    const bdR = new THREE.Mesh(new THREE.PlaneGeometry(30, 20), new THREE.MeshBasicMaterial({ map: backdropTex("bdR8", "#3a2a22", "#060404") })); bdR.position.set(0, 2, RING - 6); s.add(bdR);
    this.ring.position.set(0, 1.4, RING); s.add(this.ring);
    this.ringMat = lam({ color: "#2a2a30" });
    this.ringMesh = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.2, 24, 96), this.ringMat); this.ringMesh.castShadow = true; this.ring.add(this.ringMesh);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.3, c = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.03), new THREE.MeshBasicMaterial({ color: "#0a0706" }));
      c.position.set(1.0 * Math.cos(a), 1.0 * Math.sin(a), 0.21); c.rotation.z = a + 0.3 * (i % 3 - 1); c.layers.set(NOINK); this.ring.add(c); this.cracks.push(c);
    }
    this.ringChar = new Card(s, 0.7, drawGasket, 0.8, "#ffffff", 0);
    { const sp = new THREE.SpotLight("#ffe2c0", 50, 10, 0.5, 0.6, 1.4); sp.position.set(1.5, 4, RING + 4); sp.target.position.set(0, 1.4, RING); s.add(sp, sp.target); }
    // ---- void: bottle with cracked cork ----
    const v = this.voidG; v.position.set(VX, 0, 0);
    const bd = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), new THREE.MeshBasicMaterial({ map: backdropTex("bdV8", "#22303a", "#050608") })); bd.position.set(0, 3, -50); v.add(bd);
    box(v, [3, 0.1, 2], [0, 0.05, 0], lam({ color: "#5a4636" }));
    const glass = new THREE.MeshLambertMaterial({ color: "#3f8f5a", transparent: true, opacity: 0.85 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.6, 32), glass); body.position.y = 0.9; body.castShadow = true; v.add(body);
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.42, 0.4, 32), glass); sh.position.y = 1.9; v.add(sh);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.5, 24), glass); neck.position.y = 2.35; v.add(neck);
    const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.3, 24), lam({ color: "#c49a5e" })); cork.position.y = 2.7; v.add(cork);
    const crack = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.32, 0.02), new THREE.MeshBasicMaterial({ color: "#2a1a0a" })); crack.position.set(0.05, 2.7, 0.15); crack.rotation.z = 0.2; v.add(crack);
    this.bottleFizz = new Motes(v, 260, "#e8fff0", 0.05, 1.6, true, 0.8);
    v.add(new THREE.HemisphereLight("#8a9aaa", "#151018", 1.0));
    { const sp = new THREE.SpotLight("#fff4e0", 50, 10, 0.5, 0.6, 1.4); sp.position.set(1.5, 5, 3); sp.target.position.set(0, 1.5, 0); sp.castShadow = true; v.add(sp, sp.target); }
    this.finale = new Card(v, 1.1, drawGasket, 1.4, "#ffffff", 0); (this.finale.mesh.material as THREE.MeshBasicMaterial).color.setScalar(1.15);
    { const sp = new THREE.SpotLight("#cfdcff", 30, 8, 0.3, 0.8, 1.5); sp.position.set(0, 4, -38); sp.target.position.set(0, 0.6, -40); v.add(sp, sp.target); }
  }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const s = shotAt(f), k = camAt(f, s), kick = kickAt(KICKS, f);
    cam.position.set(k.pos[0], k.pos[1] + kick * 0.02, k.pos[2]);
    cam.up.set(0, 1, 0); cam.lookAt(k.look[0], k.look[1], k.look[2]);
    cam.rotateZ(((k.roll + kick * 2.2) * Math.PI) / 180);
    cam.fov = k.fov; cam.updateProjectionMatrix();
    this.court.g.visible = s.set === "court"; this.stove.visible = s.set === "stove"; this.voidG.visible = s.set === "void";
    scene.background = new THREE.Color(s.set === "court" ? "#0b0d14" : s.set === "stove" ? "#0c0a08" : "#060508");
    scene.fog = s.set === "court" ? new THREE.Fog("#141826", 16, 55) : null;
    const cp = cam.position;
    if (s.set === "court") this.poseCourt(f, s, cp);
    if (s.set === "stove") this.poseStove(f, s, cp.clone().sub(this.stove.position));
    if (s.set === "void") this.poseVoid(f, s, cp.clone().sub(this.voidG.position));
  }

  poseCourt(f: number, s: Shot, cp: THREE.Vector3) {
    const gavel = f < 900 ? Math.max(0, strike(f, K.gavel1)) : Math.max(0, strike(f, K.culpado));
    this.court.pose(f, cp, {
      youExpr: f < K.crime ? "whistle" : f < K.culpado ? "nervous" : "shock", youLook: s.id === "you" ? -0.6 : 0, gavel, reading: s.id === "read" || s.id === "paper",
      juryExpr: (i) => (i % 2 ? "stern" : "neutral"),
    });
    const stamp = s.id === "paper" && f >= K.selo ? Math.round(clamp01((f - K.selo) / 4) * 4) / 4 : 0;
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
  }

  poseStove(f: number, s: Shot, cp: THREE.Vector3) {
    const t = f / 30, id = s.id;
    const sealed = id === "seal" || id === "valve" || id === "new";
    // flames under the pot
    this.flames.pts.visible = id !== "ring";
    this.flames.update((i, r) => { const a = r(1) * Math.PI * 2, rr = 0.45 + 0.08 * r(2), p = (t * 3 + r(3)) % 1; return [rr * Math.cos(a), 1.08 + p * 0.12, rr * Math.sin(a)]; });
    // pressure: rises when sealed, stays low when leaking
    const press = sealed ? (id === "seal" ? smooth((f - K.pressao2 + 10) / 20) * 0.8 : 0.8) : 0.25 + 0.03 * Math.sin(t * 5);
    this.gauge.mesh.visible = id === "seal" || id === "leak" || id === "new";
    this.gauge.show((Math.round(press * 20) / 20).toFixed(2));
    // valve: jiggles and lets out a thin jet only when sealed and up to pressure
    const jig = sealed && press > 0.7;
    this.weight.position.y = 0.24 + (jig ? 0.02 * Math.abs(Math.sin(f * 1.7)) : 0); this.weight.rotation.y = jig ? t * 4 : 0;
    this.valveSteam.pts.visible = jig;
    this.valveSteam.update((i, r) => { const life = 0.8 + 0.4 * r(1), p = (t / life + r(2)) % 1; return [0.05 * Math.sin(t * 3 + i) + p * 0.3 * (r(3) - 0.5), 2.15 + p * 1.2, p * 0.3 * (r(4) - 0.5)]; });
    // leaking gasket: steam jets out of the rim on all sides; gasket edge looks cracked/pale
    const leak = id === "leak" || id === "drip" || id === "burn";
    (this.gasketEdge.material as THREE.MeshLambertMaterial).color.set(id === "new" ? "#1d1d22" : "#6d6660");
    this.sideSteam.pts.visible = leak;
    this.sideSteam.update((i, r) => {
      const life = 0.6 + 0.4 * r(1), p = (t / life + r(2)) % 1, a = id === "burn" ? 0.25 * (r(3) - 0.5) : r(3) * Math.PI * 2;
      const d = 0.65 + p * (1.0 + 0.6 * r(4));
      return [d * Math.cos(a), 1.88 + p * (0.3 + 0.4 * r(5)), d * Math.sin(a) * (id === "burn" ? 1 : 1)];
    });
    this.drops.pts.visible = id === "drip";
    this.drops.update((i, r) => { const p = (t * (0.6 + 0.5 * r(1)) + r(2)) % 1, a = -0.3 + 0.9 * r(3); return [0.63 * Math.cos(a), 1.86 - p * 0.8, 0.63 * Math.sin(a) + 0.02]; });
    // the hand reaching for the handle pulls back when the steam hits it
    const hit = smooth((f - K.queima + 2) / 6);
    this.hand.set([lerp(1.5, 1.1, smooth((f - s.a) / 20)) + hit * 0.35, 1.45, 0.25], cp, { ...S0, scream: hit > 0.3 ? 1 : 0 }, "", id === "burn");
    if (id === "burn") this.hand.mesh.rotation.set(0, Math.atan2(cp.x - this.hand.mesh.position.x, cp.z - this.hand.mesh.position.z), 0);
    // the giant gasket: dries (pale), hardens (shrinks a bit), cracks, deforms
    const dry = smooth((f - K.resseca + 4) / 20), crack = smooth((f - K.racha) / 10), warp = smooth((f - K.perde) / 14);
    this.ringMat.color.set("#2a2a30").lerp(new THREE.Color("#7a726a"), dry);
    this.ringMesh.scale.set(1 + 0.2 * warp, 1 - 0.25 * warp, 1 - 0.1 * smooth((f - K.endurece) / 10));
    this.ring.rotation.set(0.25, 0.3 * Math.sin(t * 0.4), 0.1 * Math.sin(t * 0.3));
    this.cracks.forEach((c, i) => { c.visible = crack > i / 9; c.scale.y = 0.4 + crack; c.position.x = 1.0 * Math.cos((i / 9) * Math.PI * 2 + 0.3) * (1 + 0.2 * warp); c.position.y = 1.0 * Math.sin((i / 9) * Math.PI * 2 + 0.3) * (1 - 0.25 * warp); });
    this.ringChar.set([0.8, -0.15, RING + 0.9], cp, { ...S0, expr: f > K.racha ? "pained" : "nervous", lid: blink(f, 7) }, "", id === "ring");
    this.sparkle.pts.visible = id === "new";
    this.sparkle.update((i, r) => { const p = (t * 0.6 + r(1)) % 1; return [-0.9 + 1.8 * r(2), 1.7 + 0.5 * r(3) + p * 0.2, -0.6 + 1.4 * r(4)]; });
  }

  poseVoid(f: number, s: Shot, cp: THREE.Vector3) {
    const t = f / 30;
    this.bottleFizz.pts.visible = s.id === "bottle";
    this.bottleFizz.update((i, r) => { const life = 0.5 + 0.4 * r(1), p = (t / life + r(2)) % 1; return [0.08 + p * (0.4 + 0.6 * r(3)), 2.72 + p * (0.3 + 0.5 * r(4)) - p * p * 0.4, 0.15 + p * 0.5 * (r(5) - 0.3)]; });
    const openE = smooth((f - (K.olho - 18)) / 10);
    this.finale.set([0, 0, -40], cp, { ...S0, prop: "new", expr: openE > 0.5 ? "stern" : "neutral", lid: 1 - Math.round(openE * 4) / 4 }, "", s.id === "end");
  }
}

export const EP8: Episode = { total: TOTAL, flashes: FLASHES, words, makeWorld: () => new World() };
