# usage: python3 voice.py ep2 [rate]  -> ep2/voice.wav, ep2/words.json (absolute times, line index), ep2/lines/*.mp3
import asyncio, json, os, sys, subprocess, certifi
certifi.where = lambda: "/root/.ccr/ca-bundle.crt"
import edge_tts, numpy as np, soundfile as sf
ep = sys.argv[1]; rate = sys.argv[2] if len(sys.argv) > 2 else "+12%"
PROXY = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
lines = [l.rstrip("\n") for l in open(f"{ep}/lines.txt") if l.strip()]
os.makedirs(f"{ep}/lines", exist_ok=True)
async def one(i, l):
    text = l.split("|")[0].strip()
    c = edge_tts.Communicate(text, "pt-BR-AntonioNeural", rate=rate, boundary="WordBoundary", proxy=PROXY)
    words = []
    with open(f"{ep}/lines/l{i}.mp3", "wb") as f:
        async for ch in c.stream():
            if ch["type"] == "audio": f.write(ch["data"])
            elif ch["type"] == "WordBoundary": words.append({"w": ch["text"], "s": ch["offset"] / 1e7, "e": (ch["offset"] + ch["duration"]) / 1e7})
    return words
async def main():
    SR = 48000; out = []; allw = []; t = 0.5
    for i, l in enumerate(lines):
        gap = float(l.split("|")[1]) if "|" in l else 0.35
        ws = await one(i, l)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{ep}/lines/l{i}.mp3", "-ar", str(SR), "-ac", "1", f"{ep}/lines/l{i}.wav"], check=True)
        a, _ = sf.read(f"{ep}/lines/l{i}.wav")
        # trim leading/trailing silence
        nz = np.where(np.abs(a) > 0.01)[0]; s0 = max(0, nz[0] - int(0.03 * SR)); s1 = min(len(a), nz[-1] + int(0.08 * SR))
        a = a[s0:s1]; off = s0 / SR
        if not out: out.append(np.zeros(int(t * SR)))
        toks = l.split("|")[0].split(); ti = 0
        norm = lambda x: "".join(ch for ch in x.lower() if ch.isalnum())
        for w in ws:
            for j in range(ti, len(toks)):
                if norm(toks[j]) == norm(w["w"]): w["w"] = toks[j]; ti = j + 1; break
        for w in ws: allw.append({"w": w["w"], "s": round(t + w["s"] - off, 3), "e": round(t + w["e"] - off, 3), "line": i})
        out.append(a); out.append(np.zeros(int(gap * SR))); t += len(a) / SR + gap
    v = np.concatenate(out); sf.write(f"{ep}/voice.wav", v, SR)
    json.dump(allw, open(f"{ep}/words.json", "w"), ensure_ascii=False)
    print(ep, "dur", round(len(v) / SR, 2), "words", len(allw))
asyncio.run(main())
