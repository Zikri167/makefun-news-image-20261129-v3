import { writeFileSync, mkdirSync } from "node:fs";
import { deflateSync } from "node:zlib";
import { join } from "node:path";

// THE WORLD TODAY — Sunday 29 November 2026, one-image world news summary.
// Single-file Node 22 program, stdlib only. Draws a 1024x1024 PNG, deterministic.
const W = 1024, H = 1024;
const buf = Buffer.alloc(W * H * 3);
function px(x: number, y: number, r: number, g: number, b: number) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3; buf[i] = r; buf[i + 1] = g; buf[i + 2] = b;
}
type C = [number, number, number];
const PAPER: C = [246, 241, 227], INK: C = [16, 22, 34], NAVY: C = [15, 29, 51],
  GOLD: C = [198, 158, 62], RED: C = [178, 34, 34], WHITE: C = [255, 255, 255],
  GREY: C = [90, 96, 104], LGREY: C = [214, 208, 192], TEAL: C = [18, 110, 110],
  GREEN: C = [24, 120, 60], ORANGE: C = [224, 122, 32], SKY: C = [168, 205, 232];
function rect(x: number, y: number, w: number, h: number, c: C) {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) px(i, j, c[0], c[1], c[2]);
}
function circle(cx: number, cy: number, r: number, c: C) {
  for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) {
    const dx = x - cx, dy = y - cy; if (dx * dx + dy * dy <= r * r) px(x, y, c[0], c[1], c[2]);
  }
}
function vline(x: number, y0: number, y1: number, c: C) { for (let y = y0; y <= y1; y++) px(x, y, c[0], c[1], c[2]); }
function line(x0: number, y0: number, x1: number, y1: number, c: C) {
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let e = dx + dy, x = x0, y = y0;
  for (;;) { px(x, y, c[0], c[1], c[2]); if (x === x1 && y === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x += sx; } if (e2 <= dx) { e += dx; y += sy; } }
}
function poly(points: [number, number][], c: C) {
  // scanline fill
  let minY = 1e9, maxY = -1e9; for (const p of points) { minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
  for (let y = minY; y <= maxY; y++) {
    const xs: number[] = [];
    for (let i = 0; i < points.length; i++) {
      const a = points[i], b = points[(i + 1) % points.length];
      if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
    }
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) px(x, y, c[0], c[1], c[2]);
  }
}
function ring(cx: number, cy: number, rx: number, ry: number, t: number, c: C) {
  for (let a = 0; a < 360; a += 1) { const r = a * Math.PI / 180; const x = Math.round(cx + rx * Math.cos(r)), y = Math.round(cy + ry * Math.sin(r)); for (let d = -t; d <= t; d++) { px(x + d, y, c[0], c[1], c[2]); px(x, y + d, c[0], c[1], c[2]); } }
}

// ---- 5x7 bitmap font (own design) ----
const G: Record<string, string[]> = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01110", "10001", "10000", "10111", "10001", "10001", "01111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
  J: ["00111", "00010", "00010", "00010", "00010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "11011", "10001"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
  ",": ["00000", "00000", "00000", "00000", "01100", "00100", "01000"],
  ":": ["00000", "01100", "01100", "00000", "01100", "01100", "00000"],
  "%": ["11001", "11010", "00010", "00100", "01000", "01011", "10011"],
  "+": ["00000", "00100", "00100", "01110", "00100", "00100", "00000"],
  "-": ["00000", "00000", "00000", "01110", "00000", "00000", "00000"],
  "'": ["00100", "00100", "01000", "00000", "00000", "00000", "00000"],
  "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
  "(": ["00010", "00100", "01000", "01000", "01000", "00100", "00010"],
  ")": ["01000", "00100", "00010", "00010", "00010", "00100", "01000"],
  "!": ["00100", "00100", "00100", "00100", "00100", "00000", "00100"],
  "?": ["01110", "10001", "00001", "00110", "00100", "00000", "00100"],
  "=": ["00000", "00000", "11111", "00000", "11111", "00000", "00000"],
  "$": ["00100", "01110", "10101", "01110", "00101", "01110", "00100"],
  "&": ["01100", "10010", "10100", "01000", "10101", "10010", "01101"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
};
function textW(s: string, sc: number) { return s.length * 6 * sc - sc; }
function drawText(x: number, y: number, s: string, sc: number, c: C) {
  let cx = x;
  for (const ch of s.toUpperCase()) {
    const g = G[ch] || G[" "];
    for (let r = 0; r < 7; r++) for (let col = 0; col < 5; col++)
      if (g[r][col] === "1") rect(cx + col * sc, y + r * sc, sc, sc, c);
    cx += 6 * sc;
  }
}
function centerText(cx: number, y: number, s: string, sc: number, c: C) { drawText(cx - Math.floor(textW(s, sc) / 2), y, s, sc, c); }
function wrap(s: string, sc: number, maxW: number): string[] {
  const words = s.split(" "), lines: string[] = []; let cur = "";
  for (const w of words) {
    const t = cur ? cur + " " + w : w;
    if (textW(t, sc) <= maxW) cur = t; else { if (cur) lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur); return lines;
}
function para(x: number, y: number, s: string, sc: number, maxW: number, c: C, lh: number): number {
  const lines = wrap(s, sc, maxW); lines.forEach((l, i) => drawText(x, y + i * lh, l, sc, c)); return y + lines.length * lh;
}
function chip(x: number, y: number, s: string, bg: C, fg: C) {
  const w = textW(s, 2) + 16; rect(x, y, w, 22, bg); drawText(x + 8, y + 4, s, 2, fg); return w;
}
function panel(x: number, y: number, w: number, h: number) {
  rect(x, y, w, h, WHITE); rect(x, y, w, 3, NAVY);
  for (let i = 0; i < 2; i++) { rect(x + i, y + i, w - 2 * i, 1, INK); rect(x + i, y + h - 1 - i, w - 2 * i, 1, INK); rect(x + i, y + i, 1, h - 2 * i, INK); rect(x + w - 1 - i, y + i, 1, h - 2 * i, INK); }
}

// ---------- page ----------
rect(0, 0, W, H, PAPER);
rect(0, 0, W, 8, GOLD); rect(0, H - 8, W, 8, GOLD);
// masthead
rect(0, 8, W, 104, NAVY);
drawText(28, 26, "WORLD EDITION", 2, GOLD);
drawText(28, 52, "NO. 333", 2, WHITE);
centerText(512, 18, "THE WORLD TODAY", 6, WHITE);
centerText(512, 68, "SUNDAY 29 NOVEMBER 2026", 3, GOLD);
drawText(1024 - 28 - textW("PRICE $1.20", 2), 26, "PRICE $1.20", 2, GOLD);
drawText(1024 - 28 - textW("ONE DAY, ONE PAGE", 2), 52, "ONE DAY, ONE PAGE", 2, WHITE);
rect(28, 100, 968, 3, GOLD);

// ---------- LEAD: Spain ----------
const LY = 124, LH = 268;
rect(20, LY, 984, LH, WHITE);
rect(20, LY, 984, 2, RED); rect(20, LY + LH - 2, 984, 2, RED);
rect(20, LY, 2, LH, RED); rect(1002, LY, 2, LH, RED);
chip(40, LY + 14, "SPAIN  -  LEAD STORY", RED, WHITE);
chip(40 + textW("SPAIN  -  LEAD STORY", 2) + 26, LY + 14, "38.7M VOTERS", NAVY, WHITE);
para(40, LY + 48, "SPAIN VOTES AS RIGHT EYES RETURN TO POWER", 4, 520, INK, 34);
rect(40, LY + 126, 480, 3, GOLD);
para(40, LY + 138, "SNAP ELECTION COULD PUT FAR RIGHT IN GOVERNMENT", 2, 500, RED, 17);
para(40, LY + 180, "POLLS OPEN 09:00-20:00. PP LEADS POLLS; NEEDS VOX FOR 176 OF 350 SEATS. PM SANCHEZ, IN POWER 8 YEARS, FIGHTS ON.", 2, 500, INK, 17);
// lead illustration, right side: dusk sky, halo sun (the page's only bright spot)
const IX = 580, IY = LY + 10, IW = 404, IH = LH - 20;
rect(IX, IY, IW, IH, [232, 196, 128]);
rect(IX, IY, IW, 90, [244, 214, 150]);
circle(IX + 300, IY + 78, 46, [255, 214, 90]); circle(IX + 300, IY + 78, 34, [255, 232, 140]);
ring(IX + 300, IY + 78, 58, 58, 3, [255, 240, 180]);
// Spanish flag on a pole
vline(IX + 24, IY + 30, IY + 150, INK); circle(IX + 24, IY + 28, 4, GOLD);
rect(IX + 26, IY + 34, 92, 14, RED); rect(IX + 26, IY + 48, 92, 26, [255, 196, 0]); rect(IX + 26, IY + 74, 92, 14, RED);
// ballot box + ballot with tick
rect(IX + 150, IY + 150, 110, 66, [240, 235, 220]); rect(IX + 150, IY + 150, 110, 8, NAVY);
rect(IX + 196, IY + 138, 18, 14, WHITE); rect(IX + 196, IY + 138, 18, 3, NAVY);
line(IX + 200, IY + 178, IX + 208, IY + 192, RED); line(IX + 208, IY + 192, IX + 224, IY + 164, RED);
drawText(IX + 168, IY + 190, "VOTE", 3, NAVY);
rect(IX + 150, IY + 118, 34, 44, WHITE); rect(IX + 150, IY + 118, 34, 2, INK); rect(IX + 150, IY + 160, 34, 2, INK);
line(IX + 156, IY + 140, IX + 162, IY + 148, GREEN); line(IX + 162, IY + 148, IX + 176, IY + 128, GREEN);
// queue of voters
for (let k = 0; k < 4; k++) {
  const qx = IX + 285 + k * 30, qy = IY + 168;
  circle(qx, qy, 9, k % 2 ? TEAL : NAVY); rect(qx - 9, qy + 10, 18, 34, k % 2 ? [200, 210, 215] : [190, 190, 190]);
}
rect(IX, IY + IH - 14, IW, 14, [120, 90, 50]);

// ---------- 2x2 panels ----------
const PW = 484, PH = 196, PX = 20, PY = 404, GX = 16, GY = 14;

// Panel 1 — AFGHANISTAN (v3 redraw): bright school, thick smoke column over rubble. No fireball, no glow, no sun.
{
  const x = PX, y = PY; panel(x, y, PW, PH);
  chip(x + 14, y + 12, "AFGHANISTAN", NAVY, WHITE);
  para(x + 14, y + 42, "SCHOOL BLAST TOLL", 3, PW - 28, INK, 24);
  para(x + 14, y + 66, "RISES TO 10", 3, PW - 28, INK, 24);
  drawText(x + 14, y + 94, "MORE THAN 100 INJURED IN KUNAR", 2, RED);
  // scene strip y+112..y+188
  const sy = y + 112, sh = 76;
  rect(x + 14, sy, PW - 28, sh, [214, 226, 232]);
  // --- SCHOOL (left, main object): pale wall, dark roof, rows of windows, door, small flagpole
  const sx = x + 22, sw = 210, shh = 62;
  rect(sx, sy + sh - shh, sw, shh, [248, 240, 214]); // wall
  poly([[sx - 8, sy + sh - shh], [sx + sw + 8, sy + sh - shh], [sx + sw - 14, sy + sh - shh - 16], [sx + 14, sy + sh - shh - 16]], [150, 52, 44]); // roof
  rect(sx, sy + sh - shh, sw, 4, [120, 90, 60]);
  // flagpole + small flag on roof (kept short so it never touches the sub-caption above)
  vline(sx + 30, sy + sh - shh - 18, sy + sh - shh, INK);
  rect(sx + 32, sy + sh - shh - 18, 22, 6, [20, 20, 20]); rect(sx + 32, sy + sh - shh - 12, 22, 6, RED); rect(sx + 32, sy + sh - shh - 6, 22, 6, GREEN);
  // two rows of windows
  for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) {
    rect(sx + 14 + c * 38, sy + sh - shh + 10 + r * 20, 24, 13, [38, 68, 96]);
    line(sx + 14 + c * 38 + 12, sy + sh - shh + 10 + r * 20, sx + 14 + c * 38 + 12, sy + sh - shh + 23 + r * 20, WHITE);
  }
  // door
  rect(sx + 92, sy + sh - 26, 26, 26, [90, 60, 30]); circle(sx + 112, sy + sh - 13, 2, GOLD);
  drawText(sx + 8, sy + sh - shh + 48, "SCHOOL", 2, INK);
  // --- RUBBLE + THICK SMOKE COLUMN (right)
  const rx = x + 268;
  poly([[rx, sy + sh], [rx + 40, sy + sh - 22], [rx + 78, sy + sh - 10], [rx + 120, sy + sh - 26], [rx + 170, sy + sh - 8], [rx + 186, sy + sh]], [120, 108, 92]);
  rect(rx + 30, sy + sh - 14, 26, 8, [90, 84, 76]); rect(rx + 96, sy + sh - 18, 30, 10, [104, 96, 86]); rect(rx + 140, sy + sh - 12, 22, 7, [86, 80, 72]);
  // layered smoke puffs rising, dark grey, no fire
  const smoke: [number, number, number, C][] = [
    [rx + 95, sy + 58, 26, [74, 76, 80]], [rx + 70, sy + 44, 22, [96, 98, 102]], [rx + 122, sy + 42, 24, [88, 90, 94]],
    [rx + 92, sy + 26, 20, [112, 114, 118]], [rx + 116, sy + 14, 16, [128, 130, 134]], [rx + 76, sy + 10, 13, [140, 142, 146]],
    [rx + 48, sy + 58, 16, [96, 98, 102]], [rx + 142, sy + 56, 15, [96, 98, 102]],
  ];
  for (const [cx, cy, r, c] of smoke) circle(cx, cy, r, c);
  // smoke column stem
  rect(rx + 82, sy + 52, 26, 24, [96, 98, 102]);
}

// Panel 2 — TAIWAN
{
  const x = PX + PW + GX, y = PY; panel(x, y, PW, PH);
  chip(x + 14, y + 12, "TAIWAN", TEAL, WHITE);
  para(x + 14, y + 42, "TAIWAN VOTES YES TO", 3, PW - 28, INK, 24);
  para(x + 14, y + 66, "NUCLEAR POWER", 3, PW - 28, INK, 24);
  drawText(x + 14, y + 94, "REFERENDUM PASSES 7.4M TO 4.6M", 2, RED);
  const sy = y + 112, sh = 76;
  rect(x + 14, sy, PW - 28, sh, [224, 240, 240]);
  // atom: nucleus + three orbits
  const ax = x + 90, ay = sy + 38;
  // draw orbits as rotated ellipses via rings of points
  for (const ang of [0, 60, 120]) {
    const rad = ang * Math.PI / 180;
    for (let t = 0; t < 360; t += 2) {
      const tr = t * Math.PI / 180;
      const ex = 52 * Math.cos(tr), ey = 20 * Math.sin(tr);
      const rx2 = Math.round(ex * Math.cos(rad) - ey * Math.sin(rad)), ry2 = Math.round(ex * Math.sin(rad) + ey * Math.cos(rad));
      px(ax + rx2, ay + ry2, 18, 110, 110); px(ax + rx2, ay + ry2 + 1, 18, 110, 110);
    }
  }
  circle(ax, ay, 12, ORANGE); circle(ax, ay, 6, GOLD);
  circle(ax + 52, ay, 6, RED); circle(ax - 26, ay - 18, 6, NAVY); circle(ax - 26, ay + 18, 6, GREEN);
  // YES ballot
  rect(x + 220, sy + 12, 150, 52, WHITE); rect(x + 220, sy + 12, 150, 52, WHITE);
  for (let i = 0; i < 2; i++) { rect(x + 220 + i, sy + 12 + i, 150 - 2 * i, 1, INK); rect(x + 220 + i, sy + 63 - i, 150 - 2 * i, 1, INK); }
  drawText(x + 238, sy + 22, "YES", 4, GREEN);
  line(x + 330, sy + 28, x + 340, sy + 44, GREEN); line(x + 340, sy + 44, x + 358, sy + 20, GREEN);
  drawText(x + 386, sy + 24, "62.79%", 2, INK);
  drawText(x + 386, sy + 44, "TURNOUT", 2, GREY);
}

// Panel 3 — ISRAEL
{
  const x = PX, y = PY + PH + GY; panel(x, y, PW, PH);
  chip(x + 14, y + 12, "ISRAEL", NAVY, WHITE);
  para(x + 14, y + 42, "NETANYAHU OFFERS", 3, PW - 28, INK, 24);
  para(x + 14, y + 66, "RIVAL FIRST TURN AS PM", 3, PW - 28, INK, 24);
  drawText(x + 14, y + 94, "UNITY GOVERNMENT TALKS OPEN TODAY", 2, RED);
  const sy = y + 112, sh = 76;
  rect(x + 14, sy, PW - 28, sh, [232, 228, 216]);
  // negotiation table
  rect(x + 170, sy + 44, 130, 10, [120, 84, 50]); rect(x + 180, sy + 54, 10, 22, [120, 84, 50]); rect(x + 280, sy + 54, 10, 22, [120, 84, 50]);
  // two seated figures facing each other
  circle(x + 110, sy + 22, 12, [200, 170, 140]); rect(x + 96, sy + 36, 28, 34, NAVY);
  circle(x + 360, sy + 22, 12, [200, 170, 140]); rect(x + 346, sy + 36, 28, 34, [90, 90, 96]);
  // small flags on table
  vline(x + 222, sy + 22, sy + 44, INK); rect(x + 224, sy + 22, 20, 12, [40, 90, 180]);
  vline(x + 252, sy + 22, sy + 44, INK); rect(x + 254, sy + 22, 20, 12, WHITE);
  drawText(x + 196, sy + 58, "TALKS", 2, INK);
  drawText(x + 22, sy + 58, "UNITY", 2, GREY);
  drawText(x + 396, sy + 58, "DEAL?", 2, GREY);
}

// Panel 4 — CALIFORNIA
{
  const x = PX + PW + GX, y = PY + PH + GY; panel(x, y, PW, PH);
  chip(x + 14, y + 12, "CALIFORNIA, USA", RED, WHITE);
  para(x + 14, y + 42, "5.0 QUAKE RATTLES", 3, PW - 28, INK, 24);
  para(x + 14, y + 66, "LOS ANGELES", 3, PW - 28, INK, 24);
  drawText(x + 14, y + 94, "TREMORS FELT ACROSS SOUTHERN CALIFORNIA", 2, RED);
  const sy = y + 112, sh = 76;
  rect(x + 14, sy, PW - 28, sh, [226, 232, 238]);
  // cracked buildings
  const bx = x + 26;
  rect(bx, sy + 22, 44, 54, [70, 80, 96]); rect(bx + 58, sy + 8, 44, 68, [96, 104, 120]); rect(bx + 116, sy + 30, 44, 46, [70, 80, 96]);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) rect(bx + 8 + c * 20, sy + 30 + r * 16, 10, 8, [255, 240, 170]);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) rect(bx + 66 + c * 20, sy + 16 + r * 16, 10, 8, [255, 240, 170]);
  // cracks (jagged dark lines)
  line(bx + 22, sy + 22, bx + 16, sy + 40, INK); line(bx + 16, sy + 40, bx + 26, sy + 56, INK); line(bx + 26, sy + 56, bx + 20, sy + 76, INK);
  line(bx + 80, sy + 8, bx + 74, sy + 30, INK); line(bx + 74, sy + 30, bx + 84, sy + 52, INK); line(bx + 84, sy + 52, bx + 78, sy + 76, INK);
  // seismograph strip
  rect(x + 210, sy + 10, 240, 56, WHITE);
  let px0 = x + 214, py0 = sy + 38;
  const spikes = [0, 2, -3, 14, -18, 8, -4, 2, 0, -2, 22, -26, 10, -6, 2, 0];
  for (let i = 0; i < spikes.length; i++) {
    const nx = px0 + 14, ny = sy + 38 + spikes[i];
    line(px0, py0, nx, ny, RED); px0 = nx; py0 = ny;
  }
  line(px0, py0, x + 446, sy + 38, RED);
  drawText(x + 216, sy + 58, "M 5.0", 2, RED);
}

// ---------- IN BRIEF ----------
const BY = 824, BH = 118;
rect(20, BY, 984, BH, WHITE);
rect(20, BY, 984, 2, NAVY); rect(20, BY + BH - 2, 984, 2, NAVY);
drawText(36, BY + 10, "IN BRIEF", 3, NAVY);
const briefL = ["NZ: HUNG VOTE, OUTSIDER KINGMAKER", "SAUDI INTERCEPTS HOUTHI MISSILE", "RUSSIAN DRONES HIT UKRAINE GRID", "US EAST STORM: 160,000 WITHOUT POWER"];
const briefR = ["ALCARAZ SENDS SPAIN TO DAVIS FINAL", "MARSA VIRGO FREED, CREW SAFE", "HACKERS BREACH USAF CLOUD ONE"];
briefL.forEach((s, i) => { drawText(36, BY + 38 + i * 20, "-", 2, RED); para(52, BY + 38 + i * 20, s, 2, 440, INK, 16); });
briefR.forEach((s, i) => { drawText(520, BY + 38 + i * 20, "-", 2, RED); para(536, BY + 38 + i * 20, s, 2, 440, INK, 16); });

// ---------- TICKER ----------
const TY = 954;
rect(20, TY, 984, 52, NAVY);
drawText(36, TY + 16, "MARKETS", 3, GOLD);
drawText(185, TY + 16, "S&P 500 +1.6%", 3, WHITE);
drawText(445, TY + 16, "NASDAQ +2.3%", 3, WHITE);
drawText(690, TY + 20, "FRIDAY CLOSE 28 NOV", 2, GOLD);

// ---------- PNG encode ----------
function crc32(b: Buffer): number {
  let c, table: number[] | null = null;
  const t = (table ??= (() => { const a: number[] = []; for (let n = 0; n < 256; n++) { let v = n; for (let k = 0; k < 8; k++) v = v & 1 ? 0xedb88320 ^ (v >>> 1) : v >>> 1; a[n] = v >>> 0; } return a; })());
  c = 0xffffffff; for (let i = 0; i < b.length; i++) c = t[(c ^ b[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
const raw = Buffer.alloc(H * (1 + W * 3));
for (let y = 0; y < H; y++) { raw[y * (1 + W * 3)] = 0; buf.copy(raw, y * (1 + W * 3) + 1, y * W * 3, (y + 1) * W * 3); }
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk("IHDR", ihdr),
  chunk("IDAT", deflateSync(raw, { level: 9 })),
  chunk("IEND", Buffer.alloc(0)),
]);
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.png"), png);
