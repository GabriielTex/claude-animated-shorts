import sys; sys.path.insert(0, ".")
from synth import *
E = Ep("ep2", 1770); wf, L, Le = E.wf, E.L, E.Le
K = dict(crime=wf("Crime"), filtro0=wf("filtro"), gavel1=Le(0) + 3, test=wf("Testemunha"), telinha=wf("telinha"), fab=wf("fabricantes"),
         terc=wf("terceiro"), sexto=wf("sexto"), resp=wf("respirar"), aparelho=wf("aparelho"), gela=wf("gela"), conta=wf("conta"), sobe=wf("sobe"),
         mofo=wf("mofo"), bact=wf("bactéria"), esse=wf("esse"), rosto=wf("rosto"), culpado=wf("culpado"), pena=wf("Pena"), agua=wf("água"),
         test2=wf("testemunha", 1), ela3=wf("ela", 2), olho=wf("olho"))
F = lambda k: fr(K[k]) if isinstance(k, str) else fr(k)
# ---- music ----
drone(E, 0, F("gavel1") + 0.2, 0.16); pad(E, CH["Dm"], 0, F("gavel1"), 0.08)
timp(E, F("gavel1"), 0.9, 55)
theme(E, fr(L(1)), fr(L(2)), motif=[62, 65, 64, 57, 62, 60, 58, 57])
theme(E, fr(L(2)), fr(L(3)), chords=("Dm", "F", "C", "A"), cut=1400, ticks=False); pulse(E, fr(L(2)), fr(L(3)))
drone(E, fr(L(3)), fr(L(4)) - fr(L(3)), 0.17)
for i, c in enumerate(["Dm", "Bb", "Gm", "A"]): pad(E, CH[c], fr(L(3)) + i * 1.95, 2.1, 0.08 + i * 0.02, 1200 + i * 400)
tt = fr(L(3))
while tt < fr(L(4)) - 0.1: tick(E, tt, 0.09); tt += (60 / 70) / (1 + (tt - fr(L(3))) / 8)
for k, f in enumerate([L(3), K["terc"], K["sexto"]]): timp(E, fr(f), 0.35 + 0.1 * k, 60)
drone(E, fr(L(4)), fr(L(5)) - fr(L(4)), 0.2)
for i, c in enumerate(["Dm", "Bb", "A", "Dm"]): pad(E, CH[c], fr(L(4)) + i * 1.8, 2.0, 0.11, 1100)
timp(E, F("sobe"), 0.7, 48)
t = fr(L(5))
for i in range(int((fr(L(6)) - t) / (60 / 140))): pluck(E, [62, 65, 69, 65][i % 4] - (12 if i % 8 >= 4 else 0), t + i * 60 / 140, 0.07)
drone(E, fr(L(6)), fr(L(7)) - fr(L(6)), 0.2, 25)
for i, c in enumerate(["Gm", "A", "Dm", "A"]): pad(E, CH[c], fr(L(6)) + i * 1.75, 2.0, 0.1, 1000)
timp(E, F("bact"), 0.5, 52)
timp(E, F("culpado"), 1.0, 45); pad(E, CH["Dm"] + [38], F("culpado"), 2.6, 0.14, 1500)
pad(E, CH["F"], F("agua"), 2.4, 0.08, 1500); pad(E, CH["C"], F("agua") + 2.2, 2.4, 0.08, 1500)
for i, m in enumerate([65, 69, 72, 74]): piano(E, m, F("test2") + i * 0.6, 2.5, 0.09)
drone(E, F("ela3") - 0.5, fr(1770) - F("ela3") + 0.5, 0.14)
timp(E, F("olho"), 0.9, 42); pad(E, [38, 50, 53, 56], F("olho"), 2.0, 0.12, 700)
# ---- sfx ----
for a, b in [(0, L(2)), (K["aparelho"] - 3, K["conta"] - 12), (L(7), K["agua"] - 6), (K["test2"] - 3, K["ela3"] - 4)]: rain(E, fr(a), fr(b))
bang(E, F("gavel1"), 0.9)
for c in [L(2), K["fab"] - 4, L(3), K["terc"] - 5, K["sexto"] - 5, L(4), K["aparelho"] - 3, K["conta"] - 12, L(5), L(6), K["esse"] - 4, L(7), K["agua"] - 6, K["test2"] - 3, K["ela3"] - 4]: whoosh(E, fr(c))
boing(E, fr(K["test"] + 17), 0.12); clank(E, fr(K["test"] + 33), 0.12, 1400)
cough(E, fr(L(2)) - 1.1, 0.18)
noise_bed(E, fr(L(2)), fr(K["fab"] - L(2)), 300, 3000, 0.10, 0.2, 0.4)       # healthy airflow
noise_bed(E, fr(L(4)), fr(K["aparelho"] - L(4)), 150, 900, 0.14, 0.6, 1.3)    # strained, wheezing airflow
noise_bed(E, fr(L(4)), fr(K["aparelho"] - L(4)), 80, 200, 0.18)                # motor hum
cough(E, F("resp") + 0.4, 0.22)
gasp(E, fr(K["aparelho"]) + 0.3, 0.12, 0.8)
flutter(E, fr(K["conta"] - 10), 1.2, 0.12); clank(E, F("sobe"), 0.2, 600)
for i in range(int((fr(L(6)) - fr(L(5))) / 0.36)): thump(E, fr(L(5)) + i * 0.36, 0.18 if i % 2 else 0.12, 70)
for i in range(0, int((fr(L(6)) - fr(L(5))) / 0.72)): gasp(E, fr(L(5)) + 0.2 + i * 0.72, 0.05, 0.3)
for i in range(5): pop(E, fr(K["bact"] - 8 + i * 4) + 0.15, 0.08)
noise_bed(E, fr(K["esse"] - 4), fr(L(7) - K["esse"] + 4), 200, 1500, 0.07, 0.4, 0.25)  # sleeping room air
gasp(E, F("rosto") + 0.6, 0.06, 1.0)
bang(E, F("culpado"), 1.0); bang(E, F("pena"), 0.6)
noise_bed(E, fr(K["agua"] - 6), fr(K["test2"] - K["agua"] + 3), 400, 6000, 0.18, 0.15, 7)  # running water
for i in range(14): pop(E, fr(K["agua"]) + 0.4 + i * 0.18, 0.05)
gasp(E, fr(K["test2"]) + 0.8, 0.1, 1.2)
ping(E, F("olho") - 0.3, 0.12)
mix(E, "ep2/mix.wav")
