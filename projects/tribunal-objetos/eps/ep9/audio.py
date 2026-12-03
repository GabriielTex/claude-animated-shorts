import sys; sys.path.insert(0, ".")
from synth import *
END = 1764
E = Ep("ep9", END); L, Le = E.L, E.Le
def wl(l, w, n=0):
    hits = [x for x in E.words if x["line"] == l and re.sub(r"[^\w-]", "", x["w"]).lower() == w]; return round(hits[n]["s"] * 30)
K = dict(crime=wl(0, "crime"), apitando=wl(0, "apitando"), gavel1=Le(0) + 3, test=wl(1, "testemunha"), ha=wl(1, "há"), gritar=wl(2, "gritar"),
         bipe=wl(3, "bipe"), minuto=wl(3, "minuto"), era=wl(3, "era"), fraca=wl(3, "fraca"), tirou=wl(4, "tirou"), e4=wl(4, "e"), mudo=wl(4, "mudo"),
         acorda=wl(5, "acorda"), cortar=wl(6, "cortar"), tocou=wl(6, "tocou"), troque=wl(7, "troque"),
         culpado=wl(8, "culpado"), pena=wl(8, "pena"), e8=wl(8, "e"), olho=wl(8, "olho"))
F = lambda k: fr(K[k])
drone(E, 0, F("gavel1") + 0.2, 0.16); pad(E, CH["Dm"], 0, F("gavel1"), 0.08); timp(E, F("gavel1"), 0.9, 55)
theme(E, fr(L(1)), fr(L(2)), motif=[62, 65, 64, 57, 62, 60, 58, 57])
theme(E, fr(L(2)), fr(L(3)), chords=("F", "C", "Dm", "A"), cut=1400, ticks=False)
drone(E, fr(L(3)), fr(L(5)) - fr(L(3)), 0.17)
for i, c in enumerate(["Dm", "Bb", "Gm", "A", "Dm", "Bb", "A", "Dm"]): pad(E, CH[c], fr(L(3)) + i * 1.8, 2.0, 0.07 + i * 0.01, 900 + i * 220)
timp(E, F("era"), 0.4, 60)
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
def beep(t0, dur, g, hz=3200):
    n = int(dur * SR); tt = np.arange(n) / SR; add(E.sfx, np.sign(np.sin(2 * np.pi * hz * tt)) * 0.5 * np.minimum(1, (dur - tt) * 60), t0, g)
beep(F("apitando") + 0.1, 0.08, 0.05)
for c in [K["ha"] - 3, L(2), L(3), K["era"] - 3, L(4), K["e4"] - 3, L(5), L(6), L(7), K["troque"] - 4, L(8), K["pena"] - 2, K["e8"] - 3]: whoosh(E, fr(c))
boing(E, fr(K["test"] + 15), 0.12); thump(E, fr(K["test"] + 26), 0.12)
noise_bed(E, fr(L(2)), fr(L(3) - L(2)), 200, 1500, 0.1, 0.5, 1)           # smoke rumble
t = F("gritar") - 0.45
while t < fr(L(3)) - 0.1: beep(t, 0.25, 0.06); t += 0.4                    # alarm
for c in (K["bipe"], K["minuto"] + 12, K["fraca"] - 2): beep(fr(c), 0.07, 0.07)
clank(E, F("tirou") - 0.1, 0.1, 900); thump(E, F("tirou") + 0.4, 0.18)       # battery pulled, hits floor
noise_bed(E, fr(K["e4"]), fr(L(5) - K["e4"]), 200, 1500, 0.08, 0.5, 1)      # silent smoke
noise_bed(E, fr(L(5)), fr(L(6) - L(5)), 100, 900, 0.1, 0.5, 1)
t = F("acorda") - 0.3
while t < fr(L(6)) - 0.1: beep(t, 0.25, 0.06); t += 0.4
gasp(E, F("acorda") + 0.2, 0.12, 0.8)
for i in range(3): ping(E, fr(L(6)) + 0.3 + i * 0.35, 0.07)                 # doorbell
clank(E, F("tocou"), 0.1, 1500)
bang(E, F("troque"), 0.5)
bang(E, F("culpado"), 1.0)
beep(F("pena") + 0.3, 0.07, 0.05, 2400); beep(F("pena") + 0.45, 0.07, 0.05, 3200)
ping(E, F("olho") - 0.3, 0.12)
mix(E, "ep9/mix.wav")
