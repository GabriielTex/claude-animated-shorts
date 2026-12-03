import sys; sys.path.insert(0, ".")
from synth import *
END = 1815
E = Ep("ep10", END); L, Le = E.L, E.Le
def wl(l, w, n=0):
    hits = [x for x in E.words if x["line"] == l and re.sub(r"[^\w-]", "", x["w"]).lower() == w]; return round(hits[n]["s"] * 30)
K = dict(crime=wl(0, "crime"), air=wl(0, "air"), micro=wl(0, "micro-ondas"), aquecedor=wl(0, "aquecedor"), gavel1=Le(0) + 3, test=wl(1, "testemunha"),
         ela1=wl(1, "ela"), dez=wl(2, "dez"), vinte=wl(2, "vinte"), ela2=wl(2, "ela"), tres=wl(3, "três"), mas=wl(3, "mas"), esquenta=wl(4, "esquenta"),
         fio=wl(4, "fio"), derrete=wl(4, "derrete"), cheiro=wl(5, "cheiro"), estalo=wl(5, "estalo"), proximo=wl(5, "próximo"), fogo=wl(5, "fogo"),
         caminhoes=wl(6, "caminhões"), ponte=wl(6, "ponte"), filtro=wl(7, "filtro"), eletricista=wl(7, "eletricista"),
         culpado=wl(8, "culpado"), pena=wl(8, "pena"), lixo=wl(8, "lixo"), e8=wl(8, "e"), olho=wl(8, "olho"))
F = lambda k: fr(K[k])
drone(E, 0, F("gavel1") + 0.2, 0.16); pad(E, CH["Dm"], 0, F("gavel1"), 0.08); timp(E, F("gavel1"), 0.9, 55)
theme(E, fr(L(1)), fr(L(2)), motif=[62, 65, 64, 57, 62, 60, 58, 57])
theme(E, fr(L(2)), fr(L(3)), chords=("F", "C", "Dm", "A"), cut=1400, ticks=False)
drone(E, fr(L(3)), fr(L(5)) - fr(L(3)), 0.17)
for i, c in enumerate(["Dm", "Bb", "Gm", "A", "Dm", "Bb", "A", "Dm"]): pad(E, CH[c], fr(L(3)) + i * 1.8, 2.0, 0.07 + i * 0.01, 900 + i * 220)
for f, g in [(K["tres"] - 8, 0.35), (K["tres"], 0.45), (K["tres"] + 8, 0.55)]: timp(E, fr(f), g, 60)
drone(E, fr(L(5)), fr(L(7)) - fr(L(5)), 0.2, 25)
for i, c in enumerate(["Gm", "A", "Dm", "Bb", "A", "Dm"]): pad(E, CH[c], fr(L(5)) + i * 1.6, 1.8, 0.1, 1100)
theme(E, fr(L(7)), fr(L(8)), chords=("Dm", "Gm", "A", "Dm"), cut=1100)
timp(E, F("culpado"), 1.0, 45); pad(E, CH["Dm"] + [38], F("culpado"), 2.6, 0.14, 1500)
pad(E, CH["F"], F("pena"), 2.4, 0.08, 1500); pad(E, CH["C"], F("pena") + 2.2, 1.6, 0.08, 1500)
for i, m in enumerate([65, 69, 72, 74]): piano(E, m, F("pena") + 0.3 + i * 0.6, 2.5, 0.08)
drone(E, F("e8") - 0.5, fr(END) - F("e8") + 0.5, 0.14)
timp(E, F("olho"), 0.9, 42); pad(E, [38, 50, 53, 56], F("olho"), 2.0, 0.12, 700)
# sfx
rain(E, fr(L(1)), fr(L(2))); rain(E, fr(L(7)), fr(K["pena"] - 2))
bang(E, F("gavel1"), 0.9)
for c in [K["crime"], L(1), K["ela1"] - 3, L(2), K["ela2"] - 3, L(3), K["mas"] - 3, L(4), K["fio"] - 3, L(5), K["proximo"] - 3, L(6), L(7), K["filtro"] - 4, L(8), K["pena"] - 2, K["e8"] - 3]: whoosh(E, fr(c))
for k in ("air", "micro", "aquecedor"): clank(E, F(k), 0.08, 1200)
boing(E, fr(K["test"] + 15), 0.12); thump(E, fr(K["test"] + 26), 0.12)
for f in (K["dez"], K["vinte"]): ping(E, fr(f), 0.06)
for d in (-8, 0, 8): clank(E, fr(K["tres"] + d), 0.08, 1200)
noise_bed(E, F("mas"), fr(L(6)) - F("mas"), 100, 140, 0.12, 0.6, 20)      # mains hum rising
noise_bed(E, F("esquenta"), fr(L(5)) - F("esquenta"), 1500, 7000, 0.05, 0.6, 6)  # heat tick
noise_bed(E, F("derrete") - 0.3, 1.2, 800, 5000, 0.1, 0.5, 6)              # melting sizzle
for i in range(6): pop(E, F("estalo") + i * 0.13, 0.1)                     # crackle
noise_bed(E, F("estalo"), 0.8, 2000, 9000, 0.15, 0.4, 25)
noise_bed(E, F("fogo") - 0.5, fr(L(6)) - F("fogo") + 0.5, 200, 5000, 0.35, 0.5, 9); bang(E, F("fogo"), 0.5)
noise_bed(E, fr(L(6)), fr(L(7) - L(6)), 60, 300, 0.15, 0.5, 2)              # trucks rumbling
for i in range(3): thump(E, F("caminhoes") + i * 0.17, 0.12)
clank(E, F("ponte") + 0.35, 0.12, 400); thump(E, F("ponte") + 0.4, 0.2)
bang(E, F("eletricista"), 0.5)
thump(E, F("lixo") + 0.3, 0.2); clank(E, F("lixo") + 0.35, 0.12, 900)
bang(E, F("culpado"), 1.0)

ping(E, F("olho") - 0.3, 0.12)
mix(E, "ep10/mix.wav")
