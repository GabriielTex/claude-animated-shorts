import sys; sys.path.insert(0, ".")
from synth import *
E = Ep("ep5", 1834); L, Le = E.L, E.Le
def wl(l, w, n=0):
    hits = [x for x in E.words if x["line"] == l and re.sub(r"[^\w-]", "", x["w"]).lower() == w]; return round(hits[n]["s"] * 30)
K = dict(crime=wl(0, "crime"), gavel1=Le(0) + 3, test=wl(1, "testemunha"), um2=wl(2, "um"), acabou=wl(2, "acabou"),
         ele3=wl(3, "ele"), carro3=wl(3, "carro"), com20=wl(4, "com", 1), com40=wl(4, "com", 2), sem5=wl(5, "sem"), flutua=wl(5, "flutua"),
         molhado=wl(6, "molhado"), pneu7=wl(7, "pneu"), infracao=wl(7, "infração"), culpado=wl(8, "culpado"), pena=wl(8, "pena"), e8=wl(8, "e", 1), olho=wl(8, "olho"))
F = lambda k: fr(K[k])
END = 1834
drone(E, 0, F("gavel1") + 0.2, 0.16); pad(E, CH["Dm"], 0, F("gavel1"), 0.08); timp(E, F("gavel1"), 0.9, 55)
theme(E, fr(L(1)), fr(L(2)), motif=[62, 65, 64, 57, 62, 60, 58, 57])
theme(E, fr(L(2)), fr(L(3)), chords=("F", "C", "Dm", "A"), cut=1400, ticks=False)
drone(E, fr(L(3)), fr(L(5)) - fr(L(3)), 0.17)
for i, c in enumerate(["Dm", "Bb", "Gm", "A", "Dm", "Bb", "A", "Dm"]): pad(E, CH[c], fr(L(3)) + i * 1.8, 2.0, 0.07 + i * 0.01, 900 + i * 220)
tt = fr(L(4))
while tt < fr(L(5)) - 0.1: tick(E, tt, 0.09); tt += (60 / 70) / (1 + (tt - fr(L(4))) / 6)
for f, g in [(L(4), 0.35), (K["com20"], 0.45), (K["com40"], 0.55)]: timp(E, fr(f), g, 60)
drone(E, fr(L(5)), fr(L(7)) - fr(L(5)), 0.2, 25)
for i, c in enumerate(["Gm", "A", "Dm", "Bb", "A", "Dm"]): pad(E, CH[c], fr(L(5)) + i * 1.6, 1.8, 0.1, 1100)
timp(E, F("flutua"), 0.8, 46)
theme(E, fr(L(7)), fr(L(8)), chords=("Dm", "Gm", "A", "Dm"), cut=1100)
timp(E, F("culpado"), 1.0, 45); pad(E, CH["Dm"] + [38], F("culpado"), 2.6, 0.14, 1500)
pad(E, CH["F"], F("pena"), 2.4, 0.08, 1500); pad(E, CH["C"], F("pena") + 2.2, 1.6, 0.08, 1500)
for i, m in enumerate([65, 69, 72, 74]): piano(E, m, F("pena") + 0.3 + i * 0.6, 2.5, 0.08)
drone(E, F("e8") - 0.5, fr(END) - F("e8") + 0.5, 0.14)
timp(E, F("olho"), 0.9, 42); pad(E, [38, 50, 53, 56], F("olho"), 2.0, 0.12, 700)
# sfx
rain(E, 0, fr(L(2))); rain(E, fr(L(5)), fr(L(6))); rain(E, fr(L(7)), fr(K["pena"] - 2))
bang(E, F("gavel1"), 0.9)
for c in [L(2), K["um2"] - 4, L(3), K["ele3"] - 3, K["carro3"] - 3, L(4), K["com20"] - 3, K["com40"] - 3, L(5), K["sem5"] - 3, L(6), L(7), K["pneu7"] - 3, L(8), K["pena"] - 2, K["e8"] - 3]: whoosh(E, fr(c))
boing(E, fr(K["test"] + 15), 0.12); thump(E, fr(K["test"] + 26), 0.15)
noise_bed(E, fr(K["ele3"]), fr(K["carro3"] - K["ele3"]), 80, 400, 0.14, 0.5, 2)        # tyre groaning under load
noise_bed(E, fr(K["ele3"]), fr(L(4) - K["ele3"]), 1500, 6000, 0.03, 0.7, 6)             # heat sizzle
for f in (L(4), K["com20"], K["com40"]):
    for d in (0, 0.18, 0.36): ping(E, fr(f) + d, 0.05)
noise_bed(E, fr(L(5)), fr(L(6) - L(5)), 300, 3000, 0.16, 0.5, 2)                        # tyre on wet road
noise_bed(E, F("flutua") - 0.2, fr(L(6)) - F("flutua") + 0.2, 1500, 7000, 0.2, 0.6, 8)  # spray / skid hiss
gasp(E, F("flutua") + 0.2, 0.1, 0.8)
noise_bed(E, F("molhado") + 0.1, 0.7, 2000, 7000, 0.2, 0.5, 9); boing(E, F("molhado") + 0.3, 0.12); thump(E, F("molhado") + 0.7, 0.2)
bang(E, F("infracao"), 0.5)
bang(E, F("culpado"), 1.0)
for d in (0, 0.25, 0.5): ping(E, F("pena") + 0.2 + d, 0.06)
ping(E, F("olho") - 0.3, 0.12)
mix(E, "ep5/mix.wav")
