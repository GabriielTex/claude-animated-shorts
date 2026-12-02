// Ep. 6 "A Escova Cansada": a single bristle testifies. Sets: court; "mouth" (x = +300) with the giant teeth + brush (z = 0)
// and the damp bathroom cup (z = -30); void (x = -300) with the month polaroids (0/-4/-8), the bald broom (z = -20) and the finale (z = -40).
import * as THREE from "three";
import { Pen, faceFront, INK, rrect, ellPts, mix } from "../t/toon";
import { ctex, rep } from "../t/paint";
import { NOINK } from "../t/ink";
import WORDS from "../../eps/ep6/words.json";
import {
  Wd, V3, Shot, Cam, C, creep, glideCam, kickAt, CP, COURT_CAMS, Court, Card, Motes, lam, box, plane, glow, backdropTex,
  txt, polaroid, docTex, soundLines, limb, hand, legs, sweat, blink, strike, clamp01, smooth, lerp, S0, CharState, lineStart, lineEnd, COURT_TINT,
} from "./kit";
import type { Episode, EpWorld } from "./Shell";

const words = WORDS as Wd[];
type P2 = [number, number];
const L = (i: number) => lineStart(words, i);
const norm = (x: string) => x.replace(/[^\p{L}\p{N}-]/gu, "").toLowerCase();
const wl = (l: number, w: string, n = 0) => Math.round(words.filter((x) => x.line === l && norm(x.w) === w.toLowerCase())[n].s * 30);
const K = {
  crime: wl(0, "crime"), mesma: wl(0, "mesma"), gavel1: lineEnd(words, 0) + 3, testemunha: wl(1, "testemunha"), cerda: wl(1, "cerda"),
  arrancar: wl(2, "arrancar"), para: wl(2, "para"), sexto: wl(3, "sexto"), decimo: wl(3, "décimo"), entortar: wl(3, "entortar"), espanador: wl(3, "espanador"),
  a4: wl(4, "a"), barulho: wl(4, "barulho"), bacterias: wl(5, "bactérias"), vassoura: wl(6, "vassoura"), voce6: wl(6, "você"),
  tres: wl(7, "três"), culpado: wl(8, "culpado"), pena: wl(8, "pena"), a8: wl(8, "a"), lixo: wl(8, "lixo"), e8: wl(8, "e"), olho: wl(8, "olho"),
};
export const TOTAL = lineEnd(words, 8) + 38;
const S = (id: string, a: number, b: number, set: string): Shot => ({ id, a, b, set });
const SHOTS: Shot[] = [
  S("crane", 0, K.crime, "court"), S("you", K.crime, K.mesma, "court"), S("judge", K.mesma, L(1), "court"),
  S("wide", L(1), K.testemunha, "court"), S("walk", K.testemunha, K.cerda, "court"), S("wit", K.cerda, L(2), "court"),
  S("scrub", L(2), K.para - 3, "mouth"), S("straight", K.para - 3, L(3), "mouth"),
  S("m1", L(3), K.sexto - 3, "void"), S("m2", K.sexto - 3, K.decimo - 3, "void"), S("m3", K.decimo - 3, L(4), "void"),
  S("splay", L(4), K.a4 - 3, "mouth"), S("noise", K.a4 - 3, L(5), "mouth"), S("bath", L(5), L(6), "mouth"),
  S("broom", L(6), L(7), "void"), S("read", L(7), K.tres - 4, "court"), S("paper", K.tres - 4, L(8), "court"),
  S("gavel", L(8), K.pena - 2, "court"), S("new", K.pena - 2, K.a8 - 3, "mouth"), S("bin", K.a8 - 3, K.e8 - 3, "court"), S("end", K.e8 - 3, TOTAL, "void"),
];
const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
const FLASHES = [K.gavel1, K.culpado];
const KICKS: [number, number][] = [[K.gavel1, 1], [K.culpado, 1], [K.espanador, 0.6], [K.barulho, 0.5], [K.tres, 0.7]];
const UX = 300, VX = -300, BATH = -30;

const camAt = (f: number, s: Shot): Cam => {
  const cc = COURT_CAMS[({ crane: "crane", you: "you", judge: "judgeLow", wide: "wide", walk: "witnessMid", wit: "witness",
    read: "judgeRead", paper: "paper", gavel: "gavel", bin: "bin" } as Record<string, string>)[s.id] ?? ""];
  if (s.id === "crane" || s.id === "wide") return glideCam(f, s.a, s.b, cc[0], cc[1]);
  if (cc) return creep(f, s, cc[0], cc[1]);
  const u = (a: V3): V3 => [a[0] + UX, a[1], a[2]], v = (a: V3): V3 => [a[0] + VX, a[1], a[2]];
  switch (s.id) {
    case "scrub": return glideCam(f, s.a, s.b, C(u([2.4, 3.8, 5.0]), u([0, 1.0, 0.3]), 42, -3), C(u([1.0, 3.2, 3.7]), u([0, 1.0, 0.3]), 40, -2));
    case "straight": return creep(f, s, C(u([1.0, 2.3, 2.6]), u([0.45, 1.15, 0.8]), 38, 2), C(u([0.9, 2.2, 2.3]), u([0.45, 1.15, 0.8]), 34, 3));
    case "splay": case "noise": case "new": return creep(f, s, C(u([1.4, 3.4, 4.0]), u([0, 0.95, 0.4]), 42, -2), C(u([1.2, 3.2, 3.6]), u([0, 0.95, 0.4]), 40, -3));
    case "bath": return creep(f, s, C(u([0.6, 1.9, BATH + 3.4]), u([0, 1.3, BATH]), 42, 2), C(u([0.5, 1.8, BATH + 2.8]), u([0, 1.3, BATH]), 38, 3));
    case "m1": return creep(f, s, C(v([0, 3.0, 4.2]), v([0, 3.0, 0]), 36, -2), C(v([-0.2, 3.0, 3.6]), v([0, 3.0, 0]), 34, -3));
    case "m2": return creep(f, s, C(v([5.2, 3.0, -0.3]), v([4, 3.0, -4]), 38, 2.5), C(v([4.8, 3.0, -1.0]), v([4, 3.0, -4]), 34, 3.5));
    case "m3": return creep(f, s, C(v([-3.2, 3.0, -4.6]), v([-4, 3.0, -8]), 40, -2), C(v([-3.6, 3.0, -5.7]), v([-4, 3.0, -8]), 30, -4));
    case "broom": return creep(f, s, C(v([0, 1.5, -16.0]), v([0, 0.9, -20]), 42, 0), C(v([0, 1.4, -16.6]), v([0, 0.9, -20]), 38, 2));
    default: return creep(f, s, C(v([0, 0.75, -36.6]), v([0, 0.7, -40]), 34, 0), C(v([0, 0.73, -37.6]), v([0, 0.7, -40]), 28, 0));
  }
};

// ---------------- paint ----------------
/** the witness: one tall bristle; st.arm = how bent it is (0 straight, 1 frayed) */
const drawBristle = (p: Pen, st: CharState) => {
  p.ol = 9;
  const bob = st.walk ? 8 * Math.abs(Math.sin(Math.PI * 2 * st.phase)) : 0, bend = st.arm;
  const col = st.prop === "new" ? "#5fb8ff" : mix("#5fb8ff", "#c9d6de", 0.5);
  legs(p, 300, 860 - bob, 40, st, 115);
  const pts: P2[] = [];
  for (let i = 0; i <= 10; i++) { const y = 860 - bob - i * 75; pts.push([300 + bend * 140 * Math.pow(i / 10, 2), y]); }
  const L2 = pts.map(([x, y]) => [x - 70, y] as P2), R2 = pts.map(([x, y]) => [x + 70, y] as P2).reverse();
  p.poly([...L2, ...R2], col);
  p.poly(ellPts(pts[10][0], pts[10][1], 70, 40), mix(col, "#ffffff", 0.3));
  if (bend > 0.5) for (let i = 0; i < 3; i++) p.stroke([pts[10], [pts[10][0] + 60 + i * 40, pts[10][1] - 70 + i * 50]], 22, col);
  const sw = Math.sin(Math.PI * 2 * st.phase) * 30 * st.walk;
  const sh = pts[5];
  if (st.scream > 0.3) { limb(p, [[sh[0] - 70, sh[1]], [sh[0] - 150, sh[1] - 120]]); hand(p, [sh[0] - 150, sh[1] - 120]); limb(p, [[sh[0] + 70, sh[1]], [sh[0] + 150, sh[1] - 120]]); hand(p, [sh[0] + 150, sh[1] - 120]); }
  else { limb(p, [[sh[0] - 70, sh[1]], [sh[0] - 120, sh[1] + 120], [sh[0] - 110 + sw, sh[1] + 220]]); hand(p, [sh[0] - 110 + sw, sh[1] + 220]); limb(p, [[sh[0] + 70, sh[1]], [sh[0] + 120, sh[1] + 120], [sh[0] + 110 - sw, sh[1] + 220]]); hand(p, [sh[0] + 110 - sw, sh[1] + 220]); }
  faceFront(p, pts[7][0], pts[7][1], 120, st.expr, st.facing ?? 0, st.look, st.lid, false, col);
  if (st.prop === "new") for (const [x, y] of [[150, 180], [470, 220], [480, 520]] as P2[]) { p.stroke([[x - 18, y], [x + 18, y]], 7, "#fff6b0"); p.stroke([[x, y - 18], [x, y + 18]], 7, "#fff6b0"); }
};
/** the victim: a molar with plaque */
const drawTooth = (p: Pen, st: CharState) => {
  p.ol = 10;
  const bob = st.walk ? 10 * Math.abs(Math.sin(Math.PI * 2 * st.phase)) : 0;
  legs(p, 300, 830 - bob, 80, st, 145);
  const y0 = 260 - bob;
  p.poly([[110, y0 + 120], [150, y0], [250, y0 + 40], [350, y0 + 40], [450, y0], [490, y0 + 120], [470, y0 + 470], [400, y0 + 590], [340, y0 + 460], [260, y0 + 460], [200, y0 + 590], [130, y0 + 470]], "#f3efe2");
  for (const [x, y, r] of [[150, 300, 40], [450, 340, 50], [200, 520, 34], [420, 560, 40]]) p.ell(x, y0 + y - 260 + 40, r, r * 0.8, "#e5c84a", 5);
  faceFront(p, 300, y0 + 230, 190, st.expr, 0, st.look, st.lid, false, "#f3efe2");
  sweat(p, 90, y0 + 120, 1);
  limb(p, [[120, y0 + 300], [60, y0 + 400], [80, y0 + 470]]); hand(p, [80, y0 + 470]);
  limb(p, [[480, y0 + 300], [540, y0 + 400], [520, y0 + 470]]); hand(p, [520, y0 + 470]);
};
/** jury: toothpaste, floss, cup, soap */
const drawPaste = (p: Pen, st: CharState) => {
  p.ol = 9; legs(p, 300, 860, 50, st, 110);
  p.poly([[180, 860], [160, 330], [440, 330], [420, 860]], "#f6f6f6"); p.poly(rrect(170, 500, 430, 650, 10), "#d03a3a", 0);
  p.poly(rrect(240, 240, 360, 330, 14), "#2f6fd0");
  faceFront(p, 300, 440, 130, st.expr, 0, st.look, st.lid, false, "#f6f6f6");
};
const drawFloss = (p: Pen, st: CharState) => {
  p.ol = 9; legs(p, 300, 820, 60, st, 150);
  p.poly(rrect(150, 380, 450, 830, 60), "#7ed1c4"); p.ell(300, 420, 100, 30, "#ffffff");
  p.stroke([[300, 420], [330, 300], [380, 260]], 5, "#ffffff");
  faceFront(p, 300, 600, 150, st.expr, 0, st.look, st.lid, false, "#7ed1c4");
};
const drawCup = (p: Pen, st: CharState) => {
  p.ol = 9; legs(p, 300, 840, 60, st, 130);
  p.poly([[150, 360], [450, 360], [410, 850], [190, 850]], "#f2a541");
  p.stroke([[250, 360], [230, 200]], 22, "#7aa3d8"); p.stroke([[330, 360], [370, 210]], 22, "#d87aa3");
  faceFront(p, 300, 580, 150, st.expr, 0, st.look, st.lid, false, "#f2a541");
};
const drawSoap = (p: Pen, st: CharState) => {
  p.ol = 9; legs(p, 300, 800, 70, st, 170);
  p.poly(rrect(110, 470, 490, 810, 90), "#f5b8d0");
  for (const [x, y, r] of [[160, 440, 40], [230, 410, 30], [420, 430, 46]]) p.ell(x, y, r, r, "rgba(255,255,255,0.7)", 5);
  faceFront(p, 300, 640, 150, st.expr, 0, st.look, st.lid, false, "#f5b8d0");
};
const drawGerm = (p: Pen, st: CharState) => {
  p.ol = 9;
  const col = st.prop === "b" ? "#7bc96f" : "#a3d65c";
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + st.phase; p.stroke([[300 + 170 * Math.cos(a), 500 + 170 * Math.sin(a)], [300 + 220 * Math.cos(a), 500 + 220 * Math.sin(a)]], 12, col); p.dot(300 + 225 * Math.cos(a), 500 + 225 * Math.sin(a), 16, col); }
  p.ell(300, 500, 180, 170, col);
  faceFront(p, 300, 500, 200, "grin", 0, st.look, st.lid, false, col);
};
/** bald broom sweeping */
const drawBroom = (p: Pen, st: CharState) => {
  p.ol = 9;
  p.rot = [st.arm, 300, 600];
  p.stroke([[300, 40], [300, 620]], 34, "#b07a46");
  p.poly([[200, 600], [400, 600], [430, 700], [170, 700]], "#d64545");
  for (let i = 0; i < 9; i++) { const x = 180 + i * 30, lenB = [120, 40, 70, 20, 90, 30, 60, 25, 110][i]; p.stroke([[x, 700], [x + (i - 4) * 4, 700 + lenB]], 12, "#d9b45a"); }
  faceFront(p, 300, 650, 90, st.expr, 0, st.look, st.lid, false, "#d64545");
  p.rot = null;
  sweat(p, 470, 360, 1.2);
};
const brushPolaroid = (k: number) => polaroid("ep6memo" + k, ["MÊS 3", "MÊS 6", "MÊS 12"][k], (p, g) => {
  const gr = g.createLinearGradient(0, 50, 0, 870); gr.addColorStop(0, "#3e5a70"); gr.addColorStop(1, "#1e2a34"); g.fillStyle = gr; g.fillRect(50, 50, 800, 820);
  p.poly(rrect(120, 640, 780, 720, 30), "#2f6fd0"); // brush head
  const splay = [0.2, 0.55, 1][k];
  for (let i = 0; i < 9; i++) {
    const x = 170 + i * 70, dx = (i - 4) * 28 * splay + (i % 2 ? 10 : -10) * splay, h = 330 - splay * 70 * (i % 3 === 1 ? 1 : 0.4);
    p.band([[x, 640], [x + dx * 0.5, 640 - h * 0.6], [x + dx, 640 - h]], i % 2 ? "#e9f4ff" : "#9fd2ff", 34, 5);
  }
  if (k === 2) faceFront(p, 450, 300, 150, "dazed", 0, 0, 0, false, "#e9f4ff");
});
const docDent = (key: string) => docTex("ep6doc", ["RECOMENDAÇÃO", "ODONTOLÓGICA"], "Escova de dentes", ["Trocar a escova", "a cada 3 meses,", "ou antes, se as", "cerdas abrirem."], "A CADA 3 MESES", Number(key));
const tileTex = () => ctex("tile6", 512, 512, (g, r) => {
  g.fillStyle = "#1f2a30"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = `rgb(${110 + r() * 16},${150 + r() * 14},${150 + r() * 14})`; g.fillRect(i * 128 + 3, j * 128 + 3, 122, 122); }
  for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(40,60,30,${0.15 + r() * 0.2})`; g.beginPath(); g.arc(r() * 512, r() * 512, 4 + r() * 14, 0, 7); g.fill(); }
});
const floorTex = () => ctex("floor6", 512, 512, (g, r) => {
  g.fillStyle = "#6b5a46"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(0,0,0,${0.08 + r() * 0.08})`; g.fillRect(0, i * 64, 512, 3); }
});

class World implements EpWorld {
  root = new THREE.Group();
  court: Court; mouth = new THREE.Group(); voidG = new THREE.Group();
  witness: Card; victim: Card;
  brush = new THREE.Group(); tufts: { g: THREE.Group; x: number; y: number }[] = []; bristleMat: THREE.MeshLambertMaterial; plaque: THREE.Mesh[] = [];
  spark: Motes; foam: Motes; tuftChar: Card; noise: Card[] = []; germs: Card[] = []; drips: Motes; memos: THREE.Mesh[] = []; broom: Card; dust: Motes; finale: Card;
  // sound lines over the splayed brush are painted on a small sprite card
  constructor() {
    this.court = new Court([drawPaste, drawFloss, drawCup, drawSoap], docDent);
    this.root.add(this.court.g, this.mouth, this.voidG);
    this.witness = new Card(this.court.g, 1.0, drawBristle, 1.4, COURT_TINT, 0.6);
    this.victim = new Card(this.court.g, 1.9, drawTooth, 1.3, COURT_TINT);
    // ---- mouth set ----
    const m = this.mouth; m.position.set(UX, 0, 0);
    const bd = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.MeshBasicMaterial({ map: backdropTex("bdM6", "#5a2a3a", "#0a0406") })); bd.position.set(0, 3, -6); m.add(bd);
    box(m, [6.5, 0.7, 1.6], [0, 0.35, 0], lam({ color: "#d86a7a" }));
    const enamel = lam({ color: "#f4f0e4" });
    for (let i = 0; i < 5; i++) {
      const t = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.55, 6, 16), enamel); t.scale.set(1, 1, 1.05); t.position.set(-2.1 + i * 1.05, 1.15, 0); t.castShadow = t.receiveShadow = true; m.add(t);
    }
    for (let gI = 0; gI < 4; gI++) for (let j = 0; j < 3; j++) {
      const pl = new THREE.Mesh(new THREE.SphereGeometry(0.11 + 0.03 * j, 12, 10), lam({ color: "#e2c441", emissive: "#3a2c00" }));
      pl.position.set(-1.575 + gI * 1.05 + (j - 1) * 0.06, 0.78 + j * 0.16, 0.36 - j * 0.05); m.add(pl); this.plaque.push(pl);
    }
    this.brush.position.set(0, 1.05, 1.5); m.add(this.brush);
    box(this.brush, [2.2, 0.5, 0.22], [0, 0, 0.12], lam({ color: "#2f6fd0" }));
    box(this.brush, [3.4, 0.3, 0.16], [2.7, -0.08, 0.16], lam({ color: "#2f6fd0" }));
    this.bristleMat = lam({ color: "#d9ecff" });
    const bg = new THREE.CylinderGeometry(0.05, 0.05, 0.62, 8); bg.rotateX(Math.PI / 2); bg.translate(0, 0, -0.31);
    for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) {
      const g = new THREE.Group(); const x = -0.96 + i * 0.24, y = j ? 0.12 : -0.12; g.position.set(x, y, 0);
      const c = new THREE.Mesh(bg, j ? this.bristleMat : lam({ color: "#8fc7ff" })); c.castShadow = true; g.add(c); this.brush.add(g); this.tufts.push({ g, x, y });
    }
    this.tuftChar = new Card(m, 0.5, drawBristle, 0.8, "#ffffff", 0);
    this.spark = new Motes(m, 60, "#fff6b0", 0.05, 2.5, true, 1);
    this.foam = new Motes(m, 200, "#ffffff", 0.05, 1.5, false, 0.9);
    for (let i = 0; i < 3; i++) this.noise.push(new Card(m, 0.45, (p, st) => soundLines(p, 300, 500, 2.2, st.arm), 0.5, "#ffffff", 0, false));
    m.add(new THREE.HemisphereLight("#ffd8e0", "#2a1418", 1.1));
    { const sp = new THREE.SpotLight("#fff2e8", 90, 16, 0.6, 0.6, 1.4); sp.position.set(2.5, 6, 6); sp.target.position.set(0, 1, 0); sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); m.add(sp, sp.target); }
    // ---- bathroom cup ----
    plane(m, 10, 6, lam({ map: rep(tileTex(), 4, 3) }), [0, 3, BATH - 1.2]);
    box(m, [6, 0.9, 2.6], [0, 0.45, BATH], lam({ color: "#e8e4dc" }));
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.34, 0.95, 24, 1, true), lam({ color: "#9ad1c9", side: THREE.DoubleSide })); cup.position.set(0, 1.37, BATH); cup.castShadow = true; m.add(cup);
    const oldB = new THREE.Group(); oldB.position.set(0.05, 1.5, BATH); oldB.rotation.z = -0.2; m.add(oldB);
    box(oldB, [0.12, 1.6, 0.08], [0, 0.4, 0], lam({ color: "#2f6fd0" }));
    box(oldB, [0.16, 0.42, 0.1], [0, 1.3, 0.02], lam({ color: "#2f6fd0" }));
    for (let i = 0; i < 6; i++) { const b = box(oldB, [0.04, 0.05, 0.22], [0, 1.14 + i * 0.065, 0.16], lam({ color: "#c9d6de" }), false); b.rotation.y = (i % 2 ? 0.5 : -0.5); }
    for (let i = 0; i < 7; i++) this.germs.push(new Card(m, 0.3, drawGerm, 0.5, "#ffffff", 0));
    this.drips = new Motes(m, 60, "#bfe6ff", 0.04, 1.8, true, 0.8);
    { const sp = new THREE.SpotLight("#e8fff0", 50, 9, 0.6, 0.6, 1.4); sp.position.set(1, 5, BATH + 3); sp.target.position.set(0, 1.3, BATH); sp.castShadow = true; m.add(sp, sp.target); }
    // ---- void ----
    const v = this.voidG; v.position.set(VX, 0, 0);
    const bdV = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), new THREE.MeshBasicMaterial({ map: backdropTex("bdV6", "#22303a", "#050608") })); bdV.position.set(0, 3, -50); v.add(bdV);
    v.add(new THREE.HemisphereLight("#8a9aaa", "#151018", 0.9));
    ([[0, 3, 0], [4, 3, -4], [-4, 3, -8]] as V3[]).forEach((s, k) => {
      const wd = [1.9, 2.3, 2.9][k];
      const pm = new THREE.Mesh(new THREE.PlaneGeometry(wd, (wd * 1100) / 900), lam({ map: brushPolaroid(k) }));
      pm.position.set(...s); pm.rotation.set(0, [0.05, -0.35, 0.3][k], [0.03, -0.04, 0.05][k]); pm.castShadow = true; v.add(pm); this.memos.push(pm);
      const sp = new THREE.SpotLight("#fff4e0", 30, 9, 0.5, 0.6, 1.4); sp.position.set(s[0] + 1, s[1] + 3, s[2] + 3); sp.target.position.set(...s); v.add(sp, sp.target);
    });
    plane(v, 10, 6, lam({ map: rep(floorTex(), 3, 2) }), [0, 0, -20], [-Math.PI / 2, 0, 0]);
    this.broom = new Card(v, 1.8, drawBroom, 1.0, "#ffffff", 0.4);
    this.dust = new Motes(v, 220, "#c9b48a", 0.05, 1.2, false, 0.9);
    { const sp = new THREE.SpotLight("#fff0d8", 50, 10, 0.5, 0.6, 1.4); sp.position.set(1, 5, -17); sp.target.position.set(0, 0, -20); sp.castShadow = true; v.add(sp, sp.target); }
    this.finale = new Card(v, 1.1, drawBristle, 1.4, "#ffffff", 0); (this.finale.mesh.material as THREE.MeshBasicMaterial).color.setScalar(1.15);
    { const sp = new THREE.SpotLight("#cfdcff", 30, 8, 0.3, 0.8, 1.5); sp.position.set(0, 4, -38); sp.target.position.set(0, 0.6, -40); v.add(sp, sp.target); }
  }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const s = shotAt(f), k = camAt(f, s), kick = kickAt(KICKS, f);
    cam.position.set(k.pos[0], k.pos[1] + kick * 0.02, k.pos[2]);
    cam.up.set(0, 1, 0); cam.lookAt(k.look[0], k.look[1], k.look[2]);
    cam.rotateZ(((k.roll + kick * 2.2) * Math.PI) / 180);
    cam.fov = k.fov; cam.updateProjectionMatrix();
    this.court.g.visible = s.set === "court"; this.mouth.visible = s.set === "mouth"; this.voidG.visible = s.set === "void";
    scene.background = new THREE.Color(s.set === "court" ? "#0b0d14" : s.set === "mouth" ? "#0d0508" : "#060508");
    scene.fog = s.set === "court" ? new THREE.Fog("#141826", 16, 55) : null;
    const cp = cam.position;
    if (s.set === "court") this.poseCourt(f, s, cp);
    if (s.set === "mouth") this.poseMouth(f, s, cp.clone().sub(this.mouth.position));
    if (s.set === "void") this.poseVoid(f, s, cp.clone().sub(this.voidG.position));
  }

  poseCourt(f: number, s: Shot, cp: THREE.Vector3) {
    const gavel = f < 900 ? Math.max(0, strike(f, K.gavel1)) : Math.max(0, strike(f, K.culpado));
    this.court.pose(f, cp, {
      youExpr: f < K.crime ? "whistle" : f < K.culpado ? "nervous" : "shock", youLook: s.id === "you" ? -0.6 : 0, gavel, reading: s.id === "read" || s.id === "paper",
      juryExpr: (i) => (i % 2 ? "stern" : "neutral"),
    });
    const stamp = s.id === "paper" && f >= K.tres ? Math.round(clamp01((f - K.tres) / 4) * 4) / 4 : 0;
    this.court.docBoard.show(stamp.toFixed(2));
    let tp: V3 = CP.witness, tst: CharState = { ...S0, expr: "nervous", lid: blink(f, 3), arm: 0.6 };
    if (s.id === "walk") {
      const walkU = clamp01((f - s.a) / 12), jump = clamp01((f - s.a - 13) / 12);
      if (f < s.a + 13) { tp = [lerp(-3.4, -3.95, walkU), 0.3, -7.6]; tst = { ...tst, walk: 1, phase: f / 12 }; }
      else { const x = lerp(-3.95, -4.6, jump), z = lerp(-7.6, -8, jump), y = lerp(0.3, 1.62, jump) + 1.1 * Math.sin(Math.PI * jump); tp = [x, y, z]; tst = { ...tst, expr: jump < 1 ? "shock" : "nervous" }; }
    }
    if (s.id === "wit") tst = { ...tst, look: 0.5, expr: "pained" };
    if (s.id === "bin") {
      const u = clamp01((f - s.a - 2) / 26), j = clamp01((f - K.lixo + 4) / 16);
      tp = [lerp(-4.0, -3.0, u), 0, lerp(-6.0, -6.45, u)]; tst = { ...tst, walk: u < 1 ? 1 : 0, phase: f / 14, expr: "pained" };
      if (j > 0) { tp = [lerp(-3.0, CP.bin[0], j), 1.2 * Math.sin(Math.PI * j) - 0.9 * j, lerp(-6.45, CP.bin[2], j)]; tst = { ...tst, walk: 0, expr: "relief" }; }
    }
    this.witness.set(tp, cp, tst, "", ["crane", "wide", "walk", "wit", "gavel", "bin"].includes(s.id) && !(s.id === "bin" && f > K.lixo + 14));
    this.victim.set(CP.victim, cp, { ...S0, expr: "pained", lid: blink(f, 5) }, "", false);
  }

  poseMouth(f: number, s: Shot, cp: THREE.Vector3) {
    const t = f / 30, id = s.id;
    const splay = id === "splay" || id === "noise" ? 1 : 0;
    const scrubbing = id !== "bath" && id !== "straight";
    this.brush.visible = id !== "bath";
    const amp = id === "straight" ? 0.08 : 0.55;
    this.brush.position.x = amp * Math.sin(t * (id === "straight" ? 3 : 7));
    this.brush.position.z = splay ? 1.45 : 1.22;
    this.bristleMat.color.set(splay ? "#c9d0d6" : id === "new" ? "#e8f6ff" : "#d9ecff");
    for (const { g, x, y } of this.tufts) {
      const wob = splay ? 0.25 * Math.sin(x * 13 + y * 7) : 0;
      g.rotation.y = splay * (x * 0.55 + wob); g.rotation.x = splay * (y > 0 ? -0.6 : 0.6) * (0.6 + 0.4 * Math.abs(Math.sin(x * 9)));
      g.scale.z = splay ? 0.85 : 1;
    }
    // plaque: removed by straight bristles, stays with splayed ones
    let pk = 1;
    if (id === "scrub") pk = 1 - smooth((f - K.arrancar) / 30);
    if (id === "straight") pk = 0;
    if (id === "new") pk = 1 - smooth((f - s.a) / 25);
    this.plaque.forEach((pl, i) => { pl.visible = pk > 0.02; pl.scale.setScalar(Math.max(0.01, pk) * (1 + 0.08 * Math.sin(t * 4 + i))); });
    // close-up of the single straight tuft entering the gap, with the witness face
    this.tuftChar.set([0.52 + this.brush.position.x, 1.05, 0.95], cp, { ...S0, expr: "stern", lid: blink(f, 9), arm: 0, prop: "new" }, "", id === "straight");
    this.spark.pts.visible = id === "new" || id === "straight";
    this.spark.update((i, r) => { const p = (t * 0.6 + r(1)) % 1; return [-2.2 + 4.4 * r(2), 0.9 + 1.2 * r(3) + p * 0.2, 0.55 + 0.1 * r(4)]; });
    this.foam.pts.visible = scrubbing && !splay;
    this.foam.update((i, r) => { const life = 0.6 + 0.4 * r(1), p = (t / life + r(2)) % 1; return [this.brush.position.x - 1.1 + 2.2 * r(3), 0.9 + 0.5 * r(4) + p * 0.3, 0.7 + 0.3 * r(5)]; });
    this.noise.forEach((c, i) => {
      const kk = id === "noise" ? 0.5 + 0.5 * Math.sin(t * 12 + i * 2) : 0;
      c.set([-1.6 + i * 1.6 + this.brush.position.x * 0.5, 1.9 + 0.1 * i, 1.4], cp, { ...S0, arm: kk }, "", id === "noise" && f > K.barulho - 6);
    });
    // bathroom germs multiply "dia após dia"
    const n = id === "bath" ? Math.min(7, 1 + Math.floor((f - s.a) / 14)) : 0;
    this.germs.forEach((g, i) => {
      const a = i * 2.1 + t * 0.6, r = 0.35 + 0.08 * (i % 3), pop = smooth((f - s.a - i * 14) / 6);
      g.set([0.05 + r * Math.cos(a) * 0.9, 1.6 + (i % 4) * 0.22 + 0.04 * Math.sin(t * 3 + i), BATH + 0.25 + 0.2 * Math.sin(a)], cp, { ...S0, prop: i % 2 ? "b" : "", phase: t + i, lid: blink(f, i) }, "", i < n && pop > 0.05);
      g.mesh.scale.setScalar(Math.max(0.01, pop));
    });
    this.drips.pts.visible = id === "bath";
    this.drips.update((i, r) => { const p = (t * (0.5 + r(1)) + r(2)) % 1; return [-0.05 + 0.2 * r(3), 2.6 - p * 1.3, BATH + 0.05 * r(4)]; });
  }

  poseVoid(f: number, s: Shot, cp: THREE.Vector3) {
    const t = f / 30;
    const sw = Math.sin(t * 5);
    this.broom.set([sw * 0.3 - 0.4, 0, -20], cp, { ...S0, expr: f > K.voce6 ? "dazed" : "pained", lid: blink(f, 4), arm: -sw * 0.35 }, "", s.id === "broom");
    this.dust.pts.visible = s.id === "broom";
    this.dust.update((i, r) => { const ph = (t * 0.4 + r(1)) % 1; return [-2.2 + 4.4 * r(2) + 0.1 * Math.sin(t * 2 + i), 0.04 + 0.25 * r(3) * ph, -20.6 + 1.6 * r(4)]; });
    const openE = smooth((f - (K.olho - 18)) / 10);
    this.finale.set([0, 0, -40], cp, { ...S0, prop: "new", arm: 0, expr: openE > 0.5 ? "stern" : "neutral", lid: 1 - Math.round(openE * 4) / 4 }, "", s.id === "end");
  }
}

export const EP6: Episode = { total: TOTAL, flashes: FLASHES, words, makeWorld: () => new World() };
