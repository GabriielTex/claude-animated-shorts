import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useCurrentFrame, AbsoluteFill } from "remotion";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
export const Smoke: React.FC = () => { const f = useCurrentFrame();
  return <AbsoluteFill style={{background:"#000"}}><ThreeCanvas width={1080} height={1920} camera={{position:[0,0,5]}}>
    <ambientLight intensity={0.5}/><directionalLight position={[2,3,4]} intensity={2}/>
    <mesh rotation={[f*0.05,f*0.07,0]}><boxGeometry args={[1,1,1]}/><meshLambertMaterial color="#c08040"/></mesh>
    <EffectComposer multisampling={4}><Bloom/></EffectComposer>
  </ThreeCanvas></AbsoluteFill>; };
