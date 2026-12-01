import { bundle } from "@remotion/bundler";
import { renderStill, renderMedia, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [comp, mode, out, arg] = process.argv.slice(2);
const browserExecutable = "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome";
const chromiumOptions = { gl: "swangle" };
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const inputProps = process.env.PROPS ? JSON.parse(process.env.PROPS) : {};
const composition = await selectComposition({ serveUrl, id: comp, browserExecutable, chromiumOptions, inputProps });
const onBrowserLog = (l) => { if (l.type === "error" || l.type === "warning") console.log(`[${l.type}]`, l.text.slice(0, 300)); };
if (mode === "still") {
  for (const f of arg.split(",").map(Number)) { const t0 = Date.now();
    await renderStill({ composition, serveUrl, frame: f, output: `${out}${f}.jpg`, imageFormat: "jpeg", jpegQuality: 88, scale: Number(process.env.SCALE||0.5), browserExecutable, chromiumOptions, timeoutInMilliseconds: 240000, onBrowserLog, inputProps });
    console.log("still", f, ((Date.now() - t0) / 1000).toFixed(1) + "s"); }
} else {
  const t0=Date.now(); let last=0;
  await renderMedia({ composition, serveUrl, codec: "h264", crf: 16, outputLocation: out, browserExecutable, chromiumOptions, inputProps, concurrency: Number(process.env.CONC||2), timeoutInMilliseconds: 240000,
    frameRange: arg ? arg.split("-").map(Number) : undefined, onBrowserLog,
    onProgress: ({ renderedFrames }) => { if (renderedFrames - last >= 30) { last = renderedFrames; console.log("frames", renderedFrames, ((Date.now()-t0)/1000).toFixed(0)+"s"); } } });
  console.log("done", ((Date.now()-t0)/1000).toFixed(0)+"s");
}
