// Generic episode shell: three.js world posed per frame + ink/bloom/grade post + karaoke captions + flashes/fades.
import "@fontsource/montserrat/600.css";
import "@fontsource/montserrat/700.css";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";
import "@fontsource/anton/400.css";
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, noInkFallback } from "../t/ink";
import { GradeEffect, GradeParams } from "../t/grade";
import { Captions } from "./Captions";
import type { Wd } from "./kit";

export interface EpWorld { root: THREE.Group; update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene): void }
export type Episode = { total: number; flashes: number[]; words: Wd[]; makeWorld: () => EpWorld };

const GRADE_DARK: GradeParams = {
  ky: [0, 0.075, 0.23, 0.53, 0.8, 0.935, 1],
  sat: [0.85, 1.0, 1.0],
  tintS: [0.025, -0.01], tintM: [0.006, 0], tintH: [-0.012, 0.01],
  vig: [0.38, 0.32],
};
const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.7, luminanceThreshold: 1.0, luminanceSmoothing: 0.25, mipmapBlur: true, levels: 6, radius: 0.65 });
  const mip = b.mipmapBlurPass; const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};

const Inner: React.FC<{ ep: Episode }> = ({ ep }) => {
  const f = useCurrentFrame();
  const { camera, scene, gl } = useThree();
  const world = useMemo(() => ep.makeWorld(), [ep]);
  useMemo(() => { gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; }, [gl]);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera), bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }), grade: new GradeEffect(GRADE_DARK, 1),
  }), [camera, scene]);
  const post = useMemo(() => (
    <EffectComposer multisampling={0}>
      <primitive object={fx.ink} dispose={null} />
      <primitive object={fx.bloom} dispose={null} />
      <primitive object={fx.tone} dispose={null} />
      <primitive object={fx.grade} dispose={null} />
    </EffectComposer>
  ), [fx]);
  world.update(f, camera as THREE.PerspectiveCamera, scene);
  noInkFallback(world.root);
  return (<><primitive object={world.root} dispose={null} />{post}</>);
};

const useFonts = () => {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender("fonts"));
  useEffect(() => {
    Promise.all(["900 80px Montserrat", "800 80px Montserrat", "700 80px Montserrat", "600 80px Montserrat", "400 80px Anton"].map((x) => document.fonts.load(x)))
      .then(() => { setOk(true); continueRender(h); });
  }, [h]);
  return ok;
};

export const makeShell = (ep: Episode): React.FC => () => {
  const f = useCurrentFrame();
  const ok = useFonts();
  const noCaps = (getInputProps() as { caps?: boolean }).caps === false;
  if (!ok) return null;
  let flash = 0;
  for (const a of ep.flashes) if (f >= a && f < a + 4) flash = [0.9, 0.6, 0.35, 0.15][Math.floor(f - a)];
  const fadeIn = Math.max(0, 1 - f / 8), fadeOut = Math.max(0, Math.min(1, (f - (ep.total - 26)) / 22));
  return (
    <AbsoluteFill style={{ background: "#05060a" }}>
      <ThreeCanvas width={720} height={1280} gl={{ antialias: false, stencil: false, toneMappingExposure: 1.0 }} camera={{ fov: 40, near: 0.05, far: 400 }}>
        <Inner ep={ep} />
      </ThreeCanvas>
      {flash > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />}
      {!noCaps && <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: "scale(0.6666667)", transformOrigin: "0 0" }}><Captions words={ep.words} /></div>}
      {(fadeIn > 0 || fadeOut > 0) && <AbsoluteFill style={{ background: "#000", opacity: Math.max(fadeIn, fadeOut) }} />}
    </AbsoluteFill>
  );
};
