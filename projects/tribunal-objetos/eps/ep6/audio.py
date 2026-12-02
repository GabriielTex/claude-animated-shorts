import sys; sys.path.insert(0, ".")
from synth import *
E = Ep("ep6", 1798); L, Le = E.L, E.Le
def wl(l, w, n=0):
    hits = [x for x in E.words if x["line"] == l and re.sub(r"[^\w-]", "", x["w"]).lower() == w]; return round(hits[n]["s"] * 30)
K = dict(crime=wl(0, "crime"), mesma=wl(0, "mesma"), gavel1=Le(0) + 3, test=wl(1, "testemunha"), arrancar=wl(2, "arrancar"), para=wl(2, "para"),
         sexto=wl(3, "sexto"), decimo=wl(3, "décimo"), espanador=wl(3, "espanador"), a4=wl(4, "a"), barulho=wl(4, "barulho"), bacterias=wl(5, "bactérias"),
         vassoura=wl(6, "vassoura"), tres=wl(7, "três"), culpado=wl(8, "culpado"), pena=wl(8, "pena"), a8=wl(8, "a"), lixo=wl(8, "lixo"), e8=wl(8, "e"), olho=wl(8, "olho"))
F = lambda k: fr(K[k])
END = 1798
drone(E, 0, F("gavel1") + 0.2, 0.16); pad(E, CH["Dm"], 0, F("gavel1"), 0.08); timp(E, F("gavel1"), 0.9, 55)
theme(E, fr(L(1)), fr(L(2)), motif=[62, 65, 64, 57, 62, 60, 58, 57])
theme(E, fr(L(2)), fr(L(3)), chords=("F", "C", "Dm", "A"), cut=1400, ticks=False)
drone(E, fr(L(3)), fr(L(5)) - fr(L(3)), 0.17)
for i, c in enumerate(["Dm", "Bb", "Gm", "A", "Dm", "Bb", "A", "Dm"]): pad(E, CH[c], fr(L(3)) + i * 1.8, 2.0, 0.07 + i * 0.01, 900 + i * 220)
for f, g in [(L(3), 0.35), (K["sexto"], 0.45), (K["decimo"], 0.55)]: timp(E, fr(f), g, 60)
drone(E, fr(L(5)), fr(L(7)) - fr(L(5)), 0.2, 25)
for i, c in enumerate(["Gm", "A", "Dm", "Bb", "A", "Dm"]): pad(E, CH[c], fr(L(5)) + i * 1.6, 1.8, 0.1, 1100)
timp(E, F("bacterias"), 0.7, 46)
theme(E, fr(L(7)), fr(L(8)), chords=("Dm", "Gm", "A", "Dm"), cut=1100)
timp(E, F("culpado"), 1.0, 45); pad(E, CH["Dm"] + [38], F("culpado"), 2.6, 0.14, 1500)
pad(E, CH["F"], F("pena"), 2.4, 0.08, 1500); pad(E, CH["C"], F("pena") + 2.2, 1.6, 0.08, 1500)
for i, m in enumerate([65, 69, 72, 74]): piano(E, m, F("pena") + 0.3 + i * 0.6, 2.5, 0.08)
drone(E, F("e8") - 0.5, fr(END) - F("e8") + 0.5, 0.14)
timp(E, F("olho"), 0.9, 42); pad(E, [38, 50, 53, 56], F("olho"), 2.0, 0.12, 700)
# sfx
rain(E, 0, fr(L(2))); rain(E, fr(L(7)), fr(K["pena"] - 2))
bang(E, F("gavel1"), 0.9)
for c in [L(2), K["para"] - 3, L(3), K["sexto"] - 3, K["decimo"] - 3, L(4), K["a4"] - 3, L(5), L(6), L(7), K["tres"] - 4, L(8), K["pena"] - 2, K["a8"] - 3, K["e8"] - 3]: whoosh(E, fr(c))
boing(E, fr(K["test"] + 15), 0.12); thump(E, fr(K["test"] + 26), 0.12)
noise_bed(E, fr(L(2)), fr(K["para"] - L(2)), 2000, 8000, 0.08, 0.5, 14)      # scrubbing
for f in (K["arrancar"], K["arrancar"] + 8, K["arrancar"] + 16): pop(E, fr(f), 0.08)
for f in (L(3), K["sexto"], K["decimo"]): flutter(E, fr(f), 0.3, 0.06)
boing(E, F("espanador") + 0.1, 0.1)
noise_bed(E, fr(L(4)), fr(L(5) - L(4)), 1500, 7000, 0.12, 0.5, 14)            # frayed scrub
noise_bed(E, F("barulho"), 0.9, 800, 5000, 0.2, 0.5, 18)
for i in range(6): pop(E, fr(L(5)) + 0.6 + i * 0.55, 0.06)                     # germs popping in
for i in range(5): ping(E, fr(L(5)) + 0.3 + i * 0.8, 0.03)                     # drips
noise_bed(E, fr(L(6)), fr(L(7) - L(6)), 300, 3000, 0.12, 0.5, 2.5)            # broom sweeping
bang(E, F("tres"), 0.5)
bang(E, F("culpado"), 1.0)
for d in (0, 0.25, 0.5): ping(E, F("pena") + 0.2 + d, 0.06)
thump(E, F("lixo") + 0.3, 0.2); clank(E, F("lixo") + 0.35, 0.12, 900)
ping(E, F("olho") - 0.3, 0.12)
mix(E, "ep6/mix.wav")
