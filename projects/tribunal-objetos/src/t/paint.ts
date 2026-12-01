// Painted canvas textures for the courtroom, the wheel and the memory cards.
import * as THREE from "three";
import { Pen, faceFront, INK } from "./toon";

export const rng = (seed: number) => {
  let s = (seed * 9301 + 49297) % 233280 || 1;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
};
const cache = new Map<string, THREE.CanvasTexture>();
export const ctex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, r: () => number) => void, repeat = true) => {
  let t = cache.get(key);
  if (!t) {
    const cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
    let seed = 7; for (const c of key) seed = (seed * 31 + c.charCodeAt(0)) % 100000;
    draw(cv.getContext("2d")!, rng(seed));
    t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    cache.set(key, t);
  }
  return t;
};
export const rep = (t: THREE.Texture, x: number, y: number) => { const c = t.clone(); c.repeat.set(x, y); c.needsUpdate = true; return c; };

const shadeHex = (hex: string, k: number) => {
  const c = new THREE.Color(hex); c.multiplyScalar(k); return "#" + c.getHexString();
};

/** dark walnut panelling: vertical planks, grain, recessed panels */
export const woodPanel = () => ctex("woodPanel", 1024, 1024, (g, r) => {
  g.fillStyle = "#4a2c1d"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 8; i++) {
    const x = i * 128;
    g.fillStyle = shadeHex("#4a2c1d", 0.85 + r() * 0.3); g.fillRect(x, 0, 128, 1024);
    g.strokeStyle = "rgba(25,12,8,0.35)"; g.lineWidth = 2;
    for (let k = 0; k < 14; k++) { g.beginPath(); const gx = x + 8 + r() * 112; g.moveTo(gx, 0); g.bezierCurveTo(gx + 10 * (r() - .5), 300, gx + 14 * (r() - .5), 700, gx + 6 * (r() - .5), 1024); g.stroke(); }
    g.fillStyle = "rgba(10,5,3,0.9)"; g.fillRect(x, 0, 5, 1024);
  }
  // raised panels
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    const x0 = 60 + i * 512, y0 = 60 + j * 512;
    g.strokeStyle = "rgba(255,200,150,0.12)"; g.lineWidth = 8; g.strokeRect(x0, y0, 392, 392);
    g.strokeStyle = "rgba(10,5,3,0.7)"; g.lineWidth = 6; g.strokeRect(x0 + 8, y0 + 8, 392, 392);
  }
});
/** dark marble checker floor, 2 tiles per texture */
export const floorTex = () => ctex("floor", 1024, 1024, (g, r) => {
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    const dark = (i + j) % 2 === 0;
    g.fillStyle = dark ? "#1f1d24" : "#4a4650"; g.fillRect(i * 512, j * 512, 512, 512);
    g.strokeStyle = dark ? "rgba(90,85,100,0.25)" : "rgba(20,18,24,0.3)"; g.lineWidth = 3;
    for (let k = 0; k < 5; k++) {
      g.beginPath(); let x = i * 512 + r() * 512, y = j * 512;
      g.moveTo(x, y); for (let s = 0; s < 8; s++) { x += (r() - 0.5) * 120; y += 64; g.lineTo(Math.max(i * 512, Math.min(i * 512 + 512, x)), y); } g.stroke();
    }
  }
  g.strokeStyle = "#0c0b0e"; g.lineWidth = 8;
  for (const v of [0, 512, 1024]) { g.beginPath(); g.moveTo(v, 0); g.lineTo(v, 1024); g.stroke(); g.beginPath(); g.moveTo(0, v); g.lineTo(1024, v); g.stroke(); }
});
export const plaster = () => ctex("plaster", 512, 512, (g, r) => {
  g.fillStyle = "#2f3a40"; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 400; k++) { g.fillStyle = `rgba(${r() < .5 ? "255,255,255" : "0,0,0"},${0.02 + r() * 0.04})`; const s = 10 + r() * 60; g.beginPath(); g.arc(r() * 512, r() * 512, s, 0, 7); g.fill(); }
});
/** tall arched window, cold moonlight */
export const windowTex = () => ctex("window", 512, 1024, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, "#e9f1ff"); gr.addColorStop(1, "#8fb0e8");
  g.fillStyle = "#15171c"; g.fillRect(0, 0, 512, 1024);
  g.save(); g.beginPath(); g.moveTo(40, 1000); g.lineTo(40, 256); g.arc(256, 256, 216, Math.PI, 0); g.lineTo(472, 1000); g.closePath(); g.fillStyle = gr; g.fill(); g.clip();
  g.strokeStyle = "#15171c"; g.lineWidth = 18;
  for (const x of [184, 328]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1024); g.stroke(); }
  for (const y of [420, 620, 820]) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  g.beginPath(); g.arc(256, 256, 120, Math.PI, 0); g.stroke();
  g.restore();
  g.strokeStyle = INK; g.lineWidth = 14; g.beginPath(); g.moveTo(40, 1000); g.lineTo(40, 256); g.arc(256, 256, 216, Math.PI, 0); g.lineTo(472, 1000); g.closePath(); g.stroke();
}, false);
/** brass emblem: scales of justice whose pans are a wrench and a gear */
export const emblemTex = () => ctex("emblem", 1024, 1024, (g) => {
  const p = new Pen(g); p.ol = 14;
  p.ell(512, 512, 470, 470, "#3a2a1c"); p.ell(512, 512, 420, 420, "#6b4f2a", 8);
  const brass = "#c9a24e";
  p.poly([[500, 260], [524, 260], [530, 760], [494, 760]], brass);
  p.poly([[380, 790], [644, 790], [610, 740], [414, 740]], brass);
  p.poly([[240, 330], [784, 330], [784, 356], [240, 356]], brass);
  p.ell(512, 250, 34, 34, brass);
  for (const s of [-1, 1]) {
    const x = 512 + s * 250;
    p.stroke([[x, 356], [x - 70, 560]], 8, INK); p.stroke([[x, 356], [x + 70, 560]], 8, INK);
    p.ell(x, 560, 110, 40, brass, 10, 0, 180);
  }
  // gear on the left pan, wrench on the right
  const gx = 262, gy = 500; const pts: [number, number][] = [];
  for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2, rr = i % 4 < 2 ? 62 : 48; pts.push([gx + rr * Math.cos(a), gy + rr * Math.sin(a)]); }
  p.poly(pts, "#9aa3ad", 8); p.ell(gx, gy, 20, 20, "#3a2a1c", 6);
  p.poly([[700, 520], [810, 470], [822, 492], [712, 542]], "#9aa3ad", 8); p.ell(818, 476, 30, 30, "#9aa3ad", 8); p.ell(828, 470, 14, 14, "#3a2a1c", 0);
});
/** friction lining (dark brown speckled) */
export const liningTex = () => ctex("lining", 256, 256, (g, r) => {
  g.fillStyle = "#4a3426"; g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 900; k++) { g.fillStyle = r() < 0.5 ? "rgba(20,12,8,0.5)" : "rgba(180,150,120,0.35)"; g.fillRect(r() * 256, r() * 256, 2 + r() * 3, 2 + r() * 3); }
});
/** brake rotor face: brushed rings, drilled holes, optional scoring (0..1) */
export const rotorTex = (score: number) => ctex("rotor" + score.toFixed(2), 1024, 1024, (g, r) => {
  const c = 512;
  g.fillStyle = "#06060a"; g.fillRect(0, 0, 1024, 1024);
  g.beginPath(); g.arc(c, c, 510, 0, 7); g.fillStyle = "#8d939b"; g.fill();
  for (let k = 0; k < 160; k++) { const rr = 200 + r() * 305; g.strokeStyle = `rgba(${r() < .5 ? "230,235,240" : "40,44,50"},${0.08 + r() * 0.12})`; g.lineWidth = 1 + r() * 3; g.beginPath(); g.arc(c, c, rr, 0, 7); g.stroke(); }
  // inner hat
  g.beginPath(); g.arc(c, c, 200, 0, 7); g.fillStyle = "#5c6168"; g.fill();
  g.lineWidth = 10; g.strokeStyle = "#1a1a20"; g.stroke();
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; g.beginPath(); g.arc(c + 120 * Math.cos(a), c + 120 * Math.sin(a), 28, 0, 7); g.fillStyle = "#0b0b0f"; g.fill(); }
  g.beginPath(); g.arc(c, c, 62, 0, 7); g.fillStyle = "#0b0b0f"; g.fill();
  // drilled holes
  for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2 + ring * 0.17, rr = 300 + ring * 110;
    g.beginPath(); g.arc(c + rr * Math.cos(a), c + rr * Math.sin(a), 14, 0, 7); g.fillStyle = "#121216"; g.fill();
  }
  if (score > 0) {
    for (let k = 0; k < Math.round(40 * score); k++) {
      const rr = 330 + r() * 150; g.strokeStyle = r() < .4 ? `rgba(170,80,30,${0.5 * score})` : `rgba(20,18,20,${0.7 * score})`;
      g.lineWidth = 2 + r() * 8 * score; g.beginPath(); g.arc(c, c, rr, 0, 7); g.stroke();
    }
    g.strokeStyle = `rgba(255,140,50,${0.5 * score})`; g.lineWidth = 6; g.beginPath(); g.arc(c, c, 400, 0, 7); g.stroke();
  }
  g.beginPath(); g.arc(c, c, 508, 0, 7); g.lineWidth = 14; g.strokeStyle = "#0b0b0f"; g.stroke();
}, false);
export const woodDesk = () => ctex("desk", 1024, 1024, (g, r) => {
  g.fillStyle = "#5a3a24"; g.fillRect(0, 0, 1024, 1024);
  for (let k = 0; k < 120; k++) { g.strokeStyle = `rgba(${r() < .5 ? "30,15,8" : "140,90,55"},${0.15 + r() * 0.2})`; g.lineWidth = 1 + r() * 4; const y = r() * 1024; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(300, y + 20 * (r() - .5), 700, y + 20 * (r() - .5), 1024, y); g.stroke(); }
});
/** lined notebook paper; tear 0..1 draws the ferrule gash */
export const paperTex = (tear: number) => ctex("paper" + tear.toFixed(2), 1024, 1024, (g) => {
  g.fillStyle = "#efe9da"; g.fillRect(0, 0, 1024, 1024);
  g.strokeStyle = "rgba(80,120,190,0.55)"; g.lineWidth = 3;
  for (let y = 120; y < 1024; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
  g.strokeStyle = "rgba(200,60,60,0.6)"; g.beginPath(); g.moveTo(140, 0); g.lineTo(140, 1024); g.stroke();
  // an old pencil scribble being erased
  g.strokeStyle = "rgba(60,60,70,0.25)"; g.lineWidth = 6; g.beginPath();
  for (let i = 0; i < 12; i++) g.lineTo(360 + i * 30, 460 + (i % 2) * 70); g.stroke();
  if (tear > 0) {
    const L = 420 * tear, x0 = 330, y = 520;
    g.fillStyle = "#1b1410"; g.beginPath(); g.moveTo(x0, y);
    for (let x = 0; x <= L; x += 16) g.lineTo(x0 + x, y - 16 - ((x / 16) % 2) * 12);
    for (let x = L; x >= 0; x -= 16) g.lineTo(x0 + x, y + 16 + ((x / 16) % 2) * 12);
    g.closePath(); g.fill();
    g.strokeStyle = "#cfc6b0"; g.lineWidth = 5; g.stroke();
  }
}, false);

const txt = (g: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, col: string, font = "Montserrat", weight = 900, align: CanvasTextAlign = "center") => {
  g.font = `${weight} ${size}px ${font}`; g.textAlign = align; g.textBaseline = "middle"; g.fillStyle = col; g.fillText(s, x, y);
};
/** traffic-code page with the stamp (stamp 0..1 = slam progress, 0 = not yet) */
export const lawTex = (stamp: number, pts: number) => ctex(`law${stamp.toFixed(2)}_${pts}`, 900, 1200, (g, r) => {
  g.fillStyle = "#ece4cf"; g.fillRect(0, 0, 900, 1200);
  for (let k = 0; k < 300; k++) { g.fillStyle = `rgba(120,90,50,${r() * 0.05})`; g.beginPath(); g.arc(r() * 900, r() * 1200, 10 + r() * 50, 0, 7); g.fill(); }
  txt(g, "CÓDIGO DE TRÂNSITO", 450, 120, 58, "#2a2420");
  txt(g, "BRASILEIRO", 450, 185, 58, "#2a2420");
  g.fillStyle = "#2a2420"; g.fillRect(120, 230, 660, 6);
  txt(g, "Art. 230, XVIII", 450, 300, 54, "#7a1a14", "Montserrat", 800);
  const body = ["Conduzir o veículo", "em mau estado", "de conservação,", "comprometendo", "a segurança."];
  body.forEach((l, i) => txt(g, l, 450, 400 + i * 62, 46, "#3a332c", "Montserrat", 600));
  for (let i = 0; i < 5; i++) {
    g.beginPath(); g.arc(250 + i * 100, 1040, 34, 0, 7);
    g.fillStyle = i < pts ? "#b3261e" : "rgba(0,0,0,0)"; g.fill(); g.lineWidth = 6; g.strokeStyle = "#5a1712"; g.stroke();
  }
  if (pts > 0) txt(g, "5 PONTOS", 450, 1120, 40, "#5a1712");
  if (stamp > 0) {
    g.save(); g.translate(450, 840); g.rotate(-0.16); const s = 1 + 1.5 * (1 - stamp); g.scale(s, s); g.globalAlpha = Math.min(1, stamp * 1.5);
    g.strokeStyle = "#c0281f"; g.lineWidth = 14; g.strokeRect(-330, -95, 660, 190); g.strokeRect(-312, -77, 624, 154);
    txt(g, "INFRAÇÃO GRAVE", 0, 4, 76, "#c0281f", "Anton", 400);
    g.restore();
  }
}, false);
/** the bill that falls on the scored rotor */
export const billTex = () => ctex("bill", 600, 1000, (g) => {
  g.fillStyle = "#f4f1e8"; g.fillRect(0, 0, 600, 1000);
  for (let x = 0; x < 600; x += 30) { g.fillStyle = "#06060a"; g.beginPath(); g.moveTo(x, 1000); g.lineTo(x + 15, 980); g.lineTo(x + 30, 1000); g.fill(); }
  txt(g, "OFICINA", 300, 90, 64, "#222");
  g.setLineDash([10, 10]); g.strokeStyle = "#555"; g.lineWidth = 4; g.beginPath(); g.moveTo(40, 150); g.lineTo(560, 150); g.stroke();
  const rows = ["PASTILHAS", "DISCOS", "MÃO DE OBRA"];
  rows.forEach((l, i) => { txt(g, l, 50, 240 + i * 110, 44, "#333", "Montserrat", 700, "left"); txt(g, "R$ ???", 550, 240 + i * 110, 44, "#333", "Montserrat", 700, "right"); });
  g.beginPath(); g.moveTo(40, 600); g.lineTo(560, 600); g.stroke(); g.setLineDash([]);
  txt(g, "TOTAL", 50, 690, 60, "#111", "Montserrat", 900, "left"); txt(g, "R$ ????", 550, 690, 60, "#b3261e", "Montserrat", 900, "right");
}, false);

/** painted "evidence" memories (polaroids). k: 0 traffic light, 1 garage, 2 radio */
export const memoryTex = (k: number) => ctex("memory" + k, 900, 1100, (g, r) => {
  g.fillStyle = "#e9e3d3"; g.fillRect(0, 0, 900, 1100);
  g.save(); g.beginPath(); g.rect(50, 50, 800, 820); g.clip();
  const p = new Pen(g); p.ol = 8;
  const squeal = (x: number, y: number, s: number, a = 1) => {
    g.save(); g.globalAlpha = a;
    for (let i = 0; i < 3; i++) { const rr = (60 + i * 55) * s; p.arc(x, y, rr, rr, -50, 50, 10 * s, "#ffe14d"); p.arc(x, y, rr, rr, 130, 230, 10 * s, "#ffe14d"); }
    g.restore();
  };
  if (k === 0) {
    const gr = g.createLinearGradient(0, 50, 0, 870); gr.addColorStop(0, "#141a33"); gr.addColorStop(1, "#3a2a44"); g.fillStyle = gr; g.fillRect(50, 50, 800, 820);
    g.fillStyle = "#26222c"; g.fillRect(50, 700, 800, 170);
    for (let x = 80; x < 850; x += 160) { g.fillStyle = "#d8cf9a"; g.fillRect(x, 780, 90, 12); }
    p.poly([[640, 120], [760, 120], [760, 460], [640, 460]], "#2a2a30"); p.stroke([[700, 460], [700, 760]], 22, "#2a2a30");
    p.ell(700, 180, 42, 42, "#ff3b30"); g.save(); g.globalAlpha = 0.35; p.ell(700, 180, 90, 90, "#ff6a5a", 0); g.restore();
    p.ell(700, 290, 42, 42, "#4a3a20"); p.ell(700, 400, 42, 42, "#1f3a26");
    // car rear
    p.poly([[150, 520], [520, 520], [560, 620], [560, 760], [110, 760], [110, 620]], "#3d6fb0"); p.poly([[200, 535], [470, 535], [500, 610], [170, 610]], "#9ec3e6");
    p.poly([[130, 650], [190, 650], [190, 690], [130, 690]], "#ff4a3a"); p.poly([[480, 650], [540, 650], [540, 690], [480, 690]], "#ff4a3a");
    p.ell(180, 770, 50, 50, "#1a1a1e"); p.ell(490, 770, 50, 50, "#1a1a1e");
    squeal(490, 770, 0.9);
  } else if (k === 1) {
    g.fillStyle = "#3a3a42"; g.fillRect(50, 50, 800, 820); g.fillStyle = "#55555e"; g.fillRect(50, 640, 800, 230);
    for (let y = 90; y < 600; y += 70) { g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(50, y, 800, 8); }
    p.ell(450, 110, 120, 22, "#fff4c8", 6);
    // car side
    p.poly([[110, 620], [200, 470], [560, 450], [700, 540], [800, 560], [800, 700], [110, 700]], "#c2463c");
    p.poly([[230, 490], [380, 480], [380, 550], [210, 555]], "#9ec3e6"); p.poly([[400, 478], [540, 470], [640, 545], [400, 550]], "#9ec3e6");
    p.ell(250, 710, 70, 70, "#1a1a1e"); p.ell(660, 710, 70, 70, "#1a1a1e"); p.ell(250, 710, 30, 30, "#9aa0a8"); p.ell(660, 710, 30, 30, "#9aa0a8");
    squeal(250, 710, 1.3); squeal(660, 710, 1.3);
  } else {
    g.fillStyle = "#1c1b22"; g.fillRect(50, 50, 800, 820);
    p.poly([[90, 300], [810, 300], [810, 800], [90, 800]], "#2c2b33");
    p.poly([[220, 380], [680, 380], [680, 560], [220, 560]], "#0e1a14");
    for (let i = 0; i < 12; i++) { const h = 20 + i * 12; g.fillStyle = i > 9 ? "#ff4a3a" : "#5cff9a"; g.fillRect(250 + i * 34, 540 - h, 24, h); }
    txt(g, "VOL MAX", 450, 410, 34, "#5cff9a");
    p.ell(330, 680, 80, 80, "#4a4a55"); p.stroke([[330, 680], [390, 630]], 14, "#ffe14d");
    p.ell(570, 680, 80, 80, "#4a4a55");
    for (const [x, y, s] of [[160, 220, 1], [720, 180, 1.3], [620, 240, 0.8], [260, 150, 1.1]] as [number, number, number][]) {
      p.ell(x, y + 40 * s, 22 * s, 16 * s, "#ffe14d", 6, 0, 360, -20); p.stroke([[x + 20 * s, y + 36 * s], [x + 20 * s, y - 30 * s]], 8 * s, INK); p.stroke([[x + 20 * s, y - 30 * s], [x + 50 * s, y - 15 * s]], 8 * s, INK);
    }
    squeal(450, 850, 0.6, 0.35);
  }
  g.restore();
  g.strokeStyle = "rgba(0,0,0,0.5)"; g.lineWidth = 4; g.strokeRect(50, 50, 800, 820);
  txt(g, ["MÊS 1", "MÊS 3", "MÊS 6"][k], 450, 980, 80, "#2a2420", "Anton", 400);
  // tape
  g.fillStyle = "rgba(230,220,170,0.75)"; g.save(); g.translate(450, 30); g.rotate(0.05 * (r() - 0.5)); g.fillRect(-110, -28, 220, 56); g.restore();
}, false);
export { faceFront };
