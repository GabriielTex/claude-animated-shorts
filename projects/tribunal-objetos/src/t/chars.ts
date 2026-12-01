// The cast, drawn flat on a 600 x 1000 design canvas (soles at y = 975) with the bridge-short Pen + face library.
import { Pen, faceFront, INK, Expr, bodyFront, Outfit, mix, shade, rrect, ellPts } from "./toon";

type P2 = [number, number];
export type CharState = {
  expr: Expr; lid: number; look: number; phase: number; walk: number; // walk 0 = stand, 1 = walking
  arm: number;   // pose parameter (gavel strike 0 raised .. 1 down, wave, ...)
  scream: number; // 0..1 sound lines
  prop?: string;
  facing?: -1 | 0 | 1;
};
export const S0: CharState = { expr: "neutral", lid: 0, look: 0, phase: 0, walk: 0, arm: 0, scream: 0 };

const limb = (p: Pen, pts: P2[], w = 11, col = INK) => p.stroke(pts, w, col);
const hand = (p: Pen, q: P2, r = 13) => p.dot(q[0], q[1], r);
const legs = (p: Pen, hipX: number, hipY: number, spread: number, st: CharState, len: number, col = INK, foot = "#2a2230") => {
  const two = Math.PI * 2;
  for (const s of [-1, 1]) {
    const sw = st.walk * Math.sin(two * st.phase + (s > 0 ? Math.PI : 0)) * 0.32 * len;
    const lift = st.walk * Math.max(0, Math.sin(two * st.phase + (s > 0 ? Math.PI : 0))) * 0.12 * len;
    const h: P2 = [hipX + s * spread, hipY], f: P2 = [hipX + s * spread * 1.3 + sw, hipY + len - lift];
    limb(p, [h, [(h[0] + f[0]) / 2 + s * 4, (h[1] + f[1]) / 2], f], 12, col);
    p.poly(rrect(f[0] - 22 + s * 10, f[1] - 8, f[0] + 22 + s * 10, f[1] + 14, 10), foot, 6);
  }
};
const soundLines = (p: Pen, cx: number, cy: number, s: number, k: number) => {
  if (k <= 0) return;
  const col = "#ffe14d";
  for (let i = 0; i < 3; i++) {
    const r = (90 + i * 55) * s * (0.8 + 0.2 * k);
    for (const side of [-1, 1]) {
      const a0 = side > 0 ? -45 : 135, a1 = side > 0 ? 45 : 225;
      const pts: P2[] = [];
      for (let j = 0; j <= 14; j++) { const a = ((a0 + ((a1 - a0) * j) / 14) * Math.PI) / 180, z = j % 2 ? 1.08 : 0.94; pts.push([cx + r * z * Math.cos(a), cy + r * z * Math.sin(a)]); }
      p.stroke(pts, 16 * s, INK); p.stroke(pts, 9 * s, col);
    }
  }
};

/** the wear-indicator tab: a bent steel strip with a rivet, stick limbs */
export const drawTab = (p: Pen, st: CharState, shiny = false, carryPad = false) => {
  p.ol = 9;
  const bob = st.walk ? 8 * Math.abs(Math.sin(Math.PI * 2 * st.phase)) : 0;
  const top = 360 - bob, bot = 760 - bob, x0 = 225, x1 = 375;
  legs(p, 300, bot - 10, 28, st, 975 - bot + 2 - 14);
  const steel = shiny ? "#d9e1ea" : "#aab2bc", dark = shiny ? "#9aa6b4" : "#7d858f";
  // strip with a hooked tip (the part that touches the rotor)
  const body: P2[] = [[x0, top + 40], [x0 + 20, top], [x1 - 20, top], [x1, top + 40], [x1, bot], [x0, bot]];
  p.poly(body, steel);
  p.poly([[x1 - 34, top + 30], [x1 - 8, top + 46], [x1 - 8, bot - 8], [x1 - 34, bot - 8]], dark, 0);
  p.poly([[x0 + 14, top + 60], [x0 + 26, top + 60], [x0 + 26, bot - 40], [x0 + 14, bot - 40]], "#ffffff", 0);
  p.poly(body, null);
  p.poly([[x0 + 10, top + 8], [x0 - 40, top - 70], [x0 - 10, top - 90], [x0 + 40, top - 8]], steel); // bent tip
  p.ell(300, bot - 60, 18, 18, dark, 6);
  // arms
  const sh: P2 = [x0 + 6, top + 210], sh2: P2 = [x1 - 6, top + 210];
  if (carryPad) {
    const hA: P2 = [x0 - 40, top + 260], hB: P2 = [x1 + 40, top + 260];
    limb(p, [sh, [x0 - 30, top + 230], hA]); limb(p, [sh2, [x1 + 30, top + 230], hB]);
    p.poly(rrect(x0 - 70, top + 250, x1 + 70, top + 330, 12), "#8a9097");
    p.poly(rrect(x0 - 60, top + 300, x1 + 60, top + 318, 4), "#3b2a20", 5);
    hand(p, hA); hand(p, hB);
  } else if (st.scream > 0.3) {
    const hA: P2 = [x0 - 70, top + 90], hB: P2 = [x1 + 70, top + 90];
    limb(p, [sh, [x0 - 50, top + 170], hA]); limb(p, [sh2, [x1 + 50, top + 170], hB]); hand(p, hA); hand(p, hB);
  } else {
    const w = Math.sin(Math.PI * 2 * st.phase) * 30 * st.walk;
    const hA: P2 = [x0 - 50 + w, top + 330], hB: P2 = [x1 + 50 - w, top + 330 + st.arm * -200];
    limb(p, [sh, [x0 - 36, top + 270], hA]); limb(p, [sh2, [x1 + 36, top + 270 - st.arm * 120], hB]); hand(p, hA); hand(p, hB);
  }
  faceFront(p, 300, top + 120, 150, st.expr, st.facing ?? 0, st.look, st.lid, false, steel);
  soundLines(p, 300, top + 140, 1, st.scream);
};

/** the judge: a brass key bow for a head, black robe, white jabot, gavel */
export const drawJudge = (p: Pen, st: CharState) => {
  p.ol = 11;
  const robe = "#24232c";
  // robe torso
  p.poly([[150, 980], [170, 560], [230, 500], [370, 500], [430, 560], [450, 980]], robe);
  p.poly([[300, 520], [440, 600], [450, 980], [330, 980]], "#1a1920", 0);
  p.poly([[150, 980], [170, 560], [230, 500], [370, 500], [430, 560], [450, 980]], null);
  p.poly([[255, 505], [345, 505], [325, 600], [300, 620], [275, 600]], "#f2efe6", 7); // jabot
  p.stroke([[300, 540], [300, 600]], 4, "#c9c3b5");
  // key blade (as a tie of teeth)
  p.poly([[288, 620], [312, 620], [312, 820], [324, 840], [312, 860], [324, 880], [300, 900], [288, 880]], "#c9a24e", 6);
  // head: key bow
  const cx = 300, cy = 330, brass = "#d2ad5a";
  p.poly(rrect(cx - 155, cy - 160, cx + 155, cy + 150, 120), brass);
  p.poly(rrect(cx - 130, cy - 140, cx - 100, cy + 110, 14), mix(brass, "#ffffff", 0.35), 0);
  p.poly(rrect(cx - 155, cy - 160, cx + 155, cy + 150, 120), null);
  p.ell(cx, cy - 112, 26, 18, "#16151b", 7); // key-ring hole
  p.poly(rrect(cx - 40, cy + 150, cx + 40, cy + 185, 8), shade(brass, 0.75)); // shoulder of the key
  faceFront(p, cx, cy + 10, 230, st.expr, 0, st.look, st.lid, false, brass);
  // left arm resting, right arm with gavel
  limb(p, [[185, 600], [150, 700], [200, 760]], 34, robe); hand(p, [210, 765], 18);
  const a = (-0.9 + 1.5 * st.arm); // radians: raised -> struck
  const sh: P2 = [415, 600], el: P2 = [500, 640 - 60 * Math.sin(-a)], hd: P2 = [el[0] + 70 * Math.cos(a - 0.6), el[1] + 70 * Math.sin(a - 0.6)];
  limb(p, [sh, el, hd], 34, robe); hand(p, hd, 18);
  if (st.prop !== "paper") {
    const dir: P2 = [Math.cos(a - 1.9), Math.sin(a - 1.9)];
    const end: P2 = [hd[0] + dir[0] * 120, hd[1] + dir[1] * 120];
    p.line([hd, end], "#7a4a2a", 14);
    const nx = -dir[1], ny = dir[0];
    p.poly([[end[0] + nx * 55 - dir[0] * 25, end[1] + ny * 55 - dir[1] * 25], [end[0] + nx * 55 + dir[0] * 25, end[1] + ny * 55 + dir[1] * 25],
      [end[0] - nx * 55 + dir[0] * 25, end[1] - ny * 55 + dir[1] * 25], [end[0] - nx * 55 - dir[0] * 25, end[1] - ny * 55 - dir[1] * 25]], "#8a5530");
  } else {
    p.poly([[230, 640], [430, 610], [450, 780], [250, 810]], "#ece4cf", 8);
    for (let i = 0; i < 5; i++) p.stroke([[260, 670 + i * 25], [420, 645 + i * 25]], 5, "#8a8070");
  }
};

/** the victim: a scored brake rotor with a bandage */
export const drawDisc = (p: Pen, st: CharState) => {
  p.ol = 10;
  const bob = st.walk ? 10 * Math.abs(Math.sin(Math.PI * 2 * st.phase)) : 0, lean = st.walk ? 0.12 * Math.sin(Math.PI * 2 * st.phase) : 0;
  legs(p, 300, 700 - bob, 40, { ...st, walk: st.walk * 0.7 }, 260);
  p.rot = [lean, 300, 700];
  const cx = 300, cy = 450 - bob, R = 230;
  p.ell(cx, cy, R, R, "#8d939b");
  for (let i = 0; i < 6; i++) p.ell(cx, cy, R - 20 - i * 18, R - 20 - i * 18, null, 3);
  // scoring
  p.arc(cx, cy, R - 40, R - 40, 200, 330, 10, "#b2582a"); p.arc(cx, cy, R - 70, R - 70, 30, 160, 8, "#3a2a26"); p.arc(cx, cy, R - 55, R - 55, 170, 250, 6, "#b2582a");
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + 0.2; p.ell(cx + (R - 40) * Math.cos(a), cy + (R - 40) * Math.sin(a), 9, 9, "#2a2a30", 0); }
  p.ell(cx, cy + 20, 120, 120, "#5c6168");
  faceFront(p, cx, cy + 10, 200, st.expr, 0, st.look, st.lid, false, "#5c6168");
  // bandage
  p.rot = [lean - 0.5, cx + 150, cy - 140];
  p.poly(rrect(cx + 80, cy - 165, cx + 220, cy - 115, 18), "#e9c8a0", 6);
  p.rot = [lean + 0.5, cx + 150, cy - 140];
  p.poly(rrect(cx + 80, cy - 165, cx + 220, cy - 115, 18), "#e9c8a0", 6);
  p.rot = [lean, 300, 700];
  // arms
  const sw = Math.sin(Math.PI * 2 * st.phase) * 40 * st.walk;
  limb(p, [[cx - R + 10, cy + 40], [cx - R - 40, cy + 120], [cx - R - 20 + sw, cy + 200]]); hand(p, [cx - R - 20 + sw, cy + 200]);
  limb(p, [[cx + R - 10, cy + 40], [cx + R + 40, cy + 120], [cx + R + 20 - sw, cy + 200]]); hand(p, [cx + R + 20 - sw, cy + 200]);
  p.rot = null;
};

/** the defendant: you */
const YOU: Outfit = { jacket: "#3b4a63", pants: "#2c2f3a", boots: "#e8e4dc", hat: "hair", hair: "#2a1d17", skin: "#f1c9a5" };
export const drawYou = (p: Pen, st: CharState) => {
  p.ol = 12;
  bodyFront(p, YOU, { mode: "stand", expr: st.expr, blink: st.lid, look: st.look, facing: st.facing ?? -1, seed: 4, phase: st.phase });
};

/** jury: tyre, mirror, extinguisher */
export const drawTyre = (p: Pen, st: CharState) => {
  p.ol = 10;
  legs(p, 300, 800, 50, st, 170);
  p.ell(300, 540, 260, 260, "#2b2b30");
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; p.stroke([[300 + 245 * Math.cos(a), 540 + 245 * Math.sin(a)], [300 + 215 * Math.cos(a + 0.08), 540 + 215 * Math.sin(a + 0.08)]], 8, "#17171b"); }
  p.ell(300, 540, 160, 160, "#b8bec6");
  p.ell(300, 540, 160, 160, null);
  faceFront(p, 300, 540, 220, st.expr, 0, st.look, st.lid, false, "#b8bec6");
};
export const drawMirror = (p: Pen, st: CharState) => {
  p.ol = 10;
  legs(p, 300, 760, 34, st, 215);
  p.stroke([[300, 640], [300, 770]], 26, "#1f1f24");
  p.poly(ellPts(300, 460, 230, 170), "#2a2a30");
  p.poly(ellPts(300, 465, 190, 135), "#a9cbe6");
  p.poly([[180, 400], [230, 360], [260, 380], [200, 430]], "#e8f4ff", 0);
  faceFront(p, 300, 470, 220, st.expr, 0, st.look, st.lid, false, "#a9cbe6");
};
export const drawExt = (p: Pen, st: CharState) => {
  p.ol = 10;
  legs(p, 300, 860, 40, st, 110);
  p.poly(rrect(200, 260, 400, 870, 90), "#c8302a");
  p.poly(rrect(355, 300, 385, 820, 14), "#e86058", 0);
  p.poly(rrect(200, 260, 400, 870, 90), null);
  p.poly(rrect(250, 180, 350, 270, 12), "#2a2a30");
  p.line([[340, 200], [430, 230], [450, 330]], "#2a2a30", 20);
  p.poly(rrect(220, 600, 380, 720, 10), "#f2efe6", 6);
  faceFront(p, 300, 430, 190, st.expr, 0, st.look, st.lid, false, "#c8302a");
};

/** a 2D ruler showing the 2 mm left */
export const drawRuler = (p: Pen) => {
  p.ol = 8;
  p.poly(rrect(40, 380, 560, 620, 20), "#ffe14d");
  for (let i = 0; i <= 20; i++) p.stroke([[70 + i * 23, 380], [70 + i * 23, 380 + (i % 5 ? 50 : 90)]], 6, INK);
  const g = p.g; g.font = "400 150px Anton"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = INK; g.fillText("2 mm", 300, 545);
};
