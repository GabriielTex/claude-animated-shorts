import asyncio, json, os, certifi
certifi.where = lambda: "/root/.ccr/ca-bundle.crt"
import edge_tts
PROXY = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
lines=[l.strip() for l in open('lines.txt') if l.strip()]
async def one(i,l):
    c=edge_tts.Communicate(l, "pt-BR-AntonioNeural", boundary="WordBoundary", proxy=PROXY)
    words=[]
    with open(f"edge/l{i}.mp3","wb") as f:
        async for ch in c.stream():
            if ch["type"]=="audio": f.write(ch["data"])
            elif ch["type"]=="WordBoundary": words.append({"w":ch["text"],"s":ch["offset"]/1e7,"e":(ch["offset"]+ch["duration"])/1e7})
    json.dump(words,open(f"edge/l{i}.json","w"),ensure_ascii=False)
    print(i,len(words),words[-1]["e"] if words else None)
async def main():
    for i,l in enumerate(lines): await one(i,l)
asyncio.run(main())
