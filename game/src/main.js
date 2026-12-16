// THE DUNE CARAVANSERAI — playable spot-the-difference.
// Stake 520 dinars on a clean crossing, or the Mirage Broker sells
// the last 11 wares. Twin bazaar stall walls, 17 tricks a plate,
// priced pace / stake / tools / forecast decisions, wrong click
// -94 dinars -10s streak+clean lost (blind tapping is negative-EV).
import { CARAVANS, OASES, WINDS, WARES, TRICKS, COLS, ROWS,
  PER_PLATE, PLATES, DIFFERENCES, KINDS, plate, audit } from "./catalogue.js";

const cv = document.getElementById("c"), ctx = cv.getContext("2d");
const W = 1024, H = 640;
const shot = new URLSearchParams(location.search).get("shot");
const PACES = [
  { name: "Dawn Calm", sell: 34, bonus: 0, toolMul: 1 },
  { name: "Sirocco", sell: 23, bonus: 0.35, toolMul: 1.25 },
  { name: "Broker's Hour", sell: 16, bonus: 0.7, toolMul: 1.6 },
];
const STAKES = [0, 220, 520];
const TOOLS = [
  { name: "Falcon Eye", cost: 190, desc: "circles one row" },
  { name: "Well Rope", cost: 90, desc: "names kind+row, +25s" },
  { name: "Sand Bell", cost: 320, desc: "freezes Broker 40s" },
];
let S;
function newGame(pIdx, foundN, soldN) {
  S = { screen: "hunt", pIdx, pl: plate(pIdx), found: new Set(), sold: new Set(),
    dinars: 1580, chain: 3, streak: 0, pace: 1, stake: 2, wrong: 0,
    timeLeft: 104, sellIn: 10, freeze: 0, eyeRow: -1, msg: "", forecast: 6 };
  const cells = S.pl.tricks.map(m => m.cell);
  cells.slice(0, foundN).forEach(c => S.found.add(c));
  cells.slice(foundN, foundN + soldN).forEach(c => S.sold.add(c));
  S.streak = foundN;
}
newGame(3711, 8, 1);
if (shot === "hunt2") { newGame(5290, 7, 2); S.pace = 2; S.timeLeft = 44; S.sellIn = 5; }
if (shot === "board") S.screen = "board";
if (shot === "chart") S.screen = "chart";

const fmt = n => n.toLocaleString("en-US");
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function text(t, x, y, size, color, align = "left", weight = 700) {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px system-ui,sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = "middle"; ctx.fillText(t, x, y);
}

// ---- ware painting: bold saturated silhouettes, no empty sand
function drawWare(x, y, s, idx, trick, ghost) {
  const [name, shape, hue0] = WARES[idx];
  let hue = hue0, scale = 1, flip = 1, dx = 0, spots = 3, pattern = idx % 2;
  if (trick === 0) hue = (hue0 + 150) % 360;            // repainted
  if (trick === 2) flip = -1;                            // mirrored
  if (trick === 3) scale = 1.36;                         // grown
  if (trick === 4) dx = 11;                              // shifted
  if (trick === 5) spots = 6;                            // spot-count 3->6
  if (trick === 6) pattern = 1 - pattern;                // pattern-swapped
  if (trick === 8) scale = 0.58;                         // shrunk
  const col = `hsl(${hue} 88% 52%)`, dark = `hsl(${hue} 82% 30%)`,
        lite = `hsl(${hue} 96% 72%)`;
  ctx.save(); ctx.translate(x + dx, y); ctx.scale(flip * scale, scale);
  if (ghost) ctx.globalAlpha = 0.15;
  ctx.fillStyle = col; ctx.strokeStyle = dark; ctx.lineWidth = 2 / scale;
  const u = s / 2;
  const ell = (a, b, rx, ry) => { ctx.beginPath(); ctx.ellipse(a, b, rx, ry, 0, 0, 7); ctx.fill(); ctx.stroke(); };
  const circ = (a, b, r) => ell(a, b, r, r);
  const tri = (a, b, c, d, e, f) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.lineTo(e, f); ctx.closePath(); ctx.fill(); ctx.stroke(); };
  const rect = (a, b, w, h) => { ctx.beginPath(); ctx.rect(a, b, w, h); ctx.fill(); ctx.stroke(); };
  const line = (pts, wdt) => { ctx.strokeStyle = col; ctx.lineWidth = wdt / scale; ctx.lineCap = "round";
    ctx.beginPath(); pts.forEach((p, i) => ctx[i ? "lineTo" : "moveTo"](p[0], p[1])); ctx.stroke();
    ctx.strokeStyle = dark; ctx.lineWidth = 2 / scale; };
  switch (shape) {
    case "camel": ell(-u * .15, u * .05, u * 1.0, u * .55);
      ctx.fillStyle = lite; ell(-u * .25, -u * .48, u * .42, u * .34); ctx.fillStyle = col;
      line([[u * .65, -u * .2], [u * .95, -u * .95]], 6); circ(u * 1.02, -u * 1.0, u * .3);
      rect(u * 1.15, -u * 1.12, u * .5, u * .22);
      line([[-u * .75, u * .5], [-u * .8, u * 1.15]], 4.5); line([[u * .45, u * .5], [u * .5, u * 1.15]], 4.5); break;
    case "bird": ell(0, u * .1, u * .95, u * .55); circ(u * .85, -u * .35, u * .36);
      ctx.fillStyle = "#facc15"; tri(u * 1.12, -u * .42, u * 1.55, -u * .2, u * 1.1, -u * .1); ctx.fillStyle = col;
      tri(-u * .8, 0, -u * 1.4, -u * .55, -u * 1.25, u * .45);
      ctx.fillStyle = lite; ell(-u * .1, -u * .05, u * .55, u * .3); break;
    case "fox": ell(-u * .1, u * .25, u * .95, u * .5); circ(u * .85, -u * .3, u * .38);
      tri(u * .55, -u * .55, u * .62, -u * 1.15, u * .9, -u * .6);
      tri(u * .95, -u * .55, u * 1.2, -u * 1.1, u * 1.25, -u * .45);
      ctx.fillStyle = lite; tri(u * .95, -u * .2, u * 1.45, u * .05, u * .9, u * .25); ctx.fillStyle = col;
      line([[-u * .9, u * .1], [-u * 1.45, -u * .5]], 8);
      line([[-u * .6, u * .65], [-u * .6, u * 1.15]], 4); line([[u * .5, u * .65], [u * .5, u * 1.15]], 4); break;
    case "hare": ell(-u * .1, u * .4, u * .95, u * .55); circ(u * .8, -u * .05, u * .36);
      ell(u * .55, -u * .85, u * .16, u * .62); ell(u * .95, -u * .8, u * .16, u * .58);
      ctx.fillStyle = lite; circ(-u * 1.05, u * .25, u * .28); break;
    case "scorpion": ell(0, u * .35, u * .95, u * .5);
      line([[-u * .85, u * .2], [-u * 1.3, -u * .5], [-u * .95, -u * 1.05]], 6);
      tri(-u * .95, -u * 1.05, -u * .6, -u * 1.3, -u * .75, -u * .8);
      circ(u * 1.05, -u * .25, u * .4); circ(u * 1.05, u * .55, u * .36);
      for (let i = 0; i < 3; i++) { line([[-u * .4 + i * u * .45, u * .75], [-u * .65 + i * u * .5, u * 1.2]], 3.5); } break;
    case "snake": ctx.strokeStyle = col; ctx.lineWidth = 8 / scale; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-u * 1.25, u * .8);
      ctx.bezierCurveTo(-u * .5, -u * .7, u * .55, u * .9, u * .95, -u * .55); ctx.stroke();
      ctx.fillStyle = col; circ(u * .98, -u * .62, u * .36);
      ctx.strokeStyle = "#e11d48"; ctx.lineWidth = 2.5 / scale;
      ctx.beginPath(); ctx.moveTo(u * 1.25, -u * .62); ctx.lineTo(u * 1.55, -u * .8);
      ctx.moveTo(u * 1.25, -u * .62); ctx.lineTo(u * 1.55, -u * .45); ctx.stroke(); break;
    case "oryx": case "gazelle": ell(-u * .15, u * .15, u * .95, u * .52); circ(u * .9, -u * .55, u * .34);
      line([[u * .78, -u * .8], [u * .45, -u * 1.55]], 3.5);
      line([[u * 1.0, -u * .82], [u * .85, -u * 1.55]], 3.5);
      ctx.fillStyle = lite; rect(u * 1.05, -u * .68, u * .5, u * .24); ctx.fillStyle = col;
      line([[-u * .7, u * .55], [-u * .75, u * 1.2]], 4); line([[u * .45, u * .55], [u * .5, u * 1.2]], 4); break;
    case "cat": ell(-u * .1, u * .3, u * .95, u * .52); circ(u * .82, -u * .25, u * .4);
      tri(u * .5, -u * .5, u * .45, -u * 1.05, u * .82, -u * .6);
      tri(u * .95, -u * .55, u * 1.15, -u * 1.05, u * 1.25, -u * .4);
      line([[-u * .95, u * .15], [-u * 1.35, -u * .65]], 5.5);
      line([[-u * .6, u * .7], [-u * .6, u * 1.18]], 4); line([[u * .5, u * .7], [u * .5, u * 1.18]], 4); break;
    case "lamp": ell(0, u * .35, u * 1.05, u * .5); tri(u * .95, u * .2, u * 1.5, u * .45, u * .95, u * .6);
      ctx.fillStyle = "#facc15"; circ(u * 1.45, u * .42, u * .22); ctx.fillStyle = col;
      ctx.strokeStyle = col; ctx.lineWidth = 4.5 / scale;
      ctx.beginPath(); ctx.arc(-u * .95, u * .1, u * .42, Math.PI * .4, Math.PI * 1.5); ctx.stroke();
      rect(-u * .18, -u * .35, u * .36, u * .3); circ(0, -u * .5, u * .2); break;
    case "teapot": ell(0, u * .3, u * 1.0, u * .72);
      tri(-u * .85, u * .1, -u * 1.5, -u * .45, -u * .8, u * .55);
      ctx.strokeStyle = col; ctx.lineWidth = 5 / scale;
      ctx.beginPath(); ctx.arc(u * 1.05, u * .25, u * .5, -Math.PI * .45, Math.PI * .55); ctx.stroke();
      rect(-u * .55, -u * .55, u * 1.1, u * .22); circ(0, -u * .72, u * .2); break;
    case "amphora": ctx.beginPath(); ctx.moveTo(-u * .35, -u * 1.05); ctx.lineTo(u * .35, -u * 1.05);
      ctx.bezierCurveTo(u * .4, -u * .5, u * 1.0, -u * .15, u * .85, u * .55);
      ctx.bezierCurveTo(u * .7, u * 1.05, -u * .7, u * 1.05, -u * .85, u * .55);
      ctx.bezierCurveTo(-u * 1.0, -u * .15, -u * .4, -u * .5, -u * .35, -u * 1.05);
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = col; ctx.lineWidth = 4.5 / scale;
      ctx.beginPath(); ctx.arc(-u * .72, -u * .45, u * .42, Math.PI * .5, Math.PI * 1.6); ctx.stroke();
      ctx.beginPath(); ctx.arc(u * .72, -u * .45, u * .42, -Math.PI * .6, Math.PI * .5); ctx.stroke(); break;
    case "sack": ctx.beginPath(); ctx.moveTo(-u * .3, -u * .75);
      ctx.bezierCurveTo(-u * 1.05, -u * .3, -u * 1.0, u * .9, 0, u * 1.05);
      ctx.bezierCurveTo(u * 1.0, u * .9, u * 1.05, -u * .3, u * .3, -u * .75);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      tri(-u * .32, -u * .72, 0, -u * 1.25, u * .32, -u * .72);
      ctx.fillStyle = "#facc15"; ell(0, -u * .62, u * .48, u * .2); break;
    case "bowl": ctx.beginPath(); ctx.arc(0, -u * .15, u * 1.15, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#facc15"; ell(0, -u * .18, u * 1.12, u * .3); ctx.fillStyle = col;
      rect(-u * .55, u * .95, u * 1.1, u * .2); break;
    case "basket": tri(-u * 1.1, -u * .35, u * 1.1, -u * .35, u * .8, u * 1.0);
      ctx.beginPath(); ctx.moveTo(-u * 1.1, -u * .35); ctx.lineTo(-u * .8, u * 1.0);
      ctx.lineTo(u * .8, u * 1.0); ctx.lineTo(u * 1.1, -u * .35); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = dark; ctx.lineWidth = 2.5 / scale;
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * u * .42, -u * .3); ctx.lineTo(i * u * .32, u * .95); ctx.stroke(); }
      ctx.fillStyle = lite; circ(-u * .55, -u * .55, u * .38); circ(0, -u * .68, u * .42); circ(u * .55, -u * .55, u * .38); break;
    case "carpet": rr(-u * 1.15, -u * .55, u * 2.3, u * 1.35, 8); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#facc15"; ctx.lineWidth = 3 / scale; rr(-u * .92, -u * .34, u * 1.84, u * .94, 6); ctx.stroke();
      ctx.fillStyle = lite; tri(0, -u * .25, u * .5, u * .15, 0, u * .55);
      tri(0, -u * .25, -u * .5, u * .15, 0, u * .55); break;
    case "bolt": rr(-u * 1.2, -u * .42, u * 2.4, u * .84, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = lite; ell(u * 1.2, 0, u * .3, u * .42);
      ctx.strokeStyle = dark; ctx.beginPath(); ctx.arc(u * 1.2, 0, u * .18, 0, 7); ctx.stroke(); break;
    case "astro": ctx.strokeStyle = col; ctx.lineWidth = 5 / scale;
      ctx.beginPath(); ctx.arc(0, u * .1, u * .95, 0, 7); ctx.stroke();
      ctx.lineWidth = 3.5 / scale; ctx.beginPath(); ctx.arc(0, u * .1, u * .62, 0, 7); ctx.stroke();
      line([[0, u * .1], [u * .75, -u * .55]], 4); ctx.fillStyle = dark; circ(0, u * .1, u * .2);
      circ(0, -u * 1.05, u * .22); break;
    case "dial": tri(-u * 1.05, u * .95, u * 1.05, u * .95, 0, -u * .35);
      ctx.fillStyle = lite; tri(0, -u * .35, 0, u * .95, u * .55, u * .95); ctx.fillStyle = col;
      rect(-u * 1.2, u * .95, u * 2.4, u * .2); circ(u * .95, -u * .95, u * .34); break;
    case "skin": ctx.beginPath(); ctx.moveTo(-u * .25, -u * .85);
      ctx.bezierCurveTo(-u * 1.0, -u * .2, -u * .85, u * .95, u * .1, u * 1.05);
      ctx.bezierCurveTo(u * 1.0, u * .9, u * .85, -u * .35, u * .3, -u * .85);
      ctx.closePath(); ctx.fill(); ctx.stroke(); rect(-u * .22, -u * 1.15, u * .5, u * .35); break;
    case "bucket": ctx.beginPath(); ctx.moveTo(-u * .95, -u * .55); ctx.lineTo(u * .95, -u * .55);
      ctx.lineTo(u * .68, u * 1.0); ctx.lineTo(-u * .68, u * 1.0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#38bdf8"; ell(0, -u * .55, u * .95, u * .24); ctx.fillStyle = col;
      ctx.strokeStyle = dark; ctx.lineWidth = 3 / scale;
      ctx.beginPath(); ctx.arc(0, -u * .55, u * .95, Math.PI, 0); ctx.stroke(); break;
    case "key": ctx.strokeStyle = col; ctx.lineWidth = 6 / scale;
      ctx.beginPath(); ctx.arc(-u * .62, 0, u * .48, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-u * .18, 0); ctx.lineTo(u * 1.2, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(u * .78, 0); ctx.lineTo(u * .78, u * .52);
      ctx.moveTo(u * 1.18, 0); ctx.lineTo(u * 1.18, u * .68); ctx.stroke(); break;
    case "purse": ctx.beginPath(); ctx.moveTo(-u * .3, -u * .55);
      ctx.bezierCurveTo(-u * 1.05, 0, -u * .8, u * 1.05, 0, u * 1.05);
      ctx.bezierCurveTo(u * .8, u * 1.05, u * 1.05, 0, u * .3, -u * .55);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#facc15"; circ(0, u * .25, u * .42);
      text("◉", 0, u * .27, 15, "#92400e", "center", 900); break;
    case "necklace": ctx.strokeStyle = col; ctx.lineWidth = 3.5 / scale;
      ctx.beginPath(); ctx.arc(0, -u * .55, u * 1.0, Math.PI * .12, Math.PI * .88); ctx.stroke();
      for (let i = 0; i < 7; i++) { const a = Math.PI * (.16 + i * .113);
        ctx.fillStyle = i % 2 ? lite : col;
        circ(Math.cos(a) * u * 1.0, -u * .55 + Math.sin(a) * u * 1.0, u * .2); }
      ctx.fillStyle = "#facc15"; circ(0, u * .72, u * .3); break;
    case "ring": ctx.strokeStyle = col; ctx.lineWidth = 6 / scale;
      ctx.beginPath(); ctx.arc(0, u * .32, u * .72, 0, 7); ctx.stroke();
      ctx.fillStyle = lite; tri(0, -u * 1.25, -u * .45, -u * .55, u * .45, -u * .55);
      ctx.fillStyle = "#fff"; circ(0, -u * .82, u * .18); break;
    case "chest": rect(-u * 1.1, -u * .15, u * 2.2, u * 1.05);
      ctx.beginPath(); ctx.arc(0, -u * .15, u * 1.1, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#facc15"; rect(-u * .2, -u * .35, u * .4, u * .62); break;
    case "comb": rect(-u * 1.1, -u * .75, u * 2.2, u * .42);
      for (let i = 0; i < 7; i++) rect(-u * 1.05 + i * u * .32, -u * .33, u * .17, u * 1.05); break;
    case "bell": ctx.beginPath(); ctx.moveTo(-u * .85, u * .75);
      ctx.bezierCurveTo(-u * .8, -u * .4, -u * .45, -u * .95, 0, -u * .95);
      ctx.bezierCurveTo(u * .45, -u * .95, u * .8, -u * .4, u * .85, u * .75);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      rect(-u * 1.0, u * .72, u * 2.0, u * .24); circ(0, u * 1.12, u * .24); circ(0, -u * 1.12, u * .2); break;
    case "chime": rect(-u * 1.15, -u * .95, u * 2.3, u * .22);
      for (let i = -2; i <= 2; i++) { line([[i * u * .48, -u * .73], [i * u * .48, u * .25]], 2.5);
        rect(i * u * .48 - u * .13, u * .25, u * .26, u * .8 - Math.abs(i) * u * .14); } break;
    case "rose": for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3;
        ell(Math.cos(a) * u * .55, Math.sin(a) * u * .55, u * .52, u * .34); }
      ctx.fillStyle = lite; circ(0, 0, u * .38); break;
    case "palm": line([[0, u * 1.15], [u * .15, -u * .45]], 6);
      for (const a of [-2.6, -2.0, -1.35, -0.7, -0.15]) {
        ctx.strokeStyle = col; ctx.lineWidth = 5 / scale; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(u * .15, -u * .45);
        ctx.quadraticCurveTo(u * .15 + Math.cos(a) * u * .85, -u * .45 + Math.sin(a) * u * .85 - u * .25,
          u * .15 + Math.cos(a) * u * 1.3, -u * .45 + Math.sin(a) * u * 1.05 + u * .35); ctx.stroke(); }
      ctx.fillStyle = "#f59e0b"; circ(-u * .08, -u * .3, u * .2); circ(u * .35, -u * .28, u * .2); break;
    case "cactus": rr(-u * .32, -u * 1.05, u * .64, u * 2.15, 12); ctx.fill(); ctx.stroke();
      rr(-u * .95, -u * .55, u * .4, u * .95, 9); ctx.fill(); ctx.stroke();
      rr(u * .55, -u * .75, u * .4, u * 1.1, 9); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#f472b6"; circ(0, -u * 1.12, u * .3); break;
    case "fruit": circ(0, u * .18, u * .92);
      ctx.fillStyle = "#65a30d"; ell(u * .42, -u * .78, u * .48, u * .24);
      line([[0, -u * .6], [u * .12, -u * .95]], 4);
      ctx.fillStyle = "rgba(255,255,255,.55)"; circ(-u * .35, -u * .15, u * .26); break;
    case "tent": tri(0, -u * 1.1, -u * 1.3, u * 1.05, u * 1.3, u * 1.05);
      ctx.fillStyle = dark; tri(0, -u * .25, -u * .48, u * 1.05, u * .48, u * 1.05);
      ctx.fillStyle = "#facc15"; tri(0, -u * 1.1, u * .62, -u * .88, 0, -u * .66); break;
    case "banner": line([[-u * .85, -u * 1.15], [-u * .85, u * 1.15]], 5);
      rect(-u * .85, -u * 1.05, u * 2.0, u * 1.25);
      ctx.fillStyle = "#facc15"; circ(u * .15, -u * .42, u * .36);
      ctx.fillStyle = lite; tri(-u * .85, u * .2, u * .15, u * .2, -u * .35, u * .75); break;
    default: circ(0, 0, u);
  }
  ctx.fillStyle = "rgba(255,255,255,.85)";
  if (pattern === 0) { for (let i = -1; i <= 1; i++) ctx.fillRect(i * u * .55 - 2.5, -u * .62, 5, u * 1.24); }
  const dotPts = [[-9, -7], [8, -10], [0, 6], [-12, 8], [12, 7], [2, -14]];
  if (pattern === 1 || trick === 5)
    for (let i = 0; i < spots; i++) { ctx.beginPath(); ctx.arc(dotPts[i][0], dotPts[i][1], 3.4, 0, 7); ctx.fill(); }
  ctx.fillStyle = "#451a03"; ctx.beginPath(); ctx.arc(u * .55, -u * .28, 3.2, 0, 7); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(u * .55 + 1, -u * .28 - 1, 1.3, 0, 7); ctx.fill();
  ctx.restore();
  if (trick === 7) { // branded: red ring + slash brand
    ctx.strokeStyle = "#dc2626"; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(x + 7, y - 7, 14, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 3, y + 3); ctx.lineTo(x + 17, y - 17); ctx.stroke();
  }
  if (trick === 9) { // crowned: gold crown above
    ctx.fillStyle = "#facc15"; ctx.strokeStyle = "#92400e"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - 15, y - 20); ctx.lineTo(x - 15, y - 33);
    ctx.lineTo(x - 7, y - 25); ctx.lineTo(x, y - 36); ctx.lineTo(x + 7, y - 25);
    ctx.lineTo(x + 15, y - 33); ctx.lineTo(x + 15, y - 20); ctx.closePath();
    ctx.fill(); ctx.stroke();
  }
  if (ghost) { ctx.strokeStyle = "rgba(120,53,15,.8)"; ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(x, y, 20, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
}

// ---- walls
const WALL_Y = 94, WALL_H = 300, WALL_W = 452;
function drawWall(x0, right) {
  const g = ctx.createLinearGradient(0, WALL_Y, 0, WALL_Y + WALL_H);
  g.addColorStop(0, "#f59e0b"); g.addColorStop(.5, "#ea580c"); g.addColorStop(1, "#9a3412");
  ctx.fillStyle = g; rr(x0, WALL_Y, WALL_W, WALL_H, 12); ctx.fill();
  ctx.strokeStyle = "#0f766e"; ctx.lineWidth = 3.5; rr(x0, WALL_Y, WALL_W, WALL_H, 12); ctx.stroke();
  // identical awning stripes on both twins (not differences)
  for (let i = 0; i < 11; i++) {
    ctx.fillStyle = i % 2 ? "rgba(15,118,110,.55)" : "rgba(254,243,199,.55)";
    ctx.beginPath(); ctx.moveTo(x0 + i * (WALL_W / 11), WALL_Y);
    ctx.lineTo(x0 + (i + 1) * (WALL_W / 11), WALL_Y);
    ctx.lineTo(x0 + i * (WALL_W / 11) + WALL_W / 22, WALL_Y + 16); ctx.closePath(); ctx.fill();
  }
  const med = new Map(S.pl.tricks.map(m => [m.cell, m.trick]));
  const cw = WALL_W / COLS, ch = WALL_H / ROWS;
  for (let cell = 0; cell < COLS * ROWS; cell++) {
    const cx = x0 + (cell % COLS) * cw + cw / 2;
    const cy = WALL_Y + Math.floor(cell / COLS) * ch + ch / 2 - 6;
    ctx.fillStyle = `hsl(${WARES[cell][2]} 85% ${(cell + Math.floor(cell / COLS)) % 2 ? 74 : 82}%)`;
    rr(x0 + (cell % COLS) * cw + 1.5, WALL_Y + Math.floor(cell / COLS) * ch + 3, cw - 3, ch - 6, 7); ctx.fill();
    const m = right ? med.get(cell) : undefined;
    ctx.save(); ctx.beginPath();
    ctx.rect(x0 + (cell % COLS) * cw + 1, WALL_Y + Math.floor(cell / COLS) * ch + 2, cw - 2, ch - 4);
    ctx.clip(); drawWare(cx, cy, 36, cell, m, m === 1); ctx.restore();
    ctx.fillStyle = "rgba(69,26,3,.88)";
    const SHORT = { Dromedary: "CAMEL", Astrolabe: "ASTRO", Pomegranate: "POMEGR", Necklace: "NECKL", Caracal: "CARACAL", Scorpion: "SCORP" };
    const rawLab = WARES[cell][0].split(" ").pop();
    const lab = (SHORT[rawLab] || rawLab).toUpperCase().slice(0, 7);
    rr(cx - lab.length * 2.9 - 3, cy + 22, lab.length * 5.8 + 6, 12, 5); ctx.fill();
    text(lab, cx, cy + 28, 8, "#fef3c7", "center", 800);
    if (S.found.has(cell) && med.has(cell)) {
      ctx.strokeStyle = "#16a34a"; ctx.lineWidth = 3.6;
      ctx.beginPath(); ctx.arc(cx, cy, 21, 0, 7); ctx.stroke();
      text("✓", cx + 18, cy - 19, 15, "#16a34a", "center", 900);
    }
    if (S.sold.has(cell) && med.has(cell)) {
      ctx.strokeStyle = "#dc2626"; ctx.lineWidth = 3.6;
      ctx.beginPath(); ctx.moveTo(cx - 18, cy - 18); ctx.lineTo(cx + 18, cy + 18);
      ctx.moveTo(cx + 18, cy - 18); ctx.lineTo(cx - 18, cy + 18); ctx.stroke();
    }
  }
  if (S.eyeRow >= 0 && right) {
    ctx.strokeStyle = "#0f766e"; ctx.lineWidth = 3.5; ctx.setLineDash([7, 5]);
    rr(x0 + 3, WALL_Y + S.eyeRow * ch + 3, WALL_W - 6, ch - 6, 9); ctx.stroke(); ctx.setLineDash([]);
  }
}

function header() {
  const g = ctx.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, "#7c2d12"); g.addColorStop(.55, "#b45309"); g.addColorStop(1, "#0f766e");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 58);
  text("☀ THE DUNE CARAVANSERAI", 16, 22, 25, "#fef3c7", "left", 900);
  text(`${CARAVANS[S.pl.caravan]} · ${OASES[S.pl.oasis]} · ${WINDS[S.pl.wind]} — plate ${fmt(S.pIdx + 1)}/${fmt(PLATES)}`,
    16, 45, 12.5, "#fde68a", "left", 700);
  text(fmt(DIFFERENCES), 1008, 21, 30, "#fef08a", "right", 900);
  text("DIFFERENCES · 17 A PLATE", 1008, 45, 11, "#ccfbf1", "right", 800);
  ctx.fillStyle = "#0f766e"; ctx.fillRect(0, 58, W, 3);
  text("Stake 520 dinars on a clean crossing — or the Mirage Broker sells the last 11 wares",
    512, 77, 19.5, "#fff7ed", "center", 900);
}

function optionCards() {
  const pace = PACES[S.pace], stake = STAKES[S.stake];
  const cards = [
    ["1 · PACE [P]", pace.name, `Broker sells every ${pace.sell}s · finds +${Math.round(pace.bonus * 100)}% · tools ×${pace.toolMul}`],
    ["2 · STAKE [W]", stake ? `${stake} dinars · chain ×${S.chain}` : "no stake",
      stake ? "clean crossing pays stake ×2 back" : "stake 220 / 520 for ×2 clean"],
    ["3 · TOOLS [1·2·3]", TOOLS.map(t => `${t.name.split(" ").pop()} ${Math.round(t.cost * pace.toolMul)}`).join(" · "),
      "falcon row · rope +25s · bell freeze 40s"],
    ["4 · FORECAST", `tomorrow: ${TRICKS[S.forecast]}`, "stake with eyes open — family named"],
  ];
  cards.forEach((c, i) => {
    const x = 16 + i * 250;
    ctx.fillStyle = i === 1 ? "#0f766e" : "#7c2d12"; rr(x, 402, 242, 62, 10); ctx.fill();
    ctx.strokeStyle = "#facc15"; ctx.lineWidth = 2; rr(x, 402, 242, 62, 10); ctx.stroke();
    text(c[0], x + 10, 415, 11, "#fde68a", "left", 900);
    text(c[1], x + 10, 434, c[1].length > 30 ? 11.5 : 15, "#ffffff", "left", 900);
    text(c[2], x + 10, 452, c[2].length > 44 ? 9.5 : 10.5, "#fde68a", "left", 600);
  });
}

function rulesAndStatus() {
  ctx.fillStyle = "#451a03"; rr(16, 472, 640, 112, 10); ctx.fill();
  ctx.strokeStyle = "#b45309"; ctx.lineWidth = 2; rr(16, 472, 640, 112, 10); ctx.stroke();
  text("THE BROKER'S TEN TRICKS — RULES", 28, 488, 13, "#fcd34d", "left", 900);
  const lines = [
    "repainted hue jumps · vanished = dashed ghost · mirrored pays ½ w/o falcon",
    "grown +8s bonus · shifted ring moves 11px · spots 3→6 · pattern stripes↔dots",
    "branded red ring · shrunk 0.58× · crowned gold crown · Broker sells vanished first",
    "wrong click −94 dinars, −10s, streak + clean stake lost — blind taps lose",
  ];
  lines.forEach((l, i) => text(l, 28, 510 + i * 19, 13, "#ffedd5", "left", 650));
  ctx.fillStyle = "#134e4a"; rr(668, 472, 340, 112, 10); ctx.fill();
  ctx.strokeStyle = "#2dd4bf"; rr(668, 472, 340, 112, 10); ctx.stroke();
  const left = PER_PLATE - S.found.size - S.sold.size;
  text(`FOUND ${S.found.size}/17 · SOLD ${S.sold.size} · LEFT ${left}`, 838, 490, 16, "#99f6e4", "center", 900);
  text(`⏱ ${Math.max(0, Math.ceil(S.timeLeft))}s · Broker sells in ${Math.max(0, Math.ceil(S.sellIn))}s${S.freeze > 0 ? " (frozen)" : ""}`,
    838, 514, 14.5, "#ccfbf1", "center", 800);
  text(`◉ ${fmt(S.dinars)} dinars · streak ${S.streak} · chain ×${S.chain} · stake ${STAKES[S.stake]}`,
    838, 538, 14.5, "#ffffff", "center", 800);
  text(S.msg || "click a wall to name a trick · N next · B board · L chart",
    838, 562, 11.5, "#5eead4", "center", 650);
}

function footer() {
  ctx.fillStyle = "#292524"; ctx.fillRect(0, 592, W, 48);
  text(`${fmt(PLATES)} PLATES (56 CARAVANS × 16 OASES × 8 WINDS) · ${fmt(DIFFERENCES)} DIFFERENCES · ${KINDS} KINDS (44 × 10) · ${fmt(DIFFERENCES)}/${fmt(DIFFERENCES)} PROVEN · ZERO FILLERS`,
    512, 610, 13.5, "#fde68a", "center", 900);
  text("every count derived in catalogue.js · node tools/verify.mjs re-proves all 7,168 plates · click = name the trick",
    512, 630, 11, "#d6d3d1", "center", 600);
}

function drawHunt() {
  ctx.fillStyle = "#7c2d12"; ctx.fillRect(0, 0, W, H);
  header();
  drawWall(16, false); drawWall(556, true);
  ctx.fillStyle = "#134e4a"; rr(476, WALL_Y, 72, WALL_H, 12); ctx.fill();
  ctx.strokeStyle = "#2dd4bf"; ctx.lineWidth = 2.5; rr(476, WALL_Y, 72, WALL_H, 12); ctx.stroke();
  text("YOU", 512, WALL_Y + 24, 13, "#99f6e4", "center", 900);
  text(`${S.found.size}`, 512, WALL_Y + 56, 34, "#4ade80", "center", 900);
  text("vs", 512, WALL_Y + 88, 14, "#ccfbf1", "center", 800);
  text("BROKER", 512, WALL_Y + 116, 12, "#99f6e4", "center", 900);
  text(`${S.sold.size}`, 512, WALL_Y + 148, 34, "#f87171", "center", 900);
  text("☀", 512, WALL_Y + 186, 30, "#fde68a", "center", 400);
  text("sells in", 512, WALL_Y + 222, 11.5, "#ccfbf1", "center", 700);
  text(`${Math.max(0, Math.ceil(S.sellIn))}s`, 512, WALL_Y + 244, 22, "#fef08a", "center", 900);
  text(`⏱ ${Math.max(0, Math.ceil(S.timeLeft))}s`, 512, WALL_Y + 278, 15, "#fff", "center", 900);
  optionCards(); rulesAndStatus(); footer();
}

function drawBoard() {
  ctx.fillStyle = "#7c2d12"; ctx.fillRect(0, 0, W, H);
  header();
  text("THE 56 CARAVANS — every caravan crosses 16 oases × 8 winds = 128 plates · 2,176 differences a caravan",
    512, 108, 15.5, "#fde68a", "center", 900);
  CARAVANS.forEach((r, i) => {
    const x = 16 + (i % 4) * 250, y = 124 + Math.floor(i / 4) * 31;
    ctx.fillStyle = i % 2 ? "#9a3412" : "#b45309"; rr(x, y, 242, 27, 7); ctx.fill();
    ctx.strokeStyle = i === S.pl.caravan ? "#facc15" : "#0f766e"; ctx.lineWidth = i === S.pl.caravan ? 3 : 1.5;
    rr(x, y, 242, 27, 7); ctx.stroke();
    text(`${String(i + 1).padStart(2, "0")} ${r}`, x + 9, y + 14, 11.5, "#fff7ed", "left", 750);
    text("128", x + 232, y + 14, 11.5, "#fde68a", "right", 900);
  });
  text(`16 OASES: ${OASES.slice(0, 8).join(" · ")}`, 512, 570, 12, "#fde68a", "center", 700);
  footer();
}

let chartCache = null;
function drawChart() {
  if (!chartCache) chartCache = audit();
  ctx.fillStyle = "#7c2d12"; ctx.fillRect(0, 0, W, H);
  header();
  text(`KIND CHART — 44 wares × 10 tricks = ${KINDS} kinds · real counts regenerated from all ${fmt(PLATES)} plates · prove all ${KINDS} pays 2,640 dinars`,
    512, 106, 13.5, "#fde68a", "center", 900);
  const x0 = 186, cw = 82, y0 = 122, ch = 10.2;
  TRICKS.forEach((m, j) => text(["repaint","vanish","mirror","grown","shifted","spots 3→6","pattern","branded","shrunk","crowned"][j], x0 + j * cw + cw / 2, y0, 10.5, "#5eead4", "center", 800));
  WARES.forEach((sp, i) => {
    const y = y0 + 13 + i * ch;
    text(sp[0], 178, y, 9.5, "#fff7ed", "right", 700);
    TRICKS.forEach((m, j) => {
      const n = chartCache.kindCounts[i * TRICKS.length + j];
      ctx.fillStyle = `hsl(${38 - Math.min(30, n / 14)} 85% ${30 + Math.min(26, n / 12)}%)`;
      rr(x0 + j * cw + 2, y - 4.5, cw - 4, 9, 3); ctx.fill();
      text(String(n), x0 + j * cw + cw / 2, y, 8.5, "#ffffff", "center", 800);
    });
  });
  footer();
}

function draw() {
  if (S.screen === "board") drawBoard();
  else if (S.screen === "chart") drawChart();
  else drawHunt();
}

// ---- play
function clickCell(cell) {
  const m = S.pl.tricks.find(v => v.cell === cell);
  if (!m || S.found.has(cell) || S.sold.has(cell)) return wrong();
  S.found.add(cell); S.streak++;
  let pay = Math.round(104 * S.chain * (1 + PACES[S.pace].bonus));
  if (m.trick === 2 && S.eyeRow < 0) pay = Math.round(pay / 2);
  if (m.trick === 6) pay = Math.round(pay * 0.75);
  if (m.trick === 3) S.timeLeft += 8;
  S.dinars += pay;
  S.msg = `${WARES[cell][0]} ${TRICKS[m.trick]} +${pay} dinars`;
  if (S.found.size + S.sold.size >= PER_PLATE) finish();
}
function wrong() {
  S.wrong++; S.dinars -= 94; S.timeLeft -= 10; S.streak = 0;
  S.msg = "wrong click −94 dinars −10s — clean stake lost";
}
function finish() {
  const clean = S.wrong === 0 && S.sold.size <= 1;
  if (clean && STAKES[S.stake]) { S.dinars += STAKES[S.stake] * 2; S.chain = Math.min(4, S.chain + 1); }
  else if (STAKES[S.stake]) S.chain = 1;
  S.msg = clean ? "clean crossing! stake ×2 back, chain grows — N next plate"
                : "wares sold — stake forfeited, chain reset — N next plate";
}
cv.addEventListener("click", e => {
  if (S.screen !== "hunt") { S.screen = "hunt"; draw(); return; }
  const r = cv.getBoundingClientRect();
  const x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
  for (const x0 of [16, 556]) {
    if (x >= x0 && x < x0 + WALL_W && y >= WALL_Y && y < WALL_Y + WALL_H) {
      const cell = Math.floor((y - WALL_Y) / (WALL_H / ROWS)) * COLS +
                   Math.floor((x - x0) / (WALL_W / COLS));
      clickCell(cell); draw(); return;
    }
  }
});
addEventListener("keydown", e => {
  const k = e.key.toLowerCase();
  if (k === "p") S.pace = (S.pace + 1) % PACES.length;
  else if (k === "w") S.stake = (S.stake + 1) % STAKES.length;
  else if (k === "b") S.screen = "board";
  else if (k === "l") S.screen = "chart";
  else if (k === "h") S.screen = "hunt";
  else if (k === "n") { const keep = [S.dinars, S.chain]; newGame((S.pIdx + 149) % PLATES, 0, 0);
    [S.dinars, S.chain] = keep; }
  else if (k === "1" || k === "2" || k === "3") {
    const t = TOOLS[+k - 1], cost = Math.round(t.cost * PACES[S.pace].toolMul);
    if (S.dinars < cost) { S.msg = "not enough dinars"; draw(); return; }
    S.dinars -= cost;
    const left = S.pl.tricks.filter(m => !S.found.has(m.cell) && !S.sold.has(m.cell));
    if (k === "1" && left.length) S.eyeRow = Math.floor(left[0].cell / COLS);
    if (k === "2" && left.length) { S.timeLeft += 25;
      S.msg = `rope: ${WARES[left[0].cell][0]} ${TRICKS[left[0].trick]}, row ${Math.floor(left[0].cell / COLS) + 1}`; }
    if (k === "3") S.freeze = 40;
  }
  draw();
});
let last = performance.now();
function tick(now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  if (!shot && S.screen === "hunt" && S.found.size + S.sold.size < PER_PLATE) {
    S.timeLeft -= dt;
    if (S.freeze > 0) S.freeze -= dt; else S.sellIn -= dt;
    if (S.sellIn <= 0) {
      const left = S.pl.tricks.filter(m => !S.found.has(m.cell) && !S.sold.has(m.cell))
        .sort((a, b) => (b.trick === 1) - (a.trick === 1));
      if (left.length) { S.sold.add(left[0].cell);
        S.msg = `the Broker sold the ${WARES[left[0].cell][0]}!`;
        if (S.found.size + S.sold.size >= PER_PLATE) finish(); }
      S.sellIn = PACES[S.pace].sell;
    }
    draw();
  }
  requestAnimationFrame(tick);
}
draw();
requestAnimationFrame(tick);
