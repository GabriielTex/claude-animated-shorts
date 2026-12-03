import sys; sys.path.insert(0, ".")
from synth import *
END = 1794
E = Ep("ep8", END); L, Le = E.L, E.Le
def wl(l, w, n=0):
    hits = [x for x in E.words if x["line"] == l and re.sub(r"[^\w-]", "", x["w"]).lower() == w]; return round(hits[n]["s"] * 30)
K = dict(crime=wl(0, "crime"), gavel1=Le(0) + 3, test=wl(1, "testemunha"), pressao=wl(2, "pressão"), a2=wl(2, "a", 2), valvula=wl(2, "válvula"),
         resseca=wl(3, "resseca"), endurece=wl(3, "endurece"), racha=wl(3, "racha"), perde=wl(3, "perde"), escapa=wl(4, "escapa"), chiado=wl(4, "chiado"),
         agua=wl(4, "água"), feijao=wl(4, "feijão"), queima=wl(5, "queima"), trocar7=wl(7, "trocar"), selo=wl(7, "selo"),
         culpado=wl(8, "culpado"), pena=wl(8, "pena"), e8=wl(8, "e"), olho=wl(8, "olho"))
F = lambda k: fr(K[k])
drone(E, 0, F("gavel1") + 0.2, 0.16); pad(E, CH["Dm"], 0, F("gavel1"), 0.08); timp(E, F("gavel1"), 0.9, 55)
theme(E, fr(L(1)), fr(L(2)), motif=[62, 65, 64, 57, 62, 60, 58, 57])
theme(E, fr(L(2)), fr(L(3)), chords=("F", "C", "Dm", "A"), cut=1400, ticks=False)
drone(E, fr(L(3)), fr(L(5)) - fr(L(3)), 0.17)
for i, c in enumerate(["Dm", "Bb", "Gm", "A", "Dm", "Bb", "A", "Dm"]): pad(E, CH[c], fr(L(3)) + i * 1.8, 2.0, 0.07 + i * 0.01, 900 + i * 220)
for f, g in [(K["resseca"], 0.35), (K["endurece"], 0.45), (K["racha"], 0.55)]: timp(E, fr(f), g, 60)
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
for c in [L(2), K["a2"] - 3, L(3), L(4), K["agua"] - 3, L(5), L(6), L(7), K["trocar7"] - 4, L(8), K["pena"] - 2, K["e8"] - 3]: whoosh(E, fr(c))
boing(E, fr(K["test"] + 15), 0.12); thump(E, fr(K["test"] + 26), 0.12)
noise_bed(E, fr(L(2)), fr(L(3) - L(2)), 200, 1200, 0.08, 0.5, 3)          # burner
noise_bed(E, F("valvula") - 1.0, fr(L(3)) - F("valvula") + 1.0, 3000, 9000, 0.12, 0.6, 7)   # valve hiss + jiggle
for i in range(6): pop(E, F("valvula") - 0.9 + i * 0.25, 0.05)
for f in ("endurece", "racha", "perde"): clank(E, F(f), 0.06, 300)
noise_bed(E, F("escapa"), fr(L(6)) - F("escapa"), 2500, 9000, 0.22, 0.4, 9)   # steam leaking all around
for i in range(5): ping(E, F("agua") + i * 0.3, 0.04)
gasp(E, F("queima") + 0.1, 0.12, 0.8); thump(E, F("queima") + 0.3, 0.12)
noise_bed(E, fr(L(6)) + 0.2, fr(L(7) - L(6)) - 0.2, 3000, 9000, 0.14, 0.5, 12)  # fizz from the cork
bang(E, F("selo"), 0.5)
bang(E, F("culpado"), 1.0)
for d in (0, 0.25, 0.5): ping(E, F("pena") + 0.2 + d, 0.06)
ping(E, F("olho") - 0.3, 0.12)
mix(E, "ep8/mix.wav")
