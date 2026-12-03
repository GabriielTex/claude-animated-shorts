import React from "react";
import { Composition } from "remotion";
import { Tribunal, TRIBUNAL_FRAMES } from "./t/Tribunal";
import { makeShell } from "./ep/Shell";
import { EP2 } from "./ep/ep2";
import { EP3 } from "./ep/ep3";
import { EP4 } from "./ep/ep4";
import { EP5 } from "./ep/ep5";
import { EP6 } from "./ep/ep6";
import { EP7 } from "./ep/ep7";
import { EP8 } from "./ep/ep8";
import { EP9 } from "./ep/ep9";
import { EP10 } from "./ep/ep10";
const Ep2 = makeShell(EP2);
const Ep3 = makeShell(EP3);
const Ep4 = makeShell(EP4);
const Ep5 = makeShell(EP5);
const Ep6 = makeShell(EP6);
const Ep7 = makeShell(EP7);
const Ep8 = makeShell(EP8);
const Ep9 = makeShell(EP9);
const Ep10 = makeShell(EP10);
export const Root: React.FC = () => (<>
  <Composition id="Tribunal" component={Tribunal} durationInFrames={TRIBUNAL_FRAMES} fps={30} width={720} height={1280} />
  <Composition id="Ep2" component={Ep2} durationInFrames={EP2.total} fps={30} width={720} height={1280} />
  <Composition id="Ep3" component={Ep3} durationInFrames={EP3.total} fps={30} width={720} height={1280} />
  <Composition id="Ep4" component={Ep4} durationInFrames={EP4.total} fps={30} width={720} height={1280} />
  <Composition id="Ep5" component={Ep5} durationInFrames={EP5.total} fps={30} width={720} height={1280} />
  <Composition id="Ep6" component={Ep6} durationInFrames={EP6.total} fps={30} width={720} height={1280} />
  <Composition id="Ep7" component={Ep7} durationInFrames={EP7.total} fps={30} width={720} height={1280} />
  <Composition id="Ep8" component={Ep8} durationInFrames={EP8.total} fps={30} width={720} height={1280} />
  <Composition id="Ep9" component={Ep9} durationInFrames={EP9.total} fps={30} width={720} height={1280} />
  <Composition id="Ep10" component={Ep10} durationInFrames={EP10.total} fps={30} width={720} height={1280} />
</>);
