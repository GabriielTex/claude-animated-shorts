# Original synthesized score + SFX for "O Tribunal dos Objetos Silenciosos" ep. 1, mixed under the Kokoro voice.
import numpy as np, soundfile as sf
from scipy import signal

SR = 48000
import json
_A = json.load(open("warp.json")); _O = [p[0] for p in _A]; _Nw = [p[1] for p in _A]
def W(t): return float(np.interp(t, _O, _Nw))
TOTAL = _Nw[-1]
N = int(TOTAL * SR)
rng = np.random.default_rng(7)
fr = lambda f: f / 30.0  # frame -> seconds

def env_adsr(n, a=0.01, d=0.1, s=0.6, r=0.2, sus=None):
    sus = n / SR - a - d - r if sus is None else sus
    t = np.arange(n) / SR
    e = np.interp(t, [0, a, a + d, a + d + max(sus, 0), a + d + max(sus, 0) + r], [0, 1, s, s, 0])
    return e
def lp(x, fc, o=2): b, a = signal.butter(o, fc / (SR / 2), "low"); return signal.lfilter(b, a, x)
def hp(x, fc, o=2): b, a = signal.butter(o, fc / (SR / 2), "high"); return signal.lfilter(b, a, x)
def bp(x, f1, f2, o=2): b, a = signal.butter(o, [f1 / (SR / 2), f2 / (SR / 2)], "band"); return signal.lfilter(b, a, x)
def add(buf, x, t0, g=1.0):
    i = int(W(t0) * SR)
    if i >= len(buf): return
    x = x[: len(buf) - i]; buf[i:i + len(x)] += g * x
def mtof(m): return 440 * 2 ** ((m - 69) / 12)
def db(x): return 10 ** (x / 20)
def reverb(x, size=1.8, mix=0.3):
    ir_n = int(size * SR); t = np.arange(ir_n) / SR
    ir = rng.standard_normal(ir_n) * np.exp(-t * 6.9 / size); ir = lp(ir, 5000); ir /= np.sqrt(np.sum(ir ** 2))
    wet = signal.fftconvolve(x, ir)[: len(x)]
    return x * (1 - mix) + wet * mix * 0.6

# ---------------- music ----------------
mus = np.zeros(N)
BPM = 70; beat = 60 / BPM; bar = 4 * beat
def saw(f, n, det=0.0):
    t = np.arange(n) / SR; out = 0
    for d in (-det, 0, det): out = out + signal.sawtooth(2 * np.pi * f * (1 + d) * t)
    return out / 3
def pad(notes, t0, dur, g=0.12, cut=900):
    dur = W(t0 + dur) - W(t0)
    n = int(dur * SR); x = sum(saw(mtof(m), n, 0.004) for m in notes) / len(notes)
    x = lp(x, cut, 2) * env_adsr(n, 0.6, 0.3, 0.8, 0.9); add(mus, x, t0, g)
def drone(t0, dur, g=0.18):
    dur = W(t0 + dur) - W(t0)
    n = int(dur * SR); t = np.arange(n) / SR
    x = 0.6 * np.sin(2 * np.pi * mtof(26) * t) + 0.4 * lp(saw(mtof(38), n, 0.003), 300)
    x *= env_adsr(n, 1.0, 0.1, 1, 1.5) * (0.85 + 0.15 * np.sin(2 * np.pi * 0.11 * t)); add(mus, x, t0, g)
def timp(t0, g=0.5, f0=70):
    n = int(1.4 * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * (f0 * t + 12 * (1 - np.exp(-t * 18)) / 18)) * np.exp(-t * 3.2)
    x += 0.25 * lp(rng.standard_normal(n), 400) * np.exp(-t * 25); add(mus, x, t0, g)
def tick(t0, g=0.08):
    n = int(0.05 * SR); t = np.arange(n) / SR
    x = hp(rng.standard_normal(n), 3000) * np.exp(-t * 150) + np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 200); add(mus, x, t0, g)
def piano(m, t0, dur=1.6, g=0.12):
    n = int(dur * SR); t = np.arange(n) / SR; f = mtof(m)
    x = sum(np.sin(2 * np.pi * f * k * t) * (0.6 ** (k - 1)) * np.exp(-t * (1.6 + k * 0.8)) for k in range(1, 6))
    x *= np.minimum(1, t / 0.004); add(mus, x, t0, g)
def pluck(m, t0, g=0.1):
    n = int(0.5 * SR); t = np.arange(n) / SR
    x = lp(signal.sawtooth(2 * np.pi * mtof(m) * t), 1500) * np.exp(-t * 9); add(mus, x, t0, g)

# Dm (D F A), Bb (Bb D F), Gm (G Bb D), A (A C# E)
CH = {"Dm": [50, 53, 57], "Bb": [46, 50, 53], "Gm": [43, 46, 50], "A": [45, 49, 52], "Dm2": [62, 65, 69]}
# hook
drone(0, 4.6, 0.16); pad(CH["Dm"], 0.0, 4.4, 0.08)
timp(fr(121), 0.9, 55)
# intro theme 4.6 -> 12.3
drone(4.6, 7.8, 0.15)
t = 4.6
for c in ["Dm", "Bb", "Gm", "A"]:
    pad(CH[c], t, beat * 2.2, 0.09); t += beat * 2
motif = [62, 65, 64, 57, 62, 60, 58, 57]
for i, m in enumerate(motif): piano(m, 4.8 + i * beat, 2.0, 0.1)
for i in range(9): tick(4.6 + i * beat, 0.05)
# wheel 12.3 -> 22.4: faster pulse
drone(12.2, 10.3, 0.15)
t = 12.3
for c in ["Dm", "Dm", "Bb", "A", "Dm", "Gm"]:
    pad(CH[c], t, beat * 2.2, 0.08, 1400); t += beat * 1.75
for i in range(int(10 / (beat / 2))):
    pluck(38 if i % 4 else 50, 12.3 + i * beat / 2, 0.08)
for i in range(int(10 / beat)): timp(12.3 + i * beat, 0.18, 62)
# memories 22.4 -> 30.0: clock ticking + rising
drone(22.3, 7.8, 0.17)
for i, c in enumerate(["Dm", "Bb", "Gm", "A"]): pad(CH[c], 22.4 + i * 1.9, 2.1, 0.08 + i * 0.02, 1200 + i * 400)
tt = 22.4
while tt < 29.9: tick(tt, 0.09); tt += beat / (1 + (tt - 22.4) / 8)
for k, f in enumerate([675, 747, 807]): timp(fr(f), 0.35 + 0.1 * k, 60)
# 30.0 -> 33.3: almost nothing (only a high held note that stops with the squeal)
n = int(1.7 * SR); x = np.sin(2 * np.pi * mtof(81) * np.arange(n) / SR) * env_adsr(n, 0.3, 0.1, 1, 0.02); add(mus, x, 30.1, 0.03)
# 33.3 -> 39.9: heavier return
drone(33.3, 6.8, 0.2)
for i, c in enumerate(["Dm", "Bb", "A"]): pad(CH[c], 33.4 + i * 2.2, 2.4, 0.11, 1100)
timp(fr(1052), 0.6, 50); timp(fr(1144), 0.7, 48)
for i in range(6): timp(37.6 + i * beat / 2, 0.25, 58)
# 39.9 -> 46.9: pencil, pizzicato, lighter
t = 40.0
for i in range(16): pluck([62, 65, 69, 65][i % 4] - (12 if i % 8 >= 4 else 0), t + i * beat / 2, 0.07)
pad(CH["Dm"], 40.0, 3.4, 0.05); pad(CH["Gm"], 43.4, 3.4, 0.06)
timp(fr(1280), 0.4, 60)
# 46.9 -> 54.3: law
drone(46.9, 7.6, 0.18)
for i, c in enumerate(["Gm", "A", "Dm", "A"]): pad(CH[c], 47.0 + i * 1.8, 2.0, 0.1, 1200)
for i in range(8): tick(47.0 + i * beat, 0.06)
timp(fr(1568), 0.85, 52)
# 54.3 -> end: verdict
timp(fr(1652), 1.0, 45); pad(CH["Dm"] + [38], fr(1652), 3.0, 0.14, 1500)
pad(CH["Bb"], 57.0, 2.4, 0.08); pad(CH["Gm"], 58.6, 2.4, 0.08)
drone(57.0, 6.0, 0.14)
for i, m in enumerate([62, 65, 64, 57]): piano(m, 56.6 + i * beat, 2.5, 0.09)
timp(fr(1844), 0.9, 42); pad([38, 50, 53, 56], fr(1844), 2.4, 0.12, 700)  # dissonant last chord
mus = reverb(mus, 2.2, 0.35)

# ---------------- SFX ----------------
sfx = np.zeros(N)
def squeal(t0, dur, g=0.25, f=3600, cut=False):
    dur = W(t0 + dur) - W(t0)
    n = int(dur * SR); t = np.arange(n) / SR
    fm = f * (1 + 0.012 * np.sin(2 * np.pi * 7 * t) + 0.004 * rng.standard_normal(n).cumsum() / np.sqrt(n))
    ph = 2 * np.pi * np.cumsum(fm) / SR
    x = np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.15 * np.sin(3.01 * ph)
    x *= (0.75 + 0.25 * np.sin(2 * np.pi * 11 * t)) * env_adsr(n, 0.04, 0.05, 0.9, 0.003 if cut else 0.25)
    x += 0.2 * bp(rng.standard_normal(n), 2500, 6000) * env_adsr(n, 0.04, 0.05, 0.9, 0.2)
    add(sfx, x, t0, g)
def bang(t0, g=0.9):
    n = int(1.5 * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * (90 * t + 40 * (1 - np.exp(-t * 30)) / 30)) * np.exp(-t * 9)
    x += 0.8 * bp(rng.standard_normal(n), 300, 2500) * np.exp(-t * 45)
    x += 0.4 * np.sin(2 * np.pi * 820 * t) * np.exp(-t * 60)
    add(sfx, reverb(x, 1.6, 0.4), t0, g)
def grind(t0, dur, g=0.4):
    dur = W(t0 + dur) - W(t0)
    n = int(dur * SR); t = np.arange(n) / SR
    x = bp(rng.standard_normal(n), 400, 3500) * (0.6 + 0.4 * np.sin(2 * np.pi * 5.5 * t) ** 2)
    x += 0.5 * lp(signal.sawtooth(2 * np.pi * 55 * t), 400) + 0.2 * np.sin(2 * np.pi * 1700 * t + 3 * np.sin(2 * np.pi * 13 * t))
    add(sfx, x * env_adsr(n, 0.05, 0.1, 0.9, 0.3), t0, g)
def scrape(t0, dur, g=0.2):
    dur = W(t0 + dur) - W(t0)
    n = int(dur * SR); x = bp(rng.standard_normal(n), 2000, 7000) * env_adsr(n, 0.05, 0.1, 0.7, 0.2); add(sfx, x, t0, g)
def whoosh(t0, g=0.25, dur=0.45):
    n = int(dur * SR); t = np.arange(n) / SR; x = rng.standard_normal(n)
    b, a = signal.butter(2, 0.05); x = signal.lfilter(b, a, x) * np.sin(np.pi * t / dur) ** 2
    x = hp(x, 200); add(sfx, x / (np.abs(x).max() + 1e-9), t0 - dur * 0.6, g)
def clank(t0, g=0.25, f=1200):
    n = int(0.4 * SR); t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * r * t) * np.exp(-t * (12 + 5 * r)) for r in (1, 1.47, 2.09, 2.76)) / 3
    x += 0.4 * hp(rng.standard_normal(n), 2000) * np.exp(-t * 80); add(sfx, x, t0, g)
def boing(t0, g=0.15):
    n = int(0.35 * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * (300 * t + 600 * t * t)) * np.exp(-t * 8); add(sfx, x, t0, g)
def tear(t0, dur=0.6, g=0.35):
    dur = W(t0 + dur) - W(t0)
    n = int(dur * SR); t = np.arange(n) / SR
    x = bp(rng.standard_normal(n), 1500, 8000) * (rng.random(n) < 0.25) * env_adsr(n, 0.02, 0.1, 0.8, 0.15); add(sfx, x, t0, g)
def rub(t0, dur, g=0.08):
    dur = W(t0 + dur) - W(t0)
    n = int(dur * SR); t = np.arange(n) / SR
    x = bp(rng.standard_normal(n), 700, 2200) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 2.6 * t))); add(sfx, x * env_adsr(n, .05, .1, .9, .2), t0, g)
def radio(t0, dur, g=0.18):
    dur = W(t0 + dur) - W(t0)
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for i, m in enumerate([64, 67, 71, 67, 64, 69, 72, 69] * 6):
        s0 = int(i * 0.15 * SR); s1 = min(n, s0 + int(0.14 * SR))
        if s0 >= n: break
        tt = np.arange(s1 - s0) / SR; x[s0:s1] += signal.square(2 * np.pi * mtof(m) * tt) * np.exp(-tt * 6)
    kick = np.zeros(n)
    for b in np.arange(0, dur, 0.3):
        i0 = int(b * SR); tt = np.arange(min(int(0.2 * SR), n - i0)) / SR; kick[i0:i0 + len(tt)] += np.sin(2 * np.pi * 60 * tt) * np.exp(-tt * 20)
    x = bp(x + 2 * kick, 300, 3500) * env_adsr(n, 0.05, 0.1, 1, 0.1); add(sfx, x, t0, g)
def heartbeat(t0, g=0.3):
    for d in (0, 0.25):
        n = int(0.25 * SR); t = np.arange(n) / SR; add(sfx, np.sin(2 * np.pi * 50 * t) * np.exp(-t * 18), t0 + d, g * (1 if d == 0 else 0.7))
def gasp(t0, g=0.12):
    n = int(0.6 * SR); x = bp(rng.standard_normal(n), 800, 3000) * env_adsr(n, 0.05, 0.2, 0.3, 0.3); add(sfx, x, t0, g)

# room tone: rain on the tall windows (court shots only)
court = [(0, 368), (898, 1126), (1408, 1756)]
for a, b in court:
    n = int((W(fr(b)) - W(fr(a))) * SR); x = lp(hp(rng.standard_normal(n), 800), 6000) * 0.5
    drops = (rng.random(n) < 0.0008) * rng.random(n); x += hp(drops, 2000) * 4
    add(sfx, x * env_adsr(n, 0.2, 0.1, 1, 0.2), fr(a), 0.035)
squeal(fr(89), 1.3, 0.16)
bang(fr(121), 0.9)
for f in (263, 281): boing(fr(f), 0.12)
clank(fr(282), 0.15, 1500)
for c in (368, 672, 898, 1126, 1198, 1336, 1408, 1756, 1806): whoosh(fr(c), 0.22)
scrape(fr(500), 1.6, 0.05)
scrape(fr(596), 1.4, 0.12)
squeal(fr(639), 1.1, 0.3, 3900)
squeal(fr(675), 1.4, 0.16, 3500); squeal(fr(747), 1.3, 0.2, 3700)
radio(fr(826), 2.4, 0.2); squeal(fr(810), 2.0, 0.06, 3600)
squeal(fr(900), fr(953 - 900), 0.22, 3800, cut=True)
heartbeat(fr(975), 0.25)
for i, f in enumerate(range(1000, 1050, 8)): clank(fr(f), 0.12 if i % 2 else 0.18, 700 + 100 * (i % 2))
gasp(fr(1056), 0.14)
grind(fr(1128), 2.4, 0.38)
rub(fr(1201), 2.5, 0.08)
tear(fr(1276), 0.7, 0.4)
tear(fr(1360), 1.0, 0.08)  # bill flutter
bang(fr(1568), 0.7)
bang(fr(1652), 1.0)
for f in (1676, 1690, 1704, 1718): clank(fr(f), 0.05, 2200)
boing(fr(1722), 0.12); clank(fr(1738), 0.3, 900)
clank(fr(1776), 0.2, 1300)
n = int(1.0 * SR); tt = np.arange(n) / SR; add(sfx, np.sin(2 * np.pi * 1320 * tt) * np.exp(-tt * 3) * 0.6 + np.sin(2 * np.pi * 1980 * tt) * np.exp(-tt * 4) * 0.3, fr(1822), 0.12)  # eyes open ping

# ---------------- mix ----------------
voice, vsr = sf.read("voice_edge.wav")
voice = signal.resample_poly(voice, SR, vsr)
v = np.zeros(N); v[: min(N, len(voice))] = voice[:N]
# voice: gentle low-cut + presence
v = hp(v, 80); v = v / np.abs(v).max() * 0.6
# sidechain duck of the music under the voice
env = np.abs(v); b, a = signal.butter(1, 6 / (SR / 2)); env = signal.filtfilt(b, a, env); env = env / env.max()
duck = 1 - 0.55 * np.clip(env * 3, 0, 1)
mus = np.tanh(mus / np.sqrt((mus**2).mean()) * 0.35) ; mus_l = mus / np.sqrt((mus**2).mean()) * 0.055 * duck
sfx_l = sfx / (np.abs(sfx).max() + 1e-9) * 0.55
mix = v + mus_l * db(-3) + sfx_l * db(-2)
mix = np.tanh(mix * 1.2) / np.tanh(1.2)
fade = np.ones(N); fl = int(0.8 * SR); fade[-fl:] = np.linspace(1, 0, fl)
mix *= fade
sf.write("mix_edge_raw.wav", np.stack([mix, mix], 1).astype(np.float32), SR)

print("ok", N / SR)
