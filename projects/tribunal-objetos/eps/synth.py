# Shared synth kit for the Tribunal episodes: score pieces, SFX and the final mix (voice + ducked music + sfx).
import json, re, numpy as np, soundfile as sf
from scipy import signal
SR = 48000
rng = np.random.default_rng(7)
fr = lambda f: f / 30.0
class Ep:
    def __init__(self, ep, total_frames):
        self.ep = ep; self.words = json.load(open(f"{ep}/words.json"))
        self.N = int(total_frames / 30 * SR); self.mus = np.zeros(self.N); self.sfx = np.zeros(self.N)
    def wf(self, rx, n=0, end=False):
        hits = [w for w in self.words if re.match("^" + rx, re.sub(r"[^\w-]", "", w["w"]), re.I)]
        w = hits[min(n, len(hits) - 1)]; return round((w["e"] if end else w["s"]) * 30)
    def L(self, i): return round(next(w for w in self.words if w["line"] == i)["s"] * 30)
    def Le(self, i): return round([w for w in self.words if w["line"] == i][-1]["e"] * 30)
def env_adsr(n, a=0.01, d=0.1, s=0.6, r=0.2):
    sus = n / SR - a - d - r; t = np.arange(n) / SR
    return np.interp(t, [0, a, a + d, a + d + max(sus, 0), a + d + max(sus, 0) + r], [0, 1, s, s, 0])
def lp(x, fc, o=2): b, a = signal.butter(o, fc / (SR / 2), "low"); return signal.lfilter(b, a, x)
def hp(x, fc, o=2): b, a = signal.butter(o, fc / (SR / 2), "high"); return signal.lfilter(b, a, x)
def bp(x, f1, f2, o=2): b, a = signal.butter(o, [f1 / (SR / 2), f2 / (SR / 2)], "band"); return signal.lfilter(b, a, x)
def add(buf, x, t0, g=1.0):
    i = int(t0 * SR)
    if i >= len(buf) or i < 0: return
    x = x[: len(buf) - i]; buf[i:i + len(x)] += g * x
def mtof(m): return 440 * 2 ** ((m - 69) / 12)
def db(x): return 10 ** (x / 20)
def reverb(x, size=1.8, mix=0.3):
    ir_n = int(size * SR); t = np.arange(ir_n) / SR
    ir = rng.standard_normal(ir_n) * np.exp(-t * 6.9 / size); ir = lp(ir, 5000); ir /= np.sqrt(np.sum(ir ** 2))
    return x * (1 - mix) + signal.fftconvolve(x, ir)[: len(x)] * mix * 0.6
def saw(f, n, det=0.0):
    t = np.arange(n) / SR; return sum(signal.sawtooth(2 * np.pi * f * (1 + d) * t) for d in (-det, 0, det)) / 3
CH = {"Dm": [50, 53, 57], "Bb": [46, 50, 53], "Gm": [43, 46, 50], "A": [45, 49, 52], "F": [41, 45, 48], "C": [48, 52, 55], "Em": [52, 55, 59]}
def pad(E, notes, t0, dur, g=0.12, cut=900):
    n = int(dur * SR); x = sum(saw(mtof(m), n, 0.004) for m in notes) / len(notes)
    add(E.mus, lp(x, cut, 2) * env_adsr(n, 0.6, 0.3, 0.8, 0.9), t0, g)
def drone(E, t0, dur, g=0.18, root=26):
    n = int(dur * SR); t = np.arange(n) / SR
    x = 0.6 * np.sin(2 * np.pi * mtof(root) * t) + 0.4 * lp(saw(mtof(root + 12), n, 0.003), 300)
    add(E.mus, x * env_adsr(n, 1.0, 0.1, 1, 1.5) * (0.85 + 0.15 * np.sin(2 * np.pi * 0.11 * t)), t0, g)
def timp(E, t0, g=0.5, f0=70):
    n = int(1.4 * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * (f0 * t + 12 * (1 - np.exp(-t * 18)) / 18)) * np.exp(-t * 3.2) + 0.25 * lp(rng.standard_normal(n), 400) * np.exp(-t * 25)
    add(E.mus, x, t0, g)
def tick(E, t0, g=0.08):
    n = int(0.05 * SR); t = np.arange(n) / SR
    add(E.mus, hp(rng.standard_normal(n), 3000) * np.exp(-t * 150) + np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 200), t0, g)
def piano(E, m, t0, dur=1.6, g=0.12):
    n = int(dur * SR); t = np.arange(n) / SR; f = mtof(m)
    x = sum(np.sin(2 * np.pi * f * k * t) * (0.6 ** (k - 1)) * np.exp(-t * (1.6 + k * 0.8)) for k in range(1, 6)); add(E.mus, x * np.minimum(1, t / 0.004), t0, g)
def pluck(E, m, t0, g=0.1):
    n = int(0.5 * SR); t = np.arange(n) / SR; add(E.mus, lp(signal.sawtooth(2 * np.pi * mtof(m) * t), 1500) * np.exp(-t * 9), t0, g)
def theme(E, t0, t1, chords=("Dm", "Bb", "Gm", "A"), g=0.09, cut=900, motif=None, ticks=True):
    beat = 60 / 70; t = t0; i = 0
    drone(E, t0, t1 - t0 + 0.4, 0.15)
    while t < t1 - 0.3: pad(E, CH[chords[i % len(chords)]], t, min(beat * 2.2, t1 - t + 0.4), g, cut); t += beat * 2; i += 1
    if motif:
        for j, m in enumerate(motif):
            if t0 + 0.2 + j * beat < t1: piano(E, m, t0 + 0.2 + j * beat, 2.0, 0.1)
    if ticks:
        tt = t0
        while tt < t1: tick(E, tt, 0.05); tt += beat
def pulse(E, t0, t1, g=0.08):
    beat = 60 / 70; i = 0
    while t0 + i * beat / 2 < t1: pluck(E, 38 if i % 4 else 50, t0 + i * beat / 2, g); i += 1
# ---- SFX ----
def bang(E, t0, g=0.9):
    n = int(1.5 * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * (90 * t + 40 * (1 - np.exp(-t * 30)) / 30)) * np.exp(-t * 9) + 0.8 * bp(rng.standard_normal(n), 300, 2500) * np.exp(-t * 45) + 0.4 * np.sin(2 * np.pi * 820 * t) * np.exp(-t * 60)
    add(E.sfx, reverb(x, 1.6, 0.4), t0, g)
def whoosh(E, t0, g=0.22, dur=0.45):
    n = int(dur * SR); t = np.arange(n) / SR; b, a = signal.butter(2, 0.05)
    x = hp(signal.lfilter(b, a, rng.standard_normal(n)) * np.sin(np.pi * t / dur) ** 2, 200); add(E.sfx, x / (np.abs(x).max() + 1e-9), t0 - dur * 0.6, g)
def clank(E, t0, g=0.25, f=1200):
    n = int(0.4 * SR); t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * r * t) * np.exp(-t * (12 + 5 * r)) for r in (1, 1.47, 2.09, 2.76)) / 3 + 0.4 * hp(rng.standard_normal(n), 2000) * np.exp(-t * 80)
    add(E.sfx, x, t0, g)
def boing(E, t0, g=0.15):
    n = int(0.35 * SR); t = np.arange(n) / SR; add(E.sfx, np.sin(2 * np.pi * (300 * t + 600 * t * t)) * np.exp(-t * 8), t0, g)
def noise_bed(E, t0, dur, f1, f2, g, mod=0.0, modf=3.0):
    n = int(dur * SR); t = np.arange(n) / SR
    x = bp(rng.standard_normal(n), f1, f2) * (1 - mod + mod * np.abs(np.sin(2 * np.pi * modf * t))); add(E.sfx, x * env_adsr(n, 0.1, 0.1, 1, 0.2), t0, g)
def flutter(E, t0, dur=0.8, g=0.1):
    n = int(dur * SR); x = bp(rng.standard_normal(n), 1500, 8000) * (rng.random(n) < 0.25) * env_adsr(n, 0.02, 0.1, 0.8, 0.15); add(E.sfx, x, t0, g)
def cough(E, t0, g=0.2):
    for d, k in ((0, 1), (0.28, 0.8), (0.52, 0.6)):
        n = int(0.22 * SR); t = np.arange(n) / SR
        x = bp(rng.standard_normal(n), 300, 2500) * np.exp(-t * 14) + 0.5 * np.sin(2 * np.pi * 140 * t) * np.exp(-t * 20); add(E.sfx, x, t0 + d, g * k)
def gasp(E, t0, g=0.12, dur=0.6):
    n = int(dur * SR); add(E.sfx, bp(rng.standard_normal(n), 800, 3000) * env_adsr(n, 0.05, 0.2, 0.3, 0.3), t0, g)
def thump(E, t0, g=0.2, f=60):
    n = int(0.2 * SR); t = np.arange(n) / SR; add(E.sfx, np.sin(2 * np.pi * f * t) * np.exp(-t * 22), t0, g)
def heartbeat(E, t0, g=0.3):
    for d in (0, 0.25): thump(E, t0 + d, g * (1 if d == 0 else 0.7), 50)
def pop(E, t0, g=0.06):
    n = int(0.06 * SR); t = np.arange(n) / SR; add(E.sfx, np.sin(2 * np.pi * (900 + 1400 * t * 20) * t) * np.exp(-t * 80), t0, g)
def ping(E, t0, g=0.12):
    n = int(1.0 * SR); t = np.arange(n) / SR; add(E.sfx, np.sin(2 * np.pi * 1320 * t) * np.exp(-t * 3) * 0.6 + np.sin(2 * np.pi * 1980 * t) * np.exp(-t * 4) * 0.3, t0, g)
def zap(E, t0, dur=0.5, g=0.3):
    n = int(dur * SR); t = np.arange(n) / SR
    x = signal.square(2 * np.pi * 120 * t) * (rng.random(n) < 0.3) + bp(rng.standard_normal(n), 2000, 9000) * (np.sin(2 * np.pi * 37 * t) > 0.3)
    add(E.sfx, x * env_adsr(n, 0.005, 0.05, 0.8, 0.1), t0, g)
def rain(E, a, b, g=0.035):
    n = int((b - a) * SR); x = lp(hp(rng.standard_normal(n), 800), 6000) * 0.5
    x += hp((rng.random(n) < 0.0008) * rng.random(n), 2000) * 4; add(E.sfx, x * env_adsr(n, 0.2, 0.1, 1, 0.2), a, g)
def mix(E, out):
    voice, vsr = sf.read(f"{E.ep}/voice.wav")
    if voice.ndim > 1: voice = voice.mean(1)
    if vsr != SR: voice = signal.resample_poly(voice, SR, vsr)
    v = np.zeros(E.N); v[: min(E.N, len(voice))] = voice[:E.N]
    v = hp(v, 80); v = v / np.abs(v).max() * 0.6
    env = np.abs(v); b, a = signal.butter(1, 6 / (SR / 2)); env = signal.filtfilt(b, a, env); env = env / env.max()
    duck = 1 - 0.55 * np.clip(env * 3, 0, 1)
    mus = reverb(E.mus, 2.2, 0.35)
    mus = np.tanh(mus / np.sqrt((mus ** 2).mean()) * 0.35); mus_l = mus / np.sqrt((mus ** 2).mean()) * 0.055 * duck
    sfx_l = E.sfx / (np.abs(E.sfx).max() + 1e-9) * 0.55
    bed = mus_l * db(-3) + sfx_l * db(-2)
    m = np.tanh((v + bed) * 1.2) / np.tanh(1.2)
    fade = np.ones(E.N); fl = int(0.8 * SR); fade[-fl:] = np.linspace(1, 0, fl)
    sf.write(out, np.stack([m * fade, m * fade], 1).astype(np.float32), SR)
    b2 = np.tanh(bed * 1.2) / np.tanh(1.2) * fade
    sf.write(out.replace(".wav", "-sem-voz.wav"), np.stack([b2, b2], 1).astype(np.float32), SR)
    print("mix", out, E.N / SR)
