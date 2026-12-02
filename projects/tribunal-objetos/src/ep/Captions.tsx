// Karaoke captions: chunks of up to 3 words, the word being spoken lights up yellow and pops.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { Wd } from "./kit";


type Chunk = { words: Wd[]; a: number; b: number };
const chunksOf = (words: Wd[]): Chunk[] => {
  const out: Chunk[] = []; let cur: Wd[] = [];
  const push = () => { if (cur.length) out.push({ words: cur, a: cur[0].s, b: cur[cur.length - 1].e }); cur = []; };
  words.forEach((w, i) => {
    if (cur.length && (cur[0].line !== w.line || cur.length >= 3)) push();
    cur.push(w);
    const next = words[i + 1];
    const short = w.w.replace(/[^\p{L}]/gu, "").length <= 3 && next && next.line === w.line; // keep "a", "do", "no" with the next word
    if (/[.,:!?]$/.test(w.w) && !(short && cur.length < 2)) push();
  });
  push();
  // each chunk stays up until the next one starts (or 0.5 s after its last word when there is a pause)
  return out.map((c, i) => ({ ...c, b: Math.min(out[i + 1]?.a ?? c.b + 0.6, c.b + 0.5) }));
};
const cache = new WeakMap<Wd[], Chunk[]>();

const clean = (s: string) => s.replace(/\.\.\.$/, "…").toUpperCase();

export const Captions: React.FC<{ words: Wd[] }> = ({ words }) => {
  const f = useCurrentFrame(), t = f / 30;
  if (!cache.has(words)) cache.set(words, chunksOf(words));
  const CHUNKS = cache.get(words)!;
  const c = CHUNKS.find((x) => t >= x.a - 0.03 && t < x.b);
  if (!c) return null;
  const inT = Math.min(1, (t - c.a + 0.03) / 0.12);
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center" }}>
      <div style={{
        position: "absolute", top: 1290, width: 980, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 34px",
        transform: `scale(${0.92 + 0.08 * inT})`, opacity: inT,
      }}>
        {c.words.map((w, i) => {
          const active = t >= w.s - 0.03 && t < w.e + 0.02, done = t >= w.e;
          const pop = active ? 1 + 0.07 * Math.max(0, 1 - (t - w.s) / 0.15) : 1;
          return (
            <span key={i} style={{
              fontFamily: "Montserrat", fontWeight: 900, fontSize: 96, lineHeight: 1.12, letterSpacing: -1,
              color: active ? "#FFD23F" : done ? "#FFFFFF" : "rgba(255,255,255,0.78)",
              WebkitTextStroke: "14px #0a0a0f", paintOrder: "stroke fill",
              textShadow: "0 8px 18px rgba(0,0,0,0.65)",
              display: "inline-block", whiteSpace: "nowrap", transform: `scale(${pop}) rotate(${active ? -1.5 : 0}deg)`,
            }}>{clean(w.w)}</span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
