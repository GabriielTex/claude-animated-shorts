import React from "react";
import { Composition } from "remotion";
import { Tribunal, TRIBUNAL_FRAMES } from "./t/Tribunal";
import { makeShell } from "./ep/Shell";
import { EP2 } from "./ep/ep2";
import { EP3 } from "./ep/ep3";
const Ep2 = makeShell(EP2);
const Ep3 = makeShell(EP3);
export const Root: React.FC = () => (<>
  <Composition id="Tribunal" component={Tribunal} durationInFrames={TRIBUNAL_FRAMES} fps={30} width={720} height={1280} />
  <Composition id="Ep2" component={Ep2} durationInFrames={EP2.total} fps={30} width={720} height={1280} />
  <Composition id="Ep3" component={Ep3} durationInFrames={EP3.total} fps={30} width={720} height={1280} />
</>);
