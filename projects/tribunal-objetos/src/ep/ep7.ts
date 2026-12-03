// Ep. 7 "A Porta Aberta": the fridge light testifies. Sets: court; "kitchen" (x = +300) with the 3D fridge, cold air
// spilling out, warm air coming in, the clock, the compressor and the bill; void (x = -300) with the open window + AC
// analogy (z = 0) and the finale (z = -40).
import * as THREE from "three";
import { Pen, faceFront, INK, rrect, ellPts, mix } from "../t/toon";
import { ctex, rep } from "../t/paint";
import { NOINK } from "../t/ink";
import WORDS from "../../eps/ep7/words.json";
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
  crime: wl(0, "crime"), decide: wl(0, "decide"), gavel1: lineEnd(words, 0) + 3, testemunha: wl(1, "testemunha"), ela1: wl(1, "ela"),
  e2: wl(2, "e"), dez: wl(3, "dez"), vinte: wl(3, "vinte"), minuto: wl(3, "minuto"), fecha: wl(4, "fecha"), trabalhar: wl(4, "trabalhar"),
  mais5: wl(5, "mais"), conta: wl(5, "conta"), organize: wl(7, "organize"), so7: wl(7, "só"),
  culpado: wl(8, "culpado"), pena: wl(8, "pena"), e8: wl(8, "e"), olho: wl(8, "olho"),
};
export const TOTAL = lineEnd(words, 8) + 38;
const S = (id: string, a: number, b: number, set: string): Shot => ({ id, a, b, set });
const SHOTS: Shot[] = [
  S("crane", 0, K.crime, "court"), S("you", K.crime, K.decide, "court"), S("judge", K.decide, L(1), "court"),
  S("wide", L(1), K.testemunha, "court"), S("walk", K.testemunha, K.ela1 - 20, "court"), S("wit", K.ela1 - 20, L(2), "court"),
  S("open", L(2), K.e2 - 3, "kitchen"), S("cold", K.e2 - 3, L(3), "kitchen"),
  S("warm", L(3), K.dez - 3, "kitchen"), S("clock", K.dez - 3, L(4), "kitchen"),
  S("comp", L(4), L(5), "kitchen"), S("repeat", L(5), K.mais5 - 3, "kitchen"), S("bill", K.mais5 - 3, L(6), "kitchen"),
  S("ac", L(6), L(7), "void"), S("read", L(7), K.organize - 4, "court"), S("paper", K.organize - 4, L(8), "court"),
  S("gavel", L(8), K.pena - 2, "court"), S("closed", K.pena - 2, K.e8 - 3, "kitchen"), S("end", K.e8 - 3, TOTAL, "void"),
];
const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
const FLASHES = [K.gavel1, K.culpado];
const KICKS: [number, number][] = [[K.gavel1, 1], [K.culpado, 1], [K.fecha, 0.6], [K.trabalhar, 0.5], [K.so7, 0.7]];
const UX = 300, VX = -300;

const camAt = (f: number, s: Shot): Cam => {
  const cc = COURT_CAMS[({ crane: "crane", you: "you", judge: "judgeLow", wide: "wide", walk: "witnessMid", wit: "witness",
    read: "judgeRead", paper: "paper", gavel: "gavel" } as Record<string, string>)[s.id] ?? ""];
  if (s.id === "crane" || s.id === "wide") return glideCam(f, s.a, s.b, cc[0], cc[1]);
  if (cc) return creep(f, s, cc[0], cc[1]);
  const u = (a: V3): V3 => [a[0] + UX, a[1], a[2]], v = (a: V3): V3 => [a[0] + VX, a[1], a[2]];
  switch (s.id) {
    case "open": return glideCam(f, s.a, s.b, C(u([1.2, 2.0, 6.5]), u([0, 1.6, 0]), 44, -2), C(u([0.9, 1.9, 4.8]), u([0, 1.5, 0]), 42, -1));
    case "cold": return creep(f, s, C(u([1.6, 0.35, 3.4]), u([0.2, 0.3, 0.6]), 44, 2), C(u([1.4, 0.3, 3.0]), u([0.2, 0.3, 0.6]), 42, 3));
    case "warm": return creep(f, s, C(u([1.9, 2.6, 3.3]), u([0, 2.0, 0.2]), 40, -2), C(u([1.6, 2.5, 2.9]), u([0, 2.0, 0.2]), 38, -3));
    case "clock": case "repeat": return creep(f, s, C(u([0.5, 1.9, 5.2]), u([0.3, 1.8, 0]), 46, 0), C(u([0.5, 1.9, 4.6]), u([0.3, 1.8, 0]), 44, 1));
    case "comp": return creep(f, s, C(u([2.6, 1.0, -2.6]), u([0, 0.6, -0.8]), 42, 2), C(u([2.2, 0.9, -2.2]), u([0, 0.6, -0.8]), 38, 3));
    case "bill": return creep(f, s, C(u([-1.6, 1.9, 3.2]), u([-1.6, 1.9, 0.5]), 40, 0), C(u([-1.6, 1.9, 2.8]), u([-1.6, 1.9, 0.5]), 38, 1));
    case "closed": return creep(f, s, C(u([1.0, 1.9, 5.4]), u([0, 1.6, 0]), 42, 0), C(u([0.8, 1.8, 4.8]), u([0, 1.6, 0]), 40, 1));
    case "ac": return creep(f, s, C(v([1.0, 2.4, 5.4]), v([-0.4, 2.4, 0]), 46, -2), C(v([0.7, 2.4, 4.8]), v([-0.4, 2.4, 0]), 44, -3));
    default: return creep(f, s, C(v([0, 0.75, -36.6]), v([0, 0.7, -40]), 34, 0), C(v([0, 0.73, -37.6]), v([0, 0.7, -40]), 28, 0));
  }
};

// ---------------- paint ----------------
/** the witness: the fridge light bulb (st.prop "on" = lit) */
const drawBulb = (p: Pen, st: CharState) => {
  p.ol = 9;
  const bob = st.walk ? 8 * Math.abs(Math.sin(Math.PI * 2 * st.phase)) : 0, on = st.prop !== "off";
  legs(p, 300, 850 - bob, 40, st, 125);
  if (on) for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; p.stroke([[300 + 230 * Math.cos(a), 400 - bob + 230 * Math.sin(a)], [300 + 280 * Math.cos(a), 400 - bob + 280 * Math.sin(a)]], 12, "#ffe680"); }
  p.poly(rrect(220, 640 - bob, 380, 860 - bob, 20), "#a7adb5");
  for (let i = 0; i < 4; i++) p.stroke([[222, 670 + i * 45 - bob], [378, 655 + i * 45 - bob]], 7, "#7a8088");
  p.poly(ellPts(300, 420 - bob, 190, 220), on ? "#fff3b0" : "#d8dde2");
  p.arc(300, 600 - bob, 40, 30, 200, 340, 6, "#c08a2a");
  faceFront(p, 300, 400 - bob, 180, st.expr, st.facing ?? 0, st.look, st.lid, false, on ? "#fff3b0" : "#d8dde2");
  const sw = Math.sin(Math.PI * 2 * st.phase) * 30 * st.walk;
  limb(p, [[130, 480 - bob], [80, 600], [90 + sw, 680]]); hand(p, [90 + sw, 680]);
  if (st.arm > 0.5) { limb(p, [[470, 480 - bob], [540, 360], [560, 260]]); hand(p, [560, 260]); }
  else { limb(p, [[470, 480 - bob], [520, 600], [510 - sw, 680]]); hand(p, [510 - sw, 680]); }
};
/** the victim: the fridge, sweating, frost on its head */
const drawFridge = (p: Pen, st: CharState) => {
  p.ol = 10;
  const bob = st.walk ? 10 * Math.abs(Math.sin(Math.PI * 2 * st.phase)) : 0;
  legs(p, 300, 870 - bob, 90, st, 110);
  p.poly(rrect(130, 80 - bob, 470, 880 - bob, 40), "#eef2f5");
  p.stroke([[130, 330 - bob], [470, 330 - bob]], 8, INK);
  p.poly(rrect(420, 150 - bob, 445, 300 - bob, 10), "#9aa3ad"); p.poly(rrect(420, 380 - bob, 445, 600 - bob, 10), "#9aa3ad");
  for (let i = 0; i < 5; i++) p.stroke([[150 + i * 70, 80 - bob], [170 + i * 70, 110 - bob]], 10, "#bfe6ff");
  faceFront(p, 290, 520 - bob, 210, st.expr, 0, st.look, st.lid, false, "#eef2f5");
  sweat(p, 120, 300 - bob, 1.2); sweat(p, 480, 420 - bob, 1);
  limb(p, [[130, 520 - bob], [70, 640], [90, 740]]); hand(p, [90, 740]);
  limb(p, [[470, 520 - bob], [530, 640], [510, 740]]); hand(p, [510, 740]);
};
const drawMilk = (p: Pen, st: CharState) => {
  p.ol = 9; legs(p, 300, 860, 60, st, 110);
  p.poly([[170, 860], [170, 380], [300, 260], [430, 380], [430, 860]], "#f6f6f6"); p.poly(rrect(170, 560, 430, 700, 4), "#2f6fd0", 0);
  txt(p.g, "LEITE", 300, 640, 56, "#ffffff", "Anton", 400);
  faceFront(p, 300, 470, 130, st.expr, 0, st.look, st.lid, false, "#f6f6f6");
};
const drawEgg = (p: Pen, st: CharState) => {
  p.ol = 9; legs(p, 300, 820, 60, st, 150);
  p.poly(ellPts(300, 560, 170, 240), "#f3e3c3");
  faceFront(p, 300, 560, 160, st.expr, 0, st.look, st.lid, false, "#f3e3c3");
};
const drawJar = (p: Pen, st: CharState) => {
  p.ol = 9; legs(p, 300, 830, 60, st, 140);
  p.poly(rrect(150, 330, 450, 840, 50), "#f2c94c"); p.poly(rrect(170, 260, 430, 340, 14), "#d0402a");
  faceFront(p, 300, 580, 150, st.expr, 0, st.look, st.lid, false, "#f2c94c");
};
const drawLettuce = (p: Pen, st: CharState) => {
  p.ol = 9; legs(p, 300, 820, 70, st, 150);
  for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; p.poly(ellPts(300 + 110 * Math.cos(a), 520 + 110 * Math.sin(a), 120, 100), "#79c25a"); }
  p.poly(ellPts(300, 540, 170, 160), "#a6dc7a");
  faceFront(p, 300, 540, 150, st.expr, 0, st.look, st.lid, false, "#a6dc7a");
};
/** clock board: seconds the door has been open */
const clockTex = (key: string) => ctex("clk7" + key, 600, 600, (g) => {
  const p = new Pen(g); p.ol = 8;
  p.ell(300, 300, 270, 270, "#f6f2e6"); p.ell(300, 300, 240, 240, "#ffffff", 4);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; p.stroke([[300 + 205 * Math.sin(a), 300 - 205 * Math.cos(a)], [300 + 230 * Math.sin(a), 300 - 230 * Math.cos(a)]], 8, INK); }
  const sec = Number(key), a = (sec / 60) * Math.PI * 2;
  if (sec > 0) { g.fillStyle = "rgba(208,64,42,0.35)"; g.beginPath(); g.moveTo(300, 300); g.arc(300, 300, 200, -Math.PI / 2, -Math.PI / 2 + a); g.closePath(); g.fill(); }
  p.stroke([[300, 300], [300 + 190 * Math.sin(a), 300 - 190 * Math.cos(a)]], 10, "#d0402a"); p.dot(300, 300, 18, INK);
  txt(g, sec >= 60 ? "1 min" : `${sec} s`, 300, 420, 80, INK, "Anton", 400);
}, false);
/** the bill: bars growing */
const billTex = (key: string) => ctex("bill7" + key, 600, 900, (g) => {
  const p = new Pen(g); p.ol = 8;
  p.poly(rrect(30, 30, 570, 870, 20), "#f6f2e6");
  txt(g, "CONTA DE LUZ", 300, 120, 56, INK, "Anton", 400);
  const n = Number(key);
  for (let i = 0; i < 4; i++) { const h = 120 + i * 120; const show = i < n; p.poly(rrect(80 + i * 115, 780 - h, 170 + i * 115, 780, 8), show ? (i === 3 ? "#d0402a" : "#e9a23b") : "#e0dbcd", show ? 6 : 0); }
  p.stroke([[60, 790], [540, 790]], 8, INK);
  if (n >= 4) { p.stroke([[120, 330], [470, 170]], 16, "#d0402a"); p.poly([[470, 140], [520, 160], [480, 210]], "#d0402a"); }
}, false);
const docInmetro = (key: string) => docTex("ep7doc", ["ORIENTAÇÃO", "INMETRO"], "Geladeira", ["Organize os", "alimentos e abra", "a porta só", "quando precisar."], "SÓ QUANDO PRECISAR", Number(key));
const tileTex = () => ctex("kitTile", 512, 512, (g, r) => {
  g.fillStyle = "#3a4048"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? `rgb(${210 + r() * 10},${206 + r() * 10},${196 + r() * 8})` : `rgb(${150 + r() * 10},${160 + r() * 10},${170 + r() * 8})`; g.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); }
});
const wallTex = () => ctex("kitWall", 512, 512, (g, r) => {
  g.fillStyle = "#c9b58e"; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 200; k++) { g.fillStyle = `rgba(${r() < .5 ? "255,255,255" : "0,0,0"},${0.02 + r() * 0.03})`; g.beginPath(); g.arc(r() * 512, r() * 512, 8 + r() * 30, 0, 7); g.fill(); }
});

class World implements EpWorld {
  root = new THREE.Group();
  court: Court; kit = new THREE.Group(); voidG = new THREE.Group();
  witness: Card; victim: Card;
  door = new THREE.Group(); inLight: THREE.PointLight; bulb: THREE.Mesh; bulbChar: Card; cold: Motes; warm: Motes; clock: Board; bill: Board;
  compM: THREE.Mesh; compHeat: Motes; frost: THREE.Mesh;
  acAir: Motes; sun: THREE.Mesh; finale: Card;

  constructor() {
    this.court = new Court([drawMilk, drawEgg, drawJar, drawLettuce], docInmetro);
    this.root.add(this.court.g, this.kit, this.voidG);
    this.witness = new Card(this.court.g, 0.95, drawBulb, 1.4, COURT_TINT, 0.6);
    this.victim = new Card(this.court.g, 2.0, drawFridge, 1.3, COURT_TINT);
    // ---- kitchen ----
    const k = this.kit; k.position.set(UX, 0, 0);
    plane(k, 14, 6, lam({ map: rep(wallTex(), 4, 2) }), [0, 3, -1.0]);
    plane(k, 14, 10, lam({ map: rep(tileTex(), 4, 3) }), [0, 0, 2], [-Math.PI / 2, 0, 0]);
    box(k, [3.0, 0.95, 0.7], [-2.6, 0.475, -0.6], lam({ color: "#7a5a3a" })); box(k, [3.1, 0.06, 0.75], [-2.6, 0.98, -0.6], lam({ color: "#d8d2c4" }));
    const white = lam({ color: "#eef2f5" }), inner = lam({ color: "#dfe9f0" });
    // body: open-front shell
    box(k, [1.6, 3.0, 0.08], [0, 1.5, -0.66], white); box(k, [0.08, 3.0, 1.4], [-0.76, 1.5, 0], white); box(k, [0.08, 3.0, 1.4], [0.76, 1.5, 0], white);
    box(k, [1.6, 0.08, 1.4], [0, 2.96, 0], white); box(k, [1.6, 0.2, 1.4], [0, 0.1, 0], white);
    box(k, [1.44, 2.7, 0.02], [0, 1.5, -0.61], inner);
    for (const y of [0.9, 1.6, 2.3]) box(k, [1.44, 0.03, 1.2], [0, y, -0.02], new THREE.MeshLambertMaterial({ color: "#cfe6f5", transparent: true, opacity: 0.7 }), false);
    const items: [V3, V3, string][] = [[[0.3, 0.4, 0.3], [-0.35, 1.08, -0.2], "#f6f6f6"], [[0.25, 0.18, 0.25], [0.2, 1.0, -0.1], "#f2c94c"], [[0.35, 0.3, 0.35], [0.4, 1.76, -0.2], "#79c25a"],
      [[0.2, 0.5, 0.2], [-0.4, 1.86, -0.3], "#d0402a"], [[0.5, 0.15, 0.3], [-0.1, 2.39, -0.2], "#e9a23b"], [[0.2, 0.25, 0.2], [0.45, 0.33, -0.2], "#5a8fd8"]];
    for (const [s, p, c] of items) box(k, s, p, lam({ color: c }));
    this.inLight = new THREE.PointLight("#eaf6ff", 0, 4, 1.5); this.inLight.position.set(0, 2.6, 0.2); k.add(this.inLight);
    this.bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), glow("#fff3b0", 2)); this.bulb.position.set(0.55, 2.75, -0.3); this.bulb.layers.set(NOINK); k.add(this.bulb);
    this.bulbChar = new Card(k, 0.42, drawBulb, 0.8, "#ffffff", 0);
    // door hinged on the left front edge
    this.door.position.set(-0.8, 0, 0.7); k.add(this.door);
    box(this.door, [1.6, 2.95, 0.12], [0.8, 1.5, 0.06], white);
    box(this.door, [0.06, 0.9, 0.08], [1.45, 1.8, 0.16], lam({ color: "#9aa3ad" }));
    for (const y of [0.9, 1.6, 2.2]) box(this.door, [1.3, 0.2, 0.2], [0.8, y, -0.12], inner);
    this.cold = new Motes(k, 500, "#bfe6ff", 0.05, 1.6, true, 0.7);
    this.warm = new Motes(k, 300, "#ffb070", 0.05, 1.8, true, 0.6);
    this.clock = new Board(k, 0.8, 0.8, clockTex, false); this.clock.mesh.position.set(0.75, 2.75, 1.0);
    this.bill = new Board(k, 1.2, 1.8, billTex, false); this.bill.mesh.position.set(-1.6, 1.9, 0.5);
    // back: compressor + coil
    this.compM = box(k, [0.7, 0.45, 0.4], [0, 0.42, -0.95], lam({ color: "#2a2d33" }));
    for (let i = 0; i < 8; i++) box(k, [1.3, 0.03, 0.03], [0, 0.9 + i * 0.22, -0.74], lam({ color: "#1d1f24" }), false);
    this.compHeat = new Motes(k, 160, "#ff7a3a", 0.05, 2.0, true, 0.6);
    this.frost = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.04, 1.2), new THREE.MeshBasicMaterial({ color: "#e8f8ff", transparent: true, opacity: 0, depthWrite: false })); this.frost.position.set(0, 2.88, 0); k.add(this.frost);
    k.add(new THREE.HemisphereLight("#c8d6ff", "#2a2018", 1.0));
    { const sp = new THREE.SpotLight("#fff0d8", 70, 16, 0.6, 0.6, 1.4); sp.position.set(3, 6, 5); sp.target.position.set(0, 1.2, 0); sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); k.add(sp, sp.target); }
    { const bl = new THREE.PointLight("#ffb070", 6, 6, 2); bl.position.set(1.5, 1, -2.2); k.add(bl); }
    // ---- void: open window with AC ----
    const v = this.voidG; v.position.set(VX, 0, 0);
    const bd = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), new THREE.MeshBasicMaterial({ map: backdropTex("bdV7", "#22303a", "#050608") })); bd.position.set(0, 3, -50); v.add(bd);
    plane(v, 8, 5, lam({ color: "#8fa3b8" }), [0, 2.5, -0.2]);
    const frame = lam({ color: "#f0ece2" });
    box(v, [2.4, 0.12, 0.2], [0.6, 2.9, 0], frame); box(v, [2.4, 0.12, 0.2], [0.6, 1.0, 0], frame); box(v, [0.12, 2.0, 0.2], [-0.6, 1.95, 0], frame); box(v, [0.12, 2.0, 0.2], [1.8, 1.95, 0], frame);
    plane(v, 2.3, 1.8, new THREE.MeshBasicMaterial({ color: "#ffd27a" }), [0.6, 1.95, -0.15]).layers.set(NOINK);
    this.sun = new THREE.Mesh(new THREE.CircleGeometry(0.35, 32), glow("#fff0a0", 2)); this.sun.position.set(1.2, 2.4, -0.1); this.sun.layers.set(NOINK); v.add(this.sun);
    const pane = box(v, [1.1, 1.8, 0.04], [2.5, 1.95, 0.4], new THREE.MeshLambertMaterial({ color: "#bfe0ff", transparent: true, opacity: 0.5 }), false); pane.rotation.y = -0.9;
    box(v, [1.6, 0.5, 0.35], [-1.7, 3.3, 0.1], lam({ color: "#eef2f5" })); box(v, [1.4, 0.04, 0.05], [-1.7, 3.1, 0.29], lam({ color: "#2b2f36" }));
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 0.02), glow("#7fd0ff", 2)); led.position.set(-1.1, 3.4, 0.29); led.layers.set(NOINK); v.add(led);
    this.acAir = new Motes(v, 400, "#9fd8ff", 0.05, 1.8, true, 0.8);
    v.add(new THREE.HemisphereLight("#8a9aaa", "#151018", 1.0));
    { const sp = new THREE.SpotLight("#fff4e0", 40, 10, 0.6, 0.6, 1.4); sp.position.set(1, 5, 4); sp.target.position.set(0, 2, 0); v.add(sp, sp.target); }
    this.finale = new Card(v, 1.1, drawBulb, 1.4, "#ffffff", 0); (this.finale.mesh.material as THREE.MeshBasicMaterial).color.setScalar(1.15);
    { const sp = new THREE.SpotLight("#cfdcff", 30, 8, 0.3, 0.8, 1.5); sp.position.set(0, 4, -38); sp.target.position.set(0, 0.6, -40); v.add(sp, sp.target); }
  }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const s = shotAt(f), k = camAt(f, s), kick = kickAt(KICKS, f);
    cam.position.set(k.pos[0], k.pos[1] + kick * 0.02, k.pos[2]);
    cam.up.set(0, 1, 0); cam.lookAt(k.look[0], k.look[1], k.look[2]);
    cam.rotateZ(((k.roll + kick * 2.2) * Math.PI) / 180);
    cam.fov = k.fov; cam.updateProjectionMatrix();
    this.court.g.visible = s.set === "court"; this.kit.visible = s.set === "kitchen"; this.voidG.visible = s.set === "void";
    scene.background = new THREE.Color(s.set === "court" ? "#0b0d14" : s.set === "kitchen" ? "#0c0a08" : "#060508");
    scene.fog = s.set === "court" ? new THREE.Fog("#141826", 16, 55) : null;
    const cp = cam.position;
    if (s.set === "court") this.poseCourt(f, s, cp);
    if (s.set === "kitchen") this.poseKitchen(f, s, cp.clone().sub(this.kit.position));
    if (s.set === "void") this.poseVoid(f, s, cp.clone().sub(this.voidG.position));
  }

  poseCourt(f: number, s: Shot, cp: THREE.Vector3) {
    const gavel = f < 900 ? Math.max(0, strike(f, K.gavel1)) : Math.max(0, strike(f, K.culpado));
    this.court.pose(f, cp, {
      youExpr: f < K.crime ? "whistle" : f < K.culpado ? "nervous" : "shock", youLook: s.id === "you" ? -0.6 : 0, gavel, reading: s.id === "read" || s.id === "paper",
      juryExpr: (i) => (i % 2 ? "stern" : "neutral"),
    });
    const stamp = s.id === "paper" && f >= K.so7 ? Math.round(clamp01((f - K.so7) / 4) * 4) / 4 : 0;
    this.court.docBoard.show(stamp.toFixed(2));
    let tp: V3 = CP.witness, tst: CharState = { ...S0, expr: "stern", lid: blink(f, 3), prop: "on" };
    if (s.id === "walk") {
      const walkU = clamp01((f - s.a) / 12), jump = clamp01((f - s.a - 13) / 12);
      if (f < s.a + 13) { tp = [lerp(-3.4, -3.95, walkU), 0.3, -7.6]; tst = { ...tst, walk: 1, phase: f / 12 }; }
      else { const x = lerp(-3.95, -4.6, jump), z = lerp(-7.6, -8, jump), y = lerp(0.3, 1.62, jump) + 1.1 * Math.sin(Math.PI * jump); tp = [x, y, z]; tst = { ...tst, expr: jump < 1 ? "shock" : "stern" }; }
    }
    if (s.id === "wit") tst = { ...tst, look: 0.5, expr: f < K.ela1 ? "pained" : "stern", arm: f > K.ela1 ? 1 : 0 };
    this.witness.set(tp, cp, tst, "", ["crane", "wide", "walk", "wit", "gavel"].includes(s.id));
    this.victim.set(CP.victim, cp, { ...S0, expr: "pained", lid: blink(f, 5) }, "", false);
  }

  poseKitchen(f: number, s: Shot, cp: THREE.Vector3) {
    const t = f / 30, id = s.id;
    // door angle: open for most shots; slams shut on "fecha"; repeats open/close; closed at the end
    let open = 1;
    if (id === "open") open = smooth((f - s.a - 6) / 18);
    if (id === "comp") open = 1 - smooth((f - K.fecha + 4) / 6);
    if (id === "repeat") open = Math.max(0, Math.sin(((f - s.a) / 30) * Math.PI * 2.2)) > 0.3 ? 1 : 0.0;
    if (id === "bill") open = 0;
    if (id === "closed") open = 0;
    this.door.rotation.y = -open * 1.75;
    const lit = open > 0.05;
    this.inLight.intensity = lit ? 6 * open : 0;
    (this.bulb.material as THREE.MeshBasicMaterial).color.set(lit ? "#fff3b0" : "#555048").multiplyScalar(lit ? 2 : 1);
    this.bulbChar.set([0.45, 2.42, -0.15], cp, { ...S0, expr: id === "warm" || id === "clock" ? "shock" : "stern", lid: blink(f, 9), prop: lit ? "on" : "off" }, "", ["open", "warm", "clock", "repeat"].includes(id) && lit);
    // cold air spills from the shelves down to the floor
    this.cold.pts.visible = lit && ["open", "cold", "warm", "clock", "repeat"].includes(id);
    const flow = id === "open" ? smooth((f - s.a - 10) / 20) : 1;
    this.cold.update((i, r) => {
      if (r(9) > flow) return null;
      const life = 1.4 + r(1), p = (t / life + r(2)) % 1, x0 = -0.6 + 1.2 * r(3), y0 = 0.4 + 2.3 * r(4);
      const z = 0.5 + p * (1.2 + 1.6 * r(5)), y = Math.max(0.03, y0 - p * p * (y0 + 0.3)), x = x0 + (r(6) - 0.5) * p * 2;
      return [x, y, z];
    });
    // warm air drifts in at the top
    this.warm.pts.visible = lit && ["warm", "clock", "repeat"].includes(id);
    this.warm.update((i, r) => { const life = 1.6 + r(1), p = (t / life + r(2)) % 1; return [-0.6 + 1.2 * r(3), 1.9 + 1.0 * r(4) + 0.1 * Math.sin(t * 2 + i), 2.6 - p * 2.8]; });
    // the clock: 10 s, 20 s, 1 min, synced with the words
    this.clock.mesh.visible = id === "clock";
    const sec = f < K.vinte ? 10 : f < K.minuto ? 20 : 60;
    this.clock.show(String(sec));
    // compressor works harder after the door closes
    const work = id === "comp" ? smooth((f - K.fecha) / 10) : id === "repeat" ? 0.6 : 0;
    this.compM.position.x = work * 0.012 * Math.sin(f * 2.3);
    (this.compM.material as THREE.MeshLambertMaterial).emissive.setRGB(0.5 * work, 0.12 * work, 0.02 * work);
    this.compHeat.pts.visible = work > 0.05;
    this.compHeat.update((i, r) => { const life = 1 + r(1), p = (t * (0.6 + work) / life + r(2)) % 1; return [-0.6 + 1.2 * r(3) + 0.05 * Math.sin(t * 4 + i), 0.5 + p * 2.4, -0.9 - 0.3 * r(4)]; });
    // the bill grows with each "mais"
    this.bill.mesh.visible = id === "bill";
    const n = f < K.mais5 + 6 ? 1 : f < K.conta - 4 ? 2 : f < K.conta + 12 ? 3 : 4;
    this.bill.show(String(n));
    (this.frost.material as THREE.MeshBasicMaterial).opacity = id === "closed" ? 0.0 : 0;
  }

  poseVoid(f: number, s: Shot, cp: THREE.Vector3) {
    const t = f / 30;
    this.acAir.pts.visible = s.id === "ac";
    // cold air from the AC flows across and straight out of the open window
    this.acAir.update((i, r) => {
      const life = 1.3 + 0.6 * r(1), p = (t / life + r(2)) % 1;
      const x = -1.7 + p * 4.6, y = 3.05 - 0.9 * p + 0.25 * (r(3) - 0.5), z = 0.35 - p * 0.8 + 0.3 * (r(4) - 0.5);
      return [x, y, z];
    });
    const openE = smooth((f - (K.olho - 18)) / 10);
    this.finale.set([0, 0, -40], cp, { ...S0, prop: "on", expr: openE > 0.5 ? "stern" : "neutral", lid: 1 - Math.round(openE * 4) / 4 }, "", s.id === "end");
  }
}

export const EP7: Episode = { total: TOTAL, flashes: FLASHES, words, makeWorld: () => new World() };
