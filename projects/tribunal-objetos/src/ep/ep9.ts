// Ep. 9 "O Detector Mudo": the battery pulled out of the smoke alarm testifies. Sets: court; "ceiling" (x = +300) with
// the 3D smoke detector on the ceiling (z = 0) and the junk drawer (z = -30); void (x = -300) with the night bedroom
// (z = 0), the doorbell analogy (z = -20) and the finale (z = -40).
import * as THREE from "three";
import { Pen, faceFront, INK, rrect, ellPts } from "../t/toon";
import { ctex, rep } from "../t/paint";
import { NOINK } from "../t/ink";
import WORDS from "../../eps/ep9/words.json";
import {
  Wd, V3, Shot, Cam, C, creep, glideCam, kickAt, CP, COURT_CAMS, Court, Card, Board, Motes, lam, box, plane, glow, backdropTex,
  txt, docTex, soundLines, limb, hand, legs, sweat, blink, strike, clamp01, smooth, lerp, S0, CharState, lineStart, lineEnd, COURT_TINT,
} from "./kit";
import type { Episode, EpWorld } from "./Shell";

const words = WORDS as Wd[];
type P2 = [number, number];
const L = (i: number) => lineStart(words, i);
const norm = (x: string) => x.replace(/[^\p{L}\p{N}-]/gu, "").toLowerCase();
const wl = (l: number, w: string, n = 0) => Math.round(words.filter((x) => x.line === l && norm(x.w) === w.toLowerCase())[n].s * 30);
const K = {
  crime: wl(0, "crime"), apitando: wl(0, "apitando"), gavel1: lineEnd(words, 0) + 3, testemunha: wl(1, "testemunha"), pilha1: wl(1, "pilha"), ha: wl(1, "há"),
  fumaca2: wl(2, "fumaça"), gritar: wl(2, "gritar"), bipe3: wl(3, "bipe"), minuto: wl(3, "minuto"), era: wl(3, "era"), fraca: wl(3, "fraca"),
  tirou: wl(4, "tirou"), e4: wl(4, "e"), mudo: wl(4, "mudo"), dormindo: wl(5, "dormindo"), acorda: wl(5, "acorda"), queimar: wl(5, "queimar"),
  cortar: wl(6, "cortar"), tocou: wl(6, "tocou"), troque: wl(7, "troque"), teste: wl(7, "teste"),
  culpado: wl(8, "culpado"), pena: wl(8, "pena"), e8: wl(8, "e"), olho: wl(8, "olho"),
};
export const TOTAL = lineEnd(words, 8) + 38;
const S = (id: string, a: number, b: number, set: string): Shot => ({ id, a, b, set });
const SHOTS: Shot[] = [
  S("crane", 0, K.crime, "court"), S("you", K.crime, K.crime + 60, "court"), S("judge", K.crime + 60, L(1), "court"),
  S("wide", L(1), K.testemunha, "court"), S("walk", K.testemunha, K.pilha1 + 1, "court"), S("wit", K.pilha1 + 1, K.ha - 3, "court"), S("drawer", K.ha - 3, L(2), "ceiling"),
  S("smoke", L(2), L(3), "ceiling"), S("chirp", L(3), K.era - 3, "ceiling"), S("lowbat", K.era - 3, L(4), "ceiling"),
  S("remove", L(4), K.e4 - 3, "ceiling"), S("mute", K.e4 - 3, L(5), "ceiling"), S("night", L(5), L(6), "void"), S("bell", L(6), L(7), "void"),
  S("read", L(7), K.troque - 4, "court"), S("paper", K.troque - 4, L(8), "court"),
  S("gavel", L(8), K.pena - 2, "court"), S("new", K.pena - 2, K.e8 - 3, "ceiling"), S("end", K.e8 - 3, TOTAL, "void"),
];
const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
const FLASHES = [K.gavel1, K.culpado];
const KICKS: [number, number][] = [[K.gavel1, 1], [K.culpado, 1], [K.gritar, 0.8], [K.tirou, 0.6], [K.acorda, 0.8], [K.tocou, 0.6], [K.troque, 0.7]];
const UX = 300, VX = -300, DRAWER = -30, BELL = -20;

const camAt = (f: number, s: Shot): Cam => {
  const cc = COURT_CAMS[({ crane: "crane", you: "you", judge: "judgeLow", wide: "wide", walk: "witnessMid", wit: "witness",
    read: "judgeRead", paper: "paper", gavel: "gavel" } as Record<string, string>)[s.id] ?? ""];
  if (s.id === "crane" || s.id === "wide") return glideCam(f, s.a, s.b, cc[0], cc[1]);
  if (cc) return creep(f, s, cc[0], cc[1]);
  const u = (a: V3): V3 => [a[0] + UX, a[1], a[2]], v = (a: V3): V3 => [a[0] + VX, a[1], a[2]];
  switch (s.id) {
    case "drawer": return creep(f, s, C(u([0.3, 2.4, DRAWER + 1.9]), u([0, 0.9, DRAWER]), 42, -2), C(u([0.2, 2.2, DRAWER + 1.6]), u([0, 0.9, DRAWER]), 38, -3));
    case "smoke": return glideCam(f, s.a, s.b, C(u([0.6, 0.9, 4.6]), u([0, 2.0, 0]), 46, -2), C(u([0.4, 1.4, 2.8]), u([0, 2.7, 0]), 44, -1));
    case "chirp": case "lowbat": case "new": return creep(f, s, C(u([0.35, 2.05, 1.45]), u([0, 3.0, 0]), 42, 2), C(u([0.3, 2.15, 1.25]), u([0, 3.0, 0]), 38, 3));
    case "remove": case "mute": return creep(f, s, C(u([0.9, 1.3, 2.8]), u([0, 2.3, 0]), 46, -2), C(u([0.8, 1.35, 2.5]), u([0, 2.4, 0]), 44, -3));
    case "night": return glideCam(f, s.a, s.b, C(v([2.6, 2.4, 3.6]), v([0, 1.5, -0.5]), 46, -2), C(v([1.6, 1.9, 2.6]), v([0, 1.4, -0.6]), 42, -2));
    case "bell": return creep(f, s, C(v([0.5, 1.6, BELL + 2.6]), v([0, 1.5, BELL]), 40, 0), C(v([0.4, 1.55, BELL + 2.2]), v([0, 1.5, BELL]), 36, 2));
    default: return creep(f, s, C(v([0, 0.75, -36.6]), v([0, 0.7, -40]), 34, 0), C(v([0, 0.73, -37.6]), v([0, 0.7, -40]), 28, 0));
  }
};

// ---------------- paint ----------------
/** the witness: an AA battery (prop "new" = charged and shiny, else dusty) */
const drawBattery = (p: Pen, st: CharState) => {
  p.ol = 9;
  const bob = st.walk ? 8 * Math.abs(Math.sin(Math.PI * 2 * st.phase)) : 0, nw = st.prop === "new";
  legs(p, 300, 860 - bob, 50, st, 110);
  const top = 200 - bob;
  p.poly(rrect(270, top - 40, 330, top + 10, 10), "#c9ced4");
  p.poly(rrect(170, top, 430, 870 - bob, 40), nw ? "#2a2a30" : "#3a3836");
  p.poly(rrect(170, top, 430, top + 360, 40), nw ? "#e3a21a" : "#b8955a", 0); p.poly(rrect(170, top, 430, 870 - bob, 40), null);
  txt(p.g, "+", 300, top + 70, 70, nw ? "#2a2a30" : "#5a4a2a", "Anton", 400);
  const lvl = nw ? 1 : 0.15;
  p.poly(rrect(205, 700 - bob, 395, 820 - bob, 12), "#1a1a1e"); p.poly(rrect(215, 710 - bob, 215 + 170 * lvl, 810 - bob, 8), nw ? "#5ad06a" : "#d0402a", 0);
  faceFront(p, 300, top + 220, 160, st.expr, st.facing ?? 0, st.look, st.lid, false, nw ? "#e3a21a" : "#b8955a");
  if (!nw) for (let i = 0; i < 14; i++) p.dot(190 + ((i * 47) % 230), top + 30 + ((i * 83) % 600), 5, "rgba(200,190,170,0.7)");
  const sw = Math.sin(Math.PI * 2 * st.phase) * 30 * st.walk;
  limb(p, [[170, 520 - bob], [110, 640], [120 + sw, 730]]); hand(p, [120 + sw, 730]);
  limb(p, [[430, 520 - bob], [490, 640], [480 - sw, 730]]); hand(p, [480 - sw, 730]);
  if (nw) for (const [x, y] of [[90, 140], [510, 180], [520, 560]] as P2[]) { p.stroke([[x - 18, y], [x + 18, y]], 7, "#fff6b0"); p.stroke([[x, y - 18], [x, y + 18]], 7, "#fff6b0"); }
};
/** the victim: the smoke detector, with tape over its mouth */
const drawDetector = (p: Pen, st: CharState) => {
  p.ol = 10;
  const bob = st.walk ? 10 * Math.abs(Math.sin(Math.PI * 2 * st.phase)) : 0;
  legs(p, 300, 820 - bob, 80, st, 150);
  p.poly(ellPts(300, 520 - bob, 260, 230), "#eef0f2"); p.poly(ellPts(300, 520 - bob, 190, 170), "#e2e5e8", 0);
  for (let i = 0; i < 6; i++) p.stroke([[160 + i * 56, 640 - bob], [190 + i * 56, 660 - bob]], 8, "#b8bec6");
  p.dot(470, 400 - bob, 16, "#5a2020");
  faceFront(p, 300, 500 - bob, 200, st.expr, 0, st.look, st.lid, false, "#eef0f2");
  p.rot = [-0.1, 300, 570 - bob]; p.poly(rrect(220, 545 - bob, 380, 600 - bob, 6), "#c9b58e"); p.rot = null;
  limb(p, [[50, 520 - bob], [0, 630], [20, 720]]); hand(p, [20, 720]);
  limb(p, [[550, 520 - bob], [600, 630], [580, 720]]); hand(p, [580, 720]);
};
const drawPillow = (p: Pen, st: CharState) => {
  p.ol = 9; legs(p, 300, 800, 90, st, 170);
  p.poly([[90, 420], [300, 380], [510, 420], [530, 600], [510, 800], [300, 820], [90, 800], [70, 600]], "#e8e2d4");
  faceFront(p, 300, 600, 150, st.expr, 0, st.look, st.lid, false, "#e8e2d4");
};
const drawTorch = (p: Pen, st: CharState) => {
  p.ol = 9; legs(p, 300, 860, 40, st, 110);
  p.poly(rrect(220, 420, 380, 870, 30), "#2f6fd0"); p.poly([[180, 420], [420, 420], [380, 300], [220, 300]], "#d0d4d8");
  faceFront(p, 300, 620, 120, st.expr, 0, st.look, st.lid, false, "#2f6fd0");
};
const drawAlarmClock = (p: Pen, st: CharState) => {
  p.ol = 9; legs(p, 300, 840, 80, st, 130);
  p.ell(180, 330, 60, 50, "#d0402a"); p.ell(420, 330, 60, 50, "#d0402a");
  p.ell(300, 570, 220, 220, "#d0402a"); p.ell(300, 570, 175, 175, "#f6f2e6", 5);
  faceFront(p, 300, 580, 150, st.expr, 0, st.look, st.lid, false, "#f6f2e6");
};
const drawDriver = (p: Pen, st: CharState) => {
  p.ol = 9; legs(p, 300, 860, 40, st, 110);
  p.poly(rrect(220, 500, 380, 870, 50), "#e9c46a"); p.poly(rrect(285, 150, 315, 500, 6), "#b8bec6"); p.poly([[285, 150], [315, 150], [300, 110]], "#b8bec6");
  faceFront(p, 300, 680, 120, st.expr, 0, st.look, st.lid, false, "#e9c46a");
};
const drawSleeper = (p: Pen, st: CharState) => {
  p.ol = 10;
  p.poly([[40, 640], [300, 600], [560, 640], [580, 760], [560, 880], [40, 880], [20, 760]], "#e8e2d4");
  p.ell(300, 640, 150, 165, "#f1c9a5");
  p.poly([[150, 600], [180, 500], [300, 470], [420, 500], [450, 600], [400, 540], [300, 520], [200, 540]], "#2a1d17");
  faceFront(p, 300, 650, 230, st.expr, 0, 0, st.lid, false, "#f1c9a5");
  p.poly([[0, 800], [600, 780], [600, 1000], [0, 1000]], "#4f6aa8");
  if (st.scream <= 0) for (let i = 0; i < 3; i++) txt(p.g, "z", 470 + i * 40, 440 - i * 60, 60 + i * 14, "#cfe0ff", "Anton", 400);
};
const drawScissors = (p: Pen, st: CharState) => {
  p.ol = 9;
  const a = 0.45 * (1 - st.arm);
  p.rot = [-a, 300, 500]; p.poly([[300, 490], [560, 470], [300, 520]], "#c9ced4"); p.ell(170, 560, 60, 45, "#d0402a"); p.stroke([[220, 540], [300, 505]], 22, "#d0402a"); p.rot = null;
  p.rot = [a, 300, 500]; p.poly([[300, 510], [560, 530], [300, 480]], "#c9ced4"); p.ell(170, 440, 60, 45, "#d0402a"); p.stroke([[220, 460], [300, 495]], 22, "#d0402a"); p.rot = null;
  p.dot(300, 500, 12, INK);
};
/** speech bubble with a low-battery glyph */
const bubbleTex = (key: string) => ctex("bub9" + key, 600, 420, (g) => {
  const p = new Pen(g); p.ol = 8;
  p.poly(rrect(30, 30, 570, 330, 60), "#ffffff"); p.poly([[200, 320], [150, 400], [260, 320]], "#ffffff");
  p.poly(rrect(120, 110, 420, 250, 18), "#ffffff"); p.poly(rrect(420, 150, 460, 210, 8), INK);
  p.poly(rrect(135, 125, 135 + (key === "new" ? 270 : 60), 235, 10), key === "new" ? "#5ad06a" : "#d0402a", 0);
  if (key !== "new") txt(g, "!", 500, 200, 120, "#d0402a", "Anton", 400);
}, false);
/** the "mute" sign (crossed sound lines) */
const muteTex = () => ctex("mute9", 500, 500, (g) => {
  const p = new Pen(g); p.ol = 8;
  p.poly([[110, 200], [190, 200], [290, 110], [290, 390], [190, 300], [110, 300]], "#ffffff");
  p.stroke([[340, 180], [440, 320]], 22, "#d0402a"); p.stroke([[440, 180], [340, 320]], 22, "#d0402a");
}, false);
const docMan = (key: string) => docTex("ep9doc", ["DETECTOR DE", "FUMAÇA"], "Manual do fabricante", ["Bipe a cada minuto:", "pilha fraca.", "Troque a pilha e", "teste com frequência."], "TROQUE NA HORA", Number(key));
const plasterTex = () => ctex("ceil9", 512, 512, (g, r) => {
  g.fillStyle = "#d9d4c8"; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 300; k++) { g.fillStyle = `rgba(${r() < .5 ? "255,255,255" : "0,0,0"},${0.02 + r() * 0.03})`; g.beginPath(); g.arc(r() * 512, r() * 512, 4 + r() * 20, 0, 7); g.fill(); }
});

class World implements EpWorld {
  root = new THREE.Group();
  court: Court; ceil = new THREE.Group(); voidG = new THREE.Group();
  witness: Card; victim: Card;
  det = new THREE.Group(); led: THREE.Mesh; alarmLight: THREE.PointLight; shout: Card; smoke: Motes; batt3: THREE.Mesh; cover: THREE.Mesh; bubble: Board; mute: Board; battChar: Card; sparkle: Motes;
  drawerBatt: Card; dust: Motes;
  bedDet: THREE.Mesh; bedLed: THREE.Mesh; bedLight: THREE.PointLight; bedShout: Card; sleeper: Card; bedSmoke: Motes;
  wireA: THREE.Mesh; wireB: THREE.Mesh; scissors: Card; bellShout: Card; finale: Card;

  constructor() {
    this.court = new Court([drawPillow, drawTorch, drawAlarmClock, drawDriver], docMan);
    this.root.add(this.court.g, this.ceil, this.voidG);
    this.witness = new Card(this.court.g, 0.95, drawBattery, 1.4, COURT_TINT, 0.6);
    this.victim = new Card(this.court.g, 1.9, drawDetector, 1.3, COURT_TINT);
    // ---- ceiling ----
    const c = this.ceil; c.position.set(UX, 0, 0);
    plane(c, 14, 10, lam({ map: rep(plasterTex(), 3, 3) }), [0, 3.25, 0], [Math.PI / 2, 0, 0]);
    plane(c, 14, 4, lam({ color: "#8a9bb0" }), [0, 1.6, -1.6]);
    plane(c, 14, 10, lam({ color: "#5a4636" }), [0, 0, 1], [-Math.PI / 2, 0, 0]);
    this.det.position.set(0, 3.13, 0); c.add(this.det);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.36, 0.12, 40), lam({ color: "#eef0f2" })); this.det.add(body);
    const face = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.03, 32), lam({ color: "#e0e3e6" })); face.position.y = -0.07; this.det.add(face);
    this.cover = face;
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; box(this.det, [0.1, 0.02, 0.02], [0.28 * Math.cos(a), -0.06, 0.28 * Math.sin(a)], lam({ color: "#b8bec6" }), false).rotation.y = -a; }
    this.led = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 8), glow("#ff3020", 3)); this.led.position.set(0.12, -0.075, 0.14); this.led.layers.set(NOINK); this.det.add(this.led);
    this.batt3 = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.26, 16), lam({ color: "#3a3836" })); this.batt3.rotation.z = Math.PI / 2; c.add(this.batt3);
    this.alarmLight = new THREE.PointLight("#ff2a1a", 0, 6, 1.5); this.alarmLight.position.set(0, 2.8, 0.3); c.add(this.alarmLight);
    this.shout = new Card(c, 0.9, (p, st) => soundLines(p, 300, 500, 2.2, st.arm, "#ff5a3a"), 0.5, "#ffffff", 0, true);
    this.smoke = new Motes(c, 500, "#9a9aa2", 0.14, 1.0, false, 0.45);
    this.bubble = new Board(c, 0.3, 0.21, bubbleTex, false, true); this.bubble.mesh.position.set(-0.35, 2.75, 0.35);
    this.mute = new Board(c, 0.35, 0.35, () => muteTex(), false, true); this.mute.mesh.position.set(0.5, 2.6, 0.5);
    this.battChar = new Card(c, 0.5, drawBattery, 0.8, "#ffffff", 0);
    this.sparkle = new Motes(c, 50, "#fff6b0", 0.04, 2.5, true, 1);
    c.add(new THREE.HemisphereLight("#d8e0ff", "#2a2018", 1.1));
    { const sp = new THREE.SpotLight("#fff0d8", 60, 12, 0.7, 0.6, 1.4); sp.position.set(1.5, 0.6, 3); sp.target.position.set(0, 3, 0); c.add(sp, sp.target); }
    // drawer
    box(c, [2.2, 0.08, 1.4], [0, 0.6, DRAWER], lam({ color: "#7a5a3a" }));
    box(c, [2.2, 0.5, 0.08], [0, 0.85, DRAWER - 0.66], lam({ color: "#7a5a3a" })); box(c, [2.2, 0.5, 0.08], [0, 0.85, DRAWER + 0.66], lam({ color: "#8a6a4a" }));
    box(c, [0.08, 0.5, 1.4], [-1.06, 0.85, DRAWER], lam({ color: "#7a5a3a" })); box(c, [0.08, 0.5, 1.4], [1.06, 0.85, DRAWER], lam({ color: "#7a5a3a" }));
    const junk: [V3, V3, string][] = [[[0.5, 0.08, 0.3], [-0.6, 0.68, DRAWER - 0.2], "#d0402a"], [[0.2, 0.2, 0.2], [0.6, 0.74, DRAWER + 0.1], "#2f6fd0"], [[0.6, 0.04, 0.4], [0.3, 0.66, DRAWER - 0.35], "#f6f2e6"], [[0.3, 0.12, 0.12], [-0.3, 0.7, DRAWER + 0.35], "#e9c46a"]];
    for (const [sz, ps, col] of junk) box(c, sz, ps, lam({ color: col }));
    this.drawerBatt = new Card(c, 0.42, drawBattery, 0.8, "#ffffff", 0);
    this.dust = new Motes(c, 80, "#d8d0c0", 0.03, 1.4, true, 0.6);
    { const sp = new THREE.SpotLight("#ffe2c0", 40, 8, 0.5, 0.6, 1.4); sp.position.set(0.5, 3.5, DRAWER + 1.5); sp.target.position.set(0, 0.7, DRAWER); c.add(sp, sp.target); }
    // ---- void: night bedroom ----
    const v = this.voidG; v.position.set(VX, 0, 0);
    const bd = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), new THREE.MeshBasicMaterial({ map: backdropTex("bdV9", "#1c2638", "#040508") })); bd.position.set(0, 3, -50); v.add(bd);
    plane(v, 8, 3.4, lam({ color: "#3a4a6a" }), [0, 1.7, -1.8]);
    plane(v, 8, 6, lam({ color: "#d9d4c8" }), [0, 3.4, 0], [Math.PI / 2, 0, 0]);
    plane(v, 8, 6, lam({ color: "#3a2c24" }), [0, 0, 0.5], [-Math.PI / 2, 0, 0]);
    box(v, [2.2, 0.5, 3.0], [0, 0.25, -0.2], lam({ color: "#5a3a24" })); box(v, [2.1, 0.25, 2.9], [0, 0.62, -0.2], lam({ color: "#e9e3d6" }));
    box(v, [2.25, 0.14, 1.7], [0, 0.76, 0.6], lam({ color: "#4f6aa8" })); box(v, [2.2, 1.2, 0.12], [0, 0.9, -1.7], lam({ color: "#5a3a24" }));
    box(v, [1.0, 2.2, 0.08], [2.6, 1.1, -1.75], lam({ color: "#6a4a32" }));
    this.sleeper = new Card(v, 1.05, drawSleeper, 1.0, "#ffffff", 0); this.sleeper.mesh.renderOrder = 2;
    this.bedDet = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.32, 0.1, 32), lam({ color: "#eef0f2" })); this.bedDet.position.set(0.4, 3.34, -0.6); v.add(this.bedDet);
    this.bedLed = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), glow("#ff3020", 3)); this.bedLed.position.set(0.5, 3.28, -0.45); this.bedLed.layers.set(NOINK); v.add(this.bedLed);
    this.bedLight = new THREE.PointLight("#ff2a1a", 0, 8, 1.5); this.bedLight.position.set(0.4, 2.9, 0); v.add(this.bedLight);
    this.bedShout = new Card(v, 0.8, (p, st) => soundLines(p, 300, 500, 2.2, st.arm, "#ff5a3a"), 0.5, "#ffffff", 0, true);
    this.bedSmoke = new Motes(v, 300, "#8a8a92", 0.16, 0.9, false, 0.4);
    v.add(new THREE.HemisphereLight("#5a6a9a", "#101018", 0.8));
    { const moon = new THREE.DirectionalLight("#8aa8ff", 0.8); moon.position.set(-3, 4, 3); v.add(moon); }
    // doorbell
    plane(v, 6, 4, lam({ color: "#c9b58e" }), [0, 1.8, BELL - 0.3]);
    box(v, [0.35, 0.5, 0.1], [-0.8, 1.6, BELL - 0.22], lam({ color: "#eef0f2" })); const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 20), glow("#ffe14d", 1.4)); btn.rotation.x = Math.PI / 2; btn.position.set(-0.8, 1.6, BELL - 0.14); v.add(btn);
    box(v, [0.5, 0.35, 0.15], [0.9, 2.2, BELL - 0.2], lam({ color: "#d8d2c4" }));
    this.wireA = box(v, [0.85, 0.03, 0.03], [-0.2, 1.6, BELL - 0.18], lam({ color: "#d0402a" }), false);
    this.wireB = box(v, [0.85, 0.03, 0.03], [0.5, 1.9, BELL - 0.18], lam({ color: "#d0402a" }), false); this.wireB.rotation.z = 0.7;
    this.scissors = new Card(v, 0.8, drawScissors, 0.6, "#ffffff", 0, true);
    this.bellShout = new Card(v, 0.6, (p, st) => soundLines(p, 300, 500, 2.2, st.arm), 0.5, "#ffffff", 0, true);
    { const sp = new THREE.SpotLight("#fff4e0", 40, 8, 0.5, 0.6, 1.4); sp.position.set(1, 4, BELL + 3); sp.target.position.set(0, 1.6, BELL); v.add(sp, sp.target); }
    this.finale = new Card(v, 1.1, drawBattery, 1.4, "#ffffff", 0); (this.finale.mesh.material as THREE.MeshBasicMaterial).color.setScalar(1.15);
    { const sp = new THREE.SpotLight("#cfdcff", 30, 8, 0.3, 0.8, 1.5); sp.position.set(0, 4, -38); sp.target.position.set(0, 0.6, -40); v.add(sp, sp.target); }
  }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const s = shotAt(f), k = camAt(f, s), kick = kickAt(KICKS, f);
    cam.position.set(k.pos[0], k.pos[1] + kick * 0.02, k.pos[2]);
    cam.up.set(0, 1, 0); cam.lookAt(k.look[0], k.look[1], k.look[2]);
    cam.rotateZ(((k.roll + kick * 2.2) * Math.PI) / 180);
    cam.fov = k.fov; cam.updateProjectionMatrix();
    this.court.g.visible = s.set === "court"; this.ceil.visible = s.set === "ceiling"; this.voidG.visible = s.set === "void";
    scene.background = new THREE.Color(s.set === "court" ? "#0b0d14" : s.set === "ceiling" ? "#0c0a08" : "#060508");
    scene.fog = s.set === "court" ? new THREE.Fog("#141826", 16, 55) : null;
    const cp = cam.position;
    if (s.set === "court") this.poseCourt(f, s, cp);
    if (s.set === "ceiling") this.poseCeil(f, s, cp.clone().sub(this.ceil.position));
    if (s.set === "void") this.poseVoid(f, s, cp.clone().sub(this.voidG.position));
  }

  poseCourt(f: number, s: Shot, cp: THREE.Vector3) {
    const gavel = f < 900 ? Math.max(0, strike(f, K.gavel1)) : Math.max(0, strike(f, K.culpado));
    this.court.pose(f, cp, {
      youExpr: f < K.crime ? "whistle" : f < K.culpado ? "nervous" : "shock", youLook: s.id === "you" ? -0.6 : 0, gavel, reading: s.id === "read" || s.id === "paper",
      juryExpr: (i) => (i % 2 ? "stern" : "neutral"),
    });
    const stamp = s.id === "paper" && f >= K.troque ? Math.round(clamp01((f - K.troque) / 4) * 4) / 4 : 0;
    this.court.docBoard.show(stamp.toFixed(2));
    let tp: V3 = CP.witness, tst: CharState = { ...S0, expr: "dazed", lid: blink(f, 3) };
    if (s.id === "walk") {
      const walkU = clamp01((f - s.a) / 12), jump = clamp01((f - s.a - 13) / 12);
      if (f < s.a + 13) { tp = [lerp(-3.4, -3.95, walkU), 0.3, -7.6]; tst = { ...tst, walk: 1, phase: f / 12 }; }
      else { const x = lerp(-3.95, -4.6, jump), z = lerp(-7.6, -8, jump), y = lerp(0.3, 1.62, jump) + 1.1 * Math.sin(Math.PI * jump); tp = [x, y, z]; tst = { ...tst, expr: jump < 1 ? "shock" : "dazed" }; }
    }
    if (s.id === "wit") tst = { ...tst, look: 0.5, expr: "pained" };
    this.witness.set(tp, cp, tst, "", ["crane", "wide", "walk", "wit", "gavel"].includes(s.id));
    this.victim.set(CP.victim, cp, { ...S0, expr: "pained", lid: blink(f, 5) }, "", false);
  }

  poseCeil(f: number, s: Shot, cp: THREE.Vector3) {
    const t = f / 30, id = s.id;
    const hasBatt = !(id === "mute" || (id === "remove" && f > K.tirou - 6));
    // battery: sits inside; slides out and falls on "tirou"
    const out = id === "remove" ? smooth((f - K.tirou + 8) / 8) : 0, fall = id === "remove" ? clamp01((f - K.tirou) / 14) : 0;
    this.batt3.visible = id === "remove" && out > 0;
    this.batt3.position.set(0.05 + 0.35 * out, 3.04 - 3.0 * fall * fall, 0.05 + 0.2 * fall);
    this.batt3.rotation.set(fall * 4, 0, Math.PI / 2 + fall * 3);
    this.cover.position.y = id === "remove" || id === "mute" ? -0.12 : -0.07; this.cover.rotation.x = id === "remove" || id === "mute" ? 0.6 : 0;
    // smoke rising, alarm screams on "gritar"
    const scream = id === "smoke" ? smooth((f - K.gritar + 14) / 6) : 0;
    this.smoke.pts.visible = id === "smoke" || id === "mute";
    const smokeK = id === "smoke" ? smooth((f - s.a) / 40) : 1;
    this.smoke.update((i, r) => {
      if (r(9) > smokeK) return null;
      const life = 3 + 2 * r(1), p = (t / life + r(2)) % 1, y = 0.4 + p * 2.8;
      return [(r(3) - 0.5) * (0.6 + p * 2.6) + 0.2 * Math.sin(t + i), Math.min(3.15, y), (r(4) - 0.5) * (0.6 + p * 2.2) + 0.3];
    });
    const flash = Math.floor(f / 5) % 2 === 0;
    this.alarmLight.intensity = scream > 0.5 && flash ? 10 : 0;
    this.shout.set([0, 2.35, 0.2], cp, { ...S0, arm: scream > 0.5 ? 0.6 + 0.4 * Math.sin(f * 0.8) : 0 }, "", scream > 0.5);
    // chirps: one short beep on "bipe", another after "minuto"
    const chirpAt = [K.bipe3, K.minuto + 12, K.fraca - 2], chirp = chirpAt.some((c) => f >= c && f < c + 5);
    const ledOn = id === "new" ? Math.floor(f / 20) % 3 === 0 : hasBatt && (chirp || (id === "smoke" && scream > 0.5 && flash));
    (this.led.material as THREE.MeshBasicMaterial).color.set(id === "new" ? "#40ff60" : ledOn ? "#ff3020" : "#3a1410").multiplyScalar(ledOn ? 3 : 1);
    if (id === "chirp" || id === "lowbat") this.shout.set([0, 2.7, 0.3], cp, { ...S0, arm: chirp ? 0.4 : 0 }, "", chirp);
    this.bubble.mesh.visible = id === "lowbat" || id === "new"; this.bubble.show(id === "new" ? "new" : "low");
    this.bubble.mesh.position.set(0.08, 2.62, 0.62); this.bubble.mesh.lookAt(cp.x + UX, cp.y, cp.z);
    this.mute.show("m"); this.mute.mesh.visible = id === "mute" && f > K.mudo - 4; this.mute.mesh.lookAt(cp.x + UX, cp.y, cp.z);
    this.battChar.set([0.6, 2.55, 0.3], cp, { ...S0, prop: "new", expr: "smile", lid: blink(f, 5) }, "", id === "new");
    this.sparkle.pts.visible = id === "new";
    this.sparkle.update((i, r) => { const p = (t * 0.6 + r(1)) % 1; return [-0.5 + r(2), 2.8 + 0.3 * r(3) - p * 0.2, -0.3 + 0.8 * r(4)]; });
    // drawer battery, dusty
    this.drawerBatt.set([0.05, 0.62, DRAWER + 0.1], cp, { ...S0, expr: "dazed", lid: blink(f, 9) }, "", id === "drawer");
    this.dust.pts.visible = id === "drawer";
    this.dust.update((i, r) => [(r(1) - 0.5) * 1.8, 0.7 + 1.4 * ((t * 0.05 + r(2)) % 1), DRAWER + (r(3) - 0.5) * 1.2]);
  }

  poseVoid(f: number, s: Shot, cp: THREE.Vector3) {
    const t = f / 30;
    // night: smoke under the door, then the alarm wakes the sleeper
    const alarm = smooth((f - K.acorda + 10) / 4), flash = Math.floor(f / 5) % 2 === 0;
    this.bedLight.intensity = s.id === "night" && alarm > 0.5 && flash ? 14 : 0;
    (this.bedLed.material as THREE.MeshBasicMaterial).color.set(alarm > 0.5 && flash ? "#ff3020" : "#3a1410").multiplyScalar(alarm > 0.5 && flash ? 3 : 1);
    this.bedShout.set([0.4, 2.4, -0.4], cp, { ...S0, arm: alarm > 0.5 ? 0.6 + 0.4 * Math.sin(f * 0.8) : 0 }, "", s.id === "night" && alarm > 0.5);
    const awake = smooth((f - K.acorda) / 6);
    this.sleeper.set([0, 0.6, -0.9], cp, { ...S0, expr: awake > 0.5 ? "shock" : "neutral", lid: awake > 0.5 ? 0 : 1, scream: awake > 0.5 ? 1 : 0 }, "", s.id === "night");
    this.bedSmoke.pts.visible = s.id === "night";
    this.bedSmoke.update((i, r) => { const life = 3 + 2 * r(1), p = (t / life + r(2)) % 1; return [2.6 - p * (1 + 2.5 * r(3)), 0.05 + p * p * 2.8 * r(4), -1.6 + p * (0.5 + 2 * r(5))]; });
    // doorbell: rings, scissors cut the wire on "tocou"
    const cut = smooth((f - K.tocou + 2) / 4), ring = s.id === "bell" && f < K.tocou - 2 && f > K.cortar - 10;
    this.bellShout.set([0.9, 2.0, BELL - 0.05], cp, { ...S0, arm: ring ? 0.5 + 0.5 * Math.sin(f) : 0 }, "", ring);
    this.scissors.set([0.15, 1.42 + 0.0, BELL + 0.1], cp, { ...S0, arm: cut }, "", s.id === "bell" && f > K.cortar - 6);
    this.wireA.position.x = -0.2 - 0.08 * cut; this.wireB.position.x = 0.5 + 0.08 * cut; this.wireB.rotation.z = 0.7 + 0.3 * cut;
    const openE = smooth((f - (K.olho - 18)) / 10);
    this.finale.set([0, 0, -40], cp, { ...S0, prop: "new", expr: openE > 0.5 ? "stern" : "neutral", lid: 1 - Math.round(openE * 4) / 4 }, "", s.id === "end");
  }
}

export const EP9: Episode = { total: TOTAL, flashes: FLASHES, words, makeWorld: () => new World() };
