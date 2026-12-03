// gb-tools v21: the fetch tag.
// gb-motion: an animation drawn by window.seek(t), rendered frame by frame, encoded, checked on the decoded MP4.
//   node gb-motion.mjs <file.html> --size 1080x1920 --fps 30 --duration 6 --out <dir> [--kind logo|post|story|slide] [--loop] [--lockup lockup.png] [--reduced] [--fast] [--preview] [--css WxH]
//   --fast: every 6th frame, fps printed (draft only). --preview: a short beat, no duration FAIL. --kind slide: no caption hold or blank first frame.
//   Mark data-brand (text, or an outlined svg, path, img), data-caption, data-pause (a loop over 5 s needs it, WCAG 2.2.2).
// Writes motion.mp4 (H.264 yuv420p, CRF 14), motion-share.mp4, motion.gif, poster.jpg (logo: the lockup, slide: built), strip.jpg, preview.html, motion.json, evidence/; no ffmpeg: frames/, frames.json.
// Clears its own old outputs first (frames/ only if it holds only its frames).
// Exit 0, 1 FAIL, 2 usage or no ffmpeg, 3 no browser. Ideas from oil-motion, cth9191/animate, apekshik/anymachine (MIT).
import { guard } from './gb-guard.mjs';
import { createRequire } from 'node:module'; import { execSync, spawnSync } from 'node:child_process'; import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';

export const LIMITS = { logo: [0.5, 3], post: [6, 15], story: [6, 15], brandBy: 2, lockup: 0.99, seam: 0.97, mae: 0.04, flashes: 3, flashArea: 341 * 256 / (1024 * 768), flat: 6 / 255, aw: 270 };
const lin = x=>((x /= 255) <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4), lum8 = (d, i)=>0.2126 * lin(d[i]) + 0.7152 * lin(d[i + 1]) + 0.0722 * lin(d[i + 2]), grey = (d, i)=>0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
export function mae(a, b){ let s = 0; for(let i = 0; i < a.length; i++) if(i % 4 < 3) s += Math.abs(a[i] - b[i]); return s / (a.length * 0.75 * 255); }
export function ssim(a, b, w){
const h = a.length / 4 / w; let s = 0, n = 0;
for(let y = 0; y + 8 <= h; y += 8) for(let x = 0; x + 8 <= w; x += 8){ const P = []; for(let j = 0; j < 64; j++){ const k = ((y + (j >> 3)) * w + x + (j & 7)) * 4; P.push([grey(a, k), grey(b, k)]); }
const ma = P.reduce((t, p)=>t + p[0], 0) / 64, mb = P.reduce((t, p)=>t + p[1], 0) / 64, [va, vb, cv] = P.reduce((t, [p, q])=>[t[0] + (p - ma) ** 2, t[1] + (q - mb) ** 2, t[2] + (p - ma) * (q - mb)], [0, 0, 0]).map(v=>v / 63);
s += (2 * ma * mb + 6.5) * (2 * cv + 58.5) / ((ma * ma + mb * mb + 6.5) * (va + vb + 58.5)); n++; }
return n ? s / n : 1; }
export function flashCount(F, fps){ // WCAG 2.3.1 general and red flashes, frame to frame
const ev = [];
for(let f = 1; f < F.length; f++){ const a = F[f - 1], b = F[f]; let up = 0, dn = 0, red = 0;
for(let i = 0; i < a.length; i += 4){ const la = lum8(a, i), lb = lum8(b, i); if(Math.abs(lb - la) >= 0.1 && Math.min(la, lb) < 0.8) lb > la ? up++ : dn++; if((a[i] / (a[i] + a[i + 1] + a[i + 2] + 1) >= 0.8)!==(b[i] / (b[i] + b[i + 1] + b[i + 2] + 1) >= 0.8) && Math.max(a[i], b[i]) > 128) red++; }
const k = LIMITS.flashArea * a.length / 4; if(up >= k || dn >= k || red >= k) ev.push({ f, s: up >= dn ? 1 : -1 }); }
const alt = ev.filter((e, i)=>!i || e.s!==ev[i - 1].s); return Math.floor(Math.max(0, ...alt.map(e=>alt.filter(x=>x.f >= e.f && x.f < e.f + fps).length)) / 2); }
export function easeLint(anims){
const J = new Set(), L = new Set(), O = new Set();
for(const a of anims){ for(const p of a.props) if(/^(width|height|top|left|right|bottom|inset|margin|padding|font-?size|line-?height|border-?width)/i.test(p)) J.add(`${a.el} ${p}`);
const bz = /cubic-bezier\(([^)]+)\)/.exec(a.easing)?.[1].split(',').map(Number); if(a.props.some(p=>/^(transform|translate|scale|rotate|x|y|xPercent|yPercent)$/.test(p)) && /^(linear\s*)+$/.test(a.easing.trim())) L.add(a.el); if(/back|elastic|bounce/i.test(a.easing) || (bz && [bz[1], bz[3]].some(v=>v > 1 || v < 0))) O.add(a.el); }
return { jank: [...J], linear: [...L], overshoot: [...O] }; }
export function holdSec(track, fps, loop){
let best = 0, run = 0, prev = null; for(const s of loop ? [...track, ...track] : track){ const ok = s[4] >= 0.99 && s[2] > s[0]; run = ok && prev && s.slice(0, 4).every((v, i)=>Math.abs(v - prev[i]) <= 1) ? run + 1 : ok ? 1 : 0; prev = ok ? s : null; best = Math.max(best, run); }
return Math.min(best, track.length) / fps; }

function MARK(){ const T = [];
for(const e of document.body.querySelectorAll('*')){ if(e.closest('script,style,title,desc,[data-gb-ignore],[aria-hidden="true"]')) continue; const own = [...e.childNodes].filter(n=>n.nodeType===3 && n.nodeValue.trim()).map(n=>n.nodeValue.trim()).join(' '), cap = e.matches('[data-caption]');
if(!own && !cap) continue; e.dataset.gbT = T.length; T.push({ text: (own || e.textContent).trim().slice(0, 40), chars: (cap ? e.textContent : own).trim().length, brand: !!e.closest('[data-brand]'), caption: cap, px: parseFloat(getComputedStyle(e).fontSize) }); }
for(const e of document.body.querySelectorAll('[data-brand]')) if(!e.closest('script,style,[data-gb-ignore],[aria-hidden="true"],[data-gb-m]') && !e.matches('[data-gb-t]') && !e.querySelector('[data-gb-t]')){ // an outlined mark
e.dataset.gbT = T.length; e.dataset.gbM = ''; T.push({ text: (e.getAttribute('aria-label') || e.getAttribute('alt') || e.localName + ' mark').slice(0, 40), chars: 0, brand: true, mark: true, px: 0 }); }
const big = Math.max(0, ...T.map(t=>t.px)); T.forEach(t=>{ t.lead = t.brand || t.px===big; });
const anims = document.getAnimations().map(a=>{ const k = a.effect?.getKeyframes?.() || [], el = a.effect?.target; return { props: [...new Set(k.flatMap(f=>Object.keys(f)).filter(p=>!/^(offset|easing|composite|computedOffset)$/.test(p)))], easing: [a.effect?.getTiming?.().easing, ...k.map(f=>f.easing)].join(' '), el: el ? el.localName + (el.id ? '#' + el.id : '') : '?' }; });
for(const tw of window.gsap?.globalTimeline?.getChildren(true, true, false) || []){ const v = tw.vars || {}; anims.push({ props: Object.keys(v).filter(p=>!/^(ease|duration|delay|stagger|repeat|yoyo|paused|on\w+|immediateRender|overwrite|id|transformOrigin)$/.test(p)), easing: String(v.ease || 'power1.out'), el: tw.targets?.()[0]?.localName || '?' }); }
return { T, anims, ignored: [...document.querySelectorAll('[data-gb-ignore]')].map(e=>`${e.localName}: ${e.dataset.gbIgnore || 'no reason'}`), pause: !!document.querySelector('[data-pause],button[aria-label*="pause" i]'), seek: typeof window.seek==='function' }; }
const PROBE = ()=>[...document.querySelectorAll('[data-gb-t]')].sort((a, b)=>a.dataset.gbT - b.dataset.gbT).map(e=>{ const op = x=>{ let o = 1; for(; x; x = x.parentElement){ const cs = getComputedStyle(x); o *= cs.visibility==='hidden' || cs.display==='none' ? 0 : +cs.opacity; } return o; };
let A = e.dataset.gbM===undefined ? [] : [e, ...e.querySelectorAll('*')].filter(x=>(!e.children.length || x.matches('path,rect,circle,ellipse,line,polyline,polygon,text,use,image,img')) && !x.closest('defs,clipPath,mask,symbol,pattern,marker')); if(!A.length) A = [e];
const R = A.map(x=>x.getBoundingClientRect()), m = (f, k)=>f(...R.map(r=>r[k])); return [m(Math.min, 'left'), m(Math.min, 'top'), m(Math.max, 'right'), m(Math.max, 'bottom'), Math.min(...A.map(op))].map(v=>Math.round(v * 100) / 100); });
async function LOAD({ files, w }){ const out = [];
for(const f of files){ const im = new Image(); im.src = f; await im.decode(); const h = Math.round(im.height * w / im.width), c = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d', { willReadFrequently: true }); c.drawImage(im, 0, 0, w, h);
const d = c.getImageData(0, 0, w, h).data; let s = ''; for(let i = 0; i < d.length; i += 32768) s += String.fromCharCode(...d.subarray(i, i + 32768)); out.push(btoa(s)); }
return out; }

async function main(){
const args = process.argv.slice(2), opt = n=>{ const i = args.indexOf('--' + n); return i < 0 ? null : args.splice(i, 2)[1]; }, flag = n=>{ const i = args.indexOf('--' + n); return i >= 0 && !!args.splice(i, 1); };
const sz = s=>{ const m = /^(\d{2,4})x(\d{2,4})$/.exec(String(s)); return m ? [+m[1], +m[2]] : null; }, size = sz(opt('size')), cssA = opt('css'), css = cssA ? sz(cssA) : size, fps0 = +(opt('fps') ?? 30), D = +opt('duration'), outA = opt('out'), lockup = opt('lockup'), kindA = opt('kind');
const loop = flag('loop'), reduced = flag('reduced'), fast = flag('fast'), preview = flag('preview'), help = flag('help'), file = args[0];
if(help || args.includes('-h')){ const L = readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1); console.log(L.slice(0, L.findIndex(l=>!l.startsWith('//'))).map(l=>l.replace(/^\/\/ ?/, '')).join('\n')); process.exit(0); }
if(!file || !size || !css || !outA || !(D > 0 && D <= 60) || !(fps0 >= 1 && fps0 <= 60) || (kindA && !/^(logo|post|story|slide)$/.test(kindA))){ console.error('usage: the comment at the top of this file (--help prints it)'); process.exit(2); }
const [W, H] = size, kind = kindA || (D <= 3 && !loop ? 'logo' : H / W > 1.6 ? 'story' : 'post'), fps = fast ? Math.max(1, Math.round(fps0 / 6)) : fps0, N = Math.max(2, Math.round(D * fps)), times = [...Array(N).keys()].map(i=>i * D / (loop ? N : N - 1));
if(fast) console.log(`--fast: ${fps} fps, not ${fps0} (every 6th frame); a draft check, render without --fast to ship.`);
const out = resolve(outA), run = join(out, `.gb-motion-run-${process.pid}-${Date.now().toString(36)}`), ls = d=>{ try { return readdirSync(join(out, d)); } catch { return []; } }, rm = (...p)=>rmSync(join(out, ...p), { recursive: true, force: true });
for(const f of ls('')) if(/^(motion(-share)?\.(mp4|gif|json)|poster\.jpg|strip\.jpg|preview\.html|frames\.json|\.tmp\.mp4|\.gb-motion-run-.*)$/.test(f)) rm(f);
for(const f of ls('evidence')) if(/^(s\d+|again-\d+|reduced-\d|lockup-frame|seam-last)\.png$/.test(f)) rm('evidence', f);
if(ls('frames').every(f=>/^f\d{5}\.png$/.test(f))) rm('frames');
const fr = existsSync(join(out, 'frames')) ? join(run, 'frames') : join(out, 'frames'), ev = join(out, 'evidence'), raw = i=>join(fr, `f${String(i).padStart(5, '0')}.png`);
mkdirSync(fr, { recursive: true }); mkdirSync(ev, { recursive: true });
const FF = process.env.FFMPEG || 'ffmpeg', ff = a=>spawnSync(FF, ['-v', 'error', '-y', ...a], { encoding: 'utf8' }).status===0, hasFF = spawnSync(FF, ['-version']).status===0, req = createRequire(import.meta.url);
const cannot = e=>{ console.error(`cannot render: ${String(e?.message || e).split('\n')[0]}`); process.exit(3); }; let pw; try { try { pw = req('playwright'); } catch { pw = createRequire(join(execSync('npm root -g').toString().trim(), '_'))('playwright'); } } catch(e){ cannot(e); }
const browser = guard(await pw.chromium.launch().catch(cannot)), Fl = [], Wn = [], add = (l, id, msg)=>(l==='FAIL' ? Fl : Wn).push({ level: l, id, msg }), two = p=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
const open = async rm=>{ const p = await browser.newPage({ viewport: { width: css[0], height: css[1] }, deviceScaleFactor: W / css[0], reducedMotion: rm ? 'reduce' : 'no-preference' }); await p.goto(pathToFileURL(resolve(file)).href, { waitUntil: 'load' });
await p.evaluate(async ()=>{ await document.fonts.ready; await Promise.all([...document.images].map(i=>i.decode().catch(()=>{}))); }); await p.waitForFunction(()=>typeof window.seek==='function', null, { timeout: 3000 }).catch(()=>{}); return p; };
const page = await open(false), info = await page.evaluate(MARK), T = info.T;
if(!info.seek){ await browser.close(); console.log('FAIL no-seek: the page defines no window.seek(t)'); process.exit(1); }
const shot = async (p, t, path)=>{ await p.evaluate(t=>window.seek(t), t); await two(p); return p.screenshot({ path, type: path.endsWith('.jpg') ? 'jpeg' : 'png' }); }, probes = [];
for(let i = 0; i < N; i++){ await shot(page, times[i], raw(i)); probes.push(await page.evaluate(PROBE)); }
const loader = await browser.newPage(), load = async fs=>(await loader.evaluate(LOAD, { files: fs.map(f=>'data:image/png;base64,' + readFileSync(f).toString('base64')), w: LIMITS.aw })).map(b=>new Uint8ClampedArray(Buffer.from(b, 'base64')));
const pick = [...new Set([N - 1, N >> 1, 0])], again = pick.map(i=>join(ev, `again-${i}.png`)); for(const [j, i] of pick.entries()) await shot(page, times[i], again[j]);
const A = await load(again), B = await load(pick.map(raw)), bad = pick.filter((_, j)=>mae(A[j], B[j]) > 0.002);
if(bad.length) add('FAIL', 'nondeterministic', `a second, backward pass drew another frame at t=${bad.map(i=>times[i].toFixed(2)).join(', ')} s; take every value from t`);
const outputs = {}, mp4 = join(out, 'motion.mp4'), dec = join(run, 'decoded'); let frames = null;
if(hasFF){ const enc = (crf, to)=>{ const tmp = join(out, '.tmp.mp4'); if(ff(['-framerate', String(fps), '-i', join(fr, 'f%05d.png'), '-frames:v', String(N), '-vf', 'pad=ceil(iw/2)*2:ceil(ih/2)*2', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', String(crf), '-movflags', '+faststart', '-an', tmp])){ renameSync(tmp, join(out, to)); outputs[to] = join(out, to); } };
enc(14, 'motion.mp4'); enc(24, 'motion-share.mp4');
if(outputs['motion.mp4']){ mkdirSync(dec, { recursive: true });
for(const [to, a] of [['motion.gif', ['-vf', `fps=${Math.min(15, fps)},scale=360:-2,split[a][b];[a]palettegen[p];[b][p]paletteuse`]]]) if(ff(['-i', mp4, ...a, join(out, to)])) outputs[to] = join(out, to);
const pr = spawnSync(FF.replace(/ffmpeg(\.exe)?$/, 'ffprobe$1'), ['-v', 'error', '-select_streams', 'v:0', '-count_frames', '-show_entries', 'stream=codec_name,pix_fmt,nb_read_frames', '-of', 'csv=p=0', mp4], { encoding: 'utf8' }).stdout?.trim();
if(pr && pr!==`h264,yuv420p,${N}`) add('FAIL', 'encode-mismatch', `${pr}, not h264,yuv420p,${N}`);
ff(['-i', mp4, '-vf', `scale=${LIMITS.aw}:-2`, join(dec, 'd%05d.png')]); const ds = [...Array(N).keys()].map(i=>join(dec, `d${String(i + 1).padStart(5, '0')}.png`)); if(ds.every(existsSync)) frames = await load(ds); }
if(!frames) add('WARN', 'encode-failed', 'the MP4 did not encode or decode; the captures checked'); }
frames ??= await load([...Array(N).keys()].map(raw));
const aw = LIMITS.aw, spread = f=>{ let lo = 255, hi = 0; for(let i = 0; i < f.length; i += 4){ const g = grey(f, i); lo = Math.min(lo, g); hi = Math.max(hi, g); } return (hi - lo) / 255; };
const shown = i=>probes[i].some((s, j)=>T[j].lead && s[4] >= 0.9 && s[0] >= -1 && s[2] <= css[0] + 1), hook = Math.max(0, probes.findIndex((_, i)=>shown(i)));
const posterAt = !loop && (kind==='logo' || kind==='slide') ? N - 1 : hook; await shot(page, times[posterAt], join(out, 'poster.jpg')); outputs['poster.jpg'] = join(out, 'poster.jpg');
const K = Math.min(7, N), S = [...Array(K).keys()].map(k=>Math.round(k * (N - 1) / (K - 1))); S.forEach((i, k)=>copyFileSync(raw(i), join(ev, `s${k}.png`)));
if(hasFF && ff(['-i', join(ev, 's%d.png'), '-vf', `scale=240:-2,tile=${K}x1`, join(out, 'strip.jpg')])) outputs['strip.jpg'] = join(out, 'strip.jpg');
writeFileSync(outputs['preview.html'] = join(out, 'preview.html'), `<!doctype html><html lang="en"><meta charset="utf-8"><title>Motion preview</title><style>img,video{max-width:100%}p{display:flex}p img{min-width:0}</style>${outputs['motion-share.mp4'] ? '<video src="motion-share.mp4" controls loop muted playsinline poster="poster.jpg"></video>' : ''}<img src="poster.jpg" alt="Poster frame"><p>${S.map((i, k)=>`<img src="evidence/s${k}.png" alt="Frame at ${times[i].toFixed(1)} s">`).join('')}</p>`);
const lim = LIMITS[kind]; if(lim && !preview && (D < lim[0] || D > lim[1])) add('FAIL', 'duration', `${D} s for a ${kind==='logo' ? 'logo reveal' : kind}: ${lim[0]} to ${lim[1]} s`);
if(kind!=='slide' && spread(frames[0]) < LIMITS.flat) add(kind==='logo' ? 'WARN' : 'FAIL', 'blank-first-frame', 'frame 0 is one flat colour; show the hook at t=0');
if(kind!=='slide' && (hook===0 && !shown(0) || times[hook] > LIMITS.brandBy)) add('FAIL', 'late-brand', `no data-brand or largest text fully shown by ${LIMITS.brandBy} s`);
const cmp = (a, b)=>({ ssim: Math.round(ssim(a, b, aw) * 1000) / 1000, mae: Math.round(mae(a, b) * 1000) / 1000 }), off = (c, s)=>c.ssim < s || c.mae > LIMITS.mae, res = {};
if(lockup){ const [L] = existsSync(lockup) ? await load([resolve(lockup)]) : [null]; res.lockup = L?.length===frames[N - 1].length ? cmp(frames[N - 1], L) : { ssim: 0, mae: 1 }; copyFileSync(raw(N - 1), join(ev, 'lockup-frame.png'));
if(off(res.lockup, LIMITS.lockup)) add('FAIL', 'lockup-mismatch', `the last frame: SSIM ${res.lockup.ssim} (0.99), MAE ${res.lockup.mae} (0.04); end on the exact lockup`); }
if(loop){ const st = frames.slice(1).map((f, i)=>mae(f, frames[i])).sort((a, b)=>a - b), med = st[st.length >> 1]; res.seam = cmp(frames[N - 1], frames[0]); copyFileSync(raw(N - 1), join(ev, 'seam-last.png'));
if(off(res.seam, LIMITS.seam) && res.seam.mae > 3 * med + 0.002) add('FAIL', 'loop-seam', `last to first: SSIM ${res.seam.ssim}, MAE ${res.seam.mae}`); }
res.flashes = flashCount(frames, fps); if(res.flashes > LIMITS.flashes) add('FAIL', 'flash', `${res.flashes} flashes in a second (WCAG 2.3.1: 3)`);
const hold = [], cut = new Set(), safe = new Set(), over = new Set(), z = H / W > 1.7 ? [0.14, 0.35, 0.06] : null, ar = s=>(s[2] - s[0]) * (s[3] - s[1]);
const r2 = v=>Math.round(v * 100) / 100; res.captionHold = []; T.forEach((t, j)=>{ if(kind==='slide' || !(t.mark || t.chars >= 2) || !probes.some(p=>p[j][4] >= 0.5)) return; const s = holdSec(probes.map(p=>p[j]), fps, loop), need = t.mark ? 1 : Math.max(1, t.chars / 15), ok = s + 1 / fps >= need;
if(t.caption) res.captionHold.push({ text: t.text, held: r2(s), need: r2(need), ok }); if(!ok) hold.push(`"${t.text}" ${s.toFixed(1)} of ${need.toFixed(1)} s`); });
for(let i = 0; i < N; i += Math.max(1, Math.round(fps / 5))) probes[i].forEach((s, j)=>{ if(s[4] < 0.5) return; const at = `"${T[j].text}" at ${times[i].toFixed(1)} s`;
if(s[0] < -1 || s[1] < -1 || s[2] > css[0] + 1 || s[3] > css[1] + 1) cut.add(at); if(z && (s[1] < css[1] * z[0] || s[3] > css[1] * (1 - z[1]) || s[0] < css[0] * z[2] || s[2] > css[0] * (1 - z[2]))) safe.add(at);
if(!T[j].mark) probes[i].forEach((q, k)=>{ const w = Math.min(s[2], q[2]) - Math.max(s[0], q[0]), h = Math.min(s[3], q[3]) - Math.max(s[1], q[1]), m = Math.min(ar(s), ar(q)); if(k > j && !T[k].mark && q[4] >= 0.5 && w > 0 && h > 0 && w * h > 0.25 * m && w * h < m - 1) over.add(`"${T[j].text}" and "${T[k].text}"`); }); });
const list = x=>[...x].slice(0, 3).join('; '), el = easeLint(info.anims);
if(hold.length) add('FAIL', 'text-hold', `held under max(1, chars / 15) s (a mark 1 s): ${list(hold)}`);
if(kind!=='slide') res.brandBy = { limit: LIMITS.brandBy, at: shown(hook) ? r2(times[hook]) : null, ok: shown(hook) && times[hook] <= LIMITS.brandBy };
if(z) res.safeZone = { bands: 'top 14%, bottom 35%, sides 6%', inBands: [...safe].slice(0, 5), ok: !safe.size };
if(cut.size) add('FAIL', 'text-cut', `cut by the edge: ${list(cut)}`); if(safe.size) add('FAIL', 'safe-zone', `in the 9:16 bands: ${list(safe)}`); if(over.size) add('FAIL', 'text-overlap', `text over text: ${list(over)}`);
if(el.jank.length) add('FAIL', 'jank', `layout animated: ${list(el.jank)}`); if(el.linear.length) add('WARN', 'linear-easing', `linear transform: ${list(el.linear)}`); if(el.overshoot.length > 1) add('WARN', 'overshoot', `${el.overshoot.length} elements overshoot`);
if(loop && D > 5 && !info.pause) add('WARN', 'no-pause', 'a loop over 5 s needs data-pause (WCAG 2.2.2)');
if(reduced){ const rp = await open(true), rs = [0, 1, 2].map(i=>join(ev, `reduced-${i}.png`)); for(const i of [0, 1, 2]){ if(await rp.evaluate(()=>typeof window.seek==='function')) await shot(rp, D * i / 2, rs[i]); else { await rp.waitForTimeout(i * 400); await rp.screenshot({ path: rs[i] }); } } await rp.close();
const R = await load(rs), fin = res.reduced = cmp(R[2], frames[loop ? 0 : N - 1]);
if(!loop && off(fin, LIMITS.seam)) add('FAIL', 'reduced-final', `reduced end: SSIM ${fin.ssim}, MAE ${fin.mae}`);}
const limitations = [!hasFF && 'no ffmpeg: captures checked', fast && `--fast: ${fps} of ${fps0} fps, every 6th frame`, preview && '--preview: duration not checked', 'flashes frame to frame', ...info.ignored.map(x=>'ignored ' + x)].filter(Boolean);
const summary = { v: 1, tool: 'gb-motion', file: resolve(file), size: `${W}x${H}`, fps, fpsAsked: fps0, fast, preview, duration: D, kind, loop, frames: N, outputs, fails: Fl.map(f=>f.id), warns: Wn.map(f=>f.id), findings: [...Fl, ...Wn], checks: res, hookAt: times[hook], posterAt: times[posterAt], limitations };
writeFileSync(join(out, 'motion.json'), JSON.stringify(summary, null, 1));
if(!hasFF) writeFileSync(join(out, 'frames.json'), JSON.stringify({ fps, duration: D, frames: N, pattern: join(fr, 'f%05d.png') }, null, 1));
await browser.close();
console.log(`${N} frames at ${fps} fps, ${W}x${H}, ${D} s, ${kind}${loop ? ', loop' : ''}.`); for(const f of [...Fl, ...Wn]) console.log(`${f.level} ${f.id}: ${f.msg}`);
for(const v of Object.values(outputs)) console.log(`wrote ${v}`); for(const l of limitations) console.log(`limitation: ${l}`);
if(!hasFF) console.log(`No ffmpeg: ${N} frames in ${fr}, frames.json.`);
if(fr.startsWith(run)) console.log(`${join(out, 'frames')} was already there, so this run's frames are in ${fr}.`);
if(!fr.startsWith(run)) rmSync(run, { recursive: true, force: true }); else rmSync(dec, { recursive: true, force: true });
console.log('MOTION ' + JSON.stringify({ fails: summary.fails, warns: summary.warns, mp4: outputs['motion.mp4'] || null }));
process.exit(!hasFF ? 2 : Fl.length ? 1 : 0);
}
if(process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href) await main();
