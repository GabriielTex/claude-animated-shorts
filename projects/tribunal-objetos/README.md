# O Tribunal dos Objetos Silenciosos — ep. 1 "A Testemunha que Gritava"

Short vertical (63 s) feito com a skill cartoon-3d-short, adaptada: tribunal escuro, narração em português (Kokoro, voz pm_alex), legendas karaokê.

- `src/t/` — cena three.js + Remotion (world.ts = cenários, chars.ts = personagens, story.ts = planos/câmeras, Captions.tsx = legendas).
- `audio/` — gen.py (narração Kokoro), align.py (tempos das palavras), audio.py (trilha + efeitos + mix).
- Render: `node render.mjs Tribunal video out/scene.mp4` (720x1280), depois ampliar para 1080x1920 e juntar o áudio com ffmpeg.
