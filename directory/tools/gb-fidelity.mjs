// gb-tools v26: the fetch tag.
// gb-fidelity: a draft against its hero, pixels and the DOM only, no AI; the hero and refs are read in memory
// hero-led (owner M): the hero sets the base; a near copy of any one reference FAILs
import { guard, outDefault, playwright, settle } from './gb-guard.mjs';
import { spawnSync } from 'node:child_process'; import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url'; import { createHash } from 'node:crypto';

export const FAR = { layout: 0.5, palette: 15, type: 1.6, imagery: 0.5, density: 2 };
export const AXES = ['layout', 'palette', 'type', 'imagery', 'density'];

export function oklab(r, g, b){
const f = x=>((x /= 255) <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4), R = f(r), G = f(g), B = f(b);
const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B), m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B), s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
const dist = (a, b)=>Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const r2 = x=>(x == null || !Number.isFinite(x) ? null : Math.round(x * 100) / 100);

export function crop(img, x, y, w, h){
x = Math.max(0, Math.round(x)); y = Math.max(0, Math.round(y)); w = Math.min(img.w - x, Math.round(w)); h = Math.min(img.h - y, Math.round(h));
const d = new Uint8ClampedArray(w * h * 4);
for(let j = 0; j < h; j++) d.set(img.d.subarray(((y + j) * img.w + x) * 4, ((y + j) * img.w + x + w) * 4), j * w * 4);
return { w, h, d };
}
export function resize(img, W, H){
const d = new Uint8ClampedArray(W * H * 4), sx = img.w / W, sy = img.h / H;
for(let j = 0; j < H; j++){
const y0 = Math.floor(j * sy), y1 = Math.max(y0 + 1, Math.floor((j + 1) * sy));
for(let i = 0; i < W; i++){
const x0 = Math.floor(i * sx), x1 = Math.max(x0 + 1, Math.floor((i + 1) * sx)); let r = 0, g = 0, b = 0, n = 0;
for(let y = y0; y < y1 && y < img.h; y++) for(let x = x0; x < x1 && x < img.w; x++){ const k = (y * img.w + x) * 4; r += img.d[k]; g += img.d[k + 1]; b += img.d[k + 2]; n++; }
const o = (j * W + i) * 4; d[o] = r / n; d[o + 1] = g / n; d[o + 2] = b / n; d[o + 3] = 255;
}
}
return { w: W, h: H, d };
}
const labOf = img=>{ const n = img.w * img.h, L = new Float32Array(n), A = new Float32Array(n), B = new Float32Array(n); for(let i = 0; i < n; i++){ const [l, a, b] = oklab(img.d[i * 4], img.d[i * 4 + 1], img.d[i * 4 + 2]); L[i] = l; A[i] = a; B[i] = b; } return { L, A, B }; };

export function findScreen(img){
const { w, h } = img, lab = labOf(img), at = (x, y)=>{ const i = y * w + x; return [lab.L[i], lab.A[i], lab.B[i]]; };
const t = Math.max(2, Math.round(Math.min(w, h) * 0.02)), sides = [[], [], [], []];
for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){ const p = at(x, y); if(y < t) sides[0].push(p); if(y >= h - t) sides[1].push(p); if(x < t) sides[2].push(p); if(x >= w - t) sides[3].push(p); }
const ring = sides.flat(), med = [0, 1, 2].map(c=>ring.map(p=>p[c]).sort((a, b)=>a - b)[ring.length >> 1]);
const fill = sides.filter(s=>s.filter(p=>dist(p, med) < 0.06).length >= s.length * 0.8).length < 3; if(fill && h < w * 1.6) return null;
let th = 0.06; const on = (x, y)=>fill || dist(at(x, y), med) > th, segs = (count, n, min, g = 0)=>{ const s = []; let a = -1; for(let i = 0; i <= n; i++){ const yes = i < n && count[i] > min; if(yes && a < 0) a = i; if(!yes && a >= 0){ const q = s[s.length - 1]; if(q && a - q[1] <= g) q[1] = i - 1; else s.push([a, i - 1]); a = -1; } } return s; };
let dev = { x0: 0, x1: w - 1, y0: 0, y1: h - 1 };
if(!fill) for(th of [0.06, 0.3]){
const col = new Array(w).fill(0); for(let x = 0; x < w; x++) for(let y = 0; y < h; y++) if(on(x, y)) col[x]++;
const cs = segs(col, w, h * 0.05, w * 0.03).map(([a, b])=>({ a, b, m: col.slice(a, b + 1).reduce((s, v)=>s + v, 0) })).sort((p, q)=>q.m - p.m)[0]; if(!cs) return null;
const row = new Array(h).fill(0); for(let y = 0; y < h; y++) for(let x = cs.a; x <= cs.b; x++) if(on(x, y)) row[y]++;
const rs = segs(row, h, (cs.b - cs.a) * 0.05).sort((p, q)=>q[1] - q[0] - (p[1] - p[0]))[0]; if(!rs) return null;
dev = { x0: cs.a, x1: cs.b, y0: rs[0], y1: rs[1] }; const a = (dev.x1 - dev.x0) * (dev.y1 - dev.y0);
if(a >= w * h * 0.08 && a <= w * h * 0.97 && (dev.x1 - dev.x0) / (dev.y1 - dev.y0) <= 0.75) break; dev = null;
}
if(!dev) return null;
const dw = dev.x1 - dev.x0, dh = dev.y1 - dev.y0;
const walk = pts=>{ let i = 0; while(i < pts.length && !on(...pts[i])) i++; const lim = Math.min(pts.length, i + Math.round(pts.length * 0.25)); let best = null;
for(let a = i; a < lim;){ const c = at(...pts[a]); let b = a + 1; while(b < lim && (dist(at(...pts[b]), c) < 0.03 || (fill && Math.max(c[0], at(...pts[b])[0]) < 0.1))) b++;
if(b - a >= 2 && c[0] < (fill ? 0.12 : 0.3) && (!fill || pts.slice(Math.max(0, a - 3), a).some(q=>at(...q)[0] > c[0] + 0.1)) && (!best || c[0] < best.L - 0.02)) best = { s: a, e: b, L: c[0] };
a = b; }
return best; };
const line = (fixed, from, to, vertical)=>{ const p = [], s = from < to ? 1 : -1; for(let v = from; v!==to; v += s) p.push(vertical ? [fixed, v] : [v, fixed]); return p; };
const side = fn=>{ const v = [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8].map(fn).filter(Boolean).sort((a, b)=>a.e - b.e); return v.length >= 2 ? v[0] : null; };
const dk = p=>p.filter(q=>at(...q)[0] < 0.3).length >= 2, off = fill ? [] : [dev.x0 < 2 && dk(line(0, dev.y0, dev.y1, true)), dev.x1 > w - 3 && dk(line(w - 1, dev.y0, dev.y1, true)), dev.y0 < 2 && dk(line(0, dev.x0, dev.x1, false)), dev.y1 > h - 3 && dk(line(h - 1, dev.x0, dev.x1, false))];
const bez = [side(f=>walk(line(Math.round(dev.y0 + dh * f), 0, w, false))), side(f=>walk(line(Math.round(dev.y0 + dh * f), w - 1, -1, false))),
side(f=>walk(line(Math.round(dev.x0 + dw * f), 0, h, true))), side(f=>walk(line(Math.round(dev.x0 + dw * f), h - 1, -1, true)))].map((v, i)=>(off[i] ? null : v));
if(bez.filter(Boolean).length < (fill ? 4 : 3)) return null;
const thick = bez.filter(Boolean).map(v=>v.e - v.s).sort((a, b)=>a - b), usual = thick[Math.min(1, thick.length - 1)];
const [L0, R0, T0, B0] = bez.map(v=>(v == null ? null : v.e - v.s > usual * 1.6 + 2 ? v.s + usual : v.e));
const x = L0 ?? (off[0] ? 0 : dev.x0 + dw * 0.04), xr = R0 != null ? w - 1 - R0 : off[1] ? w - 1 : dev.x1 - dw * 0.04, y = T0 ?? (off[2] ? 0 : dev.y0 + dh * 0.03), yb = B0 != null ? h - 1 - B0 : off[3] ? h - 1 : dev.y1 - dh * 0.03;
if(xr - x < dw * 0.6 || yb - y < dh * 0.6 || (!fill && yb - y > h * 0.95) || yb - y < (xr - x) * 1.15 || x < dev.x0 - 2 || xr > dev.x1 + 2 || y < dev.y0 - 2 || yb > dev.y1 + 2) return null;
const edge = []; for(let k = 0; k < 40; k++){ const fx = Math.round(x + (xr - x) * (k + 0.5) / 40), fy = Math.round(y + (yb - y) * (k + 0.5) / 40); edge.push([fx, Math.round(y) - 2], [fx, Math.round(yb) + 2], [Math.round(x) - 2, fy], [Math.round(xr) + 2, fy]); }
const inside = edge.filter(([px, py])=>px >= 0 && py >= 0 && px < w && py < h);
if(inside.filter(([px, py])=>at(px, py)[0] < 0.3).length < inside.length * 0.6) return null;
return { x: Math.round(x), y: Math.round(y), w: Math.round(xr - x + 1), h: Math.round(yb - y + 1) };
}

const rgbAt = (img, x, y)=>{ const k = (y * img.w + x) * 4; return [img.d[k], img.d[k + 1], img.d[k + 2]]; };
const near = (p, c, t = 14)=>Math.abs(p[0] - c[0]) <= t && Math.abs(p[1] - c[1]) <= t && Math.abs(p[2] - c[2]) <= t;
const medianRGB = ps=>[0, 1, 2].map(c=>ps.map(p=>p[c]).sort((a, b)=>a - b)[ps.length >> 1]);
const rowOf = (img, y, x0 = 0, x1 = img.w)=>{ const o = []; for(let x = x0; x < x1; x++) o.push(rgbAt(img, x, y)); return o; };
const colOf = (img, x, y0 = 0, y1 = img.h)=>{ const o = []; for(let y = y0; y < y1; y++) o.push(rgbAt(img, x, y)); return o; };
const shareNear = (ps, c)=>ps.filter(p=>near(p, c)).length / (ps.length || 1);
export function findBackdrop(img){
const { w, h } = img, t = Math.max(2, Math.round(Math.min(w, h) * 0.01)), sides = [[], [], [], []];
for(let k = 0; k < t; k++){ sides[0].push(...rowOf(img, k)); sides[1].push(...rowOf(img, h - 1 - k)); sides[2].push(...colOf(img, k)); sides[3].push(...colOf(img, w - 1 - k)); }
const bg = medianRGB(sides.flat()); if(sides.some(s=>shareNear(s, bg) < 0.9)) return null;
const off = new Uint8Array(w * h), rowOn = new Float32Array(h), colOn = new Float32Array(w);
for(let y = 0; y < h; y++) for(let x = 0; x < w; x++) if(!near(rgbAt(img, x, y), bg)){ off[y * w + x] = 1; rowOn[y]++; colOn[x]++; }
for(let y = 0; y < h; y++) rowOn[y] /= w; for(let x = 0; x < w; x++) colOn[x] /= h;
const span = a=>{ const lim = Math.max(...a) * 0.5; let i = 0, j = a.length - 1; while(i < a.length && a[i] < lim) i++; while(j > i && a[j] < lim) j--; return [i, j]; };
const [y0, y1] = span(rowOn), [x0, x1] = span(colOn), bw = x1 - x0 + 1, bh = y1 - y0 + 1;
if(Math.min(x0, w - 1 - x1) < w * 0.01 || Math.min(y0, h - 1 - y1) < h * 0.01 || bw * bh < w * h * 0.5 || bw * bh > w * h * 0.97) return null;
const inS = pts=>pts.filter(([x, y])=>off[y * w + x]).length / pts.length, line = (n, f)=>Array.from({ length: n }, (_, i)=>f(i));
const d = 2, ins = [line(bw, i=>[x0 + i, y0 + d]), line(bw, i=>[x0 + i, y1 - d]), line(bh, i=>[x0 + d, y0 + i]), line(bh, i=>[x1 - d, y0 + i])];
const outs = [line(bw, i=>[x0 + i, y0 - d]), line(bw, i=>[x0 + i, y1 + d]), line(bh, i=>[x0 - d, y0 + i]), line(bh, i=>[x1 + d, y0 + i])];
if(ins.some(p=>inS(p) < 0.85) || outs.some(p=>inS(p) > 0.1)) return null;
let o = 0; for(let y = 0; y < h; y++) for(let x = 0; x < w; x++) if(off[y * w + x] && (x < x0 || x > x1 || y < y0 || y > y1)) o++;
if(o > (w * h - bw * bh) * 0.05) return null;
return { x: x0, y: y0, w: bw, h: bh };
}
export const PANEL = { step: 14, clean: 0.01, busy: 0.03, minArea: 0.5, hintArea: 0.2, border: 0.05 };
function sharpMaps(img){
const k = Math.min(1, 600 / Math.max(img.w, img.h)), a = k < 1 ? resize(img, Math.max(1, Math.round(img.w * k)), Math.max(1, Math.round(img.h * k))) : img, { w, h } = a;
const step = (i, j)=>Math.max(Math.abs(a.d[i] - a.d[j]), Math.abs(a.d[i + 1] - a.d[j + 1]), Math.abs(a.d[i + 2] - a.d[j + 2])) > PANEL.step;
const sx = new Uint8Array(w * h), sy = new Uint8Array(w * h);
for(let y = 1; y < h - 1; y++) for(let x = 1; x < w - 1; x++){ const o = y * w + x; sx[o] = step((o - 1) * 4, (o + 1) * 4) ? 1 : 0; sy[o] = step((o - w) * 4, (o + w) * 4) ? 1 : 0; }
return { k, w, h, sx, sy };
}
export function findPanel(img, minArea = PANEL.minArea){
const { k, w, h, sx, sy } = sharpMaps(img);
const longest = (n, len, on)=>Array.from({ length: n }, (_, i)=>{ let best = { n: 0, a: 0, b: 0 }, a0 = -1, last = -9; for(let j = 0; j < len; j++) if(on(i, j)){ if(a0 < 0 || j - last > 3) a0 = j; last = j; if(last - a0 + 1 > best.n) best = { n: last - a0 + 1, a: a0, b: last }; } return best; });
const col = longest(w, h, (x, y)=>sx[y * w + x]), row = longest(h, w, (y, x)=>sy[y * w + x]);
const pick = (rs, from, to, outer)=>{ let max = 0; for(let i = from; i <= to; i++) max = Math.max(max, rs[i].n); if(!max) return null; let at = null; for(let i = from; i <= to; i++) if(rs[i].n >= max * 0.8 && (at == null || (outer < 0 ? i < at : i > at))) at = i; return at; };
const L = pick(col, Math.max(1, Math.round(w * 0.015)), Math.round(w * 0.45), -1), R = pick(col, Math.round(w * 0.55), Math.min(w - 2, Math.round(w * 0.985)), 1);
const T = pick(row, Math.max(1, Math.round(h * 0.015)), Math.round(h * 0.45), -1), B = pick(row, Math.round(h * 0.55), Math.min(h - 2, Math.round(h * 0.985)), 1);
if([L, R, T, B].some(v=>v == null)) return null;
const area = (R - L) * (B - T), cover = (r, lo, hi)=>Math.min(r.b, hi) - Math.max(r.a, lo) >= (hi - lo) * 0.7;
if(area < w * h * minArea || area > w * h * 0.97 || !cover(col[L], T, B) || !cover(col[R], T, B) || !cover(row[T], L, R) || !cover(row[B], L, R)) return null;
let sharp = 0, all = 0; for(let y = 1; y < h - 1; y++) for(let x = 1; x < w - 1; x++){ if(x >= L - 2 && x <= R + 2 && y >= T - 2 && y <= B + 2) continue; all++; if(sx[y * w + x] || sy[y * w + x]) sharp++; }
if(!all || sharp > all * PANEL.busy) return null;
const q = v=>Math.round(v / k);
return { x: q(L + 1), y: q(T + 1), w: q(R - L - 1), h: q(B - T - 1), clean: sharp <= all * PANEL.clean };
}
export function presentationHint(img, n = 1){
const p = findPanel(img, PANEL.hintArea), N = v=>Math.round(v * n);
if(p) return `${p.clean ? 'a panel on a plain backdrop' : 'straight edges run around a panel or device'} at ${N(p.x)},${N(p.y)},${N(p.w)},${N(p.h)} px`;
const { k, w, h, sx, sy } = sharpMaps(img), on = (x, y)=>sx[y * w + x] || sy[y * w + x];
const depth = (n, len, at)=>{ let d = 0; for(; d < n * 0.45; d++){ let c = 0; for(let j = 1; j < len - 1; j++) if(at(d, j)) c++; if(c > len * 0.005) break; } return d; };
const side = [depth(w, h, (d, j)=>on(Math.max(1, d), j)), depth(w, h, (d, j)=>on(Math.min(w - 2, w - 1 - d), j)), depth(h, w, (d, j)=>on(j, Math.max(1, d))), depth(h, w, (d, j)=>on(j, Math.min(h - 2, h - 1 - d)))];
if(side[0] >= w * PANEL.border && side[1] >= w * PANEL.border && side[2] >= h * PANEL.border && side[3] >= h * PANEL.border) return `a wide plain border (${side.map(v=>N(v / k)).join(', ')} px left, right, top, bottom)`;
return null;
}
export function findCreditBar(img){
const { w, h } = img, tall = h > w * 1.6, m = Math.max(2, Math.round(w * 0.02));
for(const side of ['bottom']){
const row = i=>rowOf(img, side==='bottom' ? h - 1 - i : i), first = row(0), C = medianRGB(first);
if(shareNear(first, C) < 0.9) continue;
const barRow = i=>{ const ps = row(i), s = shareNear(ps, C); return s >= 0.5 || (tall && side==='bottom' && i < h * 0.06 && s >= 0.25 && shareNear([...ps.slice(0, m), ...ps.slice(-m)], C) >= 0.9); };
let n = 0; while(n < h && barRow(n)) n++;
if(n > h * 0.08 || n < Math.max(8, h * 0.015)) continue;
if([0, 1, 2].map(k=>shareNear(row(n + k), C)).reduce((s, v)=>s + v, 0) / 3 > 0.3) continue;
if(shareNear(row(n - 1), C) < 0.9) continue;
const inkCol = new Uint8Array(w); let ink = 0, inkRows = 0;
for(let i = 0; i < n; i++){ let r = 0; const ps = row(i); for(let x = 0; x < w; x++) if(!near(ps[x], C, 40)){ inkCol[x] = 1; r++; } ink += r; if(r) inkRows++; }
const share = ink / (n * w); if(share < 0.003 || share > 0.35 || inkRows < n * 0.2) continue;
let a = inkCol.indexOf(1), b = inkCol.lastIndexOf(1), gap = 0, run = 0; for(let x = a; x <= b; x++){ run = inkCol[x] ? 0 : run + 1; gap = Math.max(gap, run); }
if(gap < w * 0.15) continue;
return { side, px: n, box: side==='bottom' ? { x: 0, y: 0, w, h: h - n } : { x: 0, y: n, w, h: h - n } };
}
return null;
}
const lumOf = c=>0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
export function findRecordingFrame(img){
const { w, h } = img, line = (side, k)=>(side==='top' ? rowOf(img, k) : side==='bottom' ? rowOf(img, h - 1 - k) : side==='left' ? colOf(img, k) : colOf(img, w - 1 - k));
const mid = ps=>ps.slice(Math.floor(ps.length * 0.03), Math.ceil(ps.length * 0.97)), flatC = (ps, t = 0.9)=>{ const q = mid(ps), c = medianRGB(q); return shareNear(q, c) >= t ? c : null; };
const lines = (side, from, max)=>{ let k = from; while(k < from + max){ const c = flatC(line(side, k), 0.8); if(!c || near(c, medianRGB(mid(line(side, k + 1))), 5)) break; k++; } return k; };
let dark = null;
for(const side of ['bottom', 'top']){
let d = 0; while(d < 9){ const c = flatC(line(side, d)); if(!c || lumOf(c) > 40) break; d++; }
if(d < 2 || d > 8) continue;
const k = lines(side, d, 2), inner = medianRGB(mid(line(side, k)));
if(lumOf(inner) <= 40) continue;
const y = j=>(side==='bottom' ? h - 1 - k - j : k + j), round = [0, w - 1].some(x=>{ let n = 0; for(let j = 0; j < 14 && y(j) >= 0 && y(j) < h; j++) if(Math.abs(lumOf(rgbAt(img, x, y(j))) - lumOf(rgbAt(img, w >> 1, y(j)))) > 30) n++; return n >= 3; });
if(round){ dark = { side, px: k }; break; }
}
if(!dark) return null;
const cut = { top: 0, bottom: 0, left: 0, right: 0 };
for(const side of Object.keys(cut).filter(s=>s!==dark.side)){ const t = lines(side, 0, 3); if(t >= 1 && t <= 3) cut[side] = t; }
if(!Object.values(cut).some(Boolean)) return null;
cut[dark.side] = dark.px;
return { cut, box: { x: cut.left, y: cut.top, w: w - cut.left - cut.right, h: h - cut.top - cut.bottom } };
}
export function findCursors(img){
const { w, h } = img, n = w * h, Y = new Float32Array(n), W1 = w + 1, I = new Float64Array(W1 * (h + 1)), out = [];
for(let i = 0; i < n; i++) Y[i] = lumOf([img.d[i * 4], img.d[i * 4 + 1], img.d[i * 4 + 2]]);
for(let y = 0; y < h; y++) for(let x = 0; x < w; x++) I[(y + 1) * W1 + x + 1] = Y[y * w + x] + I[y * W1 + x + 1] + I[(y + 1) * W1 + x] - I[y * W1 + x];
const mean = (x, y)=>{ const x0 = Math.max(0, x - 7), x1 = Math.min(w, x + 8), y0 = Math.max(0, y - 7), y1 = Math.min(h, y + 8); return (I[y1 * W1 + x1] - I[y0 * W1 + x1] - I[y1 * W1 + x0] + I[y0 * W1 + x0]) / ((x1 - x0) * (y1 - y0)); };
for(const sign of [1, -1]){
const ink = new Uint8Array(n); for(let y = 0; y < h; y++) for(let x = 0; x < w; x++) if(sign * (Y[y * w + x] - mean(x, y)) > 30) ink[y * w + x] = 1;
const seen = new Uint8Array(n), st = [];
for(let s = 0; s < n; s++){
if(!ink[s] || seen[s]) continue; const px = []; seen[s] = 1; st.push(s);
while(st.length){ const i = st.pop(); px.push(i); if(px.length > 4000) continue; const x = i % w, y = (i / w) | 0; for(let dy = -1; dy <= 1; dy++) for(let dx = -1; dx <= 1; dx++){ const X = x + dx, Yy = y + dy, j = Yy * w + X; if(X >= 0 && Yy >= 0 && X < w && Yy < h && ink[j] && !seen[j]){ seen[j] = 1; st.push(j); } } }
if(px.length < 12 || px.length > 4000) continue;
let x0 = w, x1 = 0, y0 = h, y1 = 0; for(const i of px){ const x = i % w, y = (i / w) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
const bw = x1 - x0 + 1, bh = y1 - y0 + 1; if(bw < 6 || bh < 10 || bw > 48 || bh > 72 || bh < bw * 1.2 || bh > bw * 2.6) continue;
const lo = new Array(bh).fill(w), hi = new Array(bh).fill(-1); for(const i of px){ const x = i % w, r = ((i / w) | 0) - y0; lo[r] = Math.min(lo[r], x); hi[r] = Math.max(hi[r], x); }
if(hi.some(v=>v < 0) || hi[0] - lo[0] + 1 > Math.max(2, bw * 0.35) || lo[0] - x0 > bw * 0.3) continue;
const top = Math.ceil(bh * 0.6); if(lo.slice(0, top).filter(v=>v - x0 <= Math.max(1, bw * 0.15)).length < top * 0.8) continue;
const p = hi.findIndex(v=>v >= x1 - 1); if(p < bh * 0.3 || p > bh * 0.85) continue;
const slack = Math.max(2, bw * 0.25); let off = 0; for(let r = 0; r <= p; r++) if(Math.abs(hi[r] - x0 - (r / p) * (bw - 1)) > slack) off++; if(off) continue;
const tail = Math.max(2, Math.round(bh * 0.15)); if(lo.slice(bh - tail).some(v=>v - x0 < bw * 0.25)) continue;
const inC = new Set(px); let hol = 0, holN = 0, holY = 0, inkY = 0, ring = 0, ringN = 0;
for(const i of px) inkY += Y[i];
for(let r = Math.floor(bh * 0.15); r < Math.ceil(bh * 0.6); r++) for(let x = lo[r] + 1; x < hi[r]; x++){ const i = (y0 + r) * w + x; holN++; if(!inC.has(i)){ hol++; holY += Y[i]; } }
for(let r = 0; r < bh; r++) for(const x of [lo[r] - 1, hi[r] + 1]) if(x >= 0 && x < w){ ringN++; if(sign * (Y[(y0 + r) * w + x] - mean(x, y0 + r)) < -20) ring++; }
const hollow = holN && hol >= holN * 0.4 && Math.abs(holY / hol - inkY / px.length) >= 60;
if(!hollow && !(ringN && ring >= ringN * 0.6)) continue;
const band = []; for(let y = y0 - 4; y <= y1 + 4; y++) for(let x = x0 - 4; x <= x1 + 4; x++) if(x >= 0 && y >= 0 && x < w && y < h && (x < x0 - 1 || x > x1 + 1 || y < y0 - 1 || y > y1 + 1)) band.push(Y[y * w + x]);
const bm = band.reduce((a, v)=>a + v, 0) / (band.length || 1); if(!band.length || Math.sqrt(band.reduce((a, v)=>a + (v - bm) ** 2, 0) / band.length) > 30) continue;
out.push({ x: x0, y: y0, w: bw, h: bh });
}
}
return out.slice(0, 3);
}
export function trimChrome(img, k = 1){
let box = { x: 0, y: 0, w: img.w, h: img.h }; const cut = [], P = v=>`${Math.round(v * k)}px`;
const b = findBackdrop(img);
if(b){
const s = [b.x, img.w - b.x - b.w, b.y, img.h - b.y - b.h].map(v=>Math.round(v * k));
cut.push(Math.max(...s) - Math.min(...s) <= 2 ? `backdrop ${s[0]}px each side` : `backdrop ${s[0]}px left, ${s[1]}px right, ${s[2]}px top, ${s[3]}px bottom`); box = b;
}
const p = b ? null : findPanel(img);
if(p?.clean){
const s = [p.x, img.w - p.x - p.w, p.y, img.h - p.y - p.h].map(v=>Math.round(v * k)), d = findScreen(crop(img, p.x, p.y, p.w, p.h));
cut.push(`backdrop ${s[0]}px left, ${s[1]}px right, ${s[2]}px top, ${s[3]}px bottom (not one flat colour)`); box = { x: p.x, y: p.y, w: p.w, h: p.h };
if(d){ cut.push(`device bezel ${P(d.x)} left, ${P(p.w - d.x - d.w)} right, ${P(d.y)} top, ${P(p.h - d.y - d.h)} bottom`); box = { x: p.x + d.x, y: p.y + d.y, w: d.w, h: d.h }; }
}
const at = ()=>(box.x || box.y || box.w!==img.w || box.h!==img.h ? crop(img, box.x, box.y, box.w, box.h) : img);
const f = findRecordingFrame(at());
if(f){ cut.push(`recording frame ${Object.entries(f.cut).filter(([, v])=>v).map(([s, v])=>`${P(v)} ${s}`).join(', ')}`); box = { x: box.x + f.box.x, y: box.y + f.box.y, w: f.box.w, h: f.box.h }; }
const c = findCreditBar(at());
if(c){ cut.push(`credit bar ${P(c.px)} ${c.side}`); box = { x: box.x + c.box.x, y: box.y + c.box.y, w: c.box.w, h: c.box.h }; }
return { box: cut.length ? box : null, cut };
}

export const PHOTO = { hf: 0.006, restL: 0.015, restAB: 0.0025, modes: 6, near: 0.035, flat: 0.85, apart: 0.1, tones: 3, soft: 0.5, band: 0.2 };
export function planeRest(g, k = 4){
const c = (k - 1) / 2, sxx = k * [...Array(k).keys()].reduce((s, i)=>s + (i - c) ** 2, 0), m = g.reduce((s, v)=>s + v, 0) / g.length; let gx = 0, gy = 0;
for(let i = 0; i < g.length; i++){ gx += g[i] * ((i % k) - c); gy += g[i] * (Math.floor(i / k) - c); }
gx /= sxx; gy /= sxx; let r = 0; for(let i = 0; i < g.length; i++) r += (g[i] - m - gx * ((i % k) - c) - gy * (Math.floor(i / k) - c)) ** 2;
return Math.sqrt(r / g.length);
}
export function bandOf(g){ const m = g.reduce((s, v)=>s + v, 0) / 9, rms = f=>Math.sqrt(g.reduce((s, v, i)=>s + (v - f(i)) ** 2, 0) / 9), col = i=>(g[i % 3] + g[3 + (i % 3)] + g[6 + (i % 3)]) / 3, row = i=>{ const r = Math.floor(i / 3) * 3; return (g[r] + g[r + 1] + g[r + 2]) / 3; }; return Math.min(rms(col), rms(row)) <= rms(()=>m) * PHOTO.band; }
export function inkMass(g3, hs){
const P = g3(0).map((l, i)=>[l, g3(1)[i], g3(2)[i]]), m = [0, 1, 2].map(j=>P.reduce((s, p)=>s + p[j] / 9, 0)), C = m.map((_, i)=>m.map((_, j)=>P.reduce((s, p)=>s + (p[i] - m[i]) * (p[j] - m[j]) / 9, 0))); let v = [1, 1, 1], l = 0;
for(let k = 0; k < 16; k++){ const u = C.map(r=>r[0] * v[0] + r[1] * v[1] + r[2] * v[2]); l = Math.hypot(...u); v = u.map(x=>x / (l || 1)); }
const h = Array(40).fill(0); for(const q of hs) q.forEach((x, i)=>{ h[i] += x; }); const N = h.reduce((s, x)=>s + x, 0), a = h.indexOf(Math.max(...h)), b = h.reduce((q, x, i)=>Math.abs(i - a) >= 8 && x > (h[q] ?? -1) ? i : q, -1);
return N > 0 && C[0][0] + C[1][1] + C[2][2] - l <= l * 0.01 && h.reduce((s, x, j)=>s + (Math.abs(j - a) <= 1 || Math.abs(j - b) <= 1 ? x : 0), 0) >= N * 0.85;
}
export function photoMask(img, lab, flat = false){
const bs = Math.max(8, Math.round(Math.max(img.w, img.h) / 50)), cw = Math.floor(img.w / bs), ch = Math.floor(img.h / bs), m = new Uint8Array(cw * ch), q = bs / 4;
const cand = new Uint8Array(cw * ch), inner = new Float32Array(cw * ch), hist = new Float32Array(cw * ch * 40), mean = [0, 1, 2].map(()=>new Float32Array(cw * ch));
for(let by = 0; by < ch; by++) for(let bx = 0; bx < cw; bx++){
const bins = new Map(), tones = new Map(), sub = [0, 1, 2].map(()=>new Float64Array(16)), o = by * cw + bx; let n = 0, hf = 0, hn = 0;
for(let y = by * bs; y < (by + 1) * bs; y++) for(let x = bx * bs; x < (bx + 1) * bs; x++){
const i = y * img.w + x, L = lab.L[i], k = Math.floor(L / 0.04) * 4096 + (Math.floor(lab.A[i] / 0.02) + 32) * 64 + Math.floor(lab.B[i] / 0.02) + 32; bins.set(k, (bins.get(k) || 0) + 1); n++; if(flat) tones.set(Math.floor(L / 0.01), (tones.get(Math.floor(L / 0.01)) || 0) + 1);
const c = Math.min(3, Math.floor((y - by * bs) / q)) * 4 + Math.min(3, Math.floor((x - bx * bs) / q)); sub[0][c] += L; sub[1][c] += lab.A[i]; sub[2][c] += lab.B[i];
if(x > bx * bs){ hf += Math.abs(L - lab.L[i - 1]); hn++; } if(y > by * bs){ hf += Math.abs(L - lab.L[i - img.w]); hn++; } if(flat && x > bx * bs && y > by * bs && Math.abs(L - lab.L[i - 1]) + Math.abs(L - lab.L[i - img.w]) < 0.02) hist[o * 40 + Math.min(39, Math.floor(L * 40))]++; }
const v = [...bins.values()].sort((p, r)=>r - p), r = planeRest(sub[0].map(t=>t * 16 / n));
let vector = false, soft = false; if(flat){ const top = [...bins].sort((p, q)=>q[1] - p[1]).slice(0, PHOTO.modes).map(([c])=>[(Math.floor(c / 4096) + 0.5) * 0.04, ((c >> 6) % 64 - 31.5) * 0.02, (c % 64 - 31.5) * 0.02]); let hit = 0;
for(let y = by * bs; y < (by + 1) * bs; y++) for(let x = bx * bs; x < (bx + 1) * bs; x++){ const i = y * img.w + x; if(top.some(t=>dist(t, [lab.L[i], lab.A[i], lab.B[i]]) <= PHOTO.near)) hit++; }
vector = hit >= n * PHOTO.flat && top.filter((t, j)=>top.slice(0, j).every(u=>dist(t, u) > PHOTO.apart)).length >= 2; soft = !vector && [...tones.values()].filter(c=>c >= n * 0.02).length >= PHOTO.tones; }
for(let j = 0; j < 3; j++) mean[j][o] = sub[j].reduce((s, t)=>s + t, 0) / n;
inner[o] = r / PHOTO.restL;
cand[o] = !vector && v.filter(c=>c >= n * 0.04).length >= 3 && (v[0] + (v[1] || 0)) / n < 0.6 && hf / (hn || 1) >= PHOTO.hf ? 1 : soft ? 2 : 0;
}
for(let by = 0; by < ch; by++) for(let bx = 0; bx < cw; bx++){
const o = by * cw + bx; if(!cand[o]) continue; let rest = cand[o]===1 ? inner[o] : 0; const nb = [], g3 = j=>nb.map(q=>mean[j][q]); for(let dy = -1; dy <= 1; dy++) for(let dx = -1; dx <= 1; dx++) nb.push(Math.min(ch - 1, Math.max(0, by + dy)) * cw + Math.min(cw - 1, Math.max(0, bx + dx)));
if(rest < 1){ const nb = j=>planeRest(g3(j), 3); rest = Math.max(nb(0) / PHOTO.restL, nb(1) / PHOTO.restAB, nb(2) / PHOTO.restAB) / (cand[o]===2 ? PHOTO.soft : 1); }
if(rest >= 1 && !(flat && (bandOf(g3(0)) || inkMass(g3, nb.map(q=>hist.subarray(q * 40, q * 40 + 40)))))) m[o] = 1;
}
const near = (g, x, y)=>{ let c = 0; for(let dy = -1; dy <= 1; dy++) for(let dx = -1; dx <= 1; dx++){ const X = x + dx, Y = y + dy; if((dx || dy) && X >= 0 && Y >= 0 && X < cw && Y < ch && g[Y * cw + X]) c++; } return c; };
const step = (g, keep)=>{ const o = new Uint8Array(cw * ch); for(let y = 0; y < ch; y++) for(let x = 0; x < cw; x++) o[y * cw + x] = keep(g[y * cw + x], near(g, x, y)) ? 1 : 0; return o; };
const k = step(step(step(m, (v, c)=>v && c >= 3), (v, c)=>v || c >= 3), (v, c)=>v && c >= 6);
return { cw, ch, bs, m: k, share: k.reduce((s, v)=>s + v, 0) / (cw * ch || 1) };
}
function palette(lab, n, k = 6){
const idx = []; for(let i = 0; i < n; i += 3) idx.push(i); const P = idx.map(i=>[lab.L[i], lab.A[i], lab.B[i]]);
const C = [P[0]]; while(C.length < k){ let best = P[0], bd = -1; for(const p of P){ const d = Math.min(...C.map(c=>dist(p, c))); if(d > bd){ bd = d; best = p; } } C.push(best); }
const as = new Int32Array(P.length);
for(let it = 0; it < 10; it++){
for(let i = 0; i < P.length; i++){ let bi = 0, bd = 9; for(let c = 0; c < k; c++){ const d = dist(P[i], C[c]); if(d < bd){ bd = d; bi = c; } } as[i] = bi; }
for(let c = 0; c < k; c++){ const s = [0, 0, 0]; let m = 0; for(let i = 0; i < P.length; i++) if(as[i]===c){ s[0] += P[i][0]; s[1] += P[i][1]; s[2] += P[i][2]; m++; } if(m) C[c] = s.map(v=>v / m); }
}
const w = new Array(k).fill(0); for(const a of as) w[a]++;
return C.map((c, i)=>({ lab: c, w: w[i] / P.length })).filter(c=>c.w > 0.01).sort((a, b)=>b.w - a.w);
}
export function features(img, [vw, vh], { flat = false } = {}){
const W = Math.round(Math.sqrt(120000 * vw / vh)), H = Math.round(W * vh / vw), a = resize(img, W, H), lab = labOf(a);
const fit = n=>{ const k = Math.min(1, n / Math.max(img.w, img.h)); return k < 1 ? resize(img, Math.max(1, Math.round(img.w * k)), Math.max(1, Math.round(img.h * k))) : img; };
const p = fit(800), mask = photoMask(p, labOf(p), flat), inPhoto = (x, y)=>mask.m[Math.min(mask.ch - 1, Math.floor(y * mask.ch / H)) * mask.cw + Math.min(mask.cw - 1, Math.floor(x * mask.cw / W))];
const gw = Math.max(4, Math.round(Math.sqrt(150 * vw / vh))), gh = Math.max(4, Math.round(gw * vh / vw)), lum = new Array(gw * gh).fill(0), edge = new Array(gw * gh).fill(0), cnt = new Array(gw * gh).fill(0);
let ink = 0, inkN = 0;
for(let y = 1; y < H - 1; y++) for(let x = 1; x < W - 1; x++){
const i = y * W + x, c = Math.min(gh - 1, Math.floor(y * gh / H)) * gw + Math.min(gw - 1, Math.floor(x * gw / W)), e = Math.hypot(lab.L[i + 1] - lab.L[i - 1], lab.L[i + W] - lab.L[i - W]);
lum[c] += lab.L[i]; edge[c] += e; cnt[c]++; if(!inPhoto(x, y)){ ink += e; inkN++; }
}
for(let c = 0; c < lum.length; c++){ lum[c] /= cnt[c] || 1; edge[c] /= cnt[c] || 1; }
return { size: [W, H], grid: [gw, gh], lum, edge, ink: ink / (W * H), palette: palette(lab, W * H), photo: mask.share, mask };
}
export function panels(img){ // ink repeating along an axis, or 1 to 3 inner gutters each way
const k = Math.min(1, 200 / img.w), w = Math.max(1, Math.round(img.w * k)), h = Math.max(1, Math.round(img.h * k)), a = k < 1 ? resize(img, w, h) : img, g = (x, y)=>{ const i = (y * a.w + x) * 4; return 0.299 * a.d[i] + 0.587 * a.d[i + 1] + 0.114 * a.d[i + 2]; };
const axis = (n, m, at)=>{ const lo = [], hi = []; for(let i = 0; i < n; i++){ let l = 255, u = 0; for(let j = 0; j < m; j++){ const v = at(i, j); l = Math.min(l, v); u = Math.max(u, v); } lo.push(l); hi.push(u); } const p = hi.map((u, i)=>u - lo[i]), flat = p.map(v=>v <= 6);
let gut = 0; for(let i = 1; i < n; i++) if(flat[i] && !flat[i - 1]){ let e = i; while(e < n && flat[e]) e++; if(i > n * 0.15 && e < n * 0.85) gut++; }
const rep = [2, 3, 4].some(d=>{ const s = Math.round(n / d), x = p.slice(0, n - s), y = p.slice(s), mx = x.reduce((q, v)=>q + v, 0) / x.length, my = y.reduce((q, v)=>q + v, 0) / y.length; let c = 0, vx = 0, vy = 0; x.forEach((v, i)=>{ c += (v - mx) * (y[i] - my); vx += (v - mx) ** 2; vy += (y[i] - my) ** 2; }); return vx > 0 && vy > 0 && c / Math.sqrt(vx * vy) > 0.8; }); return { gut, rep }; };
const c = axis(a.w, a.h, (x, y)=>g(x, y)), r = axis(a.h, a.w, (y, x)=>g(x, y)); return c.rep || r.rep || (Math.min(c.gut, r.gut) >= 1 && Math.max(c.gut, r.gut) <= 3); }
export function letterbox(img, W, H){
const k = Math.min(W / img.w, H / img.h), w = Math.max(1, Math.min(W, Math.round(img.w * k))), h = Math.max(1, Math.min(H, Math.round(img.h * k))), x0 = (W - w) >> 1, y0 = (H - h) >> 1;
const fill = medianRGB([...rowOf(img, 0), ...rowOf(img, img.h - 1), ...colOf(img, 0), ...colOf(img, img.w - 1)]), a = resize(img, w, h), d = new Uint8ClampedArray(W * H * 4), pad = new Uint8Array(W * H).fill(1);
for(let i = 0; i < W * H; i++) d.set([...fill, 255], i * 4);
for(let y = 0; y < h; y++){ d.set(a.d.subarray(y * w * 4, (y + 1) * w * 4), ((y0 + y) * W + x0) * 4); pad.fill(0, (y0 + y) * W + x0, (y0 + y) * W + x0 + w); }
return { img: { w: W, h: H, d }, pad, box: { x: x0, y: y0, w, h }, padded: w < W - 1 || h < H - 1 };
}
const ssim = (x, y, c)=>{ const n = x.length, mx = x.reduce((s, v)=>s + v, 0) / n, my = y.reduce((s, v)=>s + v, 0) / n; let cv = 0, vx = 0, vy = 0; for(let i = 0; i < n; i++){ cv += (x[i] - mx) * (y[i] - my); vx += (x[i] - mx) ** 2; vy += (y[i] - my) ** 2; } return (2 * cv / n + c) / ((vx + vy) / n + c); };
export function paletteDE(p, q){
const a = p.map(c=>c.w), b = q.map(c=>c.w), sa = a.reduce((s, v)=>s + v, 0) || 1, sb = b.reduce((s, v)=>s + v, 0) || 1, pairs = [];
for(let i = 0; i < p.length; i++){ a[i] /= sa; for(let j = 0; j < q.length; j++) pairs.push([dist(p[i].lab, q[j].lab), i, j]); } for(let j = 0; j < q.length; j++) b[j] /= sb;
let cost = 0; for(const [d, i, j] of pairs.sort((x, y)=>x[0] - y[0])){ const m = Math.min(a[i], b[j]); if(m > 0){ cost += m * d; a[i] -= m; b[j] -= m; } }
return cost * 100;
}
export const DIFF_TOL = 16;
export function pixelDiff(a, b, tol = DIFF_TOL){
const n = a.w * a.h, d = new Uint8ClampedArray(n * 4); let ok = 0;
for(let i = 0; i < n * 4; i += 4){
let worst = 0;
for(let c = 0; c < 3; c++){ const v = Math.abs(a.d[i + c] - b.d[i + c]); if(v > worst) worst = v; d[i + c] = (a.d[i + c] + b.d[i + c]) / 4 + v * 4; }
d[i + 3] = 255; if(worst <= tol) ok++;
}
return { match: Math.round((ok / (n || 1)) * 1000) / 10, panel: { w: a.w, h: a.h, d } };
}
const STRUCT = { reach: 2, flat: 0.004 };
export function edgeMap(img){
const { w, h } = img, n = w * h, Y = new Float32Array(n), B = new Float32Array(n), g = new Float32Array(n), m = new Float32Array(n), t = new Float32Array(n);
for(let i = 0; i < n; i++) Y[i] = (0.2126 * img.d[i * 4] + 0.7152 * img.d[i * 4 + 1] + 0.0722 * img.d[i * 4 + 2]) / 255;
for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){ let v = 0, k = 0; for(let dy = -1; dy <= 1; dy++) for(let dx = -1; dx <= 1; dx++){ const X = x + dx, Yy = y + dy; if(X >= 0 && Yy >= 0 && X < w && Yy < h){ v += Y[Yy * w + X]; k++; } } B[y * w + x] = v / k; }
for(let y = 1; y < h - 1; y++) for(let x = 1; x < w - 1; x++){ const i = y * w + x; g[i] = Math.hypot(B[i + 1] - B[i - 1], B[i + w] - B[i - w]); }
const r = STRUCT.reach;
for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){ let v = 0; for(let k = Math.max(0, x - r); k <= Math.min(w - 1, x + r); k++) v = Math.max(v, g[y * w + k]); t[y * w + x] = v; }
for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){ let v = 0; for(let k = Math.max(0, y - r); k <= Math.min(h - 1, y + r); k++) v = Math.max(v, t[k * w + x]); m[y * w + x] = v; }
return { w, h, g, m };
}
export function structureMatch(ea, eb, x, y, w, h, mask, dx = 0, dy = 0){
let sa = 0, sb = 0, ra = 0, rb = 0, n = 0;
for(let j = Math.max(y, -dy); j < Math.min(y + h, ea.h - dy); j++) for(let i = Math.max(x, -dx); i < Math.min(x + w, ea.w - dx); i++){ const k = j * ea.w + i, q = k + dy * ea.w + dx, a = ea.g[k], b = eb.g[q]; if(mask?.[k]) continue; n++; sa += a; sb += b; ra += Math.min(a, eb.m[q]); rb += Math.min(b, ea.m[k]); }
if(sa < n * STRUCT.flat && sb < n * STRUCT.flat) return null;
const rec = sa ? ra / sa : 0, pre = sb ? rb / sb : 0;
return rec + pre ? Math.round(2000 * rec * pre / (rec + pre)) / 10 : 0;
}
export const DONE = { overall: 85, region: 70, structure: 60 }, DIFF = { dark: 8, darkLum: 64, edge: 4, at: 0.02 };
const REGION_NAMES = ['top left', 'top', 'top right', 'middle left', 'middle', 'middle right', 'bottom left', 'bottom', 'bottom right'];
export function regionMatch(a, b, tol = DIFF_TOL, mask = null, norm = false){
const xs = [0, 1, 2, 3].map(i=>Math.round(a.w * i / 3)), ys = [0, 1, 2, 3].map(i=>Math.round(a.h * i / 3)), out = [], ea = edgeMap(a), eb = edgeMap(b);
if(norm){ const mean = e=>e.g.reduce((t, v)=>t + v, 0) / e.g.length || 1, ma = mean(ea), mb = mean(eb); for(const [e, m] of [[ea, ma], [eb, mb]]) for(const k of ['g', 'm']) e[k] = e[k].map(v=>v * Math.sqrt(ma * mb) / m); }
for(let r = 0; r < 3; r++) for(let c = 0; c < 3; c++){
const x = xs[c], y = ys[r], w = xs[c + 1] - x, h = ys[r + 1] - y; let ok = 0, n = 0, mk = 0;
for(let j = y; j < y + h; j++) for(let i = x; i < x + w; i++){ const p = j * a.w + i, k = p * 4; if(mask?.[p]){ mk++; continue; } const t = 0.2126 * a.d[k] + 0.7152 * a.d[k + 1] + 0.0722 * a.d[k + 2] < DIFF.darkLum ? DIFF.dark : tol, q = Math.max(ea.m[p], eb.m[p]) > DIFF.at ? DIFF.edge : 1; n += q; if(Math.abs(a.d[k] - b.d[k]) <= t && Math.abs(a.d[k + 1] - b.d[k + 1]) <= t && Math.abs(a.d[k + 2] - b.d[k + 2]) <= t) ok += q; }
out.push({ name: REGION_NAMES[r * 3 + c], x, y, w, h, match: Math.round((ok / (n || 1)) * 1000) / 10, structure: structureMatch(ea, eb, x, y, w, h, mask), masked: Math.round(mk / (w * h) * 100) / 100 });
}
return out;
}
export const regionScore = r=>Math.min(r.match - DONE.region, (r.structure ?? 100) - DONE.structure);
export const MAX_SKIP = 3;
export function markSkips(regions, rects){
for(const r of regions){
const share = kind=>{ const m = new Uint8Array(r.w * r.h); let n = 0;
for(const b of rects.filter(q=>q.kind===kind)){ const x0 = Math.max(r.x, Math.round(b.x)), x1 = Math.min(r.x + r.w, Math.round(b.x + b.w)), y0 = Math.max(r.y, Math.round(b.y)), y1 = Math.min(r.y + r.h, Math.round(b.y + b.h));
for(let y = y0; y < y1; y++) for(let x = x0; x < x1; x++){ const i = (y - r.y) * r.w + x - r.x; if(!m[i]){ m[i] = 1; n++; } } }
return n / (r.w * r.h || 1); };
const skip = share('picture') >= 0.5 ? 'picture' : share('floor-raised') >= 0.5 ? 'floor-raised'  : r.masked > 0.6 ? 'masked' : null; if(skip) r.skip = skip;
}
return regions;
}
export function scoredMatch(regions){ const s = regions.filter(r=>!r.skip), a = s.reduce((t, r)=>t + r.w * r.h, 0); return a ? Math.round(s.reduce((t, r)=>t + r.match * r.w * r.h, 0) / a * 10) / 10 : 0; }
const sv = regions=>regions.filter(r=>!r.skip && r.structure != null).map(r=>r.structure);
export const minStructure = regions=>{ const v = sv(regions); return v.length ? Math.min(...v) : null; };
export const meanStructure = regions=>{ const v = sv(regions); return v.length ? Math.round(v.reduce((s, x)=>s + x, 0) / v.length * 10) / 10 : null; };
export function doneLine(match, regions, part = false){
const all = regions; regions = all.filter(r=>!r.skip); const skipped = all.length - regions.length;
const low = regions.filter(r=>r.match < DONE.region).sort((p, q)=>p.match - q.match), flat = regions.filter(r=>r.structure != null && r.structure < DONE.structure).sort((p, q)=>p.structure - q.structure), short = [];
if(skipped > MAX_SKIP && !flat.length) return `Not scorable: ${regions.length} of 9 regions scored (text and pictures are not): check diff.jpg by eye and name it in the reply.`;
if(match < DONE.overall && !part) short.push(`overall ${match}% (needs ${DONE.overall}%)`);
if(low.length && !part) short.push(`${low.length} region${low.length > 1 ? 's' : ''} under ${DONE.region}% pixels, worst ${low.slice(0, 3).map(r=>`${r.name} ${r.match}%`).join(', ')}`);
if(flat.length) short.push(`${flat.length} region${flat.length > 1 ? 's' : ''} under ${DONE.structure} structure (edges not where the hero has them), worst ${flat.slice(0, 3).map(r=>`${r.name} ${r.structure}`).join(', ')}`);
const left = skipped ? ` (${skipped} region${skipped > 1 ? 's' : ''} not scored: ${all.filter(r=>r.skip).map(r=>`${r.name} ${r.skip}`).join(', ')})` : '';
return short.length ? `Not done: ${short.join('; ')}. Fix the worst regions first (regions.jpg).` : `Done: ${part ? `every region >= ${DONE.structure} structure (a part is scored on structure, so it stays done in the hero's palette)` : `overall >= ${DONE.overall}%, every region >= ${DONE.region}% pixels and >= ${DONE.structure} structure`}${left}`;
}
export function nearLine(regions){ const scored = regions.filter(r=>!r.skip).length; if(regions.length - scored > MAX_SKIP) return `Not scorable: ${scored} of 9 regions scored: check diff.jpg by eye for a near copy.`; const n = nearCopy(regions), at = `pixel ${n.pixel}%, structure ${n.structure ?? '-'} against the hero (a copy from structure ${NEAR.structure}, or pixel ${NEAR.pixel}% with structure ${NEAR.withStructure})`; return n.near ? `FAIL near-copy: ${at}; keep its look, compose the layout from the hero and the keeps` : `Hero-led, not a copy: ${at}.`; }
export function statusBarRow(img, k = 1){
const { w } = img, y0 = Math.round(6 * k), y1 = Math.min(img.h, Math.round(50 * k)); if(y1 - y0 < 8 || w < 100) return false;
const II = lumIntegral(img), W1 = img.w + 1, r = Math.max(3, Math.round(7 * k)), col = new Uint8Array(w), inkRows = new Set();
const mean = (x, y)=>{ const ax = Math.max(0, x - r), bx = Math.min(w, x + r + 1), ay = Math.max(0, y - r), by = Math.min(img.h, y + r + 1); return (II.s[by * W1 + bx] - II.s[ay * W1 + bx] - II.s[by * W1 + ax] + II.s[ay * W1 + ax]) / ((bx - ax) * (by - ay)); };
const ls = []; for(let y = y0; y < y1; y++) for(let x = 0; x < w; x += 3) ls.push(lumOf(rgbAt(img, x, y))); ls.sort((a, b)=>a - b); const md = ls[ls.length >> 1];
for(let y = y0; y < y1; y++) for(let x = 0; x < w; x++){ const v = lumOf(rgbAt(img, x, y)); if(Math.abs(v - mean(x, y)) > 40 && Math.abs(v - md) > 40){ col[x] = 1; if(x < w * 0.36) inkRows.add(y); } }
const runs = (a, b)=>{ let n = 0, on = false, first = -1, last = -1; for(let x = Math.round(a); x < Math.round(b); x++){ if(col[x] && !on) n++; on = !!col[x]; if(col[x]){ if(first < 0) first = x; last = x; } } return { n, first, last }; };
const L = runs(w * 0.03, w * 0.36), R = runs(w * 0.62, w * 0.97), tall = inkRows.size, span = g=>g.last - g.first + 1;
return L.n >= 1 && L.n <= 4 && L.first < w * 0.2 && span(L) >= w * 0.06 && span(L) <= w * 0.22 && !col[Math.round(w * 0.37)] && R.n >= 1 && span(R) >= w * 0.08 && span(R) <= w * 0.32 && tall >= 5 * k && tall <= 20 * k;
}
const NO_BAR = `WARN no-status-bar: the hero has a status bar row and the draft's top 48px shows no time; keep it (time, signal, battery)`;
export const COPY = { min: 64, bits: 6, flat: 16, colour: 0.7, structure: 80 };
export function lumIntegral(img){
const { w, h } = img, W1 = w + 1, s = new Float64Array(W1 * (h + 1));
for(let y = 0; y < h; y++){ let row = 0; for(let x = 0; x < w; x++){ const i = (y * w + x) * 4; row += 0.2126 * img.d[i] + 0.7152 * img.d[i + 1] + 0.0722 * img.d[i + 2]; s[(y + 1) * W1 + x + 1] = s[y * W1 + x + 1] + row; } }
return { w, h, s };
}
export function dhash(II, x, y, bw, bh){
const W1 = II.w + 1, m = new Float64Array(72), bits = new Uint8Array(64);
for(let j = 0; j < 8; j++){ const ay = Math.round(y + bh * j / 8), by = Math.max(ay + 1, Math.round(y + bh * (j + 1) / 8));
for(let i = 0; i < 9; i++){ const ax = Math.round(x + bw * i / 9), bx = Math.max(ax + 1, Math.round(x + bw * (i + 1) / 9)); m[j * 9 + i] = (II.s[by * W1 + bx] - II.s[ay * W1 + bx] - II.s[by * W1 + ax] + II.s[ay * W1 + ax]) / ((bx - ax) * (by - ay)); } }
let lo = Infinity, hi = -Infinity; for(const v of m){ lo = Math.min(lo, v); hi = Math.max(hi, v); }
for(let j = 0; j < 8; j++) for(let i = 0; i < 8; i++) bits[j * 8 + i] = m[j * 9 + i] < m[j * 9 + i + 1] - 1 ? 1 : 0;
return { bits, range: hi - lo };
}
export const hamming = (a, b)=>{ let n = 0; for(let i = 0; i < 64; i++) n += a[i]!==b[i]; return n; };
export function findBlock(hash, bw, bh, src){
let L = 0; while(L < 4 && Math.min(bw, bh) / 2 ** (L + 1) >= 24) L++;
src.lv = src.lv || []; if(!src.lv[L]){ const f = 2 ** L; src.lv[L] = { f, II: lumIntegral(L ? resize(src.img, Math.max(1, Math.round(src.img.w / f)), Math.max(1, Math.round(src.img.h / f))) : src.img) }; }
const { f, II } = src.lv[L], w = bw / f, h = bh / f, step = Math.max(1, Math.floor(Math.min(w, h) / 24)); if(w > II.w || h > II.h || w < 9 || h < 8) return null;
let best = null;
for(let y = 0; y + h <= II.h; y += step) for(let x = 0; x + w <= II.w; x += step){ const g = dhash(II, x, y, w, h); if(g.range < COPY.flat) continue; const d = hamming(hash.bits, g.bits); if(d <= COPY.bits && (!best || d < best.d)) best = { x: x * f, y: y * f, d }; }
return best;
}
export function sameArt(a, b){
const W = 128, H = Math.max(8, Math.round(W * a.h / a.w)), x = resize(a, W, H), y = resize(b, W, H), hist = im=>{ const o = new Float32Array(64); for(let i = 0; i < im.d.length; i += 4) o[(im.d[i] >> 6) * 16 + (im.d[i + 1] >> 6) * 4 + (im.d[i + 2] >> 6)] += 4 / im.d.length; return o; };
const hx = hist(x), hy = hist(y); let c = 0; for(let i = 0; i < 64; i++) c += Math.min(hx[i], hy[i]);
return { colour: Math.round(c * 100) / 100, structure: structureMatch(edgeMap(x), edgeMap(y), 0, 0, W, H) ?? 100 };
}
export function copiedArt(arts, sources){
const hits = [];
for(const a of arts){
if(!a.img) continue; const h = dhash(lumIntegral(a.img), 0, 0, a.img.w, a.img.h); if(h.range < COPY.flat) continue;
for(const s of sources){ const m = findBlock(h, a.w * s.c, a.h * s.c, s), q = m && sameArt(a.img, crop(s.img, m.x, m.y, a.w * s.c, a.h * s.c)); if(q && q.colour >= COPY.colour && q.structure >= COPY.structure){ hits.push({ sel: a.sel, ref: s.ref, at: [Math.round(m.x * s.nat), Math.round(m.y * s.nat)], bits: m.d }); break; } }
}
return hits;
}
// v23: a picture on a plain light ground (a product cut-out on white) is imagery too; its kind is said ('cut-out' or 'scene')
export function pictureKind(img){ if(!img || img.w < 8 || img.h < 8) return null; const b = Math.max(1, Math.round(Math.min(img.w, img.h) * 0.04)); let n = 0, plain = 0, m = 0, ink = 0;
for(let y = 0; y < img.h; y++) for(let x = 0; x < img.w; x++){ const i = (y * img.w + x) * 4, hi = Math.max(img.d[i], img.d[i + 1], img.d[i + 2]), lo = Math.min(img.d[i], img.d[i + 1], img.d[i + 2]), flat = lo >= 225 && hi - lo <= 18; if(x < b || y < b || x >= img.w - b || y >= img.h - b){ n++; plain += flat; } else { m++; ink += !flat; } }
return plain / n >= 0.85 && ink / (m || 1) >= 0.08 ? 'cut-out' : 'scene'; }
// v26: a picture's visible box counts whole when the pixels show photo in it
export function boxPhoto({ cw, ch, m }, pics, W, img, min = 0.05){ const out = Uint8Array.from(m), k = img.h * W / img.w / ch;
for(const [l, t, r, b] of pics){ const at = []; for(let y = 0; y < ch; y++) for(let x = 0; x < cw; x++){ const px = (x + 0.5) * W / cw, py = (y + 0.5) * k; if(px >= l && px < r && py >= t && py < b) at.push(y * cw + x); } const hit = at.filter(i=>m[i]).length; if(hit > 1 && hit >= at.length * min) for(const i of at) out[i] = 1; }
return out.reduce((s, v)=>s + v, 0) / (cw * ch || 1); }
export const imageryFar = (d, h)=>Math.max(d, h) >= 0.12 && Math.min(d, h) < Math.max(d, h) * FAR.imagery;
export const COLOR = { grid: 4, close: 0.05 };
export function hsvCells(img, frame = [img.w, img.h], g = COLOR.grid){
const [FW, FH] = frame, k = Math.min(FW / img.w, FH / img.h), ox = (FW - img.w * k) / 2, oy = (FH - img.h * k) / 2, st = Math.max(1, Math.floor(Math.sqrt(img.w * img.h / 1e6)));
const s = new Float64Array(g * g), v = new Float64Array(g * g), n = new Float64Array(g * g);
for(let y = 0; y < img.h; y += st){ const r = Math.min(g - 1, Math.floor((oy + (y + 0.5) * k) * g / FH)); for(let x = 0; x < img.w; x += st){
const i = (y * img.w + x) * 4, mx = Math.max(img.d[i], img.d[i + 1], img.d[i + 2]), mn = Math.min(img.d[i], img.d[i + 1], img.d[i + 2]), c = r * g + Math.min(g - 1, Math.floor((ox + (x + 0.5) * k) * g / FW));
s[c] += mx ? (mx - mn) / mx : 0; v[c] += mx / 255; n[c]++;
} }
return [...n].map((q, c)=>(q ? { s: s[c] / q, v: v[c] / q } : null));
}
export const colorVerdict = sat=>(sat < -COLOR.close ? 'greyer than the hero' : sat > COLOR.close ? 'louder than the hero' : 'colour close');
export function colorDelta(hero, draft, g = COLOR.grid){
const a = hsvCells(hero, [hero.w, hero.h], g), b = hsvCells(draft, [hero.w, hero.h], g), r3 = x=>Math.round(x * 1000) / 1000 || 0, ix = a.map((_, c)=>c).filter(c=>a[c] && b[c]);
const axis = q=>{ const d = ix.map(c=>[c, b[c][q] - a[c][q]]), w = d.reduce((m, x)=>(Math.abs(x[1]) > Math.abs(m[1]) ? x : m), [ix[0] ?? 0, 0]); return { mean: r3(d.reduce((t, x)=>t + x[1], 0) / (d.length || 1)), worst: r3(w[1]), worstCell: `r${Math.floor(w[0] / g) + 1}c${(w[0] % g) + 1}` }; };
const saturation = axis('s'); return { grid: `${g}x${g}`, cells: ix.length, saturation, brightness: axis('v'), verdict: colorVerdict(saturation.mean) };
}
export function colorLines(cd){
const f = x=>(x < 0 ? '-' : '+') + Math.abs(x).toFixed(3), l = n=>`  ${n}: mean delta ${f(cd[n].mean)}, worst cell ${cd[n].worstCell} ${f(cd[n].worst)}`;
return [`Colour, measured on a ${cd.grid} grid (draft minus hero; the draft letterboxed into the hero's shape, never stretched):`, l('saturation'), l('brightness'), `Colour verdict (measured): ${cd.verdict}`];
}
const ratioFar = (v, lim)=>v != null && (v > lim || v < 1 / lim);
const clamp01 = x=>Math.max(0, Math.min(1, x));
export const BAN = { near: 0.08 };
export const unbanned = (pal, banned)=>{ const k = (pal || []).filter(c=>!banned.some(b=>dist(c.lab, b) < BAN.near)); return k.length ? k : pal || []; };
export function drawnFrom(dp, allowed){ const s = dp.reduce((t, c)=>t + c.w, 0) || 1; return allowed.length ? dp.reduce((t, c)=>t + c.w * Math.min(...allowed.map(a=>dist(c.lab, a))), 0) / s * 100 : 0; }
export function compare(d, h, { draftType = null, heroType = null, pixel = null, floorRaised = false, wordmark = false, typeClass = null, artboard = false, allowed = null, banned = [], sizeAdvice = null } = {}){
const layout = Math.max(0, (ssim(d.lum, h.lum, 0.002) + ssim(d.edge, h.edge, 0.0005)) / 2, pixel == null ? 0 : (pixel - 50) / 50);
const hp = unbanned(h.palette, banned), from = artboard && allowed ? [...hp.map(c=>c.lab), ...allowed] : null, paletteDE_ = from ? drawnFrom(d.palette, from) : paletteDE(d.palette, hp);
const typeRatio_ = draftType && heroType ? draftType / heroType : null, typeSeen = typeRatio_ != null && (floorRaised || wordmark) && typeRatio_ < 1 ? 1 : typeRatio_, cls = typeClass?.ok;
const top = Math.max(d.photo, h.photo), imageryGap = Math.abs(d.photo - h.photo);
const densityRatio = (d.ink + 0.002) / (h.ink + 0.002);
const byRatio = (v, lim)=>clamp01(1 - Math.abs(Math.log(v)) / (2 * Math.log(lim)));
const scores = { layout: r2(clamp01(layout)), palette: r2(clamp01(1 - paletteDE_ / (2 * FAR.palette))), type: cls===false ? 0 : artboard || sizeAdvice ? (cls ? 1 : null) : typeSeen == null ? (cls ? 1 : null) : r2(byRatio(typeSeen, FAR.type)),
imagery: r2(clamp01(1 - imageryGap / (top >= 0.12 ? top : 0.24))), density: r2(byRatio(densityRatio, FAR.density)) };
const far = [layout < FAR.layout && 'layout', paletteDE_ > FAR.palette && 'palette', (cls===false || (!artboard && !sizeAdvice && ratioFar(typeSeen, FAR.type))) && 'type', imageryFar(d.photo, h.photo) && 'imagery', ratioFar(densityRatio, FAR.density) && 'density'].filter(Boolean);
return { scores, far, raw: { layout: r2(layout), pixel, paletteDE: r2(paletteDE_), ...(from ? { paletteFrom: 'hero and tokens' } : {}), ...(hp!==h.palette && hp.length < h.palette.length ? { bannedLeftOut: h.palette.length - hp.length } : {}), typeRatio: r2(typeRatio_), ...(typeSeen!==typeRatio_ ? { [floorRaised ? 'typeFloorRaised' : 'typeWordmark']: true } : {}), ...(typeClass ? { typeClass } : {}), ...(sizeAdvice ? { typeSizeAdvice: sizeAdvice } : {}), imageryDraft: r2(d.photo), imageryHero: r2(h.photo), densityRatio: r2(densityRatio) } };
}
export const NEAR = { structure: 70, pixel: 90, withStructure: 40, shift: 24 };
// structure at the best shift of the draft (up to NEAR.shift px, 4px steps: the edge reach covers between), so a moved copy is still one
export function shiftedStructure(a, b, regions, mask = null){ const ea = edgeMap(a), eb = edgeMap(b), on = regions.filter(r=>!r.skip); let best = null;
for(let dy = -NEAR.shift; dy <= NEAR.shift; dy += 4) for(let dx = -NEAR.shift; dx <= NEAR.shift; dx += 4){ const v = on.map(r=>structureMatch(ea, eb, r.x, r.y, r.w, r.h, mask, dx, dy)).filter(x=>x!=null); if(v.length) best = Math.max(best ?? 0, v.reduce((t, x)=>t + x, 0) / v.length); }
return best==null ? null : Math.round(best * 10) / 10; }
export const nearRegions = (a, b, mask = null)=>{ const r = markSkips(regionMatch(a, b, DIFF_TOL, mask), []); r.shifted = shiftedStructure(a, b, r, mask); return r; };
export function nearCopy(regions){ const pixel = scoredMatch(regions), m = meanStructure(regions), s = regions.shifted ?? null, structure = m==null && s==null ? null : Math.max(m ?? 0, s ?? 0); return { pixel, structure, near: regions.some(r=>!r.skip) && ((structure ?? 0) >= NEAR.structure || (pixel >= NEAR.pixel && (structure ?? 0) >= NEAR.withStructure)) }; }
export function faceClass(ff){ const s = String(ff || '').toLowerCase(), k = t=>(/mono|code/.test(t) ? 'mono' : /sans|grot|gothic|system-ui/.test(t) ? 'sans' : /serif|slab/.test(t) ? 'serif' : /script|hand|cursive/.test(t) ? 'script' : null); return k(s.split(',')[0]) ?? k((s.match(/\b(sans-serif|serif|monospace|cursive|system-ui)\b/g) || []).pop() || ''); }
const clsOf = d=>(/serif|slab/.test(d) ? 'serif' : /mono|script/.test(d) ? d.match(/mono|script/)[0] : 'sans');
export const heroFace = (tc, key = 'display')=>{ const d = tc && tc.from!=='default' ? tc[key] : null; return d ? { cls: clsOf(d), heavy: d==='heavy' } : null; };
export function typeClassOf(tc, dom){
const pairs = [], lead = dom?.display, fig = dom?.figureFace, hd = heroFace(tc), hf = heroFace(tc, 'figure');
if(fig && hf){ const c = faceClass(fig.family); if(c) pairs.push({ what: 'figure', hero: hf.cls, draft: c, weight: fig.weight, ok: c===hf.cls }); }
if(lead && hd && !/[\u0600-\u06FF]/.test(lead.text)){ const c = lead.outlined ? lead.face && (faceClass(lead.face) ?? clsOf(String(lead.face).toLowerCase())) : faceClass(lead.family); if(c) pairs.push({ what: lead.outlined ? 'outlined wordmark' : 'lead', hero: hd.cls, draft: c, weight: lead.weight, ...(hd.heavy ? { heavy: true } : {}), ok: c===hd.cls && (!hd.heavy || (lead.weight ?? 700) >= 700) }); }
if(!pairs.length) return null;
const bad = pairs.find(p=>!p.ok), p = bad ?? pairs.find(q=>q.what!=='figure') ?? pairs[0];
return { hero: p.hero, draft: p.draft, weight: p.weight ?? null, ...(p.heavy ? { heavy: true } : {}), ...(pairs.length > 1 || p.what!=='lead' ? { pairs: pairs.map(({ what, hero, draft, ok })=>`${what} ${draft} vs ${hero}${ok ? '' : ' (far)'}`) } : {}), ok: !bad };
}
export function floorRaise(dom, show, w){ if(!dom?.bodyPx) return false; const run = dom.running!==false, d = dom.bodyPx * show / w - (run ? (dom.ar ? 17 : 16) : 14); return d >= -0.5 && d < (run ? 2.5 : 4.5); }
export const numeralHero = (tokens, heroType)=>(heroType ?? 0) >= 12 || /\b(num|figure|digit)/i.test([tokens?.heroRef?.title, tokens?.heroRef?.craftSpec?.notes, tokens?.craft?.spec?.notes].filter(Boolean).join(' '));
export function axisLines(scores, far, raw, detail = {}){
const adv = detail.advisory ?? (detail.wild ? ['layout'] : []), f = a=>(far.includes(a) ? (adv.includes(a) ? 'WARN ' : 'FAR ') : 'ok  '), tc = raw.typeClass, cl = tc ? `class draft ${tc.draft} ${tc.weight ?? ''} vs hero ${tc.hero}${tc.heavy ? ' heavy' : ''}${tc.pairs ? ` (${tc.pairs.join(', ')})` : ''}` : '', dh = detail.hero || {}, dd = detail.draft || {}, sc = a=>String(scores[a]).padEnd(5);
return [
`${f('layout')}layout   ${sc('layout')} where light, dark and busy areas sit (similarity ${raw.layout}${raw.pixel != null ? `, pixel match ${raw.pixel}%` : ''}; far under ${FAR.layout})`,
`${f('palette')}palette  ${sc('palette')} dominant colours (dE ${raw.paletteDE}; far over ${FAR.palette})`,
raw.typeSizeAdvice && !detail.artboard ? `${scores.type == null ? 'ok  ' : f('type')}type     ${scores.type == null ? '-    ' : sc('type')} ${cl || 'class not measured (tokens with typeClass score it)'}; size ratio draft ${dd.typeRatio ?? '-'} vs hero ${dh.typeRatio ?? '-'}${raw.typeRatio != null ? ` (${raw.typeRatio}x)` : ''} is advice, never gated: ${raw.typeSizeAdvice}`
: scores.type == null && detail.artboard ? `ok  type     -     class not measured; size ratio draft ${dd.typeRatio ?? '-'} vs hero ${dh.typeRatio ?? '-'}${dd.figure ? `, the figure "${dd.figure}" not counted on either side` : ''}, said, never gated` : scores.type == null ? `ok  type     -     not measured: ${dh.typeRatio ? 'needs the page, not a screenshot' : 'pass --hero-type 56/16 or tokens with typeScale'}` : raw.typeRatio == null ? `${f('type')}type     ${sc('type')} ${cl}`
: detail.artboard ? `${f('type')}type     ${sc('type')} largest over body text px, draft ${dd.typeRatio} vs hero ${dh.typeRatio} (${dh.typeFrom || 'tokens'}): ${raw.typeFloorRaised || raw.typeWordmark ? `counted as 1x (${raw.typeFloorRaised ? 'the body was raised to the floor' : 'the title is a word'})` : `${raw.typeRatio}x`}${dd.figure ? `, the figure "${dd.figure}" not counted on either side` : ''}; the size ratio is said, never gated${tc ? `; ${cl}` : ''}`
: `${f('type')}type     ${sc('type')} largest over body text px (draft ${dd.typeRatio} vs hero ${dh.typeRatio}, ${raw.typeRatio}x; far past ${FAR.type}x${raw.typeFloorRaised ? '; the body was raised to the floor at display size, so a smaller ratio is not counted' : ''}${raw.typeWordmark ? '; the title is a word, never held to the hero numeral\'s ratio' : ''})${tc ? `; ${cl}` : ''}`,
`${f('imagery')}imagery  ${sc('imagery')} photo share of the ${detail.artboard ? 'artboard, flat vector and printed textures not counted' : 'first screen'} (draft ${raw.imageryDraft}${dd.imageryKind && dd.imageryKind!=='none' ? `, ${dd.imageryKind}` : ''} vs hero ${raw.imageryHero}; far when one has photos and the other under half as much)`,
`${f('density')}density  ${sc('density')} edges outside photos (draft ${dd.ink} vs hero ${dh.ink}, ${raw.densityRatio}x; far past ${FAR.density}x)`,
];
}

function DOM(o = {}){
const W = innerWidth, H = innerHeight, area = r=>Math.max(0, Math.min(r.right, W) - Math.max(r.left, 0)) * Math.max(0, Math.min(r.bottom, H) - Math.max(r.top, 0));
const S = 24, cells = new Uint8Array(S * S), pics = [], mark = r=>{ for(let j = 0; j < S; j++) for(let i = 0; i < S; i++){ const x = (i + 0.5) * W / S, y = (j + 0.5) * H / S; if(x >= r.left && x < r.right && y >= r.top && y < r.bottom) cells[j * S + i] = 1; } };
const seen = e=>{ let { left: l, top: t, right: r, bottom: d } = e.getBoundingClientRect(); for(let a = e.parentElement; a; a = a.parentElement){ const c = getComputedStyle(a); if(c.overflowX + c.overflowY==='visiblevisible') continue; const q = a.getBoundingClientRect(); l = Math.max(l, q.left); t = Math.max(t, q.top); r = Math.min(r, q.right); d = Math.min(d, q.bottom); } return { left: l, top: t, right: r, bottom: d }; }; // v26: clipped by its frames
for(const e of document.body.querySelectorAll('*')){
const cs = getComputedStyle(e); if(cs.visibility==='hidden' || +cs.opacity < 0.1) continue;
const pic = e.matches('img,video,canvas') || (e.matches('svg') && e.querySelector('image')) || /url\(/.test(cs.backgroundImage); if(!pic) continue;
const r = seen(e); if(area(r) > 64){ mark(r); if(pics.length < 40) pics.push([r.left, r.top, r.right, r.bottom].map(Math.round)); }
}
const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), els = new Map(), rg = document.createRange();
for(let n = tw.nextNode(); n; n = tw.nextNode()){ const t = n.nodeValue.trim(), el = n.parentElement; if(!t || !el || el.closest('script,style,noscript,[hidden],[inert],.sr-only,.visually-hidden')) continue; rg.selectNodeContents(n); const r = rg.getBoundingClientRect(); if(!area(r)) continue; const cs = getComputedStyle(el); let op = 1; for(let a = el; a; a = a.parentElement) op *= +getComputedStyle(a).opacity; if(cs.visibility==='hidden' || op < 0.1) continue; const p0 = els.get(el); els.set(el, { px: parseFloat(cs.fontSize), len: (p0?.len || 0) + t.length, t: (p0 ? p0.t + ' ' : '') + t, ff: cs.fontFamily, fw: +cs.fontWeight, label: cs.textTransform==='uppercase' || !!el.closest('h1,h2,h3,h4,h5,h6,button,label,[role=heading]'), fig: !!el.closest('[data-figure]') }); }
for(const [el, e] of els) e.el = el;
const NUM = /^[^\p{L}\d]{0,3}\d[\d.,:/]*\s*(%|[kKmMbBxX+]|bn|mn)?[^\p{L}\d]{0,2}$/u, T0 = [...els.values()], top = [...T0].sort((a, b)=>b.px - a.px)[0];
let fr = top?.el; while(fr && fr.parentElement && fr.parentElement!==document.body && fr.parentElement.textContent.trim().length <= 12) fr = fr.parentElement;
// v23: a figure or a must-keep as the largest text: its size is the product's
const FIGU = /^[^\p{L}\d]{0,3}\d[\d.,:/'"\u2019\u201d\u2032\u2033]*\s*(?:%|\p{L}{1,4}\.?)?(?:\s*\/\s*\p{L}{1,4})?[^\p{L}\d]{0,2}$/u, largeFigure = !!top && FIGU.test((fr?.textContent || top.t).replace(/\s+/g, ' ').trim()), largeKeep = !!top?.el?.closest('[data-must-keep],[data-figure]');
const figTop = o.ab && top && NUM.test((fr?.textContent || '').trim()) && !T0.some(e=>e.px===top.px && !fr.contains(e.el)) ? fr : null;
const figs = o.ab ? T0.filter(e=>e.fig || (figTop && figTop.contains(e.el))) : [], T = T0.filter(e=>!figs.includes(e)), byLen = new Map(); for(const e of T) byLen.set(e.px, (byLen.get(e.px) || 0) + e.len);
const body = [...byLen.entries()].filter(([px])=>px >= 12).sort((a, b)=>b[1] - a[1])[0]?.[0] ?? null, largest = T.reduce((m, e)=>Math.max(m, e.px), 0) || null;
const big = q=>q.reduce((m, e)=>(!m || e.px > m.px ? e : m), null), worded = T.filter(e=>/\p{L}{2}/u.test(e.t)), stat = big(T.filter(e=>NUM.test(e.t.trim()) && e.px >= (body ?? 16) * 1.6));
let lead = big(worded.length ? worded : T); const running = T.some(e=>!e.label && e.t.split(/\s+/).filter(w=>/[\p{L}\p{N}]/u.test(w)).length >= 6);
let outl = null; if(o.ab) for(const v of document.querySelectorAll('svg')){ if(v.parentElement?.closest('svg') || v.querySelector('text')) continue; const r = v.getBoundingClientRect(), cs = getComputedStyle(v); if(!area(r) || cs.visibility==='hidden' || +cs.opacity < 0.1) continue;
const lab = (v.getAttribute('aria-label') || v.querySelector('title')?.textContent || '').trim(), mk = v.closest('[data-brand],[data-wordmark],[data-face]'); if(!mk && !(/\p{L}{2}/u.test(lab) && (/logo|wordmark|lockup|logotype/i.test(lab) || r.width >= r.height * 2.5))) continue;
if(r.height > (lead?.px ?? 0) && (!outl || r.height > outl.px)) outl = { t: lab || 'wordmark', px: r.height, face: mk?.getAttribute('data-face') || null, fw: +(mk?.getAttribute('data-weight') || 0) || null, outlined: true }; }
if(outl) lead = outl;
const fg = figs.length ? big(figs) : stat;
return { largeFigure, largeKeep, ...(figs.length ? { figure: (figTop?.textContent || figs[0].t).trim().slice(0, 40) } : {}), ...(fg ? { figureFace: { family: fg.ff, weight: fg.fw } } : {}), running, display: lead ? { text: lead.t.slice(0, 40), family: lead.ff ?? null, weight: lead.fw, ...(lead.outlined ? { outlined: true, face: lead.face } : {}) } : null, ar: /^ar/i.test(document.documentElement.lang), imageShare: cells.reduce((s, v)=>s + v, 0) / (S * S), pics, view: W, bodyPx: body, largestPx: largest, typeRatio: body && largest ? largest / body : null, textPer100k: Math.round(T.length / (W * H) * 1e6) / 10 };
}
export const partWords = s=>String(s || '').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(w=>w.length > 1 && !/^(a|an|the|and|of|for|with|on|in|to|its|part|box|area|section|block)$/.test(w)).map(w=>(w.length > 5 && /(ing|ed)$/.test(w) ? w.replace(/(ing|ed)$/, '') : w.length > 3 && /[^s]s$/.test(w) ? w.slice(0, -1) : w));
// v23: a --refs part pairs by name: data-gb-part, data-part, then the words of a data-part, a convention, an aria-label or a caption
export function partMatch(part, names){ const pw = globalThis.__gbWords || partWords, want = pw(part); if(!want.length) return null; let best = null;
for(const n of names){ const have = new Set(pw(n.name)), hit = want.filter(w=>have.has(w)).length, score = hit / want.length; if(!hit || (score < 0.5 && hit < 2)) continue; if(!best || score > best.score || (score===best.score && (hit > best.hit || (hit===best.hit && n.rank > best.rank)))) best = { ...n, score, hit, of: want.length }; }
return best; }
function PART({ part, selector }){
if(selector) return document.querySelector(selector) ? { sel: selector, how: 'the selector' } : null;
const p = part.toLowerCase().trim(), slug = p.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), mark = (e, how)=>{ e.setAttribute('data-gb-part', slug); return { sel: `[data-gb-part="${slug}"]`, how }; };
for(const [a, q] of [['data-gb-part', `[data-gb-part="${slug}" i]`], ['data-gb-part', `[data-gb-part="${p}" i]`], ['data-part', `[data-part="${slug}" i]`], ['data-part', `[data-part="${p}" i]`], ['data-section', `[data-section="${slug}" i]`], ['data-section', `[data-section="${p}" i]`], ['id', `#${CSS.escape(slug)}`]]){ const e = document.querySelector(q); if(e) return mark(e, `${a}="${e.getAttribute(a)}"`); }
const land = { header: 'header,[role=banner]', nav: 'nav,[role=navigation]', footer: 'footer,[role=contentinfo]', main: 'main,[role=main]', sidebar: 'aside,[role=complementary]', aside: 'aside' }[slug];
if(land && document.querySelector(land)) return mark(document.querySelector(land), `the ${slug} landmark`);
const seen = e=>{ const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width >= 8 && r.height >= 8 && cs.visibility!=='hidden' && cs.display!=='none'; };
const block = e=>{ let b = e.parentElement; while(b && b!==document.body && b.getBoundingClientRect().height < 40) b = b.parentElement; return b && b!==document.body ? b : null; };
const words = window.__gbWords, match = window.__gbMatch, names = [];
for(const e of document.querySelectorAll('[data-gb-part],[data-part],[data-section]')) if(seen(e)) for(const a of ['data-gb-part', 'data-part', 'data-section']) if(e.hasAttribute(a)) names.push({ e, name: e.getAttribute(a), rank: 4, how: `${a}="${e.getAttribute(a)}"` });
for(const e of document.querySelectorAll('[aria-label]')) if(seen(e)) names.push({ e, name: e.getAttribute('aria-label'), rank: 3, how: `aria-label "${e.getAttribute('aria-label').slice(0, 40)}"` });
for(const [w, q] of [['emboss', '[data-emboss]'], ['foil', '[data-foil]'], ['wordmark', '[data-wordmark],[data-brand]'], ['logo', '[data-logo],[data-brand]'], ['lockup', '[data-brand]'], ['monogram', '[data-brand]'], ['brand', '[data-brand]'], ['mark', '[data-mark],[data-brand]'], ['favicon', '[data-favicon],[data-part="favicon"]']]){ const all = [...document.querySelectorAll(q)].filter(seen); if(!all.length) continue; let e = all[0]; while(e.parentElement && e.parentElement!==document.body && !all.every(x=>e.contains(x))) e = e.parentElement; names.push({ e, name: w, rank: 3.5, how: q.split(',').find(x=>all[0].matches(x)) + (all.length > 1 ? ` (the box holding all ${all.length})` : '') }); }
for(const e of document.querySelectorAll('figcaption,caption,legend,label,h2,h3,h4,h5,h6,p,span,b,strong,small,div,dt')){ const t = [...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.nodeValue).join(' ').replace(/\s+/g, ' ').trim(); if(!t || t.length > 48 || !seen(e) || e.closest('button,a[href]')) continue; const b = e.matches('figcaption,caption,legend') ? e.parentElement : block(e); if(b) names.push({ e: b, name: t, rank: 1, how: `the caption "${t}"` }); }
const best = match(p, names.map((n, i)=>({ i, name: n.name, rank: n.rank })));
if(best) return mark(names[best.i].e, `${names[best.i].how}, ${best.hit} of ${best.of} words`);
const boxes = [...document.querySelectorAll('section,article,header,footer,aside,nav,main,[role=region],[aria-label]')].filter(e=>e.getBoundingClientRect().height > 40);
const hit = boxes.find(e=>(e.querySelector('h1,h2,h3')?.textContent || '').toLowerCase().includes(p));
if(hit) return mark(hit, 'its heading');
if(slug==='hero'){ const e = boxes.find(b=>b.getBoundingClientRect().top < 120 && b.tagName!=='HEADER' && b.tagName!=='NAV'); return e ? mark(e, 'the first section') : { sel: 'viewport', how: 'the first screen' }; }
return null;
}
function COVERS({ sel }){
const root = sel ? document.querySelector(sel) : null, o = root ? root.getBoundingClientRect() : { left: 0, top: 0 }, out = [];
for(const [kind, q] of [['picture', 'img,picture,video,canvas,svg,[data-sample-image]'], ['floor-raised', '[data-floor-raised]']]) for(const e of (root || document.body).querySelectorAll(q)){
const cs = getComputedStyle(e), r = e.getBoundingClientRect(); if(cs.visibility==='hidden' || +cs.opacity < 0.1 || r.width < 1 || r.height < 1) continue;
out.push({ kind, x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height });
}
if(!sel) for(let tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n = tw.nextNode(), rg = document.createRange(); n; n = tw.nextNode()){
let b = n.parentElement; if(!n.nodeValue.trim() || !b || getComputedStyle(b).visibility==='hidden') continue;
while(b.parentElement && getComputedStyle(b).display==='inline') b = b.parentElement;
const bs = getComputedStyle(b), br = b.getBoundingClientRect(), rtl = bs.direction==='rtl'; rg.selectNodeContents(n);
for(const r of rg.getClientRects()) if(r.width >= 1){ const p = r.height * 0.15, x0 = rtl ? Math.min(r.left, br.left + parseFloat(bs.paddingLeft)) : r.left - 2 * p, x1 = rtl ? r.right + 2 * p : Math.max(r.right, br.right - parseFloat(bs.paddingRight)); out.push({ kind: 'text', x: x0, y: r.top - p, w: x1 - x0, h: r.height + 2 * p }); }
}
return out;
}
function TIME(){
const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), rg = document.createRange();
for(let n = tw.nextNode(); n; n = tw.nextNode()){ if(!/(^|\D)([01]?\d|2[0-3])[:.][0-5]\d(\D|$)/.test(n.nodeValue)) continue; rg.selectNodeContents(n); const r = rg.getBoundingClientRect(); if(r.width >= 1 && r.top < 48 && r.bottom > 0) return true; }
return false;
}
function BOX(sel){ const e = document.querySelector(sel), r = e?.getBoundingClientRect(); return r && r.width >= 1 && r.height >= 1 ? { w: Math.round(r.width), h: Math.round(r.height) } : null; }
function ARTS({ min }){
const name = e=>{ const p = []; for(let a = e; a && a!==document.body && p.length < 3; a = a.parentElement){ const c = (a.getAttribute('class') || '').trim(); p.unshift(a.localName + (a.id ? '#' + a.id : '') + (c ? '.' + c.split(/\s+/)[0] : '')); if(a.id) break; } return p.join(' > '); };
const out = [];
for(const e of document.body.querySelectorAll('*')){
if(e.closest('svg') && e.localName!=='svg') continue; const cs = getComputedStyle(e);
const art = e.matches('img,canvas,video') || (e.localName==='svg' && !!e.querySelector('path,circle,rect,ellipse,polygon,polyline,line,image,use')) || /url\(/.test(cs.backgroundImage); if(!art) continue;
const r = e.getBoundingClientRect(); let op = 1; for(let a = e; a && a!==document.documentElement; a = a.parentElement) op *= +getComputedStyle(a).opacity;
if(r.width < min || r.height < min || cs.visibility==='hidden' || op < 0.1) continue;
out.push({ e, sel: name(e), w: Math.round(r.width), h: Math.round(r.height), pic: e.localName!=='svg', vis: Math.max(0, Math.min(r.right, innerWidth) - Math.max(r.left, 0)) * Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) / (innerWidth * innerHeight) });
}
return out.sort((a, b)=>b.w * b.h - a.w * a.h).slice(0, 24).map((a, i)=>{ a.e.setAttribute('data-gb-art', String(i)); return { i, sel: a.sel, w: a.w, h: a.h, pic: a.pic, vis: a.vis }; });
}
async function DECODE({ src, max }){
const img = new Image(); img.src = src; await img.decode(); const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
const w = Math.max(1, Math.round(img.naturalWidth * k)), h = Math.max(1, Math.round(img.naturalHeight * k)), c = Object.assign(document.createElement('canvas'), { width: w, height: h }), x = c.getContext('2d', { willReadFrequently: true });
x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data; let s = ''; for(let i = 0; i < d.length; i += 0x8000) s += String.fromCharCode.apply(null, d.subarray(i, i + 0x8000));
return { w, h, b64: btoa(s), nw: img.naturalWidth, nh: img.naturalHeight };
}
async function SHEET({ rows, foot }){
const load = async r=>{ if(!r.src) return null; const i = new Image(); i.src = r.src; await i.decode(); if(r.crop){ const c = Object.assign(document.createElement('canvas'), { width: r.crop.w, height: r.crop.h }); c.getContext('2d').drawImage(i, -r.crop.x, -r.crop.y); return c; } return i; };
const pad = 24, gap = 24, lab = 30, out = [];
const dims = i=>(i ? [i.naturalWidth || i.width, i.naturalHeight || i.height] : null);
for(const row of rows){
const a = await load(row.a), b = await load(row.b), da = dims(a), db = dims(b), ar = d=>(d ? d[0] / d[1] : 0.6);
let H = Math.min(row.h, Math.max(200, da?.[1] ?? row.h)); H = Math.max(120, Math.min(H, Math.floor((1800 - gap) / (ar(da) + ar(db)))));
out.push({ ...row, h: H, a, b, wa: Math.round(ar(da) * H), wb: Math.round(ar(db) * H) });
}
const m = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d'); m.font = '600 18px system-ui,sans-serif';
const W = Math.max(...out.map(r=>r.wa + gap + Math.max(r.wb, m.measureText(r.labelB).width)), ...foot.map(l=>l.length * 9.6)) + pad * 2, Ht = out.reduce((s, r)=>s + r.h + lab + gap, pad) + foot.length * 24 + pad;
const c = Object.assign(document.createElement('canvas'), { width: W, height: Ht }), x = c.getContext('2d'); x.fillStyle = '#d9dadc'; x.fillRect(0, 0, W, Ht); x.font = '600 18px system-ui,sans-serif'; x.fillStyle = '#1b1b1b';
let y = pad;
for(const r of out){ x.fillText(r.labelA, pad, y + 20); x.fillText(r.labelB, pad + r.wa + gap, y + 20); y += lab;
if(r.a) x.drawImage(r.a, pad, y, r.wa, r.h); else { x.strokeRect(pad, y, r.wa, r.h); x.fillText(r.missing || 'not found', pad + 12, y + 30); }
if(r.b) x.drawImage(r.b, pad + r.wa + gap, y, r.wb, r.h); y += r.h + gap; }
x.font = '500 16px ui-monospace,monospace'; for(const l of foot){ x.fillText(l, pad, y + 16); y += 24; }
return c.toDataURL('image/jpeg', 0.85).split(',')[1];
}
async function DIFFSHEET({ panels, labels, foot }){
const pad = 24, gap = 24, lab = 30, W = panels.reduce((s, p)=>s + p.w, 0) + gap * (panels.length - 1) + pad * 2, H = Math.max(...panels.map(p=>p.h)) + lab + pad * 2 + 24;
const c = Object.assign(document.createElement('canvas'), { width: W, height: H }), x = c.getContext('2d'); x.fillStyle = '#d9dadc'; x.fillRect(0, 0, W, H); x.fillStyle = '#1b1b1b'; x.font = '600 18px system-ui,sans-serif';
let left = pad;
for(let i = 0; i < panels.length; i++){
const p = panels[i], raw = atob(p.b64), d = new Uint8ClampedArray(raw.length); for(let k = 0; k < raw.length; k++) d[k] = raw.charCodeAt(k);
x.fillText(labels[i], left, pad + 20); x.putImageData(new ImageData(d, p.w, p.h), left, pad + lab); left += p.w + gap;
}
x.font = '500 16px ui-monospace,monospace'; x.fillText(foot, pad, H - pad + 4);
return c.toDataURL('image/jpeg', 0.85).split(',')[1];
}

async function CROPPNG({ src, box }){
const img = new Image(); img.src = src; await img.decode(); const b = box || { x: 0, y: 0, w: img.naturalWidth, h: img.naturalHeight };
const c = Object.assign(document.createElement('canvas'), { width: b.w, height: b.h }); c.getContext('2d').drawImage(img, -b.x, -b.y);
return c.toDataURL('image/png').split(',')[1];
}
async function REGIONSHEET({ rows }){
const pad = 24, gap = 24, lab = 30, toCanvas = p=>{ const raw = atob(p.b64), d = new Uint8ClampedArray(raw.length); for(let k = 0; k < raw.length; k++) d[k] = raw.charCodeAt(k); const c = Object.assign(document.createElement('canvas'), { width: p.w, height: p.h }); c.getContext('2d').putImageData(new ImageData(d, p.w, p.h), 0, 0); return c; };
const R = rows.map(r=>{ const z = Math.max(1, Math.min(3, 820 / r.a.w, 640 / r.a.h)); return { ...r, z, W: Math.round(r.a.w * z), H: Math.round(r.a.h * z) }; });
const W = Math.max(...R.map(r=>r.W * 2 + gap)) + pad * 2, H = R.reduce((s, r)=>s + r.H + lab + gap, pad) + pad;
const c = Object.assign(document.createElement('canvas'), { width: W, height: H }), x = c.getContext('2d'); x.fillStyle = '#d9dadc'; x.fillRect(0, 0, W, H); x.imageSmoothingEnabled = false;
let y = pad;
for(const r of R){ x.fillStyle = '#1b1b1b'; x.font = '600 18px system-ui,sans-serif'; x.fillText(r.label, pad, y + 20); y += lab; x.drawImage(toCanvas(r.a), pad, y, r.W, r.H); x.drawImage(toCanvas(r.b), pad + r.W + gap, y, r.W, r.H); y += r.H + gap; }
return c.toDataURL('image/jpeg', 0.88).split(',')[1];
}

const MIME = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', avif: 'image/avif', svg: 'image/svg+xml' };
export async function imageData(src){
if(/^https?:/i.test(src)){
const r = await fetch(src, { signal: AbortSignal.timeout(20000), headers: { accept: 'image/*' } }); if(!r.ok) throw new Error(`HTTP ${r.status} for ${src}${r.status===401 || r.status===403 ? ': the host refuses scripts; never work around it, judge it by eye' : ''}`);
const b = Buffer.from(await r.arrayBuffer()); if(b.length > 20 << 20) throw new Error(`over 20 MB: ${src}`);
const ct = (r.headers.get('content-type') || '').split(';')[0].trim(), ext = new URL(src).pathname.split('.').pop().toLowerCase();
return `data:${/^image\//.test(ct) ? ct : MIME[ext] || 'image/jpeg'};base64,${b.toString('base64')}`;
}
const p = /^file:/i.test(src) ? fileURLToPath(src) : resolve(src), ext = p.split('.').pop().toLowerCase();
return `data:${MIME[ext] || 'image/png'};base64,${readFileSync(p).toString('base64')}`;
}
export function parseRefs(v){
if(!v) return [];
if(/\.json$/i.test(v) && existsSync(v)) return JSON.parse(readFileSync(v, 'utf8')).map(r=>({ part: String(r.part), selector: r.selector || null, url: String(r.url) }));
return v.split(/,(?=\s*[^,=/:|]+=\s*(?:sel:|https?:|file:|[.~/]|[\w-]+\.(?:jpe?g|png|webp|avif|gif)))/i).map(s=>s.trim()).filter(Boolean).map(s=>{
const i = s.indexOf('='), part = s.slice(0, i).trim(), rest = s.slice(i + 1).trim(), m = /^sel:(.*)\|([^|]+)$/.exec(rest);
return m ? { part, selector: m[1].trim(), url: m[2].trim() } : { part, selector: null, url: rest };
});
}
export function typeRatio(v, dropTop = false){
let n = String(v ?? '').match(/\d+(?:\.\d+)?/g)?.map(Number).filter(x=>x > 0) ?? [];
if(dropTop && n.length >= 3){ const m = Math.max(...n); n = n.filter((x, i)=>x!==m || n.indexOf(m)!==i); }
if(n.length===1) return n[0] >= 1 && n[0] <= 12 ? n[0] : null;
const body = n.filter(x=>x >= 12).sort((a, b)=>Math.abs(a - 16) - Math.abs(b - 16))[0];
return n.length && body ? Math.max(...n) / body : null;
}
const sizeOf = s=>{ const m = /^(\d{3,4})x(\d{3,4})$/.exec(String(s).trim()); return m ? [+m[1], +m[2]] : null; };

async function main(){
// v23: --viewports 1440x900,390x844 runs each size in turn (its own --out <out>/<size>) and reports per size
const vi = process.argv.indexOf('--viewports'); if(vi > 1){ const list = String(process.argv[vi + 1] || '').split(',').map(v=>v.trim()).filter(Boolean), rest = process.argv.slice(2).filter((_, i)=>i!==vi - 2 && i!==vi - 1), oi = rest.indexOf('--out'), base = resolve(oi < 0 ? outDefault('fidelity') : rest.splice(oi, 2)[1]);
if(!list.length || list.some(v=>!sizeOf(v))){ console.error('--viewports takes sizes like 1440x900,390x844'); process.exit(2); } let code = 0;
for(const v of list){ console.log(`== ${v}`); const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url), ...rest.filter((x, i, a)=>x!=='--viewport' && a[i - 1]!=='--viewport'), '--viewport', v, '--out', join(base, v)], { stdio: 'inherit' }); code ||= r.status ?? 1; } process.exit(code); }
const args = process.argv.slice(2), opt = n=>{ const i = args.indexOf('--' + n); return i < 0 ? null : args.splice(i, 2)[1]; }, flag = n=>{ const i = args.indexOf('--' + n); return i < 0 ? false : (args.splice(i, 1), true); };
const heroArg = opt('hero'), heroTypeArg = opt('hero-type'), refsArg = opt('refs'), vpArg = opt('viewport'), tp = opt('tokens'), heroCropArg = opt('hero-crop'), draftImage = opt('draft-image'), asJson = flag('json'), diff = flag('diff'), color = flag('color'), noTrim = flag('no-trim'), abArg = opt('artboard'), dwArg = opt('display-width'), wild = flag('wild'), kindArg = opt('kind'), sheetArg = flag('sheet'), keepLarge = flag('keep-large');
const part = opt('part'), refArg = opt('ref'), refCropArg = opt('ref-crop'), rsArg = opt('ref-size'), selArg = opt('sel'), hero = part ? refArg : heroArg, cropArg = part ? refCropArg : heroCropArg ?? refCropArg;
const slug = v=>String(v).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'part', cf = part || !heroCropArg && refCropArg ? '--ref-crop' : '--hero-crop';
const out = join(resolve(opt('out') || outDefault('fidelity')), part ? `part-${slug(part)}` : ''), target = args[0];
const usage = why=>{ if(why) console.error(why); console.error('usage: node gb-fidelity.mjs <draft.html|url> --hero <image> [--diff] [--refs "part=url,part=sel:<css>|url"] [--tokens t.json] [--hero-type 56/16] [--hero-crop|--ref-crop x,y,w,h|none [--ref-size WxH]] [--artboard WxH [--display-width 368] [--kind logo] [--sheet]] [--wild] [--keep-large] [--kind landing]\n   or: node gb-fidelity.mjs <draft.html|url> --diff --part <name> --ref <image> [--ref-crop x,y,w,h] --sel "<css>"\n   or: --draft-image <png> in place of the page; all take [--viewport 390x844] [--no-trim] [--out dir] [--json]; the hero check and --diff take [--color]'); process.exit(2); };
if(!hero || (!target && !draftImage) || [heroArg, heroTypeArg, refsArg, vpArg, tp, heroCropArg, draftImage, part, refArg, refCropArg, rsArg, selArg, abArg, dwArg].some(v=>v===undefined || /^--/.test(v ?? ''))) usage();
if((dwArg != null && (!abArg || !(+dwArg >= 100 && +dwArg <= 4000))) || (abArg && part != null)) usage('--display-width takes the px the artboard is shown at (368), with --artboard; --artboard never takes --part');
const ab = sizeOf(abArg), abShow = ab ? (dwArg != null ? +dwArg : ab[0]===1080 ? 368 : ab[0]) : null;
if(part != null && color) usage('--color compares the whole first screen with the hero; leave out --part');
if(part != null && (!diff || !refArg || !selArg || !target || draftImage)) usage('--part needs --diff, --ref <image>, --sel "<css>" and the draft page');
for(const [n, v] of [['viewport', vpArg], ['ref-size', rsArg], ['artboard', abArg]]) if(v && !sizeOf(v)) usage(`--${n} takes WIDTHxHEIGHT, for example 390x844 (got "${v}")`);
const tokens = tp ? JSON.parse(readFileSync(tp, 'utf8')) : (()=>{ try { return target && !/^https?:/.test(target) ? JSON.parse(readFileSync(join(dirname(target.startsWith('file:') ? fileURLToPath(target.split('?')[0]) : resolve(target.split('?')[0])), 'tokens.json'), 'utf8')) : null; } catch { return null; } })();
const refs = parseRefs(refsArg), t0 = Date.now();
const cannot = e=>{ console.error(`This machine cannot render: ${String(e?.message || e).split('\n')[0]}`); process.exit(3); };
let pw; try { pw = playwright(); } catch(e){ cannot(e); }
const browser = guard(await pw.chromium.launch().catch(cannot)), blank = await browser.newPage();
const decode = async (src, max = 1600)=>{ const r = await blank.evaluate(DECODE, { src, max }); return { w: r.w, h: r.h, d: new Uint8ClampedArray(Buffer.from(r.b64, 'base64')), nw: r.nw, nh: r.nh }; };
let heroSrc; try { heroSrc = await imageData(hero); } catch(e){ await browser.close(); console.log(`${part ? `Part ${part}: FAIL ref-unreadable` : 'FAIL hero-unreadable'}: ${String(e.message || e).split('\n')[0]}`); process.exit(0); }
let heroImg = await decode(heroSrc, 16000), heroCrop = null, cropWhy = 'whole image';
const sb = ab && !cropArg ? [tokens?.heroRef?.screen, (()=>{ try { return JSON.parse(readFileSync(hero.replace(/\.\w+$/, '.json'), 'utf8')).screen; } catch {} })()].find(q=>q?.imageW) : null;
if(cropArg && cropArg!=='none'){ const n = cropArg.split(',').map(Number); if(n.length!==4 || n.some(v=>!(v >= 0))) usage(`${cf} takes x,y,w,h in the image px (or fractions of it), or none`); const rs = sizeOf(rsArg) || [heroImg.nw, heroImg.nh], k = n.every(v=>v <= 1) ? [heroImg.w, heroImg.h] : [heroImg.w / rs[0], heroImg.h / rs[1]]; heroCrop = { x: n[0] * k[0], y: n[1] * k[1], w: n[2] * k[0], h: n[3] * k[1] }; cropWhy = cf; }
else if(cropArg!=='none' && !ab){ const s = findScreen(heroImg.w > 1600 ? resize(heroImg, 1600, Math.round(heroImg.h * 1600 / heroImg.w)) : heroImg); if(s){ const k = heroImg.w > 1600 ? heroImg.w / 1600 : 1; heroCrop = { x: s.x * k, y: s.y * k, w: s.w * k, h: s.h * k }; cropWhy = `device screen found (pass ${cf} none to keep the whole image)`; } }
else if(sb){ const k = [heroImg.w / sb.imageW, heroImg.h / sb.imageH]; heroCrop = { x: sb.x * k[0], y: sb.y * k[1], w: sb.w * k[0], h: sb.h * k[1] }; cropWhy = cf; }
const heroNat = heroImg.nw / heroImg.w;
let trimmed = noTrim ? 'off (--no-trim)' : sb ? `the hero's screen box ${[sb.x, sb.y, sb.w, sb.h]}` : cropWhy===cf ? `the ${cf} box` : cropWhy.startsWith('device') ? 'device bezel (cut to the screen)' : cropArg==='none' ? `nothing (${cf} none)` : 'nothing (no credit bar or backdrop found)', trim = [];
if(!noTrim && !heroCrop && cropArg!=='none'){ const t = trimChrome(heroImg, heroNat); if(t.box){ heroCrop = t.box; trim = t.cut; trimmed = t.cut.join('; '); cropWhy = `trimmed ${trimmed}`; } }
const shown = !noTrim && !heroCrop && cropArg!=='none' ? presentationHint(heroImg, heroNat) : null;
const presLine = shown ? `presentation: the ${part ? 'ref' : 'hero'} looks like a page or phone shown over a backdrop (${shown}) and the trim cut nothing, so the backdrop is scored as the page. Run again with ${cf} x,y,w,h --ref-size <imageW>x<imageH> from the reference's screen box (search_references or get_snapshot: screen { x, y, w, h, imageW, imageH }); only what is inside it is the hero.` : null;
if(heroCrop) heroImg = crop(heroImg, heroCrop.x, heroCrop.y, heroCrop.w, heroCrop.h);
mkdirSync(out, { recursive: true }); const natBox = heroCrop ? Object.fromEntries(Object.entries(heroCrop).map(([q, v])=>[q, Math.round(v * heroNat)])) : null, trimmedFile = join(out, part ? 'ref-trimmed.png' : 'hero-trimmed.png');
writeFileSync(trimmedFile, Buffer.from(await blank.evaluate(CROPPNG, { src: heroSrc, box: natBox }), 'base64'));
const cursors = noTrim ? [] : findCursors(heroImg.w > 1600 ? resize(heroImg, 1600, Math.round(heroImg.h * 1600 / heroImg.w)) : heroImg).map(c=>{ const q = (heroImg.w > 1600 ? heroImg.w / 1600 : 1) * heroNat; return { x: Math.round(c.x * q), y: Math.round(c.y * q), w: Math.round(c.w * q), h: Math.round(c.h * q) }; });
const trimLine = `trimmed: ${trimmed}${cursors.map(c=>`; cursor at ${c.x},${c.y} (leave it out)`).join('')}. Look at ${trimmedFile} (${natBox ? `${natBox.w}x${natBox.h}` : `${heroImg.nw}x${heroImg.nh}`} px; local only, never upload it).`;
const ar = heroImg.w / heroImg.h, natW = heroImg.w * heroNat, landing = kindArg==='landing' || tokens?.landing===true, phone = cropWhy.startsWith('device') || (!landing && ar < 0.6 && !(natW >= 1000 && (ar < 0.42 || ar > 0.5))); // v25: a landing page at 1440
const tvs = (Array.isArray(tokens?.viewports) ? tokens.viewports : [tokens?.viewports]).flatMap(x=>String(x || '').split(',')).map(sizeOf).filter(Boolean).sort((a, b)=>a[0] - b[0]);
const vp = ab ? ab : vpArg ? sizeOf(vpArg) : tvs.length ? (phone ? tvs[0] : tvs[tvs.length - 1]) : phone ? [390, 844] : [1440, 900];
const shaped = ab && cropWhy!==cf && Math.abs(Math.log(heroImg.w / heroImg.h * ab[1] / ab[0])) > 0.22, sheet = shaped && (sheetArg || tokens?.heroRef?.sheet===true || panels(heroImg)), single = shaped && !sheet;
const abLine = ab ? `artboard: the whole ${ab[0]}x${ab[1]} artboard (shown ${abShow}px wide) against the whole hero${cropWhy===cf ? ` cut to the ${cf} box` : ''}${single ? ', one hero of another shape: compared on the content box it fills (contain, no bars)' : ', letterboxed'}, never stretched or cut.${sheet ? ' sheet: the hero is not the artboard\'s shape; for one slide or post of it pass --hero-crop x,y,w,h --ref-size <imageW>x<imageH>.' : ''}` : null;
if(diff){
const [vw, vh] = vp, P = part ? `Part ${part}: ` : '';
let dpr = Math.max(1, Math.min(3, Math.round(heroImg.w / vw))), shotSrc, covers = [], hasTime = null, box = null;
const open = async d=>{
const dp = await browser.newPage({ viewport: { width: vw, height: vh }, deviceScaleFactor: d }), [fp, q] = target.split('?'), u = new URL(/^https?:|^file:/.test(target) ? target : pathToFileURL(resolve(fp)).href + (q ? '?' + q : '')); u.searchParams.set('shot', '1');
try { await dp.goto(u.href, { waitUntil: 'load', timeout: 30000 }); await dp.waitForLoadState('networkidle', { timeout: 5000 }).catch(()=>{}); } catch(e){ await browser.close(); console.log(`${P}FAIL draft-unreadable: ${String(e.message || e).split('\n')[0]}`); process.exit(0); }
await settle(dp, 300); return dp;
};
if(draftImage) shotSrc = await imageData(draftImage);
else if(part){
let dp = await open(1); box = await dp.evaluate(BOX, selArg).catch(()=>null);
if(!box){ await browser.close(); writeFileSync(join(out, 'diff.json'), JSON.stringify({ v: 1, tool: 'gb-fidelity', mode: 'part', part, sel: selArg, ref: hero, done: false, error: 'no element matches the selector' }, null, 1)); console.log(`${P}FAIL part-missing: no element matches "${selArg}" at ${vw}x${vh}; mark the part's box and pass its selector with --sel`); return; }
dpr = Math.max(1, Math.min(3, Math.round(heroImg.w / box.w))); if(dpr!==1){ await dp.close(); dp = await open(dpr); }
const loc = dp.locator(selArg).first(); await loc.scrollIntoViewIfNeeded().catch(()=>{});
covers = await dp.evaluate(COVERS, { sel: selArg }); shotSrc = 'data:image/png;base64,' + (await loc.screenshot({ type: 'png', timeout: 10000 })).toString('base64');
} else {
const dp = await open(dpr); covers = await dp.evaluate(COVERS, { sel: null }); hasTime = await dp.evaluate(TIME);
shotSrc = 'data:image/png;base64,' + (await dp.screenshot({ type: 'png' })).toString('base64');
}
let dImg = await decode(shotSrc, 16000), H, band = 0, padMask = null;
if(ab){ const z = Math.min(dpr, 1200 / Math.max(vw, vh)), L = letterbox(heroImg, Math.round(vw * z), Math.round(vh * z)); heroImg = L.img; if(L.padded) padMask = L.pad; }
const cw = part ? box.w : vw, W = Math.min(part ? dImg.w : vw * dpr, heroImg.w), f = W / cw, hs = Math.round(cw * dpr / heroImg.w * 100) / 100, sz = im=>(im.w===W ? im : resize(im, W, Math.max(1, Math.round(im.h * W / im.w))));
let hImg = sz(heroImg); dImg = sz(dImg);
const fit = (im, h)=>{ if(im.h > h) return crop(im, 0, 0, im.w, h); if(im.h===h) return im; const d = new Uint8ClampedArray(im.w * h * 4); d.set(im.d); for(let i = im.d.length; i < d.length; i += 4) d.set([255, 0, 255, 255], i); return { w: im.w, h, d }; };
if(part){ if(dImg.h > hImg.h){ band = dImg.h - hImg.h; dImg = crop(dImg, 0, 0, W, hImg.h); } H = Math.min(4000, Math.max(dImg.h, hImg.h)); hImg = fit(hImg, H); dImg = fit(dImg, H); }
else { H = Math.min(Math.round(vh * f), hImg.h); hImg = crop(hImg, 0, 0, W, H); dImg = dImg.h >= H ? crop(dImg, 0, 0, W, H) : resize(dImg, W, H); }
const rects = covers.map(c=>({ kind: c.kind, x: c.x * f, y: c.y * f, w: c.w * f, h: c.h * f })), mask = new Uint8Array(W * H);
for(const b of rects) for(let y = Math.max(0, Math.round(b.y)); y < Math.min(H, Math.round(b.y + b.h)); y++) mask.fill(1, y * W + Math.max(0, Math.round(b.x)), y * W + Math.min(W, Math.round(b.x + b.w)));
if(padMask) for(let i = 0; i < mask.length; i++) mask[i] |= padMask[i];
const cssPerHeroPx = Math.round(cw / heroImg.w * 1000) / 1000, regions = markSkips(regionMatch(hImg, dImg, DIFF_TOL, mask, !!part), rects); if(!part) regions.shifted = shiftedStructure(hImg, dImg, regions, mask); const match = scoredMatch(regions.map(({ skip, ...r })=>r)), { panel } = pixelDiff(hImg, dImg);
const skipped = regions.filter(r=>r.skip), pixel = scoredMatch(regions), done = P + (part ? doneLine(pixel, regions, true) : nearLine(regions)), k = Math.min(1, 2400 / H, 800 / W), small = im=>(k < 1 ? resize(im, Math.max(1, Math.round(W * k)), Math.max(1, Math.round(H * k))) : im);
const jf = join(out, 'diff.json'), shot = createHash('sha1').update(shotSrc).digest('hex').slice(0, 16); let prev = null; try { prev = JSON.parse(readFileSync(jf, 'utf8')); if((prev.ref ?? prev.hero)!==hero || prev.sel!==(part ? selArg : undefined) || prev.pixel == null) prev = null; } catch {}
const warns = !part && vw <= 500 && hasTime===false && statusBarRow(hImg, f) ? [NO_BAR] : [];
if(prev && (prev.last?.shot ?? prev.shot)===shot) warns.push(`WARN same-render: the draft rendered as in the last run; is the edit saved in ${target} (not a copy or a cached file) and inside the compared box?`);
const b64 = im=>Buffer.from(im.d.buffer, im.d.byteOffset, im.d.byteLength).toString('base64'), panels = [hImg, dImg, panel].map(small).map(im=>({ w: im.w, h: im.h, b64: b64(im) }));
const foot = `pixel match ${match}%, ${W}x${H} px, the ${part ? 'ref' : 'hero'} x${hs}, ${cropWhy}`;
const file = join(out, 'diff.jpg'), at = `${vw}x${vh}${dpr!==1 ? ` at ${dpr}x` : ''}`;
writeFileSync(file, Buffer.from(await blank.evaluate(DIFFSHEET, { panels, labels: [part ? `ref: ${part}` : 'hero', `draft ${part ? `${selArg} ` : ''}${at}`, 'difference x4 over both at 50%'], foot }), 'base64'));
const worst = regions.filter(r=>!r.skip).sort((p, q)=>regionScore(p) - regionScore(q)).slice(0, 3), rfile = join(out, 'regions.jpg');
const rows = worst.map(r=>({ label: `${r.name}: ${r.match}% pixels, structure ${r.structure ?? '-'}   ${part ? 'ref' : 'hero'} | draft`, a: crop(hImg, r.x, r.y, r.w, r.h), b: crop(dImg, r.x, r.y, r.w, r.h) })).map(r=>({ ...r, a: { w: r.a.w, h: r.a.h, b64: b64(r.a) }, b: { w: r.b.w, h: r.b.h, b64: b64(r.b) } }));
if(rows.length) writeFileSync(rfile, Buffer.from(await blank.evaluate(REGIONSHEET, { rows }), 'base64'));
await browser.close();
const cd = color ? colorDelta(hImg, dImg) : null;
const now = { pixel, structure: meanStructure(regions), structureMin: minStructure(regions), done: part ? done.startsWith(P + 'Done') : !done.startsWith('FAIL'), ...(part ? {} : { nearCopy: done.startsWith('FAIL') }), shot }, runs = (prev?.runs || 0) + 1;
const rec = { v: 1, tool: 'gb-fidelity', mode: part ? 'part' : 'diff', ...(part ? { part, sel: selArg, ref: hero, box, noRefBand: Math.round(band / f) } : { hero }), ...now, run: runs, size: [W, H], viewport: `${vw}x${vh}`, dpr, heroScale: hs, cssPerHeroPx, tolerance: DIFF_TOL, weights: DIFF, pixelMatch: match, regions, notScored: skipped.map(r=>({ name: r.name, kind: r.skip })), limits: { ...DONE, maxNotScored: MAX_SKIP, near: NEAR }, trimmed: trim, presentation: shown, cursors, warns: warns.map(w=>w.split(':')[0].slice(5)), crop: heroCrop ? Object.fromEntries(Object.entries(heroCrop).map(([q, v])=>[q, Math.round(v)])) : null, ...(cd ? { colorDelta: cd } : {}), ...(ab ? { artboard: { size: `${vw}x${vh}`, displayWidth: abShow, sheet: !!sheet, letterboxed: !!padMask } } : {}), ms: Date.now() - t0 };
const best = part && prev && (prev.done!==now.done ? prev.done : prev.structure > now.structure) ? prev : rec;
writeFileSync(jf, JSON.stringify({ ...best, runs, last: { run: runs, ...now } }, null, 1));
console.log(trimLine);
if(presLine && !sheet) console.log(presLine);
if(abLine) console.log(abLine);
if(part) console.log(`${P}the ${heroImg.w}x${heroImg.h} px ref at the width of ${selArg} (${box.w}x${box.h} CSS px) is ${Math.round(heroImg.h * cw / heroImg.w)} CSS px tall; 1 ref px is ${cssPerHeroPx} CSS px.${band ? ` no-ref band: ${Math.round(band / f)}px at the bottom (not scored)` : ''}`);
else if(!ab) console.log(`Hero scale: the ${heroImg.w}x${heroImg.h} px hero is shown ${hs}x, at the ${vw} px viewport width${dpr!==1 ? ` (${dpr}x pixels)` : ''}: 1 hero px is ${cssPerHeroPx} CSS px. Build at ${vw}x${vh}.`);
console.log(`Pixel match: ${pixel}%${skipped.length ? ` over scored regions (${match}% all)` : ''}`);
console.log('Regions, pixel match % / structure % (edges where the hero has them; - when flat in both):');
for(let r = 0; r < 3; r++) console.log('  ' + regions.slice(r * 3, r * 3 + 3).map(x=>(x.skip ? `${x.name} ${x.skip}, not scored` : `${x.name} ${x.match}% / ${x.structure ?? '-'}`).padEnd(25)).join(' ').trimEnd());
console.log(`The draft's ${part ? `${selArg} box (${box.w}x${box.h} CSS px)` : ab ? 'whole artboard' : 'first screen'} at ${at} against the ${part ? `ref for ${part}` : 'hero'} (${cropWhy}); a pixel matches when every channel is within ${DIFF_TOL} (${DIFF.dark} on dark), edge pixels count ${DIFF.edge}x. Look at ${file}${rows.length ? ` and ${rfile} (the ${rows.length} worst regions)` : ''}, local only: never upload them.`);
if(cd) for(const l of colorLines(cd)) console.log(l);
for(const w of warns) console.log(w);
console.log(done);
if(part) console.log(`${P}best run ${best.run} kept: pixel ${best.pixel}, structure ${best.structure} (the mean of the scored regions, lowest ${best.structureMin}), done ${best.done}; send these from ${jf} as fidelity.parts${best!==rec ? `. This run ${runs} scored ${pixel}%: go back to run ${best.run}'s code` : ''}`);
return;
}
let heroCut = false; const heroFull = heroImg, ch = Math.round(heroImg.w * vp[1] / vp[0]);
if(ab && !single){ const k = Math.min(heroImg.w / vp[0], heroImg.h / vp[1]); heroImg = letterbox(heroImg, Math.max(1, Math.round(vp[0] * k)), Math.max(1, Math.round(vp[1] * k))).img; cropWhy += ', letterboxed into the artboard'; }
else if(heroImg.h > ch + 1){ heroImg = crop(heroImg, 0, 0, heroImg.w, ch); heroCrop = { x: heroCrop?.x ?? 0, y: heroCrop?.y ?? 0, w: heroImg.w, h: ch }; heroCut = true; cropWhy = (heroCrop && cropWhy!=='whole image' ? cropWhy + ', ' : '') + 'cut to its first screen'; }
let draftImg, dom = null, page = null, draftSrc, arts = [], hasTime = null;
if(draftImage){ draftSrc = await imageData(draftImage); const full = await decode(draftSrc, 4000), h = Math.min(full.h, Math.round(full.w * vp[1] / vp[0])); draftImg = crop(full, 0, 0, full.w, h); }
else {
page = await browser.newPage({ viewport: { width: vp[0], height: vp[1] } }); const [fp, q] = target.split('?'), u = new URL(/^https?:|^file:/.test(target) ? target : pathToFileURL(resolve(fp)).href + (q ? '?' + q : '')); u.searchParams.set('shot', '1');
try { await page.goto(u.href, { waitUntil: 'load', timeout: 30000 }); await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(()=>{}); } catch(e){ await browser.close(); console.log(`FAIL draft-unreadable: ${String(e.message || e).split('\n')[0]}`); process.exit(0); }
await settle(page, 500);
const png = await page.screenshot({ type: 'png' }); draftSrc = 'data:image/png;base64,' + png.toString('base64'); draftImg = await decode(draftSrc, 4000); dom = await page.evaluate(DOM, { ab: !!ab }); hasTime = await page.evaluate(TIME);
arts = await page.evaluate(ARTS, { min: COPY.min }).catch(()=>[]);
for(const a of arts){ const shot = await page.locator(`[data-gb-art="${a.i}"]`).screenshot({ type: 'png', timeout: 5000 }).catch(()=>null); if(shot) a.img = await decode('data:image/png;base64,' + shot.toString('base64'), 4000); }
}
if(single){ const k = Math.min(draftImg.w / heroImg.w, draftImg.h / heroImg.h), w = Math.round(heroImg.w * k), h = Math.round(heroImg.h * k); draftImg = crop(draftImg, (draftImg.w - w) >> 1, (draftImg.h - h) >> 1, w, h); cropWhy += ', the draft cut to the box the hero fills (contain)'; }
const shape = [vp[0], Math.round(vp[0] * heroImg.h / heroImg.w)], dh = Math.round(draftImg.w * shape[1] / shape[0]); if(draftImg.h > dh + 1) draftImg = crop(draftImg, 0, 0, draftImg.w, dh);
const rawTs = ab ? tokens?.heroRef?.typeScale ?? tokens?.craft?.spec?.typeScaleRaw ?? /typeScale ([\d/.]+) becomes/.exec([tokens?.adjusted].flat().join(' '))?.[1] : null, ts = heroTypeArg ?? rawTs ?? tokens?.craft?.spec?.typeScale ?? tokens?.typeScale, heroFig = !!ab && (!!tokens?.typeClass?.figure || (!!dom?.figure && numeralHero(tokens, typeRatio(ts)))), heroType = typeRatio(ts, heroFig), draftType = dom?.typeRatio ?? null;
const against = im=>(L=>nearRegions(L.img, draftImg, L.padded ? L.pad : null))(letterbox(im, draftImg.w, draftImg.h)), hRegs = ab ? against(heroFull) : nearRegions(resize(heroImg, draftImg.w, draftImg.h), draftImg), pixel = scoredMatch(hRegs);
const sizeAdvice = ab ? null : keepLarge ? '--keep-large: the largest text is a must-keep' : dom?.largeKeep ? 'the largest text is marked data-must-keep' : dom?.largeFigure ? 'the largest text is a figure' : null;
const floorRaised = !!ab && floorRaise(dom, abShow, ab[0]), lead = ab || sizeAdvice ? dom?.display : null, typeClass = ab || sizeAdvice ? typeClassOf(tokens?.typeClass, dom) : null;
const wordmark = !!lead && (!!ab || numeralHero(tokens, heroType)) && /\p{L}{2}/u.test(lead.text) && !/\d/.test(lead.text), { allowed, banned } = lookColours(tokens);
const fd = features(draftImg, shape, { flat: !!ab }), fh = features(heroImg, shape, { flat: !!ab }); if(ab && dom) fd.photo = Math.min(!single && dom.pics?.length ? boxPhoto(fd.mask, dom.pics, dom.view, draftImg) : fd.photo, dom.imageShare);
for(const a of arts) if(a.pic && a.img) a.kind = pictureKind(a.img); const kinds = [...new Set(arts.filter(a=>a.kind && a.vis > 0.01).map(a=>a.kind))], cutShare = Math.min(1, arts.filter(a=>a.kind==='cut-out').reduce((t, a)=>t + a.vis, 0));
if(!ab && cutShare > fd.photo) fd.photo = cutShare; // product shots on white count as pictures, not as empty ground
const imageryKind = kinds.length===2 ? 'scenes and cut-outs' : kinds[0]==='cut-out' ? 'cut-outs on a plain ground' : kinds[0]==='scene' ? 'scenes' : 'none';
const { scores, far, raw } = compare(fd, fh, { draftType, heroType, pixel, floorRaised, wordmark, typeClass, artboard: !!ab, allowed, banned, sizeAdvice });
const detail = { draft: { imageryKind, ...(dom?.figure ? { figure: dom.figure } : {}), imageShare: r2(fd.photo), domImageShare: dom ? r2(dom.imageShare) : null, typeRatio: r2(draftType), bodyPx: dom?.bodyPx ?? null, largestPx: dom?.largestPx ?? null, ink: r2(fd.ink * 1000), textPer100k: dom?.textPer100k ?? null, ground: fd.palette[0] ? hexOf(fd.palette[0].lab) : null },
hero: { imageShare: r2(fh.photo), typeRatio: r2(heroType), typeFrom: heroType ? (heroTypeArg ? '--hero-type' : rawTs ? 'the hero\'s own scale (before the floor raise)' : tokens?.craft?.spec?.typeScale ? 'tokens craft.spec.typeScale' : 'tokens typeScale') : null, ink: r2(fh.ink * 1000), ground: fh.palette[0] ? hexOf(fh.palette[0].lab) : null, size: [heroImg.w, heroImg.h], crop: heroCrop ? Object.fromEntries(Object.entries(heroCrop).map(([k, v])=>[k, Math.round(v * heroNat)])) : null, cut: heroCut, cropWhy, trimmed: trim, presentation: shown } };
const pairs = [];
for(const r of refs){
const row = { part: r.part, url: r.url, selector: r.selector || null };
try {
const src = await imageData(r.url); let ref = await decode(src); const rc = findScreen(ref.w > 700 ? resize(ref, 700, Math.round(ref.h * 700 / ref.w)) : ref), rk = ref.w > 700 ? ref.w / 700 : 1, nat = ref.nw / ref.w;
if(rc){ ref = crop(ref, rc.x * rk, rc.y * rk, rc.w * rk, rc.h * rk); row.refCrop = Object.fromEntries(Object.entries(rc).map(([k, v])=>[k, Math.round(v * rk * nat)])); }
row.img = ref; row.nat = nat;
if(!page){ row.error = 'section pairs need the page, not --draft-image'; pairs.push(row); continue; }
let ps = r.selector; if(!ps) try { ps = JSON.parse(readFileSync(join(out, `part-${slug(r.part)}`, 'diff.json'), 'utf8')).sel; } catch {} // the part run's element
await page.evaluate(`window.__gbWords = ${partWords}; window.__gbMatch = ${partMatch};`).catch(()=>{});
const got = await page.evaluate(PART, { part: r.part, selector: ps || null }).catch(e=>{ row.why = String(e.message || e).split('\n')[0]; return null; }), sel = got?.sel;
let shot; if(sel==='viewport') shot = await page.screenshot({ type: 'png' }); else if(sel) shot = await page.locator(sel).first().screenshot({ type: 'png', timeout: 10000 }).catch(()=>null);
if(!shot){ row.error = `no element for "${r.part}": mark its box data-gb-part="${slug(r.part)}" (or data-part="${slug(r.part)}"), or pass ${r.part}=sel:<css>|<url>`; row.refSrc = src; pairs.push(row); continue; }
row.found = sel; row.by = got.how; row.draftSrc = 'data:image/png;base64,' + shot.toString('base64'); row.refSrc = src;
const di = await decode(row.draftSrc, 4000), shape = [di.w, di.h]; const c = compare(features(di, shape), features(resize(ref, Math.round(ref.h * shape[0] / shape[1]) || 1, ref.h), shape)); row.scores = c.scores; row.raw = c.raw;
} catch(e){ row.error = String(e.message || e).split('\n')[0]; }
pairs.push(row);
}
const cv = ab ? colorDelta(heroImg, draftImg).verdict : null, palAdv = ab && (fh.photo > 0.5 || cv==='colour close') ? (fh.photo > 0.5 ? 'the hero is a photograph' : 'the colour verdict is colour close') : null;
const advisory = far.filter(a=>a==='layout' || (ab && (a==='density' || (a==='palette' && !!palAdv) || (a==='type' && /^(logo|brand)/.test(kindArg ?? tokens?.staticKind) && typeClass?.ok!==false)))), counted = far.filter(a=>!advisory.includes(a) && (!ab || a==='palette' || a==='type'));
const fails = ab && counted.length ? [`FAIL hero-far: ${counted.join(' and ')} far from the hero (an artboard's gates); take its colours, type class and weight again`] : counted.length >= 2 ? [`FAIL hero-far: ${counted.length} of 4 look axes far from the hero (${counted.join(', ')}); take the hero's look again (palette, type, pictures, density)`] : [];
const nears = [{ ref: 'the hero', ...nearCopy(hRegs) }, ...pairs.filter(x=>x.img).map(x=>({ ref: `the ref "${x.part}"`, ...nearCopy(against(x.img)) }))];
for(const n of nears.filter(q=>q.near)) fails.push(`FAIL near-copy: the draft is a near copy of ${n.ref} (pixel ${n.pixel}%, structure ${n.structure ?? '-'}; a copy from structure ${NEAR.structure}, or pixel ${NEAR.pixel}% with structure ${NEAR.withStructure}); keep the hero's look, compose the layout from the hero and the keeps`);
const copied = copiedArt(arts, [{ ref: 'hero', img: heroFull, c: ab ? Math.min(heroFull.w / vp[0], heroFull.h / vp[1]) : heroFull.w / vp[0], nat: heroNat }, ...pairs.filter(x=>x.img).map(x=>({ ref: x.part, img: x.img, c: x.img.w / vp[0], nat: x.nat }))]);
for(const c of copied) fails.push(`FAIL copied-art: ${c.sel} matches ${c.ref==='hero' ? 'the hero' : `the ref "${c.ref}"`} at ${c.at[0]},${c.at[1]}; draw or pick the product's own`);
const lines = axisLines(scores, far, raw, { ...detail, wild, advisory, artboard: !!ab }), cd = color ? colorDelta(heroImg, draftImg) : null, warns = !ab && vp[0] <= 500 && hasTime===false && statusBarRow(heroImg, heroImg.w / vp[0]) ? [NO_BAR] : [];
if(!ab && fh.photo >= 0.3 && imageryKind==='cut-outs on a plain ground') warns.push(`WARN imagery-kind: the hero's pictures are scenes (${r2(fh.photo)} of the first screen) and the draft shows only cut-outs on a plain ground; put one product in its place (a scene photo) if the hero leads with one`);
const H0 = Math.min(900, vp[1]), sheetRows = [{ a: { src: draftSrc, crop: draftImage ? { x: 0, y: 0, w: draftImg.w, h: draftImg.h } : null }, b: { src: heroSrc, crop: heroCrop && { x: heroCrop.x * heroNat, y: heroCrop.y * heroNat, w: heroCrop.w * heroNat, h: heroCrop.h * heroNat } }, h: H0, labelA: `draft ${vp[0]}x${vp[1]}, ${ab ? 'whole artboard' : 'first screen'}`, labelB: ab ? 'hero, whole' : 'hero' }];
for(const p of pairs.filter(x=>x.refSrc)) sheetRows.push({ a: { src: p.draftSrc }, b: { src: p.refSrc, crop: p.refCrop }, h: 520, labelA: `draft: ${p.part}`, labelB: `ref: ${p.part}${p.scores ? `  layout ${p.scores.layout}, palette ${p.scores.palette}` : ''}`, missing: p.error });
mkdirSync(out, { recursive: true });
const shot = join(out, 'fidelity.jpg'); writeFileSync(shot, Buffer.from(await blank.evaluate(SHEET, { rows: sheetRows, foot: [...lines, ...fails] }), 'base64'));
await browser.close();
const summary = { v: 1, tool: 'gb-fidelity', hero, viewport: `${vp[0]}x${vp[1]}`, scores, far, fails: [...new Set(fails.map(f=>f.split(':')[0].slice(5)))], limits: { ...FAR, near: NEAR }, raw, detail, nearCopy: nears.map(({ ref, pixel, structure, near })=>({ ref, pixel, structure, near })), refs: pairs.map(({ draftSrc, refSrc, img, nat, ...p })=>p), copiedArt: copied.map(({ sel, ref, at })=>({ sel, ref, at })), cursors, warns: warns.map(w=>w.split(':')[0].slice(5)), ...(cd ? { colorDelta: cd } : {}), ...(wild ? { wild: true } : {}), advisory, ...(ab ? { artboard: { size: `${vp[0]}x${vp[1]}`, displayWidth: abShow, sheet: !!sheet, floorRaised } } : {}), ms: Date.now() - t0 };
writeFileSync(join(out, 'fidelity.json'), JSON.stringify(summary, null, 1));
if(asJson) console.log(JSON.stringify(summary, null, 1));
else {
console.log(trimLine);
if(presLine && !sheet) console.log(presLine);
if(abLine) console.log(abLine);
console.log(ab ? `Draft artboard at ${vp[0]}x${vp[1]} against the whole hero (${cropWhy}):` : `Draft first screen at ${vp[0]}x${vp[1]} against the hero (${cropWhy}):`);
for(const l of lines) console.log(l);
if(cd) for(const l of colorLines(cd)) console.log(l);
for(const p of pairs) console.log(p.error ? `pair ${p.part}: ${p.error}` : `pair ${p.part}: layout ${p.scores.layout}, palette ${p.scores.palette}, imagery ${p.scores.imagery} (${p.found}, paired by ${p.by})`);
if(lead?.outlined && !lead.face) console.log(`type class: the outlined wordmark "${lead.text}" leads, face unread; add data-face="serif" (or sans, mono, script) to the svg`);
for(const n of nears) console.log(`near copy: ${n.ref} pixel ${n.pixel}%, structure ${n.structure ?? '-'}${n.near ? ' (a copy)' : ' (not a copy)'}`);
for(const a of advisory) console.log(`WARN ${a}-far: ${a} ${scores[a]}; ${a==='layout' && wild ? 'a wild card (--wild)' : a==='layout' ? 'hero-led: the layout is composed from the hero and the keeps' : a==='palette' && palAdv ? palAdv : 'an artboard is no single screen'}: advice, not a FAIL${a==='layout' && !wild ? '' : '; say why in the reply'}`);
for(const w of [...warns, ...fails]) console.log(w);
console.log(`Look at ${shot} (local only, never upload it). Pass ${join(out, 'fidelity.json')} as fidelity.`);
}
}
const HEX = /#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi, labHex = x=>{ let h = x.slice(1); if(h.length===3) h = [...h].map(c=>c + c).join(''); return oklab(parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)); };
export function lookColours(t){
const hexes = v=>(JSON.stringify(v ?? '').match(HEX) || []), ban = [...(t?.conflicts || []).filter(c=>c?.axis==='color' && /must-keep rules out/.test(c.spec || '')).flatMap(c=>hexes(String(c.spec).split(/;\s*the must-keep rules out/)[0]))];
const banned = ban.map(labHex), allowed = [...hexes(t?.palette), ...hexes(t?.colors), ...hexes(t?.accents)].map(labHex).filter(a=>!banned.some(b=>dist(a, b) < BAN.near));
return { allowed: t ? allowed : null, banned };
}
function hexOf(lab){
const [L, a, b] = lab, l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
const f = x=>Math.round(255 * Math.min(1, Math.max(0, x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055)));
return '#' + [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map(x=>f(x).toString(16).padStart(2, '0')).join('');
}
if(process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href) await main();
