import sys, soundfile as sf, numpy as np
from kokoro_onnx import Kokoro
k = Kokoro("kokoro-v1.0.onnx", "voices-v1.0.bin")
print([v for v in k.get_voices() if v.startswith('p')])
voice = sys.argv[1]; speed=float(sys.argv[2])
lines=[l.strip() for l in open('lines.txt') if l.strip()]
for i,l in enumerate(lines):
    s, sr = k.create(l, voice=voice, speed=speed, lang="pt-br")
    sf.write(f"{voice}_{i}.wav", s, sr); print(i, len(s)/sr)
