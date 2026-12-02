// Ep. 4 "Debaixo do Travesseiro": the phone charger testifies. Sets: court, the bedroom ("bed", x = +300) with the bed,
// pillow, phone, nightstand clock and the desk, and the void (x = -300) with the covered pan on the stove and the finale.
import * as THREE from "three";
import { Pen, faceFront, INK, rrect, mix } from "../t/toon";
import { ctex, rep, woodDesk } from "../t/paint";
import { NOINK } from "../t/ink";
import WORDS from "../../eps/ep4/words.json";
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
  crime: wl(0, "crime"), debaixo: wl(0, "debaixo"), gavel1: lineEnd(words, 0) + 3, testemunha: wl(1, "testemunha"), carregador: wl(1, "carregador"),
  calor3: wl(3, "o"), tres: wl(4, "três"), cinco: wl(4, "cinco"), e5: wl(5, "e"), estufar: wl(5, "estufar"), fogo5: wl(5, "fogo"),
  tampada: wl(6, "tampada"), nao7: wl(7, "não"), culpado: wl(8, "culpado"), pena: wl(8, "pena"), e8: wl(8, "e"), olho: wl(8, "olho"),
};
export const TOTAL = lineEnd(words, 8) + 38;
const S = (id: string, a: number, b: number, set: string): Shot => ({ id, a, b, set });
const SHOTS: Shot[] = [
  S("crane", 0, K.crime, "court"), S("you", K.crime, K.debaixo, "court"), S("judge", K.debaixo, L(1), "court"),
  S("wide", L(1), K.testemunha, "court"), S("walk", K.testemunha, K.carregador, "court"), S("wit", K.carregador, L(2), "court"),
  S("desk", L(2), L(3), "bed"), S("lift", L(3), K.calor3 - 3, "bed"), S("trap", K.calor3 - 3, L(4), "bed"),
  S("c1", L(4), K.tres - 4, "bed"), S("c2", K.tres - 4, K.cinco - 4, "bed"), S("c3", K.cinco - 4, L(5), "bed"),
  S("door", L(5), K.e5 - 2, "court"), S("fire", K.e5 - 2, L(6), "bed"), S("pan", L(6), L(7), "void"),
  S("read", L(7), K.nao7 - 3, "court"), S("paper", K.nao7 - 3, L(8), "court"),
  S("gavel", L(8), K.pena - 2, "court"), S("desk2", K.pena - 2, K.e8 - 3, "bed"), S("end", K.e8 - 3, TOTAL, "void"),
];
const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
const FLASHES = [K.gavel1, K.culpado];
const KICKS: [number, number][] = [[K.gavel1, 1], [K.culpado, 1], [K.fogo5, 0.9], [K.estufar, 0.5], [K.cinco, 0.4]];
const UX = 300, VX = -300;
// bedroom: bed centred at (0, 0, 0) along x, pillow at (-1.2, 0.78, 0); nightstand at (-2.4, 0, -0.2); desk at (3.6, 0, -0.6)
const PIL: V3 = [-1.15, 0.8, 0];

const camAt = (f: number, s: Shot): Cam => {
  const cc = COURT_CAMS[({ crane: "crane", you: "you", judge: "judgeLow", wide: "wide", walk: "witnessMid", wit: "witness", door: "door",
    read: "judgeRead", paper: "paper", gavel: "gavel" } as Record<string, string>)[s.id] ?? ""];
  if (s.id === "crane" || s.id === "wide") return glideCam(f, s.a, s.b, cc[0], cc[1]);
  if (cc) return creep(f, s, cc[0], cc[1]);
  const u = (a: V3): V3 => [a[0] + UX, a[1], a[2]], v = (a: V3): V3 => [a[0] + VX, a[1], a[2]];
  switch (s.id) {
    case "desk": case "desk2": return creep(f, s, C(u([3.9, 1.75, 1.5]), u([3.6, 1.05, -0.5]), 38, -2), C(u([3.85, 1.6, 1.15]), u([3.6, 1.05, -0.5]), 34, -3));
    case "lift": return glideCam(f, s.a, s.b, C(u([0.6, 2.4, 3.6]), u([-0.8, 0.8, 0]), 42, 2), C(u([-0.4, 1.35, 1.5]), u([-1.15, 0.8, 0]), 38, 3));
    case "trap": return creep(f, s, C(u([-0.1, 1.45, 1.9]), u([-1.15, 0.8, 0]), 38, -3), C(u([-0.25, 1.4, 1.6]), u([-1.15, 0.8, 0]), 35, -4));
    case "c1": return creep(f, s, C(u([-1.9, 1.05, 1.1]), u([-2.35, 0.9, -0.2]), 36, 2), C(u([-1.95, 1.02, 0.95]), u([-2.35, 0.9, -0.2]), 34, 2));
    case "c2": return creep(f, s, C(u([-1.75, 1.1, 1.15]), u([-2.3, 0.88, -0.2]), 36, -3), C(u([-1.8, 1.07, 1.0]), u([-2.3, 0.88, -0.2]), 33, -4));
    case "c3": return creep(f, s, C(u([0.1, 1.7, 2.3]), u([-1.4, 0.9, -0.1]), 40, 3), C(u([-0.05, 1.6, 2.0]), u([-1.4, 0.9, -0.1]), 37, 4));
    case "fire": return creep(f, s, C(u([0.0, 1.7, 2.4]), u([-1.15, 1.0, 0]), 40, -2), C(u([-0.1, 1.6, 2.1]), u([-1.15, 1.0, 0]), 37, -3));
    case "pan": return creep(f, s, C(v([1.4, 2.3, 2.6]), v([0, 1.25, 0]), 40, 2), C(v([1.2, 2.1, 2.2]), v([0, 1.25, 0]), 36, 3));
    default: return creep(f, s, C(v([0, 1.0, -36.6]), v([0, 0.95, -40]), 34, 0), C(v([0, 0.98, -37.6]), v([0, 0.95, -40]), 28, 0));
  }
};

// ---------------- paint ----------------
/** the witness: a white charger brick, prongs on top, cable tail; prop "hot" tints it red + sweat */
const drawCharger = (p: Pen, st: CharState) => {
  p.ol = 9;
  const bob = st.walk ? 8 * Math.abs(Math.sin(Math.PI * 2 * st.phase)) : 0, hot = st.prop === "hot", shiny = st.prop === "new";
  const top = 380 - bob, bot = 760 - bob;
  legs(p, 300, bot - 6, 50, st, 975 - bot);
  for (const x of [250, 350]) p.poly(rrect(x - 14, top - 110, x + 14, top + 10, 6), "#c9ced4"); // prongs
  const col = hot ? "#f2b8a0" : shiny ? "#ffffff" : "#eef1f4";
  const sh: P2 = [140, top + 200], sh2: P2 = [460, top + 200];
  const w = Math.sin(Math.PI * 2 * st.phase) * 30 * st.walk;
  if (st.scream > 0.3) { const hA: P2 = [100, top + 20], hB: P2 = [500, top + 20]; limb(p, [sh, [110, top + 120], hA]); limb(p, [sh2, [490, top + 120], hB]); hand(p, hA); hand(p, hB); }
  else { const hA: P2 = [100 + w, top + 360], hB: P2 = [500 - w, top + 360 - st.arm * 220]; limb(p, [sh, [110, top + 280], hA]); limb(p, [sh2, [490, top + 280 - st.arm * 120], hB]); hand(p, hA); hand(p, hB); }
  p.poly(rrect(130, top, 470, bot, 50), col);
  p.poly(rrect(150, top + 20, 190, bot - 30, 16), "#ffffff", 0); p.poly(rrect(130, top, 470, bot, 50), null);
  p.poly(rrect(270, bot - 40, 330, bot + 10, 8), "#9aa3ad", 5);
  p.stroke([[300, bot + 10], [330, bot + 90], [420, bot + 120], [520, bot + 60], [560, bot + 120]], 16, INK); p.stroke([[300, bot + 10], [330, bot + 90], [420, bot + 120], [520, bot + 60], [560, bot + 120]], 9, "#eef1f4");
  faceFront(p, 300, top + 160, 200, st.expr, st.facing ?? 0, st.look, st.lid, false, col);
  if (hot) { sweat(p, 120, top + 40, 1.2); sweat(p, 480, top + 100, 1); for (let i = 0; i < 3; i++) p.arc(300 + (i - 1) * 90, top - 150, 30, 60, 200, 340, 8, "#ff8a4a"); }
  if (shiny) for (const [x, y] of [[110, top - 40], [490, top - 20], [510, top + 300]] as P2[]) { p.stroke([[x - 18, y], [x + 18, y]], 7, "#fff6b0"); p.stroke([[x, y - 18], [x, y + 18]], 7, "#fff6b0"); }
};
/** the victim: the phone, swollen battery (prop "swell"), with a thermometer */
const drawPhone = (p: Pen, st: CharState) => {
  p.ol = 10;
  const bob = st.walk ? 10 * Math.abs(Math.sin(Math.PI * 2 * st.phase)) : 0;
  legs(p, 300, 800 - bob, 50, { ...st, walk: st.walk * 0.7 }, 170);
  const top = 180 - bob, bot = 810 - bob;
  p.poly([[160, top + 40], [300, top - 10], [440, top + 40], [470, (top + bot) / 2], [440, bot - 20], [300, bot + 10], [160, bot - 20], [130, (top + bot) / 2]], "#2a2d33");
  p.poly(rrect(175, top + 50, 425, bot - 40, 26), "#3a6fb0", 0);
  p.stroke([[220, top + 120], [330, top + 300]], 8, "#cfe0f2"); p.stroke([[330, top + 300], [280, top + 420]], 6, "#cfe0f2");
  faceFront(p, 300, top + 260, 200, st.expr, 0, st.look, st.lid, false, "#3a6fb0");
  p.poly(rrect(250, top + 60, 350, top + 120, 10), "#d0402a", 5); txt(p.g, "8%", 300, top + 91, 40, "#fff", "Montserrat", 900);
  p.stroke([[360, top + 340], [470, top + 300]], 14, "#e8eef4"); p.dot(470, top + 300, 14, "#d0402a");
  sweat(p, 140, top + 140, 1.1); sweat(p, 470, top + 180, 0.9);
  const sw = Math.sin(Math.PI * 2 * st.phase) * 40 * st.walk;
  limb(p, [[140, top + 380], [80, top + 460], [90 + sw, top + 540]]); hand(p, [90 + sw, top + 540]);
  limb(p, [[460, top + 380], [520, top + 460], [510 - sw, top + 540]]); hand(p, [510 - sw, top + 540]);
};
/** jury: lamp, alarm clock, slipper, book */
const drawLamp = (p: Pen, st: CharState) => {
  p.ol = 9; legs(p, 300, 860, 40, st, 110);
  p.stroke([[300, 520], [300, 870]], 20, "#3a3f47");
  p.poly([[160, 520], [440, 520], [380, 220], [220, 220]], "#f2d08a");
  faceFront(p, 300, 390, 170, st.expr, 0, st.look, st.lid, false, "#f2d08a");
};
const drawClock = (p: Pen, st: CharState) => {
  p.ol = 9; legs(p, 300, 780, 60, st, 190);
  p.ell(200, 330, 60, 60, "#d0402a"); p.ell(400, 330, 60, 60, "#d0402a");
  p.ell(300, 560, 220, 220, "#d0402a"); p.ell(300, 560, 180, 180, "#f6f2e6");
  p.stroke([[300, 560], [300, 440]], 10, INK); p.stroke([[300, 560], [380, 600]], 10, INK);
  faceFront(p, 300, 600, 160, st.expr, 0, st.look, st.lid, false, "#f6f2e6");
};
const drawSlipper = (p: Pen, st: CharState) => {
  p.ol = 9; legs(p, 300, 800, 70, st, 170);
  p.poly(rrect(110, 380, 490, 810, 180), "#6a8fd0"); p.poly(rrect(140, 380, 460, 560, 140), "#4a6aa8");
  faceFront(p, 300, 660, 190, st.expr, 0, st.look, st.lid, false, "#6a8fd0");
};
const drawBook = (p: Pen, st: CharState) => {
  p.ol = 9; legs(p, 300, 830, 50, st, 140);
  p.poly(rrect(150, 240, 450, 840, 14), "#2f7a55"); p.poly(rrect(170, 260, 210, 820, 6), "#235c40", 0);
  p.poly(rrect(250, 300, 420, 360, 6), "#e9c46a", 5);
  faceFront(p, 310, 540, 190, st.expr, 0, st.look, st.lid, false, "#2f7a55");
};
const clockTex = (key: string) => ctex("clk" + key, 600, 260, (g) => {
  g.fillStyle = "#121216"; g.fillRect(0, 0, 600, 260);
  g.fillStyle = "#2a1010"; g.fillRect(20, 20, 560, 220);
  g.shadowColor = "#ff3a2a"; g.shadowBlur = 24; txt(g, key, 300, 135, 170, "#ff4a3a", "Anton", 400); g.shadowBlur = 0;
}, false);
const blanketTex = () => ctex("plaid", 512, 512, (g) => {
  g.fillStyle = "#8a2f2a"; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "rgba(240,220,180,0.35)"; for (let i = 0; i < 8; i++) { g.fillRect(i * 64 + 20, 0, 14, 512); g.fillRect(0, i * 64 + 20, 512, 14); }
  g.fillStyle = "rgba(20,10,10,0.3)"; for (let i = 0; i < 8; i++) { g.fillRect(i * 64 + 44, 0, 6, 512); g.fillRect(0, i * 64 + 44, 512, 6); }
});
const docGuide = (key: string) => docTex("ep4doc", ["GUIA DE", "SEGURANÇA"], "Ao carregar o celular:", ["Não durma sobre", "o aparelho e não o", "deixe sob travesseiro", "ou cobertor."], "ATENÇÃO", Number(key));
const screenTex = (key: string) => ctex("scr" + key, 256, 512, (g) => {
  g.fillStyle = "#0b1a2e"; g.fillRect(0, 0, 256, 512);
  const pct = Number(key); g.fillStyle = "#ffffff"; g.fillRect(88, 170, 80, 150); g.fillStyle = "#0b1a2e"; g.fillRect(96, 178, 64, 134);
  g.fillStyle = "#5cff9a"; g.fillRect(96, 178 + 134 * (1 - pct / 100), 64, 134 * pct / 100); g.fillRect(112, 158, 32, 12);
  txt(g, `${pct}%`, 128, 380, 50, "#ffffff", "Montserrat", 900);
}, false);

class World implements EpWorld {
  root = new THREE.Group();
  court: Court; bed = new THREE.Group(); voidG = new THREE.Group();
  witness: Card; victim: Card;
  pillow: THREE.Mesh; pillowMat: THREE.MeshLambertMaterial; phone = new THREE.Group(); screen: Board; deskPhone = new THREE.Group(); deskScreen: Board; clock: Board;
  heat: Motes; trapped: Motes; flames: Motes; smoke: Motes; deskHeat: Motes; underLight: THREE.PointLight; fireLight: THREE.PointLight;
  blanket: THREE.Mesh; blanketMat: THREE.MeshLambertMaterial; burner: THREE.Mesh; panSteam: Motes; panFire: Motes; panLight: THREE.PointLight; finale: Card;

  constructor() {
    this.court = new Court([drawLamp, drawClock, drawSlipper, drawBook], docGuide);
    this.root.add(this.court.g, this.bed, this.voidG);
    this.witness = new Card(this.court.g, 1.0, drawCharger, 1.4, COURT_TINT, 0.6);
    this.victim = new Card(this.court.g, 1.9, drawPhone, 1.3, COURT_TINT);
    // ---- bedroom ----
    const b = this.bed; b.position.set(UX, 0, 0);
    plane(b, 16, 8, lam({ color: "#3a4a63" }), [0, 4, -1.6]);
    plane(b, 16, 8, lam({ map: rep(woodDesk(), 4, 4) }), [0, 0, 2], [-Math.PI / 2, 0, 0]);
    box(b, [3.2, 0.4, 2.0], [0, 0.2, -0.3], lam({ color: "#5a3a24" }));
    box(b, [3.1, 0.3, 1.9], [0, 0.55, -0.3], lam({ color: "#e9e3d6" }));
    box(b, [2.0, 0.12, 1.95], [0.6, 0.76, -0.3], lam({ map: rep(blanketTex(), 2, 2), color: "#4f6aa8" }));
    box(b, [0.12, 1.3, 2.0], [-1.62, 0.65, -0.3], lam({ color: "#5a3a24" }));
    this.pillowMat = lam({ color: "#f1ece0", emissive: new THREE.Color("#ff5a1a"), emissiveIntensity: 0 });
    this.pillow = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 16), this.pillowMat); this.pillow.scale.set(0.9, 0.28, 1.4); this.pillow.castShadow = true; b.add(this.pillow);
    // phone under the pillow
    const ph = this.phone; b.add(ph);
    box(ph, [0.18, 0.02, 0.36], [0, 0, 0], lam({ color: "#2a2d33" }));
    this.screen = new Board(ph, 0.16, 0.32, screenTex, false); this.screen.mesh.rotation.x = -Math.PI / 2; this.screen.mesh.position.y = 0.012;
    // cable from the phone to the wall outlet
    const cable = new THREE.CatmullRomCurve3([new THREE.Vector3(-1.15, 0.72, 0.2), new THREE.Vector3(-1.4, 0.7, 0.6), new THREE.Vector3(-1.75, 0.5, 0.5), new THREE.Vector3(-2.0, 0.2, -0.6), new THREE.Vector3(-2.0, 0.45, -1.55)]);
    const cm = new THREE.Mesh(new THREE.TubeGeometry(cable, 60, 0.012, 6), lam({ color: "#f4f6f8" })); b.add(cm);
    box(b, [0.25, 0.3, 0.04], [-2.0, 0.45, -1.58], lam({ color: "#f4f6f8" }));
    box(b, [0.1, 0.12, 0.08], [-2.0, 0.45, -1.52], lam({ color: "#eef1f4" }));
    // nightstand + clock
    box(b, [0.8, 0.75, 0.6], [-2.4, 0.375, -0.4], lam({ color: "#6b4a2c" }));
    box(b, [0.42, 0.22, 0.14], [-2.35, 0.86, -0.3], lam({ color: "#18181c" }));
    this.clock = new Board(b, 0.38, 0.165, clockTex, false); this.clock.mesh.position.set(-2.35, 0.86, -0.228);
    // desk with the phone charging in the open
    box(b, [1.6, 0.06, 0.9], [3.6, 0.95, -0.6], lam({ map: woodDesk() }));
    for (const [x, z] of [[2.9, -0.95], [4.3, -0.95], [2.9, -0.25], [4.3, -0.25]]) box(b, [0.06, 0.95, 0.06], [x, 0.475, z], lam({ color: "#3a2a1c" }));
    b.add(this.deskPhone); this.deskPhone.position.set(3.6, 0.99, -0.45); this.deskPhone.rotation.y = 0.2;
    box(this.deskPhone, [0.18, 0.02, 0.36], [0, 0, 0], lam({ color: "#2a2d33" }));
    this.deskScreen = new Board(this.deskPhone, 0.16, 0.32, screenTex, false); this.deskScreen.mesh.rotation.x = -Math.PI / 2; this.deskScreen.mesh.position.y = 0.012;
    box(b, [0.14, 0.14, 0.14], [3.1, 1.05, -0.85], lam({ color: "#f4f6f8" }));
    const dc = new THREE.CatmullRomCurve3([new THREE.Vector3(3.6, 0.99, -0.65), new THREE.Vector3(3.4, 0.99, -0.85), new THREE.Vector3(3.17, 1.0, -0.85)]);
    b.add(new THREE.Mesh(new THREE.TubeGeometry(dc, 20, 0.01, 6), lam({ color: "#f4f6f8" })));
    this.heat = new Motes(b, 200, "#ff9a5a", 0.03, 1.6, true, 0.6);
    this.deskHeat = new Motes(b, 120, "#ff9a5a", 0.025, 1.4, true, 0.5);
    this.trapped = new Motes(b, 260, "#ff7a3a", 0.03, 2.2, true, 0.8);
    this.flames = new Motes(b, 300, "#ffb040", 0.07, 3, true, 0.9);
    this.smoke = new Motes(b, 160, "#7a7470", 0.09, 1, false, 0.35);
    this.underLight = new THREE.PointLight("#ff6a2a", 0, 2.5, 2); this.underLight.position.set(PIL[0], 0.85, 0.4); b.add(this.underLight);
    this.fireLight = new THREE.PointLight("#ffa040", 0, 6, 2); this.fireLight.position.set(PIL[0], 1.3, 0.3); b.add(this.fireLight);
    b.add(new THREE.HemisphereLight("#4a5a80", "#140f0c", 0.55));
    const moon = new THREE.SpotLight("#a9c0ff", 50, 14, 0.7, 0.6, 1.4); moon.position.set(2, 6, 4); moon.target.position.set(0, 0.6, 0); moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); b.add(moon, moon.target);
    const lampD = new THREE.SpotLight("#ffd6a0", 40, 6, 0.5, 0.6, 1.4); lampD.position.set(3.4, 2.8, 0.4); lampD.target.position.set(3.6, 1, -0.6); b.add(lampD, lampD.target);
    // ---- void: pan on a stove under a blanket ----
    const v = this.voidG; v.position.set(VX, 0, 0);
    const bd = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.MeshBasicMaterial({ map: backdropTex("bdV4", "#2c2420", "#070505") })); bd.position.set(0, 3, -6); v.add(bd);
    v.add(new THREE.HemisphereLight("#6a6a8a", "#151018", 0.6));
    box(v, [2.4, 1.0, 1.4], [0, 0.5, 0], lam({ color: "#d9dde2" }));
    box(v, [2.4, 0.04, 1.4], [0, 1.02, 0], lam({ color: "#1a1a1e" }));
    this.burner = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.03, 8, 40), glow("#3a7bff", 3)); this.burner.rotation.x = -Math.PI / 2; this.burner.position.set(0, 1.06, 0); this.burner.layers.set(NOINK); v.add(this.burner);
    const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.4, 0.25, 32), lam({ color: "#3a3d44" })); pan.position.set(0, 1.2, 0); pan.castShadow = true; v.add(pan);
    box(v, [0.7, 0.05, 0.08], [0.8, 1.28, 0], lam({ color: "#1a1a1e" }));
    this.blanketMat = lam({ map: blanketTex() });
    this.blanket = new THREE.Mesh(new THREE.SphereGeometry(0.75, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), this.blanketMat); this.blanket.scale.set(1, 0.55, 1); this.blanket.position.set(0, 1.18, 0); this.blanket.castShadow = true; v.add(this.blanket);
    this.panSteam = new Motes(v, 160, "#e8e8e8", 0.12, 1, false, 0.4);
    this.panFire = new Motes(v, 220, "#ffb040", 0.07, 3, true, 0.9);
    this.panLight = new THREE.PointLight("#ffa040", 0, 5, 2); this.panLight.position.set(0, 1.8, 0.6); v.add(this.panLight);
    { const sp = new THREE.SpotLight("#ffd6b0", 60, 10, 0.5, 0.6, 1.4); sp.position.set(1.5, 4.5, 2.5); sp.target.position.set(0, 1.1, 0); sp.castShadow = true; v.add(sp, sp.target); }
    this.finale = new Card(v, 1.4, drawCharger, 1.4, "#ffffff", 0); (this.finale.mesh.material as THREE.MeshBasicMaterial).color.setScalar(1.15);
    { const sp = new THREE.SpotLight("#cfdcff", 30, 8, 0.3, 0.8, 1.5); sp.position.set(0, 4, -38); sp.target.position.set(0, 0.8, -40); v.add(sp, sp.target); }
  }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const s = shotAt(f), k = camAt(f, s), kick = kickAt(KICKS, f);
    cam.position.set(k.pos[0], k.pos[1] + kick * 0.02, k.pos[2]);
    cam.up.set(0, 1, 0); cam.lookAt(k.look[0], k.look[1], k.look[2]);
    cam.rotateZ(((k.roll + kick * 2.2) * Math.PI) / 180);
    cam.fov = k.fov; cam.updateProjectionMatrix();
    this.court.g.visible = s.set === "court"; this.bed.visible = s.set === "bed"; this.voidG.visible = s.set === "void";
    scene.background = new THREE.Color(s.set === "court" ? "#0b0d14" : s.set === "bed" ? "#080a12" : "#060508");
    scene.fog = s.set === "court" ? new THREE.Fog("#141826", 16, 55) : null;
    const cp = cam.position;
    if (s.set === "court") this.poseCourt(f, s, cp);
    if (s.set === "bed") this.poseBed(f, s);
    if (s.set === "void") this.poseVoid(f, s, cp.clone().sub(this.voidG.position));
  }

  poseCourt(f: number, s: Shot, cp: THREE.Vector3) {
    const gavel = f < 900 ? Math.max(0, strike(f, K.gavel1)) : Math.max(0, strike(f, K.culpado));
    this.court.pose(f, cp, {
      youExpr: f < K.crime ? "whistle" : f < K.culpado ? "nervous" : "shock", youLook: s.id === "you" ? -0.6 : 0, gavel, reading: s.id === "read" || s.id === "paper",
      juryExpr: (i) => (s.id === "door" ? "shock" : i % 2 ? "stern" : "neutral"),
    });
    const stamp = s.id === "paper" ? Math.round(clamp01((f - K.nao7 - 2) / 4) * 4) / 4 : 0;
    this.court.docBoard.show(stamp.toFixed(2));
    let tp: V3 = CP.witness, tst: CharState = { ...S0, expr: "pained", lid: blink(f, 3), prop: "hot" };
    if (s.id === "walk") {
      const walkU = clamp01((f - s.a) / 14), jump = clamp01((f - s.a - 15) / 14);
      if (f < s.a + 15) { tp = [lerp(-3.4, -3.95, walkU), 0.3, -7.6]; tst = { ...tst, walk: 1, phase: f / 14 }; }
      else { const x = lerp(-3.95, -4.6, jump), z = lerp(-7.6, -8, jump), y = lerp(0.3, 1.62, jump) + 1.1 * Math.sin(Math.PI * jump); tp = [x, y, z]; tst = { ...tst, expr: jump < 1 ? "shock" : "pained" }; }
    }
    if (s.id === "wit") tst = { ...tst, look: 0.5, expr: f < K.carregador + 30 ? "nervous" : "dazed" };
    const tremble = s.id === "wit" ? 0.006 * Math.sin(f * 2.7) : 0;
    this.witness.set([tp[0] + tremble, tp[1], tp[2]], cp, tst, "", ["crane", "wide", "walk", "wit", "gavel"].includes(s.id));
    let dp: V3 = CP.victim, dst: CharState = { ...S0, expr: "pained", lid: blink(f, 5) };
    if (s.id === "door") { const u = clamp01((f - s.a) / (s.b - s.a - 10)); dp = [lerp(8.3, 5.9, u), 0, -1]; dst = { ...dst, walk: u < 1 ? 1 : 0, phase: f / 18, expr: u < 1 ? "pained" : "dazed" }; }
    this.victim.set(dp, cp, dst, "", s.id === "door");
  }

  poseBed(f: number, s: Shot) {
    const t = f / 30, id = s.id;
    // pillow: lifted in "lift" to reveal the phone, then back down
    const lift = id === "lift" ? Math.sin(Math.PI * clamp01((f - s.a - 5) / (s.b - s.a - 5))) : 0;
    this.pillow.position.set(PIL[0], PIL[1] + 0.03 + 0.5 * lift, PIL[2] + 0.1 * lift); this.pillow.rotation.set(-0.5 * lift, 0, 0.1);
    // heat level under the pillow
    let heat = 0;
    if (id === "trap") heat = lerp(0.1, 0.35, smooth((f - s.a) / 60));
    if (id === "c1") heat = 0.35; if (id === "c2") heat = 0.65; if (id === "c3") heat = 1.0;
    if (id === "fire") heat = 1.2;
    this.pillowMat.emissiveIntensity = 0.35 * heat;
    const xray = ["trap", "c2", "c3"].includes(id); this.pillowMat.transparent = xray; this.pillowMat.opacity = xray ? 0.45 : 1; this.pillowMat.depthWrite = !xray;
    this.pillowMat.color.set(id === "fire" ? mix("#f1ece0", "#3a2a22", smooth((f - K.fogo5 + 10) / 25)) : "#f1ece0");
    this.underLight.intensity = heat * 4;
    // phone: swells in "fire" on "estufar"
    const sw = id === "fire" ? smooth((f - K.estufar) / 14) : 0;
    this.phone.position.set(PIL[0], 0.72 + 0.03 * sw, 0.05); this.phone.rotation.y = 0.15; this.phone.scale.set(1, 1 + 5 * sw, 1 + 0.08 * sw);
    const pct = id === "desk" || id === "desk2" ? 60 + Math.round(clamp01((f - s.a) / 120) * 30) : 30 + Math.round(clamp01((f - L(3)) / 400) * 60);
    this.screen.show(String(Math.min(99, pct)));
    this.deskScreen.show(String(Math.min(99, pct)));
    this.deskPhone.visible = id === "desk" || id === "desk2";
    this.clock.show(id === "c2" ? "03:00" : id === "c3" || id === "fire" ? "05:00" : "01:00");
    // free heat rising from the desk phone; heat trapped under the pillow
    this.deskHeat.pts.visible = this.deskPhone.visible;
    this.deskHeat.update((i, r) => { const life = 1.6 + r(1), p = (t / life + r(2)) % 1; return [3.6 - 0.1 + 0.2 * r(3) + 0.12 * p * Math.sin(t * 3 + i), 1.0 + p * 1.4, -0.45 - 0.15 + 0.3 * r(4)]; });
    this.heat.pts.visible = false;
    this.trapped.pts.visible = heat > 0 && id !== "fire" || (id === "fire" && f < K.fogo5);
    (this.trapped.pts.material as THREE.PointsMaterial).opacity = 0.3 + 0.6 * clamp01(heat);
    this.trapped.update((i, r) => {
      if (r(9) > 0.3 + 0.7 * clamp01(heat)) return null;
      const ax = Math.sin(t * (2 + 3 * r(1)) + 10 * r(2)), az = Math.sin(t * (2 + 3 * r(3)) + 10 * r(4)), ay = Math.abs(Math.sin(t * (3 + 2 * r(5)) + 10 * r(6)));
      return [PIL[0] + 0.36 * ax, 0.74 + 0.08 * ay, PIL[2] + 0.55 * az];
    });
    const burning = id === "fire" && f >= K.fogo5 - 4;
    const fk = burning ? smooth((f - K.fogo5 + 4) / 10) : 0;
    this.flames.pts.visible = burning; this.fireLight.intensity = burning ? fk * (6 + 2 * Math.sin(f * 1.7)) : 0;
    if (burning) this.flames.update((i, r) => { if (r(8) > fk) return null; const life = 0.4 + 0.3 * r(1), p = (t / life + r(2)) % 1; const a = r(3) * Math.PI * 2, rr = 0.35 * Math.sqrt(r(4)) * (1 - p); return [PIL[0] + rr * Math.cos(a) * 1.2, 0.85 + p * 0.7, PIL[2] + 0.2 + rr * Math.sin(a)]; });
    this.smoke.pts.visible = id === "fire" || id === "c3";
    this.smoke.update((i, r) => { if (id === "c3" && r(7) > 0.3) return null; const life = 2 + r(1), p = (t / life + r(2)) % 1; return [PIL[0] - 0.3 + 0.6 * r(3) + 0.3 * p * Math.sin(t + i), 0.9 + p * 2.2, PIL[2] - 0.3 + 0.6 * r(4)]; });
  }

  poseVoid(f: number, s: Shot, cp: THREE.Vector3) {
    const t = f / 30;
    // covered pan: steam leaks at the rim, then the blanket chars and catches
    const u = s.id === "pan" ? clamp01((f - s.a) / (s.b - s.a)) : 0;
    this.blanketMat.color.set(mix("#ffffff", "#3a2a22", smooth((u - 0.45) / 0.4)));
    this.panSteam.pts.visible = s.id === "pan";
    this.panSteam.update((i, r) => { const life = 1.5 + r(1), p = (t / life + r(2)) % 1, a = r(3) * Math.PI * 2; return [0.72 * Math.cos(a) * (1 + 0.3 * p), 1.2 + p * 1.6 * (0.3 + u), 0.72 * Math.sin(a) * (1 + 0.3 * p)]; });
    const fk = smooth((u - 0.75) / 0.15);
    this.panFire.pts.visible = fk > 0 && s.id === "pan"; this.panLight.intensity = fk * (5 + 2 * Math.sin(f * 1.7));
    if (fk > 0) this.panFire.update((i, r) => { if (r(8) > fk) return null; const life = 0.4 + 0.3 * r(1), p = (t / life + r(2)) % 1, a = r(3) * Math.PI * 2, rr = 0.6 * Math.sqrt(r(4)) * (1 - 0.6 * p); return [rr * Math.cos(a), 1.35 + p * 0.8, rr * Math.sin(a)]; });
    // finale charger opens its eyes
    const openE = smooth((f - (K.olho - 18)) / 10);
    this.finale.set([0, 0, -40], cp, { ...S0, prop: "new", expr: openE > 0.5 ? "stern" : "neutral", lid: 1 - Math.round(openE * 4) / 4 }, "", s.id === "end");
  }
}

export const EP4: Episode = { total: TOTAL, flashes: FLASHES, words, makeWorld: () => new World() };
