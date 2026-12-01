import React from "react";
import { Composition } from "remotion";
import { Tribunal, TRIBUNAL_FRAMES } from "./t/Tribunal";
export const Root: React.FC = () => (<>
  <Composition id="Tribunal" component={Tribunal} durationInFrames={TRIBUNAL_FRAMES} fps={30} width={720} height={1280} />
</>);
