import sys; sys.path.insert(0, ".")
from synth import *
END = 1810
E = Ep("ep7", END); L, Le = E.L, E.Le
def wl(l, w, n=0):
    hits = [x for x in E.words if x["line"] == l and re.sub(r"[^\w-]", "", x["w"]).lower() == w]; return round(hits[n]["s"] * 30)
K = dict(crime=wl(0, "crime"), gavel1=Le(0) + 3, test=wl(1, "testemunha"), e2=wl(2, "e"), dez=wl(3, "dez"), vinte=wl(3, "vinte"), minuto=wl(3, "minuto"),
         fecha=wl(4, "fecha"), trabalhar=wl(4, "trabalhar"), mais5=wl(5, "mais"), conta=wl(5, "conta"), organize=wl(7, "organize"), so7=wl(7, "só"),
         culpado=wl(8, "culpado"), pena=wl(8, "pena"), e8=wl(8, "e"), olho=wl(8, "olho"))
F = lambda k: fr(K[k])
drone(E, 0, F("gavel1") + 0.2, 0.16); pad(E, CH["Dm"], 0, F("gavel1"), 0.08); timp(E, F("gavel1"), 0.9, 55)
theme(E, fr(L(1)), fr(L(2)), motif=[62, 65, 64, 57, 62, 60, 58, 57])
theme(E, fr(L(2)), fr(L(3)), chords=("F", "C", "Dm", "A"), cut=1400, ticks=False)
drone(E, fr(L(3)), fr(L(5)) - fr(L(3)), 0.17)
for i, c in enumerate(["Dm", "Bb", "Gm", "A", "Dm", "Bb", "A", "Dm"]): pad(E, CH[c], fr(L(3)) + i * 1.8, 2.0, 0.07 + i * 0.01, 900 + i * 220)
tt = fr(L(3))
while tt < fr(L(4)) - 0.1: tick(E, tt, 0.09); tt += (60 / 70) / (1 + (tt - fr(L(3))) / 6)
for f, g in [(K["dez"], 0.35), (K["vinte"], 0.45), (K["minuto"], 0.55)]: timp(E, fr(f), g, 60)
drone(E, fr(L(5)), fr(L(7)) - fr(L(5)), 0.2, 25)
for i, c in enumerate(["Gm", "A", "Dm", "Bb", "A", "Dm"]): pad(E, CH[c], fr(L(5)) + i * 1.6, 1.8, 0.1, 1100)
theme(E, fr(L(7)), fr(L(8)), chords=("Dm", "Gm", "A", "Dm"), cut=1100)
timp(E, F("culpado"), 1.0, 45); pad(E, CH["Dm"] + [38], F("culpado"), 2.6, 0.14, 1500)
pad(E, CH["F"], F("pena"), 2.4, 0.08, 1500); pad(E, CH["C"], F("pena") + 2.2, 1.6, 0.08, 1500)
for i, m in enumerate([65, 69, 72, 74]): piano(E, m, F("pena") + 0.3 + i * 0.6, 2.5, 0.08)
drone(E, F("e8") - 0.5, fr(END) - F("e8") + 0.5, 0.14)
timp(E, F("olho"), 0.9, 42); pad(E, [38, 50, 53, 56], F("olho"), 2.0, 0.12, 700)
# sfx
rain(E, 0, fr(L(2))); rain(E, fr(L(7)), fr(K["pena"] - 2))
bang(E, F("gavel1"), 0.9)
SH = [L(2), K["e2"] - 3, L(3), K["dez"] - 3, L(4), L(5), K["mais5"] - 3, L(6), L(7), K["organize"] - 4, L(8), K["pena"] - 2, K["e8"] - 3]
for c in SH: whoosh(E, fr(c))
boing(E, fr(K["test"] + 15), 0.12); thump(E, fr(K["test"] + 26), 0.12)
noise_bed(E, fr(L(2)) + 0.3, 0.4, 300, 2500, 0.15, 0.5, 3)            # door seal pops
pop(E, fr(L(2)) + 0.35, 0.1)
noise_bed(E, fr(L(2)) + 0.6, fr(L(4) - L(2)) - 0.6, 60, 200, 0.12)     # fridge hum
noise_bed(E, F("e2"), fr(L(3) - K["e2"]), 400, 2500, 0.08, 0.6, 1.5)   # cold air spilling
for f in (K["dez"], K["vinte"], K["minuto"]):
    for d in (0, 0.18): ping(E, fr(f) + d, 0.05)
thump(E, F("fecha") - 0.05, 0.3); clank(E, F("fecha"), 0.08, 700)       # door closes
noise_bed(E, F("fecha") + 0.3, fr(L(5)) - F("fecha"), 40, 160, 0.22, 0.5, 30)  # compressor grinding
for i in range(4): thump(E, fr(L(5)) + 0.3 + i * 1.0, 0.12); pop(E, fr(L(5)) + 0.8 + i * 1.0, 0.06)
for f in (K["mais5"], K["conta"]): ping(E, fr(f), 0.06)
noise_bed(E, fr(L(6)), fr(L(7) - L(6)), 300, 3000, 0.12, 0.5, 2)       # AC air
bang(E, F("so7"), 0.5)
bang(E, F("culpado"), 1.0)
thump(E, F("pena") + 0.2, 0.2)
ping(E, F("olho") - 0.3, 0.12)
mix(E, "ep7/mix.wav")
