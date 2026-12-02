import sys; sys.path.insert(0, ".")
from synth import *
E = Ep("ep3", 1892); wf, L, Le = E.wf, E.L, E.Le
def wl(l, w, n=0):
    hits = [x for x in E.words if x["line"] == l and re.sub(r"[^\w-]", "", x["w"]).lower() == w]; return round(hits[n]["s"] * 30)
K = dict(crime=wf("Crime"), e0=wl(0, "e"), gavel1=Le(0) + 3, test=wf("Testemunha"), corrente=wl(2, "corrente"), mas=wl(3, "mas"),
         estalo=wf("estalo"), outro=wf("outro"), ate=wf("Até"), gelada=wf("gelada"), arreb=wf("arrebentou"), voce5=wl(5, "você"), emendou=wf("emendou"),
         mais2=wl(6, "mais", 1), esq2=wl(6, "esquenta"), derrete=wf("derrete"), fiacao=wf("fiação"), nela=wf("nela"), ela8=wl(8, "ela"),
         culpado=wf("culpado"), emendada2=wl(9, "emendada"), lixo=wf("lixo"), uma9=wl(9, "uma"), e9=wl(9, "e"), olho=wf("olho"))
F = lambda k: fr(K[k])
drone(E, 0, F("gavel1") + 0.2, 0.16); pad(E, CH["Dm"], 0, F("gavel1"), 0.08); timp(E, F("gavel1"), 0.9, 55)
theme(E, fr(L(1)), fr(L(2)), motif=[62, 65, 64, 57, 62, 60, 58, 57])
theme(E, fr(L(2)), fr(L(4)), chords=("Dm", "F", "C", "A"), cut=1400, ticks=False); pulse(E, fr(L(2)), fr(L(4)))
drone(E, fr(L(4)), fr(L(5)) - fr(L(4)), 0.17)
for i, c in enumerate(["Dm", "Bb", "Gm", "A"]): pad(E, CH[c], fr(L(4)) + i * 1.5, 1.7, 0.08 + i * 0.02, 1200 + i * 400)
n = int(1.2 * SR); add(E.mus, np.sin(2 * np.pi * mtof(81) * np.arange(n) / SR) * env_adsr(n, 0.3, 0.1, 1, 0.02), F("ate"), 0.03)
timp(E, F("arreb"), 0.7, 50)
drone(E, fr(L(5)), fr(L(7)) - fr(L(5)), 0.2, 25)
for i, c in enumerate(["Gm", "A", "Dm", "Bb", "Gm", "A"]): pad(E, CH[c], fr(L(5)) + i * 1.9, 2.1, 0.1 + 0.01 * i, 1000 + 150 * i)
timp(E, F("emendou"), 0.6, 50); timp(E, F("derrete"), 0.5, 52)
t = fr(L(7))
for i in range(int((fr(L(8)) - t) / (60 / 140))): pluck(E, [62, 65, 69, 65][i % 4] - (12 if i % 8 >= 4 else 0), t + i * 60 / 140, 0.07)
theme(E, fr(L(8)), fr(L(9)), chords=("F", "C", "Dm", "A"), cut=1200)
timp(E, F("culpado"), 1.0, 45); pad(E, CH["Dm"] + [38], F("culpado"), 2.6, 0.14, 1500)
pad(E, CH["F"], F("uma9"), 2.4, 0.08, 1500)
for i, m in enumerate([65, 69, 72, 74]): piano(E, m, F("uma9") + i * 0.5, 2.5, 0.09)
drone(E, F("e9") - 0.5, fr(1892) - F("e9") + 0.5, 0.14)
timp(E, F("olho"), 0.9, 42); pad(E, [38, 50, 53, 56], F("olho"), 2.0, 0.12, 700)
# sfx
for a, b in [(0, L(2)), (L(5), L(6)), (K["fiacao"] - 6, L(7)), (L(8), K["ela8"] - 3), (L(9), K["uma9"] - 3)]: rain(E, fr(a), fr(b))
bang(E, F("gavel1"), 0.9)
for c in [L(2), L(3), K["mas"] - 4, L(4), K["ate"] - 4, K["arreb"] - 6, L(5), K["voce5"] - 2, L(6), K["fiacao"] - 6, L(7), L(8), K["ela8"] - 3, L(9), K["emendada2"] - 4, K["uma9"] - 3, K["e9"] - 2]: whoosh(E, fr(c))
boing(E, fr(K["test"] + 15), 0.12); clank(E, fr(K["test"] + 29), 0.12, 1400)
clank(E, fr(L(2)) + 0.6, 0.15, 900)
noise_bed(E, fr(L(2)) + 1, fr(L(3) - L(2)) - 1, 400, 6000, 0.12, 0.15, 7)     # water
noise_bed(E, fr(K["corrente"]), fr(L(3) - K["corrente"]), 60, 130, 0.12)        # electric hum
noise_bed(E, fr(K["mas"]), fr(L(4) - K["mas"]), 400, 6000, 0.14, 0.15, 7)
clank(E, fr(K["mas"] + 20), 0.25, 700); zap(E, fr(K["mas"] + 22), 0.35, 0.25)
zap(E, F("estalo"), 0.5, 0.4); zap(E, F("outro"), 0.4, 0.35)
noise_bed(E, fr(L(4)), fr(K["arreb"] - L(4)), 400, 6000, 0.14, 0.15, 7)
gasp(E, F("gelada") + 0.3, 0.16, 0.7)
zap(E, F("arreb") - 0.05, 0.25, 0.45); clank(E, F("arreb"), 0.3, 2200)
gasp(E, fr(K["voce5"]), 0.1)
noise_bed(E, fr(L(6)), fr(K["fiacao"] - L(6)), 60, 140, 0.16)
noise_bed(E, fr(K["mais2"]), fr(K["fiacao"] - K["mais2"]), 1500, 7000, 0.06, 0.7, 9)   # sizzle
noise_bed(E, fr(K["esq2"]), fr(K["fiacao"] - K["esq2"]), 300, 2000, 0.1, 0.5, 2)
cough(E, fr(K["fiacao"] + 4), 0.2)
noise_bed(E, fr(L(7)), fr(K["nela"] - L(7)), 300, 1200, 0.05, 0.6, 0.5)  # rope creak
for i in range(4): clank(E, fr(K["nela"]) - 0.4 + i * 0.1, 0.06, 900 + 200 * i)
land = fr(K["nela"] + 2) + (3.5 / 4.9) ** 0.5
whoosh(E, land, 0.3, 0.6); bang(E, land, 1.0)
for i, m in enumerate([40, 43, 47, 50, 41]): piano(E, m, land + 0.01 * i, 2.2, 0.25)
flutter(E, fr(L(8)) + 0.2, 0.6, 0.1)
pop(E, fr(K["ela8"]) + 0.2, 0.1); clank(E, fr(K["ela8"] + 10), 0.15, 600)
bang(E, F("culpado"), 1.0)
for f in range(K["emendada2"], K["emendada2"] + 26, 7): clank(E, fr(f), 0.05, 2200)
boing(E, fr(K["lixo"] - 4), 0.12); clank(E, fr(K["lixo"] + 12), 0.3, 900)
clank(E, fr(K["uma9"] + 10), 0.2, 1300); noise_bed(E, fr(K["uma9"]), fr(K["e9"] - K["uma9"]), 400, 6000, 0.1, 0.15, 7)
ping(E, F("olho") - 0.3, 0.12)
mix(E, "ep3/mix.wav")
