// Timeline (30 fps, frames timed to words.json), shots, cameras, lens blur.
export const FPS = 30;
export const TOTAL = 1892; // timeline length of the original (Kokoro) cut; all frames below are on this timeline
import WARP from "./warp.json";
/** narration v2 (edge-tts pt-BR-AntonioNeural): output frames are warped onto the original timeline word by word */
export const OUT_TOTAL = Math.round((WARP as number[][])[WARP.length - 1][1] * 30);
export const warpF = (fNew: number) => {
  const t = fNew / 30, A = WARP as number[][];
  for (let i = 1; i < A.length; i++) if (t <= A[i][1]) { const [o0, n0] = A[i - 1], [o1, n1] = A[i]; return 30 * (o0 + ((o1 - o0) * (t - n0)) / Math.max(n1 - n0, 1e-6)); }
  return TOTAL - 1;
};
export type V3 = [number, number, number];
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const L3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

export type SetId = "court" | "wheel" | "void";
export type Shot = { id: number; a: number; b: number; set: SetId };
const S = (id: number, a: number, b: number, set: SetId): Shot => ({ id, a, b, set });
export const SHOTS: Shot[] = [
  S(1, 0, 44, "court"), S(2, 44, 110, "court"), S(3, 110, 140, "court"),
  S(4, 140, 246, "court"), S(5, 246, 300, "court"), S(6, 300, 368, "court"),
  S(7, 368, 466, "wheel"), S(8, 466, 528, "wheel"), S(9, 528, 574, "wheel"), S(10, 574, 672, "wheel"),
  S(11, 672, 746, "void"), S(12, 746, 806, "void"), S(13, 806, 898, "void"),
  S(14, 898, 1000, "court"), S(15, 1000, 1050, "court"), S(16, 1050, 1126, "court"), S(17, 1126, 1198, "wheel"),
  S(18, 1198, 1336, "void"), S(19, 1336, 1408, "wheel"),
  S(20, 1408, 1550, "court"), S(21, 1550, 1628, "court"), S(22, 1628, 1668, "court"),
  S(23, 1668, 1756, "court"), S(24, 1756, 1806, "wheel"), S(25, 1806, TOTAL, "wheel"),
];
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const FLASHES = [125, 1652];

// key word frames
export const W = {
  barulho: 89, meses: 111, gavel1: 121, testemunha: 261, unha: 342,
  gasta: 487, sobram: 539, encosta: 596, grita: 641,
  mes1: 675, mes3: 747, mes6: 807, parou: 947,
  felizmente: 1002, infelizmente: 1052, ferro: 1144,
  rasga: 1280, disco: 1345, conta: 1369,
  grave: 1552, stamp: 1568, multa: 1580, culpado: 1652, lixo: 1703, nova: 1766, olho: 1832,
};

// impact kicks: frame, amplitude
export const KICKS: [number, number][] = [[W.gavel1, 1], [W.grita, 0.8], [W.ferro, 0.9], [W.stamp, 1], [W.culpado, 1], [W.rasga, 0.5]];
export const kickAt = (f: number) => {
  let k = 0;
  for (const [t, a] of KICKS) { const d = f - t; if (d >= 0 && d < 8) k += a * (Math.floor(d) % 2 ? -1 : 1) * (1 - d / 8); }
  return k;
};

export type Cam = { pos: V3; look: V3; fov: number; roll: number; focus?: V3; blur: number };
const C = (pos: V3, look: V3, fov = 40, roll = 0, blur = 0, focus?: V3): Cam => ({ pos, look, fov, roll, blur, focus });
const mixCam = (a: Cam, b: Cam, t: number): Cam => ({
  pos: L3(a.pos, b.pos, t), look: L3(a.look, b.look, t), fov: lerp(a.fov, b.fov, t), roll: lerp(a.roll, b.roll, t), blur: lerp(a.blur, b.blur, t),
  focus: a.focus && b.focus ? L3(a.focus, b.focus, t) : a.focus ?? b.focus,
});
/** creep: a slow move over the shot; glide: smootherstep between frames f0..f1 */
const creep = (f: number, s: Shot, a: Cam, b: Cam) => mixCam(a, b, (f - s.a) / (s.b - s.a));
const glideCam = (f: number, f0: number, f1: number, a: Cam, b: Cam) => mixCam(a, b, glide((f - f0) / (f1 - f0)));

// stage positions (court set at the origin; wheel at x = 300; void at x = -300)
export const P = {
  you: [4.6, 0.25, -5] as V3, judge: [0, 2.1, -12.2] as V3, witness: [-4.6, 1.62, -8] as V3, bin: [-2.6, 0, -6.6] as V3,
  jury: [-7.3, 0.9, -3] as V3, door: [8.6, 0, -1] as V3,
  wheel: [300, 2, 0] as V3, memo: [-300, 3, 0] as V3, desk: [-300, 1, -40] as V3,
};

export const camAt = (f: number): Cam => {
  const s = shotAt(f);
  const wx = P.wheel[0];
  switch (s.id) {
    case 1: return glideCam(f, 0, 44, C([0, 9.5, 9], [1.5, 2, -8], 46, -2), C([2.8, 3.2, 1.5], [4.6, 1.8, -5], 40, 2));
    case 2: return creep(f, s, C([3.2, 2.0, -1.9], [4.6, 1.45, -5], 36, 1.5, 11, [4.6, 1.75, -5]), C([3.45, 1.98, -2.5], [4.6, 1.45, -5], 32, 3, 12, [4.6, 1.75, -5]));
    case 3: return creep(f, s, C([1.4, 3.7, -6.6], [0.5, 3.75, -12], 36, -3, 8, [0, 3.9, -12]), C([1.3, 3.7, -7.1], [0.5, 3.75, -12], 34, -4, 8, [0, 3.9, -12]));
    case 4: return glideCam(f, 140, 246, C([0, 2.2, 8.5], [0, 3.2, -10], 52, 0), C([0, 4.6, 5], [0, 3.2, -10], 48, 0));
    case 5: return creep(f, s, C([-2.6, 2.3, -4.6], [-4.6, 1.9, -8], 40, -1, 8, P.witness), C([-2.9, 2.2, -5.2], [-4.6, 2.0, -8], 38, -2, 9, P.witness));
    case 6: return creep(f, s, C([-4.1, 2.15, -6.6], [-4.6, 2.1, -8], 36, 2, 13, [-4.6, 2.05, -8]), C([-4.25, 2.12, -7.0], [-4.6, 2.08, -8], 34, 4, 14, [-4.6, 2.05, -8]));
    case 7: return glideCam(f, 368, 466, C([wx + 4.2, 2.6, 6.2], [wx + 0.4, 2.5, 0], 40, -4, 5), C([wx + 3.4, 2.5, 4.4], [wx + 0.7, 2.9, 0.2], 38, -2, 7));
    case 8: return creep(f, s, C([wx + 2.3, 4.75, 0.75], [wx + 0.75, 3.2, 0.2], 38, 2, 9, [wx + 0.8, 3.25, 0.2]), C([wx + 2.1, 4.5, 0.7], [wx + 0.75, 3.2, 0.2], 36, 3, 10, [wx + 0.8, 3.25, 0.2]));
    case 9: return creep(f, s, C([wx + 1.95, 4.3, 0.6], [wx + 0.95, 3.25, 0.15], 36, -2, 11, [wx + 1.0, 3.3, 0.15]), C([wx + 1.85, 4.15, 0.55], [wx + 0.95, 3.25, 0.15], 34, -3, 11, [wx + 1.0, 3.3, 0.15]));
    case 10: return creep(f, s, C([wx + 2.6, 4.6, 0.9], [wx + 1.0, 3.2, 0.2], 38, 3, 8, [wx + 1.05, 3.25, 0.2]), C([wx + 2.35, 4.4, 0.85], [wx + 1.0, 3.2, 0.2], 35, 4.5, 9, [wx + 1.05, 3.25, 0.2]));
    case 11: return creep(f, s, C([-300, 3.0, 4.2], [-300, 3.0, 0], 36, -2, 0), C([-300.2, 3.0, 3.6], [-300, 3.0, 0], 34, -3, 0));
    case 12: return creep(f, s, C([-294.8, 3.0, -0.3], [-296, 3.0, -4], 38, 2.5, 0), C([-295.2, 3.0, -1.0], [-296, 3.0, -4], 34, 3.5, 0));
    case 13: return creep(f, s, C([-303.2, 3.0, -4.6], [-304, 3.0, -8], 40, -2, 0), C([-303.6, 3.0, -5.7], [-304, 3.0, -8], 32, -4, 0));
    case 14: return creep(f, s, C([-4.2, 2.1, -6.3], [-4.6, 2.08, -8], 36, 0, 13, [-4.6, 2.05, -8]), C([-4.42, 2.08, -7.1], [-4.6, 2.07, -8], 30, 0, 15, [-4.6, 2.05, -8]));
    case 15: return creep(f, s, C([3.4, 1.3, 3.2], [7.0, 1.05, -1], 40, 0, 0), C([3.6, 1.3, 2.7], [6.2, 1.05, -1], 38, 1, 0));
    case 16: return creep(f, s, C([3.6, 1.35, 1.2], [5.3, 1.25, -1], 36, -2, 12, [5.3, 1.3, -1]), C([3.9, 1.35, 0.6], [5.3, 1.25, -1], 32, -3, 13, [5.3, 1.3, -1]));
    case 17: return creep(f, s, C([wx + 2.3, 4.7, 0.8], [wx + 0.75, 3.2, 0.2], 37, -4, 9, [wx + 0.8, 3.25, 0.2]), C([wx + 2.1, 4.45, 0.75], [wx + 0.75, 3.2, 0.2], 35, -5, 10, [wx + 0.8, 3.25, 0.2]));
    case 18: {
      const d = P.desk;
      return glideCam(f, 1198, 1300, C([d[0] + 1.3, d[1] + 0.6, d[2] + 1.3], [d[0], d[1] + 0.05, d[2]], 40, 3, 10, [d[0], d[1] + 0.05, d[2]]),
        C([d[0] + 0.7, d[1] + 0.35, d[2] + 0.75], [d[0] - 0.05, d[1] + 0.02, d[2]], 36, 5, 12, [d[0], d[1] + 0.05, d[2]]));
    }
    case 19: return creep(f, s, C([wx + 0.3, 2.4, 4.8], [wx, 2.2, 0], 38, -2, 0), C([wx + 0.2, 2.3, 4.0], [wx, 2.1, 0], 36, -3, 0));
    case 20: return creep(f, s, C([0.9, 3.4, -7.2], [0, 3.7, -12], 38, 1, 9, [0, 3.7, -12.2]), C([0.6, 3.5, -8.4], [0, 3.8, -12], 34, 2, 10, [0, 3.7, -12.2]));
    case 21: return creep(f, s, C([0, 4.35, -9.2], [0, 2.95, -10.35], 40, 0, 0), C([0, 4.2, -9.5], [0, 2.95, -10.35], 37, 0, 0));
    case 22: return creep(f, s, C([-0.4, 3.7, -6.8], [0.5, 3.75, -12], 34, 4, 8, [0, 3.9, -12]), C([-0.3, 3.7, -7.3], [0.5, 3.75, -12], 32, 5, 8, [0, 3.9, -12]));
    case 23: return creep(f, s, C([-1.7, 1.05, -3.9], [-3.1, 0.45, -6.5], 40, -1, 6, [-2.9, 0.45, -6.5]), C([-1.9, 1.0, -4.3], [-3.0, 0.45, -6.5], 38, -2, 7, [-2.9, 0.45, -6.5]));
    case 24: return creep(f, s, C([wx + 2.4, 4.8, 1.0], [wx + 0.75, 3.2, 0.4], 38, 2, 8, [wx + 0.8, 3.25, 0.3]), C([wx + 2.2, 4.6, 0.95], [wx + 0.75, 3.2, 0.4], 36, 3, 8, [wx + 0.8, 3.25, 0.3]));
    default: return creep(f, s, C([wx + 3.6, 0.6, 2.6], [wx + 3.6, 0.5, 0], 30, 0, 12, [wx + 3.6, 0.5, 0]), C([wx + 3.6, 0.52, 1.3], [wx + 3.6, 0.47, 0], 26, 0, 14, [wx + 3.6, 0.47, 0]));
  }
};
