import sys; sys.path.insert(0, ".")
from synth import *
E = Ep("ep4", 1706); L, Le = E.L, E.Le
def wl(l, w, n=0):
    hits = [x for x in E.words if x["line"] == l and re.sub(r"[^\w-]", "", x["w"]).lower() == w]; return round(hits[n]["s"] * 30)
K = dict(crime=wl(0, "crime"), debaixo=wl(0, "debaixo"), gavel1=Le(0) + 3, test=wl(1, "testemunha"), carregador=wl(1, "carregador"),
         calor3=wl(3, "o"), tres=wl(4, "três"), cinco=wl(4, "cinco"), e5=wl(5, "e"), estufar=wl(5, "estufar"), fogo5=wl(5, "fogo"),
         nao7=wl(7, "não"), culpado=wl(8, "culpado"), pena=wl(8, "pena"), e8=wl(8, "e"), olho=wl(8, "olho"))
F = lambda k: fr(K[k])
drone(E, 0, F("gavel1") + 0.2, 0.16); pad(E, CH["Dm"], 0, F("gavel1"), 0.08); timp(E, F("gavel1"), 0.9, 55)
theme(E, fr(L(1)), fr(L(2)), motif=[62, 65, 64, 57, 62, 60, 58, 57])
theme(E, fr(L(2)), fr(L(3)), chords=("F", "C", "Dm", "A"), cut=1400, ticks=False)
drone(E, fr(L(3)), fr(L(5)) - fr(L(3)), 0.17)
for i, c in enumerate(["Dm", "Bb", "Gm", "A", "Dm", "Bb", "A"]): pad(E, CH[c], fr(L(3)) + i * 1.9, 2.1, 0.07 + i * 0.012, 900 + i * 250)
tt = fr(L(4))
while tt < fr(L(5)) - 0.1: tick(E, tt, 0.09); tt += (60 / 70) / (1 + (tt - fr(L(4))) / 6)
for f, g in [(L(4), 0.35), (K["tres"], 0.45), (K["cinco"], 0.55)]: timp(E, fr(f), g, 60)
drone(E, fr(L(5)), fr(L(7)) - fr(L(5)), 0.2, 25)
for i, c in enumerate(["Gm", "A", "Dm", "Bb", "A"]): pad(E, CH[c], fr(L(5)) + i * 1.8, 2.0, 0.1, 1100)
timp(E, F("fogo5"), 0.8, 46)
theme(E, fr(L(7)), fr(L(8)), chords=("Dm", "Gm", "A", "Dm"), cut=1100)
timp(E, F("culpado"), 1.0, 45); pad(E, CH["Dm"] + [38], F("culpado"), 2.6, 0.14, 1500)
pad(E, CH["F"], F("pena"), 2.4, 0.08, 1500); pad(E, CH["C"], F("pena") + 2.2, 1.6, 0.08, 1500)
for i, m in enumerate([65, 69, 72, 74]): piano(E, m, F("pena") + 0.3 + i * 0.6, 2.5, 0.08)
drone(E, F("e8") - 0.5, fr(1706) - F("e8") + 0.5, 0.14)
timp(E, F("olho"), 0.9, 42); pad(E, [38, 50, 53, 56], F("olho"), 2.0, 0.12, 700)
# sfx
for a, b in [(0, L(2)), (L(5), K["e5"] - 2), (L(7), K["pena"] - 2)]: rain(E, fr(a), fr(b))
bang(E, F("gavel1"), 0.9)
for c in [L(2), L(3), K["calor3"] - 3, L(4), K["tres"] - 4, K["cinco"] - 4, L(5), K["e5"] - 2, L(6), L(7), K["nao7"] - 3, L(8), K["pena"] - 2, K["e8"] - 3]: whoosh(E, fr(c))
boing(E, fr(K["test"] + 15), 0.12); clank(E, fr(K["test"] + 29), 0.12, 1400)
n = int(0.25 * SR); tt = np.arange(n) / SR; add(E.sfx, np.sin(2 * np.pi * 880 * tt) * np.exp(-tt * 10), fr(L(2)) + 0.4, 0.1)  # charging chime
noise_bed(E, fr(L(3)) + 0.6, 0.8, 200, 1200, 0.1)   # pillow lifts (fabric)
noise_bed(E, fr(L(3)), fr(L(5) - L(3)), 40, 120, 0.1)   # room hum
noise_bed(E, fr(K["calor3"]), fr(L(5) - K["calor3"]), 1500, 7000, 0.04, 0.7, 6)  # heat crackle
for f in (L(4), K["tres"], K["cinco"]):
    for d in (0, 0.18, 0.36): ping(E, fr(f) + d, 0.05)
gasp(E, fr(K["e5"]) - 1.2, 0.1, 0.8)
noise_bed(E, F("estufar") - 0.2, 0.7, 100, 600, 0.2, 0.5, 4)  # swelling creak
noise_bed(E, F("fogo5") - 0.1, fr(L(6)) - F("fogo5") + 0.3, 200, 5000, 0.35, 0.5, 9)  # fire whoosh
bang(E, F("fogo5"), 0.5)
noise_bed(E, fr(L(6)), fr(L(7) - L(6)), 150, 1500, 0.16, 0.4, 3)  # pan sizzle under blanket
noise_bed(E, fr(L(6)) + 2.4, fr(L(7) - L(6)) - 2.4, 200, 5000, 0.25, 0.5, 9)
flutter(E, F("nao7") - 0.1, 0.6, 0.1); bang(E, F("nao7") + 0.1, 0.5)
bang(E, F("culpado"), 1.0)
ping(E, F("olho") - 0.3, 0.12)
mix(E, "ep4/mix.wav")
