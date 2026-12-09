// film.mjs — من بيضة إلى طائر (v2). Style bible: see beat-sheet.md (textured editorial, 1080x1920, 30fps,
// drawings on twos / camera on ones, ink #1E1612, blue guides #5E80CC, every surface base→texture→edge).
import path from "node:path";
import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const LIB = path.join(HERE, "lib");
const { createCanvas, clamp, lerp, ss, eOut, eIn, eIO, eBack, popS, at, line, poly, smooth, ellipse, stroke, fill, hatch, fibre, grainOver, burst, speedLines, rng, hash, noise1, INK, rad, lerpColor } = await import(path.join(LIB, "core.mjs"));
const { paper, lightBands, sun, moon, star4, grass, filmFinish } = await import(path.join(LIB, "textures.mjs"));
const { run, exposure } = await import(path.join(LIB, "film.mjs"));
const { GlobalFonts } = await import(path.join(HERE, "node_modules/@napi-rs/canvas/index.js"));
GlobalFonts.registerFromPath(path.join(HERE, "fonts/Cairo_900Black.ttf"), "CairoBlack");
GlobalFonts.registerFromPath(path.join(HERE, "fonts/Cairo_700Bold.ttf"), "CairoBold");

const W = 1080, H = 1920, FPS = 30, DUR = 30;
const BLUE = "#5E80CC", CREAM = "#F3EEDD";
const NEST = { x: 540, y: 1330 };
const EGG = { w: 150, h: 200 };
const AR = (n) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
const seg = (t, a, b) => clamp((t - a) / (b - a));

// ---------------------------------------------------------------- shapes
function eggPts(w, h, n = 90) { const P = []; for (let i = 0; i < n; i++) { const th = i / n * Math.PI * 2; P.push([(w / 2) * Math.sin(th) * (1 - .13 * Math.cos(th)), -(h / 2) * Math.cos(th)]); } return P; }
function eggPath(ctx, w, h) { poly(ctx, eggPts(w, h)); }
const CRACK = (() => { const r = rng(41), P = []; const n = 13; for (let i = 0; i <= n; i++) P.push([1 - i / n * 2, (i % 2 ? -1 : 1) * .045 + (r() - .5) * .025 - .07]); return P; })();
function crackPts(w, h) { return CRACK.map(([u, v]) => [u * w * .58, v * h]); }

// ---------------------------------------------------------------- egg sprite (base → speckles + grain → outline + highlight)
function eggSprite(w, h, part = "whole") {
  const pad = 30, c = createCanvas(Math.ceil(w + pad * 2), Math.ceil(h + pad * 2)), x = c.getContext("2d");
  x.translate(c.width / 2, c.height / 2);
  if (part !== "whole") { const P = crackPts(w, h); x.beginPath(); x.moveTo(w, P[0][1]); P.forEach(([a, b]) => x.lineTo(a, b)); x.lineTo(-w, P[P.length - 1][1]);
    if (part === "top") { x.lineTo(-w, -h); x.lineTo(w, -h); } else { x.lineTo(-w, h); x.lineTo(w, h); } x.closePath(); x.clip(); }
  eggPath(x, w, h); const g = x.createRadialGradient(-w * .2, -h * .22, 4, 0, h * .05, h * .62); g.addColorStop(0, "#FBF8EC"); g.addColorStop(.6, "#E9E4CF"); g.addColorStop(1, "#C9C0A2"); fill(x, g);
  const r = rng(77);
  x.save(); eggPath(x, w, h); x.clip();
  for (let i = 0; i < 110; i++) { const u = r() * 2 - 1, v = r() * 2 - 1; const px = u * w * .5, py = v * h * .5 + (v < -.2 ? -h * .05 : 0); const s = (1 + r() * r() * 7) * (w / 150);
    ellipse(x, px, py, s, s * (.6 + r() * .4), r() * 3); fill(x, r() < .5 ? "rgba(110,80,52,.8)" : "rgba(80,60,44,.75)"); }
  x.restore();
  hatch(x, () => eggPath(x, w, h), rad(-60), Math.max(4, w / 30), "#8C7A58", 1, .22, [-w, -h, w, h]);
  // shade the far side only: re-hatch the lower right
  x.save(); eggPath(x, w, h); x.clip(); const sh = x.createLinearGradient(-w * .4, -h * .4, w * .5, h * .5); sh.addColorStop(0, "rgba(255,255,255,0)"); sh.addColorStop(1, "rgba(90,70,40,.28)"); x.fillStyle = sh; x.fillRect(-w, -h, 2 * w, 2 * h); x.restore();
  grainOver(x, () => eggPath(x, w, h), .35, 60);
  eggPath(x, w, h); stroke(x, Math.max(2.4, w / 52));
  ellipse(x, -w * .2, -h * .26, w * .07, h * .11, -.35); fill(x, "rgba(255,255,255,.75)");
  // rim light (bounce from the nest)
  x.save(); x.beginPath(); x.ellipse(0, 0, w * .44, h * .46, 0, Math.PI * .15, Math.PI * .7); stroke(x, Math.max(1.5, w / 70), "rgba(255,240,200,.7)"); x.restore();
  if (part !== "whole") { const P = crackPts(w, h); line(x, P, Math.max(2.4, w / 52));
    // the inner side of the cut: a pale membrane band
    const off = part === "top" ? -1 : 1; x.save(); x.globalAlpha = .9; line(x, P.map(([a, b]) => [a * .96, b + off * 4]), 3, "#F7F2E2"); x.restore(); }
  return c;
}

// ---------------------------------------------------------------- set pieces baked once
function leafShape(x, len, wd) { x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(len * .3, -wd, len * .75, -wd * .9, len, 0); x.bezierCurveTo(len * .75, wd * .9, len * .3, wd, 0, 0); x.closePath(); }
function drawLeaf(x, len, tone = 0) {
  leafShape(x, len, len * .28); const g = x.createLinearGradient(0, -len * .3, 0, len * .3); g.addColorStop(0, lerpColor("#94D46C", "#6FB85A", tone)); g.addColorStop(1, lerpColor("#5EAA4E", "#3E7F38", tone)); fill(x, g);
  hatch(x, () => leafShape(x, len, len * .28), rad(40), 5, "#2F6A2B", 1, .3, [-10, -len, len + 10, len]);
  line(x, [[2, 0], [len * .95, 0]], 1.6, "rgba(235,250,215,.85)");
  for (let k = 1; k < 5; k++) { const px = len * k / 5.5; line(x, [[px, 0], [px + len * .12, -len * .13]], 1, "rgba(235,250,215,.7)"); line(x, [[px, 0], [px + len * .12, len * .13]], 1, "rgba(235,250,215,.7)"); }
  leafShape(x, len, len * .28); stroke(x, 2.2);
}
function bakeBranch() {
  const c = createCanvas(W, 700), x = c.getContext("2d"), oy = NEST.y - 300; // canvas spans world y oy..oy+700
  x.translate(0, -oy);
  const trunk = [[-60, 1500], [180, 1450], [420, 1405], [760, 1410], [1150, 1300]];
  const body = (wd) => { x.beginPath(); x.moveTo(-60, 1500 - wd); x.bezierCurveTo(250, 1440 - wd, 520, 1395 - wd, 760, 1405 - wd * .7); x.bezierCurveTo(900, 1395 - wd * .5, 1050, 1320 - wd * .4, 1150, 1300 - wd * .4);
    x.lineTo(1150, 1300 + wd * .4); x.bezierCurveTo(1050, 1320 + wd * .4, 900, 1395 + wd * .5, 760, 1405 + wd * .7); x.bezierCurveTo(520, 1395 + wd, 250, 1440 + wd, -60, 1500 + wd); x.closePath(); };
  body(26); const g = x.createLinearGradient(0, 1380, 0, 1520); g.addColorStop(0, "#8A6240"); g.addColorStop(1, "#4E321D"); fill(x, g);
  // bark: long wavy grain lines + form hatch + knots
  x.save(); body(26); x.clip(); const r = rng(5);
  for (let i = 0; i < 46; i++) { const y0 = (r() - .5) * 40, x0 = r() * 1100 - 60, L = 60 + r() * 160; x.strokeStyle = r() < .5 ? "rgba(40,24,12,.55)" : "rgba(190,150,100,.45)"; x.lineWidth = 1.3;
    x.beginPath(); for (let k = 0; k <= 10; k++) { const px = x0 + L * k / 10, by = px < 760 ? lerp(1500, 1405, (px + 60) / 820) : lerp(1405, 1300, (px - 760) / 390); const py = by + y0 + Math.sin(k * .9 + i) * 2.5; k ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); }
  x.restore();
  hatch(x, () => body(26), rad(-55), 6, "#2A180C", 1, .25, [-100, 1250, 1200, 1560]);
  for (const [kx, ky] of [[300, 1436], [980, 1352]]) { ellipse(x, kx, ky, 12, 7, -.15); fill(x, "#3E2614"); stroke(x, 1.5); }
  body(26); stroke(x, 3);
  // twig to the left
  x.beginPath(); x.moveTo(190, 1450); x.quadraticCurveTo(160, 1340, 70, 1270); stroke(x, 14, "#5E3E24"); x.beginPath(); x.moveTo(190, 1450); x.quadraticCurveTo(160, 1340, 70, 1270); x.save(); x.globalCompositeOperation = "destination-over"; x.restore();
  line(x, [[190, 1450], [170, 1360], [70, 1270]], 1.5, "rgba(30,20,10,.5)");
  // leaves (static ones)
  const lr = rng(12);
  for (let i = 0; i < 18; i++) { const u = lr(); const px = u < .5 ? lerp(-20, 330, u / .5) : lerp(780, 1100, (u - .5) / .5); const py = px < 760 ? lerp(1500, 1405, (px + 60) / 820) : lerp(1405, 1300, (px - 760) / 390);
    at(x, px, py - 10, 1, (lr() < .5 ? -1 : 1) * (1.2 + lr() * .9) - Math.PI / 2 * .2, () => drawLeaf(x, 70 + lr() * 40, lr())); }
  return { c, oy };
}
function nestShape(x, back) { x.beginPath(); if (back) x.ellipse(0, -14, 236, 74, 0, 0, Math.PI * 2); else { x.moveTo(-238, -14); x.bezierCurveTo(-232, 92, -115, 132, 0, 132); x.bezierCurveTo(115, 132, 232, 92, 238, -14); x.bezierCurveTo(150, 34, -150, 34, -238, -14); x.closePath(); } }
function bakeNest(back) {
  const c = createCanvas(560, 320), x = c.getContext("2d"); x.translate(280, 150); const r = rng(back ? 3 : 4);
  nestShape(x, back); fill(x, back ? "#3B2614" : "#7A5532");
  if (back) { ellipse(x, 0, -8, 190, 50); fill(x, "#24160A"); hatch(x, () => ellipse(x, 0, -8, 190, 50), rad(-20), 5, "#120A04", 1, .5, [-240, -90, 240, 60]); }
  else { const g = x.createLinearGradient(0, 0, 0, 132); g.addColorStop(0, "rgba(255,220,160,.25)"); g.addColorStop(1, "rgba(30,15,5,.45)"); nestShape(x, false); fill(x, g); }
  x.save(); nestShape(x, back); x.clip();
  const cols = ["#5A3C22", "#8A6238", "#A9844F", "#6B4A2B", "#C7A46A", "#3E2817"];
  for (let i = 0; i < (back ? 260 : 420); i++) { const px = (r() - .5) * 500, py = back ? -14 + (r() - .5) * 150 : r() * 140 - 10, L = 30 + r() * 80, a = (r() - .5) * .9 + (back ? 0 : px / 900);
    x.strokeStyle = cols[i % cols.length]; x.lineWidth = 1.5 + r() * 2.8; x.beginPath(); x.moveTo(px - Math.cos(a) * L / 2, py - Math.sin(a) * L / 2); x.quadraticCurveTo(px, py - 5 + r() * 10, px + Math.cos(a) * L / 2, py + Math.sin(a) * L / 2); x.stroke();
    if (r() < .35) { x.strokeStyle = "rgba(20,10,4,.55)"; x.lineWidth = .8; x.stroke(); } }
  x.restore();
  grainOver(x, () => nestShape(x, back), .45, 70);
  if (!back) { hatch(x, () => nestShape(x, false), rad(-50), 6, "#1E1008", 1, .28, [-260, -40, 260, 140]);
    // feathers / soft lining peeking at the rim
    x.save(); x.beginPath(); x.ellipse(0, -14, 236, 74, 0, .1, Math.PI - .1); stroke(x, 6, "#C9A26A"); x.restore();
    x.save(); x.beginPath(); x.ellipse(0, -14, 236, 74, 0, .1, Math.PI - .1); stroke(x, 2, "rgba(255,235,190,.7)"); x.restore();
    // straggling twigs outside the silhouette
    for (let i = 0; i < 14; i++) { const a = Math.PI * (.05 + r() * .9), px = Math.cos(a) * 232, py = Math.sin(a) * 120; line(x, [[px * .9, py * .85], [px * 1.08 + (r() - .5) * 20, py * 1.02 + (r() - .5) * 10]], 2, "#5A3C22"); }
    nestShape(x, false); stroke(x, 3); }
  else { x.beginPath(); x.ellipse(0, -14, 236, 74, 0, Math.PI, Math.PI * 2); stroke(x, 3); }
  return c;
}
function hillsLayer() {
  const c = createCanvas(W, 900), x = c.getContext("2d"), oy = 1150; x.translate(0, -oy);
  const far = () => { x.beginPath(); x.moveTo(0, 2100); for (let px = 0; px <= W; px += 12) x.lineTo(px, 1540 - Math.sin(px / 170 + 1) * 45 - Math.sin(px / 63) * 10); x.lineTo(W, 2100); x.closePath(); };
  far(); fill(x, "#AFC98E"); hatch(x, far, rad(30), 7, "#6E8F57", 1, .25, [0, 1400, W, 2100]); far(); stroke(x, 1.3, "rgba(30,22,18,.5)");
  const near = () => { x.beginPath(); x.moveTo(0, 2100); for (let px = 0; px <= W; px += 12) x.lineTo(px, 1680 - Math.sin(px / 230 + 3) * 60); x.lineTo(W, 2100); x.closePath(); };
  near(); fill(x, "#8DB872"); hatch(x, near, rad(-35), 6, "#4E7A3E", 1, .3, [0, 1550, W, 2100]); grainOver(x, near, .3, 60); near(); stroke(x, 1.6, "rgba(30,22,18,.6)");
  // tiny far trees
  const r = rng(8); for (let i = 0; i < 9; i++) { const px = r() * W, py = 1530 - Math.sin(px / 170 + 1) * 45 - Math.sin(px / 63) * 10; line(x, [[px, py], [px, py - 22]], 2, "#5A3C22"); ellipse(x, px, py - 34, 16, 20); fill(x, "#6E9E57"); stroke(x, 1.2, "rgba(30,22,18,.6)"); }
  grass(x, 1680 - Math.sin(0 / 230 + 3) * 60, 0, 0, 1, 1);
  return { c, oy };
}
function cloud(ctx, x, y, s) {
  const blob = () => { ctx.beginPath(); for (const [dx, dy, r] of [[0, 0, 50], [52, -24, 60], [110, 0, 48], [58, 16, 50], [-42, 10, 36], [150, 12, 34]]) { ctx.moveTo(x + (dx + r) * s, y + dy * s); ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); } };
  ctx.save(); ctx.globalAlpha *= .6; blob(); stroke(ctx, 3.2); ctx.restore(); blob(); fill(ctx, "#FFFBF0");
  hatch(ctx, () => { blob(); ctx.rect(x - 200 * s, y + 8 * s, 400 * s, 80 * s); }, rad(-30), 5, "#9FB2C8", 1, .35, [x - 120, y - 120, x + 260, y + 120]);
  ctx.save(); blob(); ctx.clip(); ctx.restore();
}

// ---------------------------------------------------------------- the bird rig (origin = ground under the feet; faces +x)
// p: s size, m maturity 0..1, fe feathers 0..1, eye 0..1, gape 0..1, wing 0..1 (folded→raised), flap (flight wing angle),
//    flight bool, wet, sq squash, tilt, headDX/headDY (in s), shadow
function birdBody(ctx, s, m) { const rx = s * .5, ry = s * lerp(.44, .33, m); ctx.beginPath(); ctx.ellipse(0, -s * .48, rx, ry, lerp(0, -.18, m), 0, Math.PI * 2); return { rx, ry }; }
function headGeom(p) { const s = p.s, m = p.m; const hr = s * lerp(.36, .25, m); return { hr, hx: s * lerp(.32, .48, m) + (p.headDX || 0) * s, hy: -s * lerp(.78, .86, m) + (p.headDY || 0) * s }; }
function wingShape(ctx, s, L, spread) {
  ctx.beginPath();
  if (spread) { ctx.moveTo(0, -s * .06); ctx.quadraticCurveTo(-L * .5, -s * .24, -L * 1.15, -s * .06);
    for (let i = 0; i < 5; i++) { ctx.lineTo(-L * (1.1 - i * .17), s * .05 + i * s * .025); ctx.lineTo(-L * (1.0 - i * .17), s * .0 + i * s * .02); }
    ctx.quadraticCurveTo(-L * .2, s * .15, 0, s * .08); }
  else { ctx.moveTo(0, -s * .08); ctx.quadraticCurveTo(-L * .6, -s * .15, -L, s * .02); ctx.lineTo(-L * .88, s * .06); ctx.lineTo(-L * .8, s * .03); ctx.quadraticCurveTo(-L * .5, s * .17, 0, s * .1); }
  ctx.closePath();
}
function drawWing(ctx, p, far) {
  const s = p.s, m = p.m, fe = p.fe; ctx.save();
  ctx.translate(s * lerp(.02, .1, m), -s * lerp(.62, .66, m));
  const L = s * lerp(.26, .78, m), spread = !!p.flight || (p.wing || 0) > .05;
  if (p.flight) { ctx.rotate((p.flap || 0) * (far ? .9 : 1) + (far ? .14 : 0)); ctx.scale(far ? .85 : 1.12, 1); }
  else ctx.rotate(lerp(.15, .12, m) + (p.wing || 0) * 1.5);
  const base = lerpColor("#D98C7C", "#6B4426", fe), dark = lerpColor("#B86E62", "#3E2414", fe);
  wingShape(ctx, s, L, spread); const g = ctx.createLinearGradient(0, -s * .2, -L, s * .15); g.addColorStop(0, base); g.addColorStop(1, dark); fill(ctx, far ? dark : g);
  if (fe > .55) { // feather rows: dark centres with buff edges, a pale wing bar
    ctx.save(); wingShape(ctx, s, L, spread); ctx.clip(); const k = clamp((fe - .55) * 2.2);
    for (let i = 0; i < 6; i++) { const px = -L * (.18 + i * .15); ctx.globalAlpha = k * (far ? .5 : 1); ellipse(ctx, px, s * .02, L * .1, s * .09, .5); fill(ctx, "#2E1A0C"); ellipse(ctx, px, s * .02, L * .1, s * .09, .5); stroke(ctx, s * .018, "#E7C68E"); }
    ctx.globalAlpha = k * (far ? .4 : 1); ellipse(ctx, -L * .32, -s * .05, L * .16, s * .026, -.1); fill(ctx, "#FAF3E4"); ctx.restore(); }
  else if (fe > .12) { ctx.save(); wingShape(ctx, s, L, spread); ctx.clip(); ctx.globalAlpha = clamp((fe - .12) * 3) * (1 - clamp((fe - .55) * 4));
    for (let i = 0; i < 7; i++) { const px = -L * (.15 + i * .12); line(ctx, [[px, -s * .02], [px - L * .14, s * .05]], s * .028, "#55505A"); line(ctx, [[px - L * .1, s * .035], [px - L * .14, s * .05]], s * .028, "#B0A08A"); } ctx.restore(); }
  hatch(ctx, () => wingShape(ctx, s, L, spread), rad(-60), Math.max(3, s * .045), "#1E1008", 1, .25, [-L * 1.3, -s * .3, s * .2, s * .3]);
  wingShape(ctx, s, L, spread); stroke(ctx, far ? s * .02 : s * .028, far ? "rgba(30,22,18,.6)" : INK);
  ctx.restore();
}
function drawBird(ctx, p) {
  const s = p.s, m = p.m, fe = p.fe, wInk = s * .028; ctx.save();
  if (p.shadow) { ellipse(ctx, s * .05, s * .02, s * .48, s * .08); fill(ctx, `rgba(30,18,8,${.22 * p.shadow})`); }
  const sq = p.sq || 1; ctx.scale(1 / sq, sq); ctx.rotate(p.tilt || 0);
  const skin = "#F1AD97", body = lerpColor(skin, "#8C5E3A", fe), bodyD = lerpColor("#D98A78", "#5E3A20", fe), belly = lerpColor("#F7C9B6", "#EADFC6", fe);
  // tail
  if (m > .2) { const tl = s * .64 * seg(m, .2, 1), up = p.tailUp || 0; const tail = () => { ctx.beginPath(); ctx.moveTo(-s * .36, -s * .52); ctx.lineTo(-s * .36 - tl, -s * .5 - tl * .3 + up); ctx.lineTo(-s * .3 - tl * .95, -s * .38 - tl * .12 + up); ctx.lineTo(-s * .26, -s * .36); ctx.closePath(); };
    tail(); fill(ctx, lerpColor("#7A5233", "#4E3220", fe)); hatch(ctx, tail, rad(-20), s * .04, "#1E1008", 1, .35, [-s * 1.2, -s * 1, 0, 0]);
    line(ctx, [[-s * .32, -s * .44], [-s * .32 - tl * .97, -s * .44 - tl * .2 + up]], s * .012, "rgba(240,220,180,.6)"); tail(); stroke(ctx, wInk); }
  if (p.flight) drawWing(ctx, p, true);
  // legs: far leg lighter, then near leg
  if (m > .35) { const lg = s * .22 * seg(m, .35, .8);
    if (!p.flight) { [[-.06, "#9C6E55", .7], [.12, "#B07A5A", 1]].forEach(([dx, c, a]) => { ctx.save(); ctx.globalAlpha *= a; line(ctx, [[dx * s, -s * .22], [dx * s + s * .03, -s * .22 + lg], [dx * s + s * .16, -s * .22 + lg]], s * .05, INK); line(ctx, [[dx * s, -s * .22], [dx * s + s * .03, -s * .22 + lg], [dx * s + s * .16, -s * .22 + lg]], s * .032, c);
      line(ctx, [[dx * s + s * .03, -s * .22 + lg], [dx * s - s * .06, -s * .22 + lg]], s * .03, c); ctx.restore(); }); }
    else { line(ctx, [[-.02 * s, -s * .26], [-s * .22, -s * .12]], s * .05, INK); line(ctx, [[-.02 * s, -s * .26], [-s * .22, -s * .12]], s * .03, "#B07A5A"); } }
  // body: base → texture → edge
  const { rx, ry } = birdBody(ctx, s, m); const g = ctx.createRadialGradient(-s * .15, -s * .7, s * .05, 0, -s * .45, s * .6); g.addColorStop(0, lerpColor("#F8C3AE", "#A87448", fe)); g.addColorStop(1, bodyD); fill(ctx, g);
  ctx.save(); birdBody(ctx, s, m); ctx.clip(); ellipse(ctx, s * .12, -s * .36, rx * .74, ry * .68, lerp(0, -.25, m)); fill(ctx, belly);
  if (fe < .3) { // naked skin: translucent belly (yolk sac), wrinkle hatch
    ellipse(ctx, s * .05, -s * .3, rx * .4, ry * .35); fill(ctx, `rgba(240,160,120,${.5 * (1 - fe / .3)})`);
    ctx.globalAlpha = 1 - fe / .3; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(-s * .1 + i * s * .06, -s * .75 + (i % 2) * s * .04, s * .1, .6, 1.6); stroke(ctx, s * .01, "rgba(150,70,60,.6)"); } ctx.globalAlpha = 1; }
  if (fe > .3) { fibre(ctx, () => birdBody(ctx, s, m), [-rx, -s * .48 - ry, rx, -s * .48 + ry], 70, rad(160), s * .08, ["#4E3220", "#C59A68", "#7A5233"], s * .014, clamp((fe - .3) * 2) * .7, 21);
    // belly streaks / scallops
    ctx.globalAlpha = clamp((fe - .6) * 2.5); for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(s * .02 + (i % 4) * s * .07, -s * .44 + Math.floor(i / 4) * s * .09 + (i % 2) * s * .03, s * .045, .3, 2.6); stroke(ctx, s * .012, "rgba(150,120,80,.8)"); } ctx.globalAlpha = 1; }
  hatch(ctx, () => { ctx.rect(-s, -s * .48, s * 2, s); }, rad(-60), Math.max(3, s * .04), "#2A1408", 1, .22, [-s, -s, s, 0]);
  if (p.wet > 0) { ellipse(ctx, -s * .12, -s * .68, rx * .45, ry * .22, -.4); fill(ctx, `rgba(255,255,255,${p.wet * .45})`); }
  ctx.restore();
  // pin feathers along the back (quills: grey sheath + buff tip)
  if (fe > .12 && fe < .8) { const k = clamp((fe - .12) * 3) * (1 - seg(fe, .55, .8)); ctx.save(); ctx.globalAlpha *= k;
    for (let i = 0; i < 10; i++) { const a = -2.55 + i * .2, cx = Math.cos(a) * rx * .9, cy = -s * .48 + Math.sin(a) * ry * .9, ox = Math.cos(a) * s * .1, oy = Math.sin(a) * s * .1;
      line(ctx, [[cx, cy], [cx + ox, cy + oy]], s * .03, "#5A5560"); line(ctx, [[cx + ox * .7, cy + oy * .7], [cx + ox * 1.1, cy + oy * 1.1]], s * .026, "#C9A877"); } ctx.restore(); }
  birdBody(ctx, s, m); stroke(ctx, wInk);
  // rim light along the belly (bounce)
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, -s * .48, rx * .92, ry * .9, lerp(0, -.18, m), Math.PI * .2, Math.PI * .75); stroke(ctx, s * .016, "rgba(255,236,190,.75)"); ctx.restore();
  if (!p.flight) drawWing(ctx, p, false);
  // head
  const { hr, hx, hy } = headGeom(p); const head = () => ellipse(ctx, hx, hy, hr, hr);
  head(); const hg = ctx.createRadialGradient(hx - hr * .4, hy - hr * .4, hr * .1, hx, hy, hr); hg.addColorStop(0, lerpColor("#F8C3AE", "#A87448", fe)); hg.addColorStop(1, bodyD); fill(ctx, hg);
  const mk = seg(fe, .72, 1);
  ctx.save(); head(); ctx.clip();
  if (mk > 0) { ctx.globalAlpha = mk; ellipse(ctx, hx - hr * .05, hy - hr * .62, hr * .98, hr * .56); fill(ctx, "#8E929B"); // grey crown
    ellipse(ctx, hx + hr * .08, hy + hr * .45, hr * .78, hr * .42); fill(ctx, "#F1ECE2"); // pale cheek
    ellipse(ctx, hx - hr * .38, hy - hr * .05, hr * .6, hr * .22, -.2); fill(ctx, "#94502A"); ctx.globalAlpha = 1; } // chestnut stripe
  if (fe > .3) fibre(ctx, head, [hx - hr, hy - hr, hx + hr, hy + hr], 30, rad(170), s * .05, ["#4E3220", "#C59A68"], s * .012, clamp((fe - .3) * 2) * .5, 33);
  hatch(ctx, () => { ctx.rect(hx - hr, hy, hr * 2, hr); }, rad(-60), Math.max(3, s * .04), "#2A1408", 1, .2, [hx - hr * 2, hy - hr * 2, hx + hr * 2, hy + hr * 2]);
  ctx.restore();
  if (mk > 0) { ctx.save(); ctx.globalAlpha *= mk; ctx.beginPath(); birdBody(ctx, s, m); ctx.ellipse(hx, hy, hr, hr, 0, 0, Math.PI * 2); ctx.clip(); ellipse(ctx, hx + hr * .25, hy + hr * 1.05, hr * .3, hr * .52, -.5); fill(ctx, "#1C1512"); ctx.restore(); } // black bib
  if (fe < .4 && m < .5) { ctx.save(); ctx.globalAlpha *= 1 - fe / .4; for (let i = 0; i < 6; i++) { const a = -2.3 + i * .28; ctx.beginPath(); ctx.moveTo(hx + Math.cos(a) * hr, hy + Math.sin(a) * hr); ctx.quadraticCurveTo(hx + Math.cos(a) * hr * 1.35 + s * .03, hy + Math.sin(a) * hr * 1.35 - s * .05, hx + Math.cos(a) * hr * 1.55, hy + Math.sin(a) * hr * 1.45); stroke(ctx, s * .014, "#6E6A72"); } ctx.restore(); }
  head(); stroke(ctx, wInk);
  // beak
  const bl = hr * lerp(.95, .85, m), bw = hr * lerp(.62, .34, m), gape = (p.gape || 0) * lerp(1, .25, m), bx = hx + hr * .82, by = hy + hr * .08, bk = seg(m, .55, 1);
  if (gape > .05) { ctx.beginPath(); ctx.moveTo(bx - hr * .05, by + bw * .05); ctx.lineTo(bx + bl * .78, by - gape * bw * .45); ctx.lineTo(bx + bl * .72, by + gape * bw * .78); ctx.closePath(); fill(ctx, "#F2603A"); stroke(ctx, s * .012, "#8A2A18"); }
  const upper = () => { ctx.beginPath(); ctx.moveTo(bx - hr * .12, by - bw * .5); ctx.quadraticCurveTo(bx + bl * .5, by - bw * .45 - gape * bw * .3, bx + bl, by - gape * bw * .6); ctx.lineTo(bx - hr * .05, by + bw * .08); ctx.closePath(); };
  const lower = () => { ctx.beginPath(); ctx.moveTo(bx - hr * .05, by + bw * .08); ctx.lineTo(bx + bl * .9, by + gape * bw * .9 + bw * .05); ctx.quadraticCurveTo(bx + bl * .4, by + bw * .5, bx - hr * .12, by + bw * .45); ctx.closePath(); };
  lower(); fill(ctx, lerpColor("#FFE066", "#5A4F48", bk)); stroke(ctx, s * .02);
  upper(); fill(ctx, lerpColor("#FFD23F", "#3B3533", bk)); stroke(ctx, s * .02);
  ctx.save(); ctx.globalAlpha *= .6; line(ctx, [[bx + bl * .1, by - bw * .3], [bx + bl * .55, by - bw * .25 - gape * bw * .3]], s * .012, "#FFFFFF"); ctx.restore();
  if (m < .75) { ellipse(ctx, bx - hr * .06, by + bw * .1, bw * .3, bw * .3); fill(ctx, `rgba(255,236,120,${1 - m / .75})`); ctx.save(); ctx.globalAlpha *= 1 - m / .75; stroke(ctx, s * .014); ctx.restore(); }
  // eye: closed bulge, or black with two highlights
  const ex = hx + hr * .3, ey = hy - hr * .12, er = hr * lerp(.3, .2, m), op = p.eye || 0;
  if (op < 1) { ctx.save(); ctx.globalAlpha *= 1 - op; ellipse(ctx, ex, ey, er * 1.25, er * 1.1); fill(ctx, "#8A6A96"); stroke(ctx, s * .012, "#4A2A3A"); ctx.beginPath(); ctx.moveTo(ex - er, ey); ctx.quadraticCurveTo(ex, ey + er * .4, ex + er, ey); stroke(ctx, s * .016, "#3A1A2A"); ctx.restore(); }
  if (op > 0) { ctx.save(); ellipse(ctx, ex, ey, er, er * op); ctx.clip(); ellipse(ctx, ex, ey, er, er); fill(ctx, "#140F0E"); ellipse(ctx, ex + er * .32, ey - er * .34, er * .34, er * .34); fill(ctx, "#FFFFFF"); ellipse(ctx, ex - er * .35, ey + er * .35, er * .14, er * .14); fill(ctx, "#FFFFFF"); ctx.restore();
    ellipse(ctx, ex, ey, er, er * op); stroke(ctx, s * .014); }
  ctx.restore();
}
// a little green caterpillar the parent carries
function grub(ctx, s) { for (let i = 4; i >= 0; i--) { ellipse(ctx, -i * s * .07, Math.sin(i) * s * .02, s * .055, s * .05); fill(ctx, i ? "#7DBA4E" : "#5E9E3A"); stroke(ctx, s * .012); } }

// ---------------------------------------------------------------- the egg cross-section plate (screen space)
const XS = { x: 540, y: 1010, w: 560, h: 760 };
const VESSELS = (() => { const r = rng(55), V = []; for (let k = 0; k < 7; k++) { const a0 = k / 7 * Math.PI * 2 + r() * .4;
  (function grow(x, y, a, len, d, t0) { if (d > 5) return; const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len; V.push({ x, y, x2, y2, t0, w: Math.max(.6, 3 - d * .45) }); for (let i = 0; i < 2; i++) grow(x2, y2, a + (r() - .5) * 1.4, len * (.6 + r() * .25), d + 1, t0 + .14); })(0, 0, a0, .17, 0, 0); } return V; })();
function crossSection(ctx, t, d, S) {
  const { x: X, y: Y, w, h } = XS;
  ctx.save(); ctx.translate(X, Y);
  // blue construction: a circle with a + centre, axis ruler
  ctx.save(); ctx.setLineDash([10, 8]); ellipse(ctx, 0, 0, w * .62, h * .56); stroke(ctx, 1.6, BLUE); ctx.restore();
  line(ctx, [[-12, 0], [12, 0]], 1.6, BLUE); line(ctx, [[0, -12], [0, 12]], 1.6, BLUE);
  line(ctx, [[-w * .7, h * .56], [w * .7, h * .56]], 1.4, BLUE); for (let i = -6; i <= 6; i++) line(ctx, [[i * w * .1, h * .56], [i * w * .1, h * .56 - (i % 2 ? 8 : 14)]], 1.4, BLUE);
  // shell (thick band with pores) → membrane → albumen
  ctx.drawImage(S.xsShell, -S.xsShell.width / 2, -S.xsShell.height / 2);
  const inner = () => eggPath(ctx, w * .92, h * .94);
  ctx.save(); inner(); ctx.clip();
  // air cell at the blunt end (bottom)
  ellipse(ctx, 0, h * .46, w * .36, h * .08); fill(ctx, "#E8F1F4"); ellipse(ctx, 0, h * .46, w * .36, h * .08); stroke(ctx, 1.6, "rgba(30,22,18,.6)");
  // chalazae: twisted cords
  const yolkS = lerp(1, .55, ss(8.9, 10.5, d)), yr = h * .27 * yolkS, yy = lerp(10, h * .15, ss(8.9, 10.5, d));
  for (const sgn of [-1, 1]) { ctx.beginPath(); for (let k = 0; k <= 30; k++) { const v = k / 30, py = yy + sgn * (yr + v * h * .16), px = Math.sin(v * 22) * 6 * (1 - v * .5); k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } stroke(ctx, 3, "rgba(235,225,190,.95)"); }
  // yolk: gradient → rings + grain → outline
  const yolk = () => ellipse(ctx, 0, yy, yr, yr);
  yolk(); const yg = ctx.createRadialGradient(-yr * .3, yy - yr * .35, 4, 0, yy, yr); yg.addColorStop(0, "#FFE27A"); yg.addColorStop(.7, "#F5B93A"); yg.addColorStop(1, "#E39A26"); fill(ctx, yg);
  ctx.save(); yolk(); ctx.clip(); for (let k = 1; k < 6; k++) { ellipse(ctx, 0, yy + yr * .05, yr * k / 6, yr * k / 6 * .96); stroke(ctx, 1.2, "rgba(200,120,20,.35)"); } ctx.restore();
  grainOver(ctx, yolk, .35, 60); hatch(ctx, () => { yolk(); }, rad(-60), 6, "#B86A10", 1, .18, [-yr, yy - yr, yr, yy + yr]);
  yolk(); stroke(ctx, 2.6);
  ctx.save(); ctx.globalAlpha = .7; ctx.beginPath(); ctx.arc(-yr * .1, yy - yr * .1, yr * .78, Math.PI * 1.05, Math.PI * 1.45); stroke(ctx, 5, "#FFF4C0"); ctx.restore();
  // day 1: blastoderm + dividing cells
  const bA = 1 - ss(5.4, 6.4, d);
  if (bA > 0 && d > 3.5) { ctx.save(); ctx.globalAlpha = bA; const br = lerp(14, 40, ss(3.7, 5.0, d)), cx = 0, cy = yy - yr * .55;
    ellipse(ctx, cx, cy, br * 1.7, br * .9); fill(ctx, "rgba(255,250,235,.55)"); ellipse(ctx, cx, cy, br * 1.7, br * .9); stroke(ctx, 1.4, "rgba(30,22,18,.5)");
    ellipse(ctx, cx, cy, br, br * .55); fill(ctx, "#FFFDF4"); const n = Math.floor(lerp(1, 22, ss(3.7, 5.0, d)));
    for (let i = 0; i < n; i++) { const a = i * 2.4, r = Math.sqrt(i) * br * .19; ellipse(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r * .5, br * .14, br * .1); fill(ctx, "#F0DFC0"); stroke(ctx, 1, "rgba(120,90,60,.6)"); }
    ellipse(ctx, cx, cy, br, br * .55); stroke(ctx, 2); ctx.restore(); }
  // day 2: vessels grow over the yolk (red with dark ink edge)
  const vg = ss(5.2, 7.0, d);
  if (vg > 0) { const sc = yr * 1.5, cx = 0, cy = yy - yr * .3; ctx.save(); ctx.globalAlpha = 1 - .35 * ss(9.5, 10.5, d); ctx.lineCap = "round";
    for (const pass of [0, 1]) for (const v of VESSELS) { const f = clamp((vg * 1.25 - v.t0) / .2); if (f <= 0) continue; const p2 = [cx + lerp(v.x, v.x2, f) * sc, cy + lerp(v.y, v.y2, f) * sc * .8];
      line(ctx, [[cx + v.x * sc, cy + v.y * sc * .8], p2], pass ? v.w * 2.2 : v.w * 2.2 + 2, pass ? "#C8323A" : "#5A1010"); }
    ctx.restore(); }
  // heart
  if (d > 5.3 && d < 8.6) { const beat = Math.pow(Math.abs(Math.sin((d - 5.3) * Math.PI * 1.6)), 8), a = 1 - ss(8.0, 8.6, d), hr = lerp(10, 18, ss(5.3, 6.5, d)) * (1 + beat * .4), cy = yy - yr * .3;
    ctx.save(); ctx.globalAlpha = a; ellipse(ctx, 0, cy, hr, hr * .9); fill(ctx, "#D8303A"); stroke(ctx, 2); ellipse(ctx, -hr * .3, cy - hr * .3, hr * .25, hr * .2); fill(ctx, "rgba(255,200,200,.8)");
    if (beat > .4) burst(ctx, 0, cy, hr * 1.5, hr * 2.3, 8, 2, "#C8323A"); ctx.restore(); }
  // embryo from day 5
  const E = embryoPos(d);
  if (E.g > 0) { ctx.save(); ctx.globalAlpha = ss(7.0, 7.6, d); embryo(ctx, E.x, E.y, E.S, E.g, d); ctx.restore(); }
  ctx.restore();
  // albumen layering lines drawn over (thin/thick white)
  ctx.save(); inner(); ctx.clip(); ctx.globalAlpha = .45; ellipse(ctx, 0, 10, w * .36, h * .38); stroke(ctx, 1.4, "#C9D8DE"); ctx.restore();
  eggPath(ctx, w * .92, h * .94); stroke(ctx, 1.6, "rgba(30,22,18,.55)");
  ctx.restore();
}
function embryoPos(d) { const h = XS.h, yr = h * .27 * lerp(1, .55, ss(8.9, 10.5, d)), yy = lerp(10, h * .15, ss(8.9, 10.5, d)), g = ss(7.0, 10.6, d), S = lerp(90, 330, eOut(g));
  const x = lerp(-10, -10, g), y = lerp(yy - yr - S * .1, -h * .14, eOut(g)); const hr = S * lerp(.34, .29, g);
  return { x, y, S, g, eye: [x - S * .12 + hr * .15, y - S * .38 - hr * .05], wing: [x + S * .22, y + S * .02], body: [x + S * .06, y + S * .14] }; }
function embryo(ctx, x, y, S, g, d) {
  ctx.save(); ctx.translate(x, y); const ink = S * .012 + 1.4;
  const skin = lerpColor("#F3B49B", "#E9A088", g), skinD = "#C9786A";
  const body = () => { ctx.beginPath(); ctx.ellipse(S * .06, S * .14, S * .34, S * .38, 0, 0, Math.PI * 2); };
  // curled tail/spine
  ctx.beginPath(); ctx.arc(0, S * .12, S * .4, -.6 * Math.PI, .55 * Math.PI); ctx.lineCap = "round"; stroke(ctx, S * lerp(.3, .5, g) + ink * 2, INK); ctx.beginPath(); ctx.arc(0, S * .12, S * .4, -.6 * Math.PI, .55 * Math.PI); stroke(ctx, S * lerp(.3, .5, g), skin);
  body(); const gg = ctx.createRadialGradient(-S * .1, 0, S * .05, S * .06, S * .14, S * .4); gg.addColorStop(0, "#F8C8B2"); gg.addColorStop(1, skinD); fill(ctx, gg);
  hatch(ctx, body, rad(-60), Math.max(3, S * .03), "#8A3A2A", 1, .2, [-S, -S, S, S]); body(); stroke(ctx, ink);
  // limb buds → wing and leg
  const limb = (lx, ly, a, L, Wd) => { ctx.save(); ctx.translate(lx, ly); ctx.rotate(a); ellipse(ctx, 0, 0, L, Wd); fill(ctx, skinD); stroke(ctx, ink); ctx.restore(); };
  limb(S * .22, S * .02, -.4, S * lerp(.08, .24, g), S * lerp(.05, .1, g)); limb(S * .06, S * .48, .3, S * lerp(.07, .2, g), S * lerp(.05, .08, g));
  if (g > .55) { ctx.save(); ctx.globalAlpha *= clamp((g - .55) * 2.5); fibre(ctx, body, [-S * .3, -S * .3, S * .4, S * .5], 60, rad(150), S * .06, ["#7E7478", "#A89A9A"], 1.4, .7, 3); ctx.restore(); }
  // head + beak + big eye with two highlights
  const hx = -S * .12, hy = -S * .38, hr = S * lerp(.34, .29, g);
  ellipse(ctx, hx, hy, hr, hr); const hg = ctx.createRadialGradient(hx - hr * .4, hy - hr * .4, 2, hx, hy, hr); hg.addColorStop(0, "#F8CDB8"); hg.addColorStop(1, skinD); fill(ctx, hg); ellipse(ctx, hx, hy, hr, hr); stroke(ctx, ink);
  if (g > .4) { ctx.save(); ctx.globalAlpha *= clamp((g - .4) * 3); ctx.beginPath(); ctx.moveTo(hx + hr * .75, hy); ctx.lineTo(hx + hr * 1.45, hy + hr * .42); ctx.lineTo(hx + hr * .6, hy + hr * .55); ctx.closePath(); fill(ctx, "#E8C060"); stroke(ctx, ink);
    ellipse(ctx, hx + hr * 1.25, hy + hr * .3, hr * .06, hr * .06); fill(ctx, "#FFFFFF"); ctx.restore(); } // egg tooth
  ellipse(ctx, hx + hr * .15, hy - hr * .05, hr * .5, hr * .5); fill(ctx, "#2A2240"); stroke(ctx, ink);
  ellipse(ctx, hx + hr * .32, hy - hr * .24, hr * .14, hr * .14); fill(ctx, "#FFFFFF"); ellipse(ctx, hx - hr * .02, hy + hr * .14, hr * .06, hr * .06); fill(ctx, "#FFFFFF");
  ctx.restore();
}
// labels: Arabic text with a blue leader line, popping in
function label(ctx, t, t0, t1, tx, ty, px, py, txt, align = "right") {
  if (t < t0 || t > t1) return; const k = popS(t, t0, .32), out = 1 - ss(t1 - .25, t1, t);
  ctx.save(); ctx.globalAlpha = out;
  const lk = eOut(seg(t, t0, t0 + .3)); line(ctx, [[tx, ty], [lerp(tx, px, lk), lerp(ty, py, lk)]], 2.2, BLUE); ellipse(ctx, px, py, 6 * lk, 6 * lk); fill(ctx, BLUE);
  at(ctx, tx, ty, k, 0, () => { ctx.font = "40px CairoBold"; ctx.direction = "rtl"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; const tw = ctx.measureText(txt).width;
    const ox = align === "right" ? tw / 2 + 22 : -(tw / 2 + 22);
    ctx.beginPath(); ctx.roundRect(ox - tw / 2 - 20, -32, tw + 40, 64, 14); fill(ctx, "#FFFBF0"); stroke(ctx, 2.2, BLUE); ctx.fillStyle = "#24346A"; ctx.fillText(txt, ox, 2); });
  ctx.restore();
}

// ---------------------------------------------------------------- timeline helpers
const kf = (t, K, e = eIO) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [a, va] = K[i - 1], [b, vb] = K[i]; return lerp(va, vb, e((t - a) / (b - a))); } return K[K.length - 1][1]; };
const lin = (x) => x;
function counter(t) {
  if (t < 15.5) return { label: "عمر البيضة", n: Math.floor(kf(t, [[3, 1], [5.2, 2], [7.2, 5], [9, 9], [11.4, 12], [15.5, 12.99]], lin)) };
  return { label: "عمر الفرخ", n: Math.floor(kf(t, [[15.5, 1], [19, 6], [23, 12], [26.5, 15], [30, 15.99]], lin)) };
}
const simDays = (t) => t < 3 ? 0 : t < 15.5 ? kf(t, [[3, .2], [15.5, 12.4]], lin) : kf(t, [[15.5, 12.4], [27.6, 27.4]], lin);
const dayWord = (n) => n === 1 ? "يوم واحد" : n === 2 ? "يومان" : n <= 10 ? `${AR(n)} أيام` : `${AR(n)} يومًا`;
const CAPS = [
  [3.6, 5.2, "اليوم الأول: تبدأ الخلايا بالانقسام"],
  [5.2, 7.2, "ينبض القلب وتمتد الأوعية الدموية"],
  [7.2, 9.0, "تتكوّن العينان والجناحان والساقان"],
  [9.0, 10.7, "يكبر الجنين ويتغذّى على الصفار"],
  [11.4, 15.5, "الفقس: يكسر القشرة بـ«سِنّ البيضة»"],
  [15.5, 19.0, "فرخ عارٍ مغمض العينين… والأب يُطعمه"],
  [19.0, 23.0, "تنفتح العينان وتبرز أنابيب الريش"],
  [23.0, 26.5, "اكتمل الريش… يتمرّن على الطيران"],
  [26.5, 28.1, "أول طيران — صار طائرًا!"],
];
function caption(ctx, t) {
  for (const [a, b, txt] of CAPS) { if (t < a || t > b) continue; const k = popS(t, a, .35, 1.6), out = 1 - ss(b - .25, b, t);
    ctx.save(); ctx.globalAlpha = out; ctx.font = "54px CairoBold"; ctx.direction = "rtl"; const tw = ctx.measureText(txt).width;
    at(ctx, W / 2, 1735, lerp(.85, 1, k), 0, () => { ctx.beginPath(); ctx.roundRect(-tw / 2 - 44, -62, tw + 88, 124, 26); fill(ctx, "#FFFBF0"); grainOver(ctx, () => { ctx.beginPath(); ctx.roundRect(-tw / 2 - 44, -62, tw + 88, 124, 26); }, .3, 50); ctx.beginPath(); ctx.roundRect(-tw / 2 - 44, -62, tw + 88, 124, 26); stroke(ctx, 3);
      ctx.fillStyle = INK; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(txt, 0, 4); });
    ctx.restore(); }
}
// HUD: a card with a day/night window that flips as days pass + the counter
function hud(ctx, t, S) {
  const a = ss(2.9, 3.4, t) * (1 - ss(27.3, 27.9, t)); if (a <= 0) return; const c = counter(t);
  ctx.save(); ctx.globalAlpha = a; const x0 = 150, y0 = 70, cw = 780, ch = 190;
  ctx.beginPath(); ctx.roundRect(x0, y0, cw, ch, 30); fill(ctx, "#FFFBF0"); grainOver(ctx, () => { ctx.beginPath(); ctx.roundRect(x0, y0, cw, ch, 30); }, .3, 50); ctx.beginPath(); ctx.roundRect(x0, y0, cw, ch, 30); stroke(ctx, 3);
  // window
  const wx = x0 + 28, wy = y0 + 28, ww = 250, wh = ch - 56, sd = simDays(t), fr = sd % 1, day = fr < .62;
  ctx.save(); ctx.beginPath(); ctx.roundRect(wx, wy, ww, wh, 16); ctx.clip();
  if (day) { ctx.fillStyle = "#F6E7C2"; ctx.fillRect(wx, wy, ww, wh); for (let k = 0; k < 6; k++) line(ctx, [[wx, wy + 18 + k * 22], [wx + ww, wy + 18 + k * 22]], 1, "rgba(217,160,53,.35)");
    sun(ctx, wx + lerp(30, ww - 30, fr / .62), wy + wh * .55 - Math.sin(fr / .62 * Math.PI) * 40, 22, { rays: 10, rayW: 2 }); }
  else { ctx.drawImage(S.night, wx, wy); moon(ctx, wx + lerp(30, ww - 30, (fr - .62) / .38), wy + wh * .5 - Math.sin((fr - .62) / .38 * Math.PI) * 30, 18); }
  ctx.restore(); ctx.beginPath(); ctx.roundRect(wx, wy, ww, wh, 16); stroke(ctx, 2.4);
  // tally marks of the passing days under the counter
  ctx.fillStyle = INK; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.direction = "rtl";
  ctx.font = "38px CairoBold"; ctx.fillStyle = "#8A5A2A"; ctx.fillText(c.label, x0 + cw - 230, y0 + 52);
  ctx.font = "84px CairoBlack"; ctx.fillStyle = INK; ctx.fillText(dayWord(c.n), x0 + cw - 230, y0 + 122);
  // fast-forward chevrons
  for (let i = 0; i < 2; i++) { const px = x0 + 312 + i * 34, py = y0 + ch / 2; ctx.beginPath(); ctx.moveTo(px, py - 20); ctx.lineTo(px + 26, py); ctx.lineTo(px, py + 20); ctx.closePath(); fill(ctx, (Math.floor(t * 6) + i) % 2 ? "#EFA43A" : "#F6C35A"); stroke(ctx, 2); }
  ctx.restore();
}
function rtl(ctx, txt, x, y, size, font, color, box = null) {
  ctx.save(); ctx.font = `${size}px ${font}`; ctx.direction = "rtl"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; const tw = ctx.measureText(txt).width;
  if (box) { ctx.beginPath(); ctx.roundRect(x - tw / 2 - 40, y - size * .78, tw + 80, size * 1.56, size * .4); fill(ctx, box); stroke(ctx, 3); }
  ctx.lineJoin = "round"; ctx.lineWidth = size * .14; ctx.strokeStyle = INK; if (!box) ctx.strokeText(txt, x, y); ctx.fillStyle = color; ctx.fillText(txt, x, y); ctx.restore();
}

// ---------------------------------------------------------------- bird timeline
function chick(t) {
  const p = { s: 100, m: 0, fe: 0, eye: 0, gape: 0, wing: 0, wet: 0, tilt: 0, sq: 1, flight: false, headDX: 0, headDY: 0, tailUp: 0, x: 0, y: -60, shadow: 0 };
  const em = eBack(seg(t, 13.6, 14.5), 1.4);
  p.s = lerp(70, 96, seg(t, 13.6, 15.5)); p.y = lerp(-20, -58, em); p.wet = 1 - ss(15, 17.5, t);
  p.headDY = lerp(.28, 0, eOut(seg(t, 13.8, 15.8))); p.headDX = lerp(-.12, 0, seg(t, 13.8, 15.8)); p.tilt = Math.sin(t * 5) * .04 * (1 - ss(15, 16.5, t));
  if (t >= 15.5 && t < 23) { // begging: bursts, stronger when the parent is there
    const parent = ss(16.7, 17.0, t) * (1 - ss(17.9, 18.2, t)); const ph = ((t - 15.5) * 1.5) % 1, beg = ph < .45 ? Math.sin(ph / .45 * Math.PI) : 0;
    const g = Math.max(beg * (t < 19 ? 1 : .7), parent); p.gape = g; p.headDY = -g * .2 + (t < 16 ? p.headDY : 0); p.headDX = g * .05; p.sq = 1 + g * .05;
    if (t > 17.55 && t < 17.85) { p.gape = .2; p.sq = 1.06; } } // swallow
  p.m = kf(t, [[15.5, 0], [19, .3], [23, .68], [26.5, 1]], lin);
  if (t >= 15.5) p.s = kf(t, [[15.5, 96], [19, 118], [23, 140], [26.5, 150]], lin);
  p.fe = kf(t, [[15.5, 0], [19, .15], [22, .55], [24.5, .92], [26.5, 1]], lin);
  p.eye = kf(t, [[19.6, 0], [20.4, 1]], eOut);
  if (t > 21 && t < 26.5) { const b = (t * .8) % 1; if (b > .93) p.eye = Math.abs(b - .965) / .035; } // blink
  if (t >= 19) p.y = kf(t, [[19, -58], [23, -55], [24, -55], [24.6, -78]]);
  if (t >= 24) p.shadow = ss(24, 24.6, t);
  if (t >= 23.6 && t < 25.9) { const k = t - 23.6, burstOn = (k % 1.15) < .7; p.wing = burstOn ? (.5 + .5 * Math.sin(k * 26)) * .95 : 0; p.y += burstOn ? -Math.abs(Math.sin(k * 13)) * 12 : 0; p.tailUp = burstOn ? Math.sin(k * 26) * 6 : 0; }
  if (t >= 25.9 && t < 26.5) { const k = seg(t, 25.9, 26.5); p.sq = lerp(1, 1.2, eIO(k)); p.y += k * 12; p.tilt = lerp(0, .12, k); p.wing = 0; p.tailUp = k * 12; } // anticipation
  if (t >= 26.5) { p.flight = true; p.m = 1; p.fe = 1; p.eye = 1; p.gape = 0; p.shadow = 0;
    const k = seg(t, 26.5, 29.2), u = eIn(k) * .5 + k * .5, P0 = [0, -80], P1 = [260, -440], P2 = [80, -960], P3 = [760, -1420], iu = 1 - u;
    p.x = iu ** 3 * P0[0] + 3 * iu * iu * u * P1[0] + 3 * iu * u * u * P2[0] + u ** 3 * P3[0]; p.y = iu ** 3 * P0[1] + 3 * iu * iu * u * P1[1] + 3 * iu * u * u * P2[1] + u ** 3 * P3[1];
    const dx = 3 * iu * iu * (P1[0] - P0[0]) + 6 * iu * u * (P2[0] - P1[0]) + 3 * u * u * (P3[0] - P2[0]), dy = 3 * iu * iu * (P1[1] - P0[1]) + 6 * iu * u * (P2[1] - P1[1]) + 3 * u * u * (P3[1] - P2[1]);
    p.tilt = clamp(Math.atan2(dy, dx) * .35, -.45, .2); p.dir = Math.atan2(dy, dx);
    p.flap = Math.sin((t - 26.5) * 20) * .95 + .55; p.sq = t < 26.62 ? .82 : 1; p.s = lerp(150, 120, k); }
  return p;
}
function parent(t) { // lands on the right rim, feeds, leaves
  if (t < 16.2 || t > 18.9) return null;
  const p = { s: 140, m: 1, fe: 1, eye: 1, gape: 0, wing: 0, tilt: 0, sq: 1, flight: false, x: 0, y: 0, shadow: 0 };
  if (t < 16.85) { const k = eOut(seg(t, 16.2, 16.85)); p.flight = true; p.x = lerp(620, 215, k); p.y = lerp(-560, -30, k) - Math.sin(k * Math.PI) * 60; p.flap = Math.sin(t * 22) * .9 + .5; p.tilt = -.15; }
  else if (t < 18.25) { p.x = 215; p.y = -30; p.shadow = 1; const land = seg(t, 16.85, 17.05); p.sq = 1 + .18 * Math.sin(land * Math.PI); // landing squash
    const lean = ss(17.1, 17.5, t) * (1 - ss(17.75, 18.05, t)); p.tilt = .35 * lean; p.x -= lean * 40; p.gape = t > 17.5 ? .3 : 0; }
  else { const k = eIn(seg(t, 18.25, 18.9)); p.flight = true; p.x = lerp(215, 700, k); p.y = lerp(-30, -620, k); p.flap = Math.sin(t * 24) * .95 + .5; p.tilt = -.3; p.sq = t < 18.32 ? 1.15 : 1; }
  p.carry = t < 17.62; return p;
}

// ---------------------------------------------------------------- the film
run({
  name: "egg-to-bird-v2", W, H, fps: FPS, dur: DUR, out: path.join(HERE, "out"), crf: 16,
  blur: (t) => (t > 26.5 && t < 29.3) || (t > 2.9 && t < 3.6) || (t > 10.6 && t < 11.4) ? 3 : 1,
  setup() {
    const xsShell = (() => { const c = createCanvas(XS.w + 80, XS.h + 80), x = c.getContext("2d"); x.translate(c.width / 2, c.height / 2);
      const outer = () => eggPath(x, XS.w, XS.h), inner = () => eggPath(x, XS.w * .92, XS.h * .94);
      outer(); fill(x, "#EEE7D2"); x.save(); outer(); x.clip(); x.globalCompositeOperation = "destination-out"; inner(); x.fill(); x.restore();
      x.save(); outer(); x.clip(); x.fillStyle = "#EEE7D2"; const r = rng(9);
      for (let i = 0; i < 160; i++) { const a = r() * Math.PI * 2, P = eggPts(XS.w * .96, XS.h * .97, 1); const px = (XS.w * .48) * Math.sin(a) * (1 - .13 * Math.cos(a)), py = -(XS.h * .485) * Math.cos(a); ellipse(x, px, py, 2.2, 1.4, a); fill(x, "rgba(140,120,90,.7)"); }
      hatch(x, outer, rad(-60), 5, "#8C7A58", 1, .3, [-XS.w, -XS.h, XS.w, XS.h]); x.restore();
      // albumen fill (inside, under the yolk)
      inner(); const g = x.createRadialGradient(0, 0, 20, 0, 0, XS.h * .55); g.addColorStop(0, "#FFFCEB"); g.addColorStop(1, "#E7EEE6"); fill(x, g); grainOver(x, inner, .2, 40);
      inner(); stroke(x, 2, "#B9B19A"); eggPath(x, XS.w * .935, XS.h * .955); stroke(x, 1.2, "rgba(150,140,110,.7)"); outer(); stroke(x, 3.4); return c; })();
    const night = (() => { const c = createCanvas(250, 134), x = c.getContext("2d"); x.fillStyle = "#1C2458"; x.fillRect(0, 0, 250, 134); hatch(x, () => { x.beginPath(); x.rect(0, 0, 250, 134); }, rad(-20), 4, "#2A3470", 1, .6, [0, 0, 250, 134]);
      const r = rng(4); for (let i = 0; i < 26; i++) { const px = r() * 250, py = r() * 134; if (r() > .8) star4(x, px, py, 6); else { x.fillStyle = "#EDEBFF"; x.beginPath(); x.arc(px, py, 1.2, 0, 7); x.fill(); } } return c; })();
    return { paper: paper(W, H), xsPaper: paper(W, H, "#F1ECDF"), branch: bakeBranch(), nestB: bakeNest(true), nestF: bakeNest(false), hills: hillsLayer(), finish: filmFinish(W, H, { grain: .1, vignette: .2 }),
      egg: eggSprite(EGG.w, EGG.h), eggTop: eggSprite(EGG.w, EGG.h, "top"), eggBot: eggSprite(EGG.w, EGG.h, "bottom"), xsShell, night };
  },
  frame(ctx, t, i, S) {
    if (i % 15 === 0 && globalThis.gc) globalThis.gc();
    const d = exposure(t, [{ at: 0, on: 2 }, { at: 26.4, on: 1 }], FPS); // drawings on twos; flight on ones
    // ---------- world plate
    const xsIn = ss(3.15, 3.6, t), xsOut = ss(10.6, 11.0, t), xs = xsIn * (1 - xsOut);
    if (xs < 1) {
      ctx.drawImage(S.paper, 0, 0); lightBands(ctx, W, H, t, { drift: 40 });
      sun(ctx, 860, 520 - Math.sin(t * .2) * 20, 92);
      // fast clouds: the time-lapse
      const cs = t < 3 ? t * 40 : t < 15.5 ? 120 + (t - 3) * 300 : 120 + 12.5 * 300 + (t - 15.5) * 180;
      [[0, 330, .9, 1], [500, 640, .7, .8], [900, 220, 1.1, 1.2], [1300, 820, .6, .7]].forEach(([x0, y, s, sp]) => cloud(ctx, ((x0 + cs * sp) % 1700) - 320, y, s));
      const z = kf(t, [[0, 1.12], [2.8, 1.25], [3.6, 4.4], [10.6, 4.4], [11.4, 2.15], [16, 2.15], [16.4, 1.85], [19, 1.85], [23, 1.62], [25.9, 1.55], [27.6, 1.0], [30, 1.0]], (k) => k < 0 ? 0 : eIO(k));
      const fy = kf(t, [[0, 1180], [2.8, 1180], [3.6, NEST.y - 95], [10.6, NEST.y - 95], [11.4, 1250], [19, 1240], [23, 1230], [25.9, 1225], [27.6, 1100]]);
      ctx.save(); ctx.translate(W / 2, 1000); ctx.scale(z, z); ctx.translate(-540, -fy);
      ctx.drawImage(S.hills.c, 0, S.hills.oy);
      ctx.drawImage(S.branch.c, 0, S.branch.oy);
      ctx.drawImage(S.nestB, NEST.x - 280, NEST.y - 150);
      // egg / hatch
      const ex = NEST.x, eb = NEST.y - 22; // egg bottom
      if (t < 13.6) { let wob = 0; if (t > 11.6) { const k = t - 11.6; wob = Math.sin(k * 15) * .075 * Math.min(1, k / .5) * ((k % .9) < .55 ? 1 : .15) * (t > 13.1 ? 1.6 : 1); }
        const pre = t > 13.35 ? -ss(13.35, 13.6, t) * .06 : 0; // anticipation: settle before the burst
        at(ctx, ex, eb, 1, wob + pre, () => { ctx.drawImage(S.egg, -S.egg.width / 2, -EGG.h - (S.egg.height - EGG.h) / 2);
          const cp = ss(12.2, 13.4, d); if (cp > 0) { ctx.save(); ctx.translate(0, -EGG.h / 2); const P = crackPts(EGG.w, EGG.h), n = P.length - 1, up = cp * n, Q = [P[0]];
            for (let k = 1; k <= Math.ceil(up); k++) { const f = Math.min(1, up - (k - 1)); Q.push([lerp(P[k - 1][0], P[k][0], f), lerp(P[k - 1][1], P[k][1], f)]); }
            ctx.save(); eggPath(ctx, EGG.w, EGG.h); ctx.clip(); line(ctx, Q, 3.4); for (let k = 2; k < Math.floor(up); k += 3) line(ctx, [P[k], [P[k][0] + 7, P[k][1] + (k % 2 ? 15 : -15)]], 2); ctx.restore();
            for (const tc of [12.3, 12.7, 13.0, 13.25]) if (t > tc && t < tc + .2) burst(ctx, EGG.w * .55, -EGG.h * .08, 22, 40, 6, 2.4, INK, -1.1, 2.2);
            if (t > 12.95) { const k = seg(t, 12.95, 13.3); ctx.beginPath(); ctx.moveTo(EGG.w * .5 - 6, -EGG.h * .1); ctx.lineTo(EGG.w * .5 + 16 * k, -EGG.h * .06); ctx.lineTo(EGG.w * .5 - 6, -EGG.h * .02); ctx.closePath(); fill(ctx, "#FFD23F"); stroke(ctx, 2); }
            ctx.restore(); } });
        // blue construction guides around the egg before the dive
        const gA = ss(1.9, 2.4, t) * (1 - ss(3.2, 3.5, t)); if (gA > 0) { ctx.save(); ctx.globalAlpha = gA; const k = eOut(seg(t, 1.9, 2.6));
          ctx.setLineDash([8, 7]); ctx.beginPath(); ctx.arc(ex, eb - EGG.h / 2, 125, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); stroke(ctx, 2, BLUE); ctx.setLineDash([]);
          line(ctx, [[ex - 10, eb - EGG.h / 2], [ex + 10, eb - EGG.h / 2]], 2, BLUE); line(ctx, [[ex, eb - EGG.h / 2 - 10], [ex, eb - EGG.h / 2 + 10]], 2, BLUE); ctx.restore(); }
      } else {
        const k = t - 13.6; // top cap flies off on an arc, dashed trail
        if (k < 2.0) { const vx = 210, vy = -560, gr = 980, px = ex + vx * k, py = eb - EGG.h / 2 + vy * k + .5 * gr * k * k;
          ctx.save(); ctx.setLineDash([6, 8]); ctx.beginPath(); for (let j = 0; j <= 20; j++) { const kk = k * j / 20; const qx = ex + vx * kk, qy = eb - EGG.h / 2 + vy * kk + .5 * gr * kk * kk; j ? ctx.lineTo(qx, qy) : ctx.moveTo(qx, qy); } stroke(ctx, 1.8, "rgba(30,22,18,.45)"); ctx.restore();
          at(ctx, px, py, 1, k * 4.4, () => ctx.drawImage(S.eggTop, -S.eggTop.width / 2, -S.eggTop.height / 2)); }
        if (k < .35) burst(ctx, ex, eb - EGG.h * .6, 70, 120, 12, 3, INK);
        const shA = 1 - ss(18.3, 19.2, t);
        const c = chick(d); at(ctx, NEST.x + c.x, NEST.y + c.y, 1, 0, () => drawBird(ctx, c));
        if (shA > 0) { ctx.save(); ctx.globalAlpha = shA; const m = ss(17.8, 19.2, t); at(ctx, ex - m * 150, eb + m * 30, 1, -m * .55, () => ctx.drawImage(S.eggBot, -S.eggBot.width / 2, -EGG.h - (S.eggBot.height - EGG.h) / 2)); ctx.restore(); }
        if (k < 1.1) for (let j = 0; j < 12; j++) { const a = -Math.PI / 2 + (j / 11 - .5) * 2.4, sp = 150 + (j * 37 % 90), px = ex + Math.cos(a) * sp * k, py = eb - EGG.h * .55 + Math.sin(a) * sp * k + 460 * k * k;
          ctx.save(); ctx.globalAlpha = 1 - k / 1.1; at(ctx, px, py, 1, j + k * 6, () => { poly(ctx, [[-7, -4], [6, -5], [4, 5], [-5, 4]]); fill(ctx, "#ECE6D2"); stroke(ctx, 1.4); }); ctx.restore(); }
      }
      ctx.drawImage(S.nestF, NEST.x - 280, NEST.y - 150);
      // parent and the flying chick above the nest rim
      const pp = parent(d); if (pp) { at(ctx, NEST.x + pp.x, NEST.y + pp.y, 1, 0, () => { ctx.scale(-1, 1); drawBird(ctx, pp); if (pp.carry) { const { hr, hx, hy } = headGeom(pp); at(ctx, hx + hr * 1.7, hy + hr * .2, 1, .3, () => grub(ctx, 100)); } }); }
      if (t >= 17.55 && t < 17.8) burst(ctx, NEST.x + 70, NEST.y - 175, 30, 55, 8, 2.6, INK);
      if (t >= 26.5) { const c = chick(t); at(ctx, NEST.x + c.x, NEST.y + c.y, 1, 0, () => drawBird(ctx, c)); if (t < 28.6) speedLines(ctx, NEST.x + c.x - 20, NEST.y + c.y - 70, c.dir, 3, 70, 16, 3); }
      ctx.restore();
      // title and ending (screen space)
      const ta = 1 - ss(2.5, 3.0, t); if (ta > 0) { ctx.save(); ctx.globalAlpha = ta; at(ctx, W / 2, 330, popS(t, .15, .45, 1.6), 0, () => rtl(ctx, "من بيضة إلى طائر", 0, 0, 120, "CairoBlack", "#FFFBF0")); at(ctx, W / 2, 470, popS(t, .5, .4, 1.6), 0, () => rtl(ctx, "رحلة عصفور الدوري", 0, 0, 56, "CairoBold", INK, "#FFFBF0")); ctx.restore(); }
      const ea = ss(28.2, 28.7, t); if (ea > 0) { ctx.save(); ctx.globalAlpha = ea; at(ctx, W / 2, 1560, popS(t, 28.2, .45, 1.6), 0, () => rtl(ctx, "من بيضة إلى طائر", 0, 0, 104, "CairoBlack", "#FFFBF0")); at(ctx, W / 2, 1700, popS(t, 28.45, .4, 1.6), 0, () => rtl(ctx, "في نحو شهر واحد فقط", 0, 0, 54, "CairoBold", INK, "#FFFBF0")); ctx.restore(); }
    }
    // ---------- cross-section plate (blends in during the dive)
    if (xs > 0) { ctx.save(); ctx.globalAlpha = xs; const zz = t < 7 ? lerp(.35, 1, eOut(xsIn)) : lerp(1, .35, eIn(xsOut));
      ctx.drawImage(S.xsPaper, 0, 0); lightBands(ctx, W, H, t, { alpha: .25, drift: 40 });
      ctx.translate(XS.x, XS.y); ctx.scale(zz, zz); ctx.translate(-XS.x, -XS.y); crossSection(ctx, t, d, S);
      const { x: X, y: Y, w: w0, h: h0 } = XS, yr = h0 * .27, yy = Y + 10;
      label(ctx, t, 3.9, 5.25, 200, 560, X, yy - yr * .55 - 4, "القرص الجنيني");
      label(ctx, t, 4.25, 10.5, 880, 1200, X + yr * .7, yy + yr * .5, "الصفار", "left");
      label(ctx, t, 4.6, 7.1, 200, 1540, X - 120, Y + h0 * .46, "الكيس الهوائي");
      label(ctx, t, 5.7, 7.15, 880, 700, X + 4, yy - yr * .3, "القلب", "left");
      label(ctx, t, 6.2, 7.15, 180, 1120, X - yr * .9, yy + 10, "الأوعية الدموية");
      const E = embryoPos(d);
      label(ctx, t, 7.7, 10.5, 880, 560, X + E.eye[0], Y + E.eye[1], "العين", "left");
      label(ctx, t, 8.1, 9.0, 180, 1240, X + E.wing[0], Y + E.wing[1], "الجناح");
      label(ctx, t, 9.3, 10.5, 180, 1240, X + E.body[0], Y + E.body[1], "الجنين");
      ctx.restore(); }
    hud(ctx, t, S); caption(ctx, t);
    S.finish(ctx, i);
    const fo = ss(29.4, 30, t); if (fo > 0) { ctx.save(); ctx.globalAlpha = fo; ctx.drawImage(S.paper, 0, 0); ctx.restore(); }
  },
});
