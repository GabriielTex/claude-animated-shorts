// Ep. 2 "O Filtro Sufocado": the air-conditioner filter testifies. Sets: court, the split unit on a bedroom wall
// ("unit", x = +300) and the dark void with the evidence polaroids, the runner, the bed, the sink and the finale (x = -300).
import * as THREE from "three";
import { Pen, faceFront, INK, Expr, rrect, ellPts, bodyFront, headBlob, Outfit, mix } from "../t/toon";
import { ctex, rep, plaster, woodDesk } from "../t/paint";
import { NOINK } from "../t/ink";
import WORDS from "../../eps/ep2/words.json";
import {
  Wd, V3, Shot, Cam, C, creep, glideCam, mixCam, kickAt, CP, COURT_CAMS, Court, Card, Board, Motes, lam, box, plane, glow, backdropTex,
  txt, polaroid, docTex, soundLines, limb, hand, legs, sweat, blink, strike, clamp01, smooth, lerp, S0, CharState, wordFrame, lineStart, lineEnd, COURT_TINT,
} from "./kit";
import type { Episode, EpWorld } from "./Shell";

const words = WORDS as Wd[];
const wf = (re: string, n = 0, end = false) => wordFrame(words, re, n, end);
type P2 = [number, number];

// ---------------- timeline ----------------
const L = (i: number) => lineStart(words, i);
const K = {
  crime: wf("Crime"), filtro0: wf("filtro"), gavel1: lineEnd(words, 0) + 3, testemunha: wf("Testemunha"), telinha: wf("telinha"),
  fabricantes: wf("fabricantes"), mes1: L(3), terceiro: wf("terceiro"), sexto: wf("sexto"), respirar: wf("respirar"),
  entupido: wf("entupido"), aparelho: wf("aparelho"), gela: wf("gela"), conta: wf("conta"), sobe: wf("sobe"),
  nariz: wf("nariz"), mofo: wf("mofo"), bacteria: wf("bactéria"), esse: wf("esse"), rosto: wf("rosto"),
  culpado: wf("culpado"), pena: wf("Pena"), agua: wf("água"), sabao: wf("sabão"), test2: wf("testemunha", 1), respira: wf("respira", 0),
  ela3: wf("ela", 2), olho: wf("olho"),
};
export const TOTAL = lineEnd(words, 7) + 38;
const S = (id: string, a: number, b: number, set: string): Shot => ({ id, a, b, set });
const SHOTS: Shot[] = [
  S("crane", 0, K.crime, "court"), S("you", K.crime, K.filtro0, "court"), S("judge", K.filtro0, L(1), "court"),
  S("wide", L(1), K.testemunha, "court"), S("walk", K.testemunha, K.telinha, "court"), S("wit", K.telinha, L(2), "court"),
  S("unit", L(2), K.fabricantes - 4, "unit"), S("sign", K.fabricantes - 4, L(3), "unit"),
  S("m1", L(3), K.terceiro - 5, "void"), S("m2", K.terceiro - 5, K.sexto - 5, "void"), S("m3", K.sexto - 5, L(4), "void"),
  S("clog", L(4), K.aparelho - 3, "unit"), S("door", K.aparelho - 3, K.gela - 2, "court"), S("victim", K.gela - 2, K.conta - 12, "court"),
  S("bill", K.conta - 12, L(5), "unit"), S("run", L(5), L(6), "void"), S("mold", L(6), K.esse - 4, "unit"), S("bed", K.esse - 4, L(7), "void"),
  S("gavel", L(7), K.pena - 2, "court"), S("paper", K.pena - 2, K.agua - 6, "court"), S("sink", K.agua - 6, K.test2 - 3, "void"),
  S("wit2", K.test2 - 3, K.ela3 - 4, "court"), S("end", K.ela3 - 4, TOTAL, "void"),
];
const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
const FLASHES = [K.gavel1, K.culpado];
const KICKS: [number, number][] = [[K.gavel1, 1], [K.culpado, 1], [K.pena, 0.8], [K.sobe, 0.6], [K.respirar, 0.5]];

const UX = 300, VX = -300; // set offsets
// void sub-stages (z): polaroids at 0/-4/-8, runner -40, bed -80, sink -120, finale -160
const camAt = (f: number, s: Shot): Cam => {
  const cc = COURT_CAMS[({ crane: "crane", you: "you", judge: "judgeLow", wide: "wide", walk: "witnessMid", wit: "witness", door: "door", victim: "victim",
    gavel: "gavel", paper: "paper", wit2: "witnessX" } as Record<string, string>)[s.id] ?? ""];
  if (s.id === "crane" || s.id === "wide") return glideCam(f, s.a, s.b, cc[0], cc[1]);
  if (cc) return creep(f, s, cc[0], cc[1]);
  const u = (a: V3): V3 => [a[0] + UX, a[1], a[2]], v = (a: V3): V3 => [a[0] + VX, a[1], a[2]];
  switch (s.id) {
    case "unit": return glideCam(f, s.a, s.b, C(u([2.6, 2.2, 5.2]), u([0, 3.0, 0]), 42, -3), C(u([1.2, 2.7, 3.0]), u([0, 3.25, 0.3]), 38, -1));
    case "sign": return glideCam(f, s.a, s.a + 30, C(u([1.2, 2.7, 3.0]), u([0, 3.25, 0.3]), 38, -1), C(u([-1.0, 3.0, 3.6]), u([-2.7, 3.0, 0]), 38, 2));
    case "m1": return creep(f, s, C(v([0, 3.0, 4.2]), v([0, 3.0, 0]), 36, -2), C(v([-0.2, 3.0, 3.6]), v([0, 3.0, 0]), 34, -3));
    case "m2": return creep(f, s, C(v([5.2, 3.0, -0.3]), v([4, 3.0, -4]), 38, 2.5), C(v([4.8, 3.0, -1.0]), v([4, 3.0, -4]), 34, 3.5));
    case "m3": return creep(f, s, C(v([-3.2, 3.0, -4.6]), v([-4, 3.0, -8]), 40, -2), C(v([-3.6, 3.0, -5.7]), v([-4, 3.0, -8]), 30, -4));
    case "clog": return creep(f, s, C(u([1.1, 3.05, 2.3]), u([0.1, 3.15, 0.39]), 38, 3), C(u([0.8, 3.1, 1.8]), u([0.1, 3.15, 0.39]), 34, 4));
    case "bill": return creep(f, s, C(u([0.5, 2.0, 5.8]), u([0.2, 2.2, 1.0]), 40, -2), C(u([0.4, 1.9, 5.2]), u([0.2, 2.0, 1.0]), 38, -3));
    case "mold": return creep(f, s, C(u([-0.4, 3.05, 2.0]), u([-0.6, 3.15, 0.39]), 40, -3), C(u([-0.45, 3.08, 1.5]), u([-0.6, 3.15, 0.39]), 34, -5));
    case "run": return creep(f, s, C(v([1.6, 1.6, -36.4]), v([0, 1.3, -40]), 40, 2), C(v([1.1, 1.5, -37.2]), v([0, 1.35, -40]), 36, 3));
    case "bed": return glideCam(f, s.a, s.b, C(v([2.6, 2.6, -77.0]), v([0, 1.6, -80]), 42, -2), C(v([1.3, 1.45, -77.9]), v([0, 0.95, -80.3]), 36, -3));
    case "sink": return creep(f, s, C(v([0.9, 2.3, -117.6]), v([0, 1.4, -120]), 40, 2), C(v([0.7, 2.1, -118.3]), v([0, 1.35, -120]), 36, 3));
    default: return creep(f, s, C(v([0, 1.25, -156.8]), v([0, 1.2, -160]), 34, 0), C(v([0, 1.22, -157.8]), v([0, 1.2, -160]), 28, 0));
  }
};

// ---------------- paint ----------------
/** a filter panel (frame, fine mesh, dust, hair, mould) in the rect x0..x1, y0..y1 */
const paintFilter = (p: Pen, g: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, dirt: number, hair: number, mold: number, seed = 3) => {
  let s = seed * 977 + 13; const r = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  const outer = rrect(x0, y0, x1, y1, 26), w = x1 - x0, h = y1 - y0;
  p.poly(outer, "#eef1f3");
  const ix0 = x0 + 0.07 * w, iy0 = y0 + 0.1 * h, ix1 = x1 - 0.07 * w, iy1 = y1 - 0.1 * h;
  const inner = rrect(ix0, iy0, ix1, iy1, 10);
  p.clip(inner, () => {
    g.fillStyle = mix("#cfe6f2", "#6d6a63", Math.min(1, dirt * 1.1)); g.fillRect(ix0, iy0, ix1 - ix0, iy1 - iy0);
    g.strokeStyle = `rgba(40,60,80,${0.35 - 0.2 * dirt})`; g.lineWidth = 2;
    for (let x = ix0; x < ix1; x += 9) { g.beginPath(); g.moveTo(x, iy0); g.lineTo(x, iy1); g.stroke(); }
    for (let y = iy0; y < iy1; y += 9) { g.beginPath(); g.moveTo(ix0, y); g.lineTo(ix1, y); g.stroke(); }
    for (let k = 0; k < 260 * dirt; k++) { g.fillStyle = `rgba(${r() < .5 ? "90,84,76" : "150,140,128"},${0.25 + 0.4 * r()})`; g.beginPath(); g.arc(ix0 + r() * (ix1 - ix0), iy0 + r() * (iy1 - iy0), 4 + r() * 22 * dirt, 0, 7); g.fill(); }
    g.lineWidth = 3;
    for (let k = 0; k < 70 * hair; k++) { g.strokeStyle = r() < .5 ? "rgba(230,150,60,0.9)" : "rgba(250,240,225,0.9)"; const x = ix0 + r() * (ix1 - ix0), y = iy0 + r() * (iy1 - iy0); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 30 * (r() - .5), y + 20 * (r() - .5), x + 60 * (r() - .5), y + 40 * (r() - .5)); g.stroke(); }
    for (let k = 0; k < 40 * mold; k++) { const x = ix0 + r() * (ix1 - ix0), y = iy0 + r() * (iy1 - iy0), rr = 8 + r() * 26; g.fillStyle = r() < .6 ? "rgba(60,110,50,0.85)" : "rgba(25,35,25,0.85)"; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); g.fillStyle = "rgba(140,190,90,0.6)"; g.beginPath(); g.arc(x - rr * 0.3, y - rr * 0.3, rr * 0.35, 0, 7); g.fill(); }
  });
  p.poly(inner, null, 6);
  for (const fx of [0.36, 0.64]) p.stroke([[x0 + fx * w, iy0], [x0 + fx * w, iy1]], 10, "#dfe4e8");
  p.poly(outer, null);
  p.poly(rrect(x0 + w / 2 - 40, y0 - 4, x0 + w / 2 + 40, y0 + 22, 8), "#d9dee2", 5); // pull tab
};
const dirtExpr = (dirt: number): Expr => (dirt < 0.25 ? "smile" : dirt < 0.6 ? "nervous" : "pained");

/** the witness: a filter panel walking on stick legs (prop "d,h,m" = dirt, hair, mould) */
const parseD = (st: CharState) => (st.prop ?? "0,0,0").split(",").map(Number);
const drawFilterChar = (p: Pen, st: CharState) => {
  p.ol = 9;
  const [dirt, hair, mold] = parseD(st);
  const bob = st.walk ? 8 * Math.abs(Math.sin(Math.PI * 2 * st.phase)) : 0;
  const breathe = st.arm < 0 ? 1 + 0.04 * Math.sin(st.phase * Math.PI * 2) : 1;
  const top = 420 - bob, bot = 700 - bob, x0 = 300 - 210 * breathe, x1 = 300 + 210 * breathe;
  legs(p, 300, bot - 10, 50, st, 975 - bot - 4);
  // arms
  const sh: P2 = [x0 + 10, top + 170], sh2: P2 = [x1 - 10, top + 170];
  if (st.scream > 0.3) { // hands at the throat / coughing
    const hA: P2 = [300 - 60, bot + 10], hB: P2 = [300 + 60, bot + 10];
    limb(p, [sh, [x0 - 30, top + 250], hA]); limb(p, [sh2, [x1 + 30, top + 250], hB]); hand(p, hA); hand(p, hB);
  } else if (st.arm < 0) { // arms wide open, breathing
    const hA: P2 = [x0 - 90, top - 40], hB: P2 = [x1 + 90, top - 40];
    limb(p, [sh, [x0 - 60, top + 80], hA]); limb(p, [sh2, [x1 + 60, top + 80], hB]); hand(p, hA); hand(p, hB);
  } else {
    const w = Math.sin(Math.PI * 2 * st.phase) * 30 * st.walk;
    const hA: P2 = [x0 - 40 + w, top + 300], hB: P2 = [x1 + 40 - w, top + 300 - st.arm * 220];
    limb(p, [sh, [x0 - 34, top + 240], hA]); limb(p, [sh2, [x1 + 34, top + 240 - st.arm * 120], hB]); hand(p, hA); hand(p, hB);
  }
  paintFilter(p, p.g, x0, top, x1, bot, dirt, hair, mold);
  faceFront(p, 300, top + 120, 190, st.expr, st.facing ?? 0, st.look, st.lid, false, mix("#cfe6f2", "#6d6a63", Math.min(1, dirt * 1.1)));
  if (st.scream > 0) { // cough puffs
    for (let i = 0; i < 3; i++) { const k = (st.scream * 3 + i * 0.33) % 1; p.ell(300 + 140 + 80 * k, top + 170 - 60 * k, 30 + 30 * k, 24 + 24 * k, "#9a958c", 6); }
  }
  if (st.prop && dirt < 0.1) for (const [x, y] of [[x0 + 30, top - 30], [x1 - 20, top - 60], [x1 + 30, top + 40]] as P2[]) { p.stroke([[x - 18, y], [x + 18, y]], 7, "#fff6b0"); p.stroke([[x, y - 18], [x, y + 18]], 7, "#fff6b0"); }
};

/** the victim: the split unit itself, sweating, on stubby legs */
const drawAC = (p: Pen, st: CharState) => {
  p.ol = 10;
  const bob = st.walk ? 10 * Math.abs(Math.sin(Math.PI * 2 * st.phase)) : 0, lean = st.walk ? 0.08 * Math.sin(Math.PI * 2 * st.phase) : 0;
  legs(p, 300, 640 - bob, 70, { ...st, walk: st.walk * 0.7 }, 330);
  p.rot = [lean, 300, 640];
  const y0 = 380 - bob, y1 = 640 - bob;
  p.poly(rrect(40, y0, 560, y1, 50), "#e9edf0");
  p.poly(rrect(60, y1 - 70, 540, y1 - 30, 14), "#2b2f36", 6);
  for (let i = 0; i < 5; i++) p.stroke([[80 + i * 100, y1 - 60], [140 + i * 100, y1 - 40]], 5, "#596069");
  p.poly(rrect(440, y0 + 30, 520, y0 + 60, 8), "#1a2a22", 5); txt(p.g, "29°", 480, y0 + 46, 28, "#ff6a4a", "Montserrat", 800);
  faceFront(p, 300, y0 + 100, 190, st.expr, 0, st.look, st.lid, false, "#e9edf0");
  if (st.prop === "sweat") { sweat(p, 90, y0 + 40, 1.2); sweat(p, 520, y0 + 120, 1); sweat(p, 150, y0 - 20, 0.9); }
  const sw = Math.sin(Math.PI * 2 * st.phase) * 40 * st.walk;
  limb(p, [[50, y0 + 150], [0, y0 + 230], [20 + sw, y0 + 310]]); hand(p, [20 + sw, y0 + 310]);
  limb(p, [[550, y0 + 150], [600, y0 + 230], [580 - sw, y0 + 310]]); hand(p, [580 - sw, y0 + 310]);
  p.rot = null;
};

/** jury: fan, remote, pillow */
const drawFan = (p: Pen, st: CharState) => {
  p.ol = 9; legs(p, 300, 860, 40, st, 110);
  p.stroke([[300, 560], [300, 870]], 26, "#3a3f47"); p.poly(rrect(200, 850, 400, 890, 18), "#3a3f47");
  p.ell(300, 400, 230, 230, "#dfe6ec"); p.ell(300, 400, 200, 200, "#2c3b4a");
  for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2 + 0.4; p.poly(ellPts(300 + 110 * Math.cos(a), 400 + 110 * Math.sin(a), 95, 50, 0, 360, (a * 180) / Math.PI), "#9ec3e6", 6); }
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; p.stroke([[300 + 60 * Math.cos(a), 400 + 60 * Math.sin(a)], [300 + 215 * Math.cos(a), 400 + 215 * Math.sin(a)]], 4, "#cfd6dc"); }
  p.ell(300, 400, 80, 80, "#dfe6ec");
  faceFront(p, 300, 400, 140, st.expr, 0, st.look, st.lid, false, "#dfe6ec");
};
const drawRemote = (p: Pen, st: CharState) => {
  p.ol = 9; legs(p, 300, 860, 36, st, 110);
  p.poly(rrect(210, 180, 390, 870, 60), "#2d3038");
  p.ell(300, 230, 22, 22, "#e0433a", 5);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) p.ell(250 + c * 50, 620 + r * 55, 16, 12, "#7a808a", 4);
  faceFront(p, 300, 400, 150, st.expr, 0, st.look, st.lid, false, "#2d3038");
};
const drawPillow = (p: Pen, st: CharState) => {
  p.ol = 9; legs(p, 300, 760, 60, st, 210);
  p.poly([[60, 420], [300, 380], [540, 420], [560, 600], [540, 780], [300, 800], [60, 780], [40, 600]], "#f1ece0");
  p.stroke([[120, 470], [480, 460]], 4, "#d8cfba");
  faceFront(p, 300, 580, 200, st.expr, 0, st.look, st.lid, false, "#f1ece0");
};

/** a runner jogging with a hand pinching the nose */
const RUNNER: Outfit = { jacket: "#d9493a", pants: "#2c2f3a", boots: "#e8e4dc", hat: "hair", hair: "#2a1d17", skin: "#f1c9a5" };
const drawRunner = (p: Pen, st: CharState) => {
  p.ol = 12;
  bodyFront(p, RUNNER, { mode: "march", phase: st.phase, expr: "pained", blink: st.lid, facing: 0, seed: 4 });
  const H = headBlob(4, 118, 0), HH = 2 * H.b, tall = (1 + 1.1 + 1.4) * HH;
  const bob = 0.025 * tall * Math.cos(2 * Math.PI * 2 * st.phase);
  const hc = 975 - 1.4 * HH + bob - 1.1 * HH - H.b, u = (2 * H.a) / 100;
  limb(p, [[300 + 34 * u, hc + 70 * u], [300 + 30 * u, hc + 40 * u], [300 + 2 * u, hc + 12 * u]], 6 * u, mix(RUNNER.jacket, INK, 0.5));
  p.ell(300 + 2 * u, hc + 10 * u, 9 * u, 7 * u, RUNNER.skin!, 2.4 * u);
  sweat(p, 300 - 52 * u, hc - 20 * u, 1.1); sweat(p, 300 + 56 * u, hc + 4 * u, 0.9);
};
/** the sleeper's head on the pillow (front view), eyes closed */
const drawSleeper = (p: Pen, st: CharState) => {
  p.ol = 10;
  p.poly([[40, 640], [300, 600], [560, 640], [580, 760], [560, 880], [40, 880], [20, 760]], "#e8e2d4");
  p.ell(300, 640, 150, 165, "#f1c9a5");
  p.poly([[150, 600], [180, 500], [300, 470], [420, 500], [450, 600], [400, 540], [300, 520], [200, 540]], "#2a1d17");
  faceFront(p, 300, 650, 230, st.expr, 0, 0, 1, false, "#f1c9a5");
  p.poly([[0, 800], [600, 780], [600, 1000], [0, 1000]], "#4f6aa8");
  if (st.scream > 0) { p.ell(352, 700 + 20 * st.scream, 10, 16, "#9fd7a0", 4); }
};
/** a germ */
const drawGerm = (p: Pen, st: CharState) => {
  p.ol = 9;
  const col = st.prop === "b" ? "#7bc96f" : "#a3d65c";
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + st.phase; p.stroke([[300 + 170 * Math.cos(a), 500 + 170 * Math.sin(a)], [300 + 220 * Math.cos(a), 500 + 220 * Math.sin(a)]], 12, col); p.dot(300 + 225 * Math.cos(a), 500 + 225 * Math.sin(a), 16, col); }
  p.ell(300, 500, 180, 170, col);
  p.ell(240, 420, 30, 24, mix(col, "#ffffff", 0.4), 0);
  faceFront(p, 300, 500, 200, "grin", 0, st.look, st.lid, false, col);
};

const filterKey = (d: number, h: number, m: number) => `${(Math.round(d * 8) / 8).toFixed(3)},${Math.round(h * 4) / 4},${Math.round(m * 6) / 6}`;
/** the filter mesh texture used on the 3D unit / sink / finale (with a face) */
const filterTex = (key: string) => ctex("filt" + key, 900, 380, (g) => {
  const [d, h, m, lid, ex] = key.split(",");
  const p = new Pen(g); p.ol = 7;
  paintFilter(p, g, 20, 20, 880, 360, Number(d), Number(h), Number(m), 5);
  if (ex) faceFront(p, 450, 170, 150, ex as Expr, 0, 0, Number(lid), false, mix("#cfe6f2", "#6d6a63", Math.min(1, Number(d) * 1.1)));
}, false);
const billTex = () => ctex("billLuz", 600, 1000, (g) => {
  g.fillStyle = "#f4f1e8"; g.fillRect(0, 0, 600, 1000);
  for (let x = 0; x < 600; x += 30) { g.fillStyle = "#06060a"; g.beginPath(); g.moveTo(x, 1000); g.lineTo(x + 15, 980); g.lineTo(x + 30, 1000); g.fill(); }
  txt(g, "CONTA DE LUZ", 300, 90, 58, "#222");
  g.strokeStyle = "#555"; g.lineWidth = 4; g.beginPath(); g.moveTo(40, 150); g.lineTo(560, 150); g.stroke();
  txt(g, "CONSUMO (kWh)", 300, 200, 34, "#555", "Montserrat", 700);
  const hs = [120, 150, 190, 250, 330, 420];
  hs.forEach((h, i) => { g.fillStyle = i === 5 ? "#c0281f" : "#5a6470"; g.fillRect(70 + i * 80, 690 - h, 56, h); });
  g.fillStyle = "#333"; g.fillRect(50, 690, 500, 5);
  g.strokeStyle = "#c0281f"; g.lineWidth = 16; g.beginPath(); g.moveTo(80, 600); g.lineTo(500, 260); g.stroke();
  g.fillStyle = "#c0281f"; g.beginPath(); g.moveTo(540, 225); g.lineTo(470, 240); g.lineTo(520, 295); g.fill();
  txt(g, "TOTAL", 50, 800, 60, "#111", "Montserrat", 900, "left"); txt(g, "R$ ↑↑↑", 550, 800, 60, "#b3261e", "Montserrat", 900, "right");
}, false);
const signTex = () => ctex("signFilt", 700, 900, (g) => {
  const p = new Pen(g); p.ol = 8;
  p.poly(rrect(20, 20, 680, 880, 30), "#f6f2e6");
  g.fillStyle = "#c0281f"; g.fillRect(20, 60, 660, 130);
  txt(g, "MANUAL", 350, 125, 80, "#fff", "Anton", 400);
  txt(g, "LAVE O FILTRO", 350, 270, 62, "#222");
  txt(g, "A CADA", 350, 345, 54, "#444", "Montserrat", 800);
  txt(g, "15 A 30 DIAS", 350, 430, 78, "#c0281f", "Anton", 400);
  for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) {
    const x = 80 + c * 80, y = 510 + r * 68; p.poly(rrect(x, y, x + 64, y + 54, 6), "#ffffff", 4);
    if ((r * 7 + c) % 15 === 14) { p.stroke([[x + 10, y + 10], [x + 54, y + 44]], 8, "#c0281f"); p.stroke([[x + 54, y + 10], [x + 10, y + 44]], 8, "#c0281f"); }
  }
}, false);
const wallTex = () => ctex("bedWall", 512, 512, (g, r) => {
  g.fillStyle = "#5d7688"; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 300; k++) { g.fillStyle = `rgba(${r() < .5 ? "255,255,255" : "0,0,0"},${0.02 + r() * 0.03})`; g.beginPath(); g.arc(r() * 512, r() * 512, 8 + r() * 40, 0, 7); g.fill(); }
});
const memo = (k: number) => polaroid("ep2memo" + k, ["MÊS 1", "MÊS 3", "MÊS 6"][k], (p, g, r) => {
  const gr = g.createLinearGradient(0, 50, 0, 870); gr.addColorStop(0, "#4a6378"); gr.addColorStop(1, "#2a3440"); g.fillStyle = gr; g.fillRect(50, 50, 800, 820);
  if (k < 2) {
    p.poly(rrect(150, 150, 750, 380, 40), "#e9edf0"); p.poly(rrect(170, 320, 730, 360, 10), "#2b2f36", 5);
    paintFilter(p, g, 220, 180, 680, 310, k === 0 ? 0.15 : 0.5, k === 1 ? 0.8 : 0, 0, 7 + k);
    for (let i = 0; i < 40; i++) { const x = 150 + r() * 600, y = 400 + r() * 300; g.fillStyle = `rgba(230,220,200,${0.4 + 0.4 * r()})`; g.beginPath(); g.arc(x, y, 3 + r() * 5, 0, 7); g.fill(); }
    p.stroke([[160, 420], [740, 420]], 4, "rgba(255,255,255,0.1)");
    if (k === 1) {
      // a cat shedding under the unit
      const cx = 450, cy = 700;
      p.ell(cx, cy + 40, 170, 100, "#e8933c"); p.ell(cx - 120, cy - 40, 90, 85, "#e8933c");
      p.poly([[cx - 190, cy - 90], [cx - 170, cy - 160], [cx - 140, cy - 110]], "#e8933c"); p.poly([[cx - 100, cy - 110], [cx - 70, cy - 160], [cx - 50, cy - 90]], "#e8933c");
      faceFront(p, cx - 120, cy - 40, 110, "smile_closed", 0, 0, 0, false, "#e8933c");
      p.stroke([[cx + 160, cy + 40], [cx + 240, cy - 60], [cx + 220, cy - 120]], 26, "#e8933c");
      g.lineWidth = 4; for (let i = 0; i < 30; i++) { g.strokeStyle = "rgba(240,160,70,0.9)"; const x = 250 + r() * 400, y = 380 + r() * 260; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 20, y - 10, x + 30 * (r() - .5), y - 30); g.stroke(); }
    }
  } else {
    paintFilter(p, g, 110, 230, 790, 640, 1, 1, 0.2, 9);
    faceFront(p, 450, 400, 210, "shock", 0, 0, 0, false, "#6d6a63");
    for (let i = 0; i < 3; i++) p.ell(640 + i * 60, 220 - i * 50, 34 + i * 12, 28 + i * 10, "#9a958c", 6);
  }
}, );
const docSentence = (key: string) => docTex("ep2doc", ["SENTENÇA"], "Caso: filtro sufocado", ["5 minutos de", "água corrente", "e sabão neutro.", "Secar à sombra."], "CULPADO", Number(key));

// ---------------- world ----------------
class World implements EpWorld {
  root = new THREE.Group();
  court: Court; unit = new THREE.Group(); voidG = new THREE.Group();
  witness: Card; victim: Card;
  filters: Board[] = []; panel = new THREE.Group(); inflow: Motes; outflow: Motes; bill: Board; sign: Board; germs: Card[] = [];
  memos: THREE.Mesh[] = []; runner: Card; tread: THREE.Mesh; sleeper: Card; bedAir: Motes; wallAC = new THREE.Group();
  sinkFilter: Board; water: Motes; bubbles: Motes; finale: Board; stripes: THREE.Mesh[] = [];

  constructor() {
    this.court = new Court([drawFan, drawRemote, drawPillow, drawFan], docSentence);
    this.root.add(this.court.g, this.unit, this.voidG);
    this.witness = new Card(this.court.g, 1.05, drawFilterChar, 1.4, COURT_TINT, 0.6);
    this.victim = new Card(this.court.g, 2.0, drawAC, 1.3, COURT_TINT);
    // ---- unit set ----
    const u = this.unit; u.position.set(UX, 0, 0);
    plane(u, 14, 9, lam({ map: rep(wallTex(), 4, 3) }), [0, 4, -0.02]);
    plane(u, 14, 8, lam({ map: rep(woodDesk(), 3, 3) }), [0, 0, 4], [-Math.PI / 2, 0, 0]);
    const white = lam({ color: "#e6eaee" });
    box(u, [3.3, 1.15, 0.75], [0, 3.05, 0.0], white);
    box(u, [3.1, 0.12, 0.1], [0, 2.52, 0.38], lam({ color: "#2b2f36" }));
    const lv = box(u, [3.0, 0.06, 0.32], [0, 2.47, 0.48], white); lv.rotation.x = 0.5;
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.02), glow("#ff7a4a", 2)); led.position.set(1.3, 2.78, 0.385); led.layers.set(NOINK); u.add(led);
    // front panel (hinged at the top edge, opens upward)
    this.panel.position.set(0, 3.62, 0.4); u.add(this.panel);
    const pm = box(this.panel, [3.3, 0.9, 0.05], [0, -0.45, 0], lam({ color: "#f0f3f5" })); pm.castShadow = true;
    for (let i = 0; i < 2; i++) {
      const b = new Board(u, 1.5, 0.63, filterTex); b.mesh.position.set(-0.78 + i * 1.56, 3.2, 0.39); this.filters.push(b);
    }
    this.inflow = new Motes(u, 420, "#d8d2c4", 0.03, 1.4, false, 0.9);
    this.outflow = new Motes(u, 260, "#9fd8ff", 0.045, 2.2, true, 0.7);
    this.bill = new Board(u, 0.9, 1.5, billTex);
    this.sign = new Board(u, 1.4, 1.8, signTex); this.sign.show("s"); this.sign.mesh.position.set(-2.75, 3.0, 0.03);
    for (let i = 0; i < 5; i++) this.germs.push(new Card(u, 0.38, drawGerm, 0.5, "#ffffff", 0));
    u.add(new THREE.HemisphereLight("#8aa0c0", "#1a1614", 0.7));
    const key = new THREE.SpotLight("#fff2e0", 70, 16, 0.6, 0.6, 1.4); key.position.set(3, 7, 6); key.target.position.set(0, 3, 0); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); u.add(key, key.target);
    const cool = new THREE.PointLight("#7fb8ff", 6, 6, 2); cool.position.set(0, 2.2, 1.4); u.add(cool);
    const win = new THREE.DirectionalLight("#9fb6ff", 0.6); win.position.set(-5, 4, 5); u.add(win);
    // ---- void set ----
    const v = this.voidG; v.position.set(VX, 0, 0);
    const bd = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshBasicMaterial({ map: backdropTex("bdV2", "#22303a", "#050608") })); bd.position.set(0, 3, -14); v.add(bd);
    v.add(new THREE.HemisphereLight("#6a7a8a", "#151018", 0.7));
    ([[0, 3, 0], [4, 3, -4], [-4, 3, -8]] as V3[]).forEach((s, k) => {
      const wd = [1.9, 2.3, 2.9][k];
      const m = new THREE.Mesh(new THREE.PlaneGeometry(wd, (wd * 1100) / 900), lam({ map: memo(k) }));
      m.position.set(...s); m.rotation.set(0, [0.05, -0.35, 0.3][k], [0.03, -0.04, 0.05][k]); m.castShadow = true; v.add(m); this.memos.push(m);
      const sp = new THREE.SpotLight("#ffe2c0", 40, 10, 0.4, 0.6, 1.5); sp.position.set(s[0], s[1] + 3.5, s[2] + 3); sp.target.position.set(...s); v.add(sp, sp.target);
    });
    // runner on a treadmill
    const bdR = new THREE.Mesh(new THREE.PlaneGeometry(30, 20), new THREE.MeshBasicMaterial({ map: backdropTex("bdR", "#3a2a2a", "#070505") })); bdR.position.set(0, 3, -46); v.add(bdR);
    box(v, [1.4, 0.2, 2.4], [0, 0.1, -40], lam({ color: "#2b2d33" }));
    this.tread = box(v, [1.2, 0.04, 2.3], [0, 0.22, -40], lam({ color: "#15161a" }));
    for (let i = 0; i < 8; i++) { const s = box(v, [1.2, 0.045, 0.04], [0, 0.225, -41 + i * 0.3], lam({ color: "#3a3c44" }), false); this.stripes.push(s); }
    box(v, [0.08, 1.3, 0.08], [-0.6, 0.85, -41.0], lam({ color: "#2b2d33" })); box(v, [0.08, 1.3, 0.08], [0.6, 0.85, -41.0], lam({ color: "#2b2d33" }));
    box(v, [1.3, 0.1, 0.25], [0, 1.5, -41.0], lam({ color: "#2b2d33" }));
    this.runner = new Card(v, 1.9, drawRunner, 1.2, "#ffffff", 0.5);
    { const sp = new THREE.SpotLight("#ffd6b0", 60, 10, 0.5, 0.6, 1.4); sp.position.set(1.5, 4.5, -37.5); sp.target.position.set(0, 1, -40); sp.castShadow = true; v.add(sp, sp.target); }
    // bedroom: bed + sleeper + small split unit above
    const bdB = new THREE.Mesh(new THREE.PlaneGeometry(30, 20), new THREE.MeshBasicMaterial({ map: backdropTex("bdB", "#1c2638", "#040508") })); bdB.position.set(0, 3, -84); v.add(bdB);
    plane(v, 6, 5, lam({ map: rep(wallTex(), 2, 2) }), [0, 2.5, -81.3]);
    box(v, [2.2, 0.5, 3.0], [0, 0.25, -79.6], lam({ color: "#5a3a24" }));
    box(v, [2.1, 0.25, 2.9], [0, 0.62, -79.6], lam({ color: "#e9e3d6" }));
    box(v, [2.25, 0.14, 1.7], [0, 0.76, -78.7], lam({ color: "#4f6aa8" }));
    box(v, [2.2, 1.2, 0.12], [0, 0.9, -81.1], lam({ color: "#5a3a24" }));
    this.sleeper = new Card(v, 1.05, drawSleeper, 1.0, "#ffffff", 0); this.sleeper.mesh.renderOrder = 2;
    this.wallAC.position.set(0, 2.45, -81.05); v.add(this.wallAC);
    box(this.wallAC, [1.6, 0.55, 0.36], [0, 0, 0.18], lam({ color: "#e6eaee" }));
    box(this.wallAC, [1.5, 0.06, 0.05], [0, -0.24, 0.37], lam({ color: "#2b2f36" }));
    this.bedAir = new Motes(v, 300, "#9fd89a", 0.035, 2.0, true, 0.8);
    { const sp = new THREE.SpotLight("#a9c0ff", 40, 10, 0.55, 0.7, 1.4); sp.position.set(1.8, 4.2, -77); sp.target.position.set(0, 0.8, -80); sp.castShadow = true; v.add(sp, sp.target); }
    { const nl = new THREE.PointLight("#7fb8ff", 4, 4, 2); nl.position.set(0, 2.0, -80.4); v.add(nl); }
    // sink
    const bdS = new THREE.Mesh(new THREE.PlaneGeometry(30, 20), new THREE.MeshBasicMaterial({ map: backdropTex("bdS", "#1d3038", "#040607") })); bdS.position.set(0, 3, -125); v.add(bdS);
    plane(v, 6, 4, lam({ color: "#d9e2e6" }), [0, 2.0, -121.2]);
    box(v, [3.0, 1.0, 1.4], [0, 0.5, -120.4], lam({ color: "#e9eef0" }));
    box(v, [1.6, 0.06, 1.0], [0, 1.0, -120.3], lam({ color: "#20262b" }), false);
    box(v, [0.1, 0.5, 0.1], [0, 1.25, -120.95], lam({ color: "#b9c2c9" }));
    box(v, [0.08, 0.08, 0.45], [0, 1.48, -120.75], lam({ color: "#b9c2c9" }));
    this.sinkFilter = new Board(v, 1.0, 0.42, filterTex); this.sinkFilter.mesh.position.set(0, 1.18, -120.3); this.sinkFilter.mesh.rotation.set(-1.2, 0, 0.1);
    this.water = new Motes(v, 360, "#bfe6ff", 0.03, 2.0, true, 0.8);
    this.bubbles = new Motes(v, 160, "#ffffff", 0.06, 1.4, false, 0.85);
    { const sp = new THREE.SpotLight("#ffffff", 60, 10, 0.5, 0.6, 1.4); sp.position.set(1, 4.2, -118); sp.target.position.set(0, 1, -120.3); sp.castShadow = true; v.add(sp, sp.target); }
    // finale
    this.finale = new Board(v, 1.6, 0.68, filterTex, false); this.finale.mesh.position.set(0, 1.2, -160);
    { const sp = new THREE.SpotLight("#cfdcff", 30, 8, 0.3, 0.8, 1.5); sp.position.set(0, 4, -158); sp.target.position.set(0, 1.2, -160); v.add(sp, sp.target); }
  }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const s = shotAt(f), k = camAt(f, s), kick = kickAt(KICKS, f);
    cam.position.set(k.pos[0], k.pos[1] + kick * 0.02, k.pos[2]);
    cam.up.set(0, 1, 0); cam.lookAt(k.look[0], k.look[1], k.look[2]);
    cam.rotateZ(((k.roll + kick * 2.2) * Math.PI) / 180);
    cam.fov = k.fov; cam.updateProjectionMatrix();
    this.court.g.visible = s.set === "court"; this.unit.visible = s.set === "unit"; this.voidG.visible = s.set === "void";
    scene.background = new THREE.Color(s.set === "court" ? "#0b0d14" : s.set === "unit" ? "#0a0e14" : "#060508");
    scene.fog = s.set === "court" ? new THREE.Fog("#141826", 16, 55) : null;
    const cp = cam.position;
    if (s.set === "court") this.poseCourt(f, s, cp);
    if (s.set === "unit") this.poseUnit(f, s, cp.clone().sub(this.unit.position));
    if (s.set === "void") this.poseVoid(f, s, cp.clone().sub(this.voidG.position));
  }

  poseCourt(f: number, s: Shot, cp: THREE.Vector3) {
    const gavel = f < 900 ? Math.max(0, strike(f, K.gavel1)) : Math.max(0, strike(f, K.culpado));
    this.court.pose(f, cp, {
      youExpr: f < K.crime ? "whistle" : f < K.culpado ? "nervous" : "shock", youLook: s.id === "you" ? -0.6 : 0, gavel, reading: s.id === "paper",
      juryExpr: (i) => (s.id === "door" || s.id === "victim" ? "shock" : s.id === "wit2" ? "smile" : i % 2 ? "stern" : "neutral"),
    });
    const stamp = f < K.pena ? 0 : Math.round(clamp01((f - K.pena) / 4) * 4) / 4;
    this.court.docBoard.show(stamp.toFixed(2));
    // witness
    const dirty = f < 1600;
    let tp: V3 = CP.witness, tst: CharState = { ...S0, expr: dirty ? "nervous" : "relief", lid: blink(f, 3), prop: dirty ? "0.95,0.7,0.2" : "0,0,0" };
    if (s.id === "walk") {
      const walkU = clamp01((f - s.a) / 16), jump = clamp01((f - s.a - 17) / 16);
      if (f < s.a + 17) { tp = [lerp(-3.4, -3.95, walkU), 0.3, -7.6]; tst = { ...tst, walk: 1, phase: f / 14 }; }
      else { const x = lerp(-3.95, -4.6, jump), z = lerp(-7.6, -8, jump), y = lerp(0.3, 1.62, jump) + 1.1 * Math.sin(Math.PI * jump); tp = [x, y, z]; tst = { ...tst, expr: jump < 1 ? "shock" : "nervous" }; }
    }
    if (s.id === "wit") tst = { ...tst, look: 0.5, expr: f < K.telinha + 30 ? "nervous" : "pained", scream: f > s.b - 40 ? ((f % 30) / 30) : 0 };
    if (s.id === "wit2") tst = { ...tst, expr: f < s.a + 20 ? "relief" : "smile", arm: -1, phase: f / 40, look: 0 };
    if (s.id === "crane" || s.id === "wide" || s.id === "gavel") tst = { ...tst, expr: "nervous" };
    const tremble = s.id === "wit" ? 0.006 * Math.sin(f * 2.7) : 0;
    this.witness.set([tp[0] + tremble, tp[1], tp[2]], cp, tst, "", ["crane", "wide", "walk", "wit", "wit2", "gavel"].includes(s.id));
    // victim
    let dp: V3 = CP.victim, dst: CharState = { ...S0, expr: "pained", lid: blink(f, 5), prop: "sweat" };
    if (s.id === "door") { const u = clamp01((f - s.a) / 36); dp = [lerp(8.3, 5.3, u), 0, -1]; dst = { ...dst, walk: u < 1 ? 1 : 0, phase: f / 16 }; }
    if (s.id === "victim") dst = { ...dst, expr: f < K.gela + 14 ? "pained" : "dazed" };
    this.victim.set(dp, cp, dst, "", s.id === "door" || s.id === "victim");
  }

  poseUnit(f: number, s: Shot, cp: THREE.Vector3) {
    const t = f / 30;
    // dirt state per shot
    let d = 0.1, h = 0, m = 0, ex: Expr = "smile";
    if (s.id === "unit") { d = lerp(0.05, 0.35, smooth((f - s.a) / (s.b - s.a))); ex = "neutral"; }
    if (s.id === "sign") { d = 0.35; ex = "nervous"; }
    if (s.id === "clog" || s.id === "bill") { d = 1; h = 1; m = 0.15; ex = "pained"; }
    if (s.id === "mold") { d = 1; h = 1; m = lerp(0.2, 1, smooth((f - s.a) / 60)); ex = f < K.mofo + 10 ? "pained" : "shock"; }
    const lid = blink(f, 9);
    const keyF = `${filterKey(d, h, m)},${lid},${ex}`;
    this.filters.forEach((b, i) => b.show(i === 0 ? keyF : `${filterKey(d, h, m)},0,`));
    const open = s.id === "bill" ? 0 : 1;
    this.panel.rotation.x = -1.25 * open;
    // filter slides out in the sign shot
    this.filters[0].mesh.position.z = 0.39 + (s.id === "sign" ? 0.4 * smooth((f - s.a - 20) / 30) : 0);
    // airflow: inflow dust sticks to the filters; outflow blows from the louver
    const clog = s.id === "clog" || s.id === "bill" || s.id === "mold" ? 1 : d;
    this.inflow.pts.visible = s.id !== "bill";
    this.inflow.update((i, r) => {
      const life = 2.2 + r(1), ph = (t / life + r(2)) % 1;
      const x0 = -1.5 + 3 * r(3), y0 = 2.9 + 0.65 * r(4), z0 = 2.8 + 1.5 * r(5);
      const z = lerp(z0, 0.42, Math.min(1, ph * 1.4));
      const stuck = ph * 1.4 >= 1;
      if (stuck && r(6) > 0.5) return null;
      return [x0 + 0.08 * Math.sin(t * 3 + i), y0 + 0.05 * Math.sin(t * 2 + i), stuck ? 0.42 : z];
    });
    const flow = 1 - 0.8 * clog, moldy = s.id === "mold";
    (this.outflow.pts.material as THREE.PointsMaterial).color.set(moldy ? "#9fd89a" : "#9fd8ff").multiplyScalar(2.2);
    this.outflow.pts.visible = s.id !== "sign";
    this.outflow.update((i, r) => {
      if (r(7) > 0.25 + 0.75 * flow && !moldy) return null;
      const sp = (0.6 + 1.6 * flow) * (0.8 + 0.4 * r(1)), life = 2.5 / sp, ph = (t / life + r(2)) % 1, dist = ph * 2.5;
      return [-1.4 + 2.8 * r(3), 2.45 - dist * 0.45 - 0.2 * ph * ph, 0.55 + dist];
    });
    // germs around the filter in the mould shot
    this.germs.forEach((g, i) => {
      const on = s.id === "mold" && f > K.bacteria - 8 + i * 4;
      const pop = smooth((f - (K.bacteria - 8 + i * 4)) / 8);
      g.mesh.scale.setScalar(0.38 * Math.max(0.01, pop));
      g.set([-1.4 + i * 0.42 + 0.03 * Math.sin(f * 0.2 + i), 3.0 + 0.25 * Math.sin(i * 2.1) + 0.04 * Math.sin(f * 0.15 + i), 0.55 + 0.1 * (i % 2)], cp, { ...S0, lid: blink(f, 20 + i), phase: f * 0.02 + i, prop: i % 2 ? "b" : "a" }, "", on);
    });
    // the bill
    this.bill.show("b"); this.bill.mesh.visible = s.id === "bill";
    const bu = smooth((f - (K.conta - 14)) / 26);
    this.bill.mesh.position.set(0.4 + 0.3 * Math.sin(f * 0.15) * (1 - bu), lerp(6.5, 1.0, bu), 1.4);
    this.bill.mesh.rotation.set(-0.15, 0.2 * Math.sin(f * 0.12) * (1 - bu), 0.3 * Math.sin(f * 0.17) * (1 - bu) + 0.08);
  }

  poseVoid(f: number, s: Shot, cp: THREE.Vector3) {
    const t = f / 30;
    // runner
    const ph = f / 11;
    this.runner.set([0, 0.24, -40.1], cp, { ...S0, phase: ph % 1, lid: blink(f, 4) }, "", s.id === "run");
    this.stripes.forEach((st, i) => { st.position.z = -41.1 + (((i * 0.3 + t * 2.2) % 2.4)); });
    // bed
    const bedU = clamp01((f - K.rosto + 10) / 20);
    this.sleeper.set([0, 0.6, -80.3], cp, { ...S0, expr: bedU > 0.5 ? "pained" : "neutral", lid: 1, scream: bedU > 0.5 ? clamp01((f - K.rosto - 4) / 20) : 0 }, "", s.id === "bed");
    this.bedAir.pts.visible = s.id === "bed";
    if (s.id === "bed") this.bedAir.update((i, r) => {
      const life = 1.6 + r(1), p = (t / life + r(2)) % 1;
      const a: V3 = [-0.6 + 1.2 * r(3), 2.15, -80.8], b: V3 = [-0.25 + 0.5 * r(4), 0.85 + 0.2 * r(5), -80.15];
      return [lerp(a[0], b[0], p) + 0.05 * Math.sin(t * 4 + i), lerp(a[1], b[1], p) - 0.1 * Math.sin(Math.PI * p), lerp(a[2], b[2], p)];
    });
    // sink: dirt washes away during the shot
    const clean = s.id === "sink" ? smooth((f - s.a - 10) / (s.b - s.a - 30)) : 0;
    const dd = 1 - clean;
    this.sinkFilter.show(`${filterKey(dd, dd, 0.3 * dd)},${clean > 0.9 ? 0 : 1},${clean > 0.8 ? "relief_open" : "pained"}`);
    this.sinkFilter.mesh.position.x = 0.12 * Math.sin(f * 0.25);
    this.water.pts.visible = this.bubbles.pts.visible = s.id === "sink";
    if (s.id === "sink") {
      this.water.update((i, r) => {
        const life = 0.45 + 0.2 * r(1), p = (t / life + r(2)) % 1;
        const y = 1.45 - p * 0.6, spread = p > 0.5 ? (p - 0.5) * 1.2 : 0;
        return [0.03 * (r(3) - 0.5) + spread * (r(4) - 0.5), y, -120.55 + 0.03 * (r(5) - 0.5) + spread * (r(6) - 0.5)];
      });
      this.bubbles.update((i, r) => {
        if (r(7) > 0.4 + 0.6 * clamp01(clean * 2)) return null;
        return [-0.5 + r(1), 1.12 + 0.12 * r(2) + 0.02 * Math.sin(t * 3 + i), -120.6 + 0.6 * r(3)];
      });
    }
    // finale: the clean filter opens its eyes
    const openE = smooth((f - (K.olho - 18)) / 10);
    this.finale.show(`${filterKey(0, 0, 0)},${(Math.round((1 - openE) * 4) / 4).toFixed(2)},${openE > 0.5 ? "stern" : "neutral"}`);
    this.finale.mesh.visible = s.id === "end";
  }
}

export const EP2: Episode = { total: TOTAL, flashes: FLASHES, words, makeWorld: () => new World() };
