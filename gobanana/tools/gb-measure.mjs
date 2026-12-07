// gb-tools v28: the fetch tag.
// gb-measure: a draft's accessibility floor and content honesty at the brief's viewports, FAIL and WARN.
//   node gb-measure.mjs <file.html|url> [--lint] [--data worst] [--tokens t.json] [--languages en] [--out dir] [--viewport 390x844] [--states a,b] [--taste-allows id] [--landing] [--subject words|none] [--json]
//   [--artboard 1920x1080 [--display-width 368] [--safe feed|story|none] [--ad]]: a static artboard; --set <dir>...: a brand set against its tokens
//   [--viewports 1440x900,1024x768]: every size in one run, reported per size; [--at 2026-12-03T14:30:00]: the page clock (a cut-off state)
// Flags and checks: measure-script.
// Adapted from taste-skill scripts/inspect.mjs and scripts/lib/rules.mjs (MIT, github.com/Leonxlnx/taste-skill).
import { atTime, clockAt, guard, outDefault, playwright, settle as settleFonts } from './gb-guard.mjs';
import { spawnSync } from 'node:child_process'; import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, resolve, join } from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url'; import { inflateSync } from 'node:zlib';

const args = process.argv.slice(2);
const opt = n=>{ const i = args.indexOf('--' + n); return i < 0 ? null : args.splice(i, 2)[1]; };
const flag = n=>{ const i = args.indexOf('--' + n); if(i < 0) return false; args.splice(i, 1); return true; };
const tp = opt('tokens'), tokens = tp ? JSON.parse(readFileSync(tp, 'utf8')) : null, subject = String(opt('subject') ?? [tokens?.subject ?? ''].flat().join(', ')).trim().slice(0, 60);
const urlFor = { ar: opt('ar'), en: opt('en') }, outDir = opt('out'), noSlot = /^none$/i.test(subject), list = v=>String(v || '').split(',').map(s=>s.trim().toLowerCase()).filter(Boolean);
const langArg = list(opt('languages')), tokenLangs = Array.isArray(tokens?.languages) ? list(tokens.languages.join(',')) : [];
const langGiven = langArg.length > 0 || !!tokens?.primaryLanguage || tokenLangs.length > 0;
let languages = [...new Set(langArg.length ? langArg : [String(tokens?.primaryLanguage || tokenLangs[0] || 'en').toLowerCase()])];
const ta = []; for(let v; (v = opt('taste-allows'))!==null;) ta.push(v);
const allow = [...list(ta.join(',')), ...(Array.isArray(tokens?.tasteAllows) ? tokens.tasteAllows.map(String) : [])];
flag('work'); flag('phone'); const asJson = flag('json'), lint = flag('lint'), fix = flag('fix'), dv = opt('data');
const landing = flag('landing') || tokens?.landing===true;
const kebab = s=>String(s).trim().replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/[\s_]+/g, '-').toLowerCase();
const vpArg = []; for(const n of ['viewport', 'viewports']) for(let v; (v = opt(n))!==null;) vpArg.push(v);
const clockTime = atTime(opt('at'));
const abArg = opt('artboard'), dwArg = opt('display-width'), abM = abArg == null ? null : /^(\d{3,4})x(\d{3,4})$/.exec(abArg);
if((abArg != null && !abM) || (dwArg != null && !(+dwArg >= 100 && +dwArg <= 4000))){ console.error('--artboard takes WIDTHxHEIGHT (1920x1080), --display-width the px it is shown at (368)'); process.exit(2); }
const sfArg = opt('safe'), ad = flag('ad'); if(sfArg != null && !/^(feed|story|none)$/.test(sfArg)){ console.error('--safe takes feed, story or none'); process.exit(2); }
const artboard = abM ? { w: +abM[1], h: +abM[2], display: dwArg != null ? +dwArg : +abM[1]===1080 || tokens?.staticKind==='social_post' ? 368 : +abM[1], safe: sfArg ?? (+abM[1]===1080 && { 1920: 'story', 1350: 'feed' }[+abM[2]]) ?? 'none', ad, kind: tokens?.staticKind || null } : null;
const stateIds = list(opt('states')).map(kebab).filter(s=>!/^(default|idle|hover|focus|focus-visible|active|pressed|moving|dragging)$/.test(s)), target = args[0] && args[0] + (dv ? '?data=' + dv : '');
const usage = ()=>{ console.error('usage: node gb-measure.mjs <file.html|url>; every flag: the comment at the top of this file'); process.exit(2); };
if(!target && !languages.every(l=>urlFor[l])) usage();
const nearTokens = src=>{ try { if(/^https?:/.test(src)) return null; const fp = src.startsWith('file:') ? fileURLToPath(src.split('?')[0]) : resolve(src.split('?')[0]); return JSON.parse(readFileSync(join(dirname(fp), 'tokens.json'), 'utf8')); } catch { return null; } };
const vpList = v=>(Array.isArray(v) ? v : [v]).flatMap(x=>String(x || '').split(',')).map(s=>s.trim()).filter(Boolean);
if(args.includes('--set')){ setAudit(args.slice(args.indexOf('--set') + 1)); process.exit(0); }
const vpRaw = vpArg.length ? vpList(vpArg) : vpList(tokens?.viewports ?? (target ? nearTokens(target)?.viewports : null));
const viewports = artboard ? [[artboard.w, artboard.h]] : vpRaw.map(s=>{ const m = /^(\d{3,4})x(\d{3,4})$/.exec(s); if(!m){ console.error(`--viewport takes WIDTHxHEIGHT, for example 390x844 (got "${s}")`); process.exit(2); } return [+m[1], +m[2]]; }).sort((a, b)=>a[0] - b[0]);
if(!viewports.length) viewports.push([390, 844], [1440, 900]);
const [mainW, mainH] = viewports[viewports.length - 1]; // the widest view: mechanic, focus, reduced motion and the server's numbers
const cannot = e=>{ console.error(`This machine cannot render: ${String(e?.message || e).split('\n')[0]}\nShow the draft only with every visual item "not checked".`); process.exit(3); };
let pw; try { pw = playwright(); } catch(e){ cannot(e); }

function MEASURE({ want = '', allow = [], landing = false, main = innerWidth>=1440, subject = '', noSlot = false, artboard = null }){
const D = document, { round, max, min, abs, floor, ceil } = Math, isSv = x=>x instanceof SVGElement, isGeo = x=>x instanceof SVGGeometryElement, PF = parseFloat, bga = c=>rgba(c.backgroundColor)[3], fam = e=>e.cs.fontFamily.split(',')[0].replace(/["']/g, '').trim();
const gcs = (e, p)=>getComputedStyle(e, p), bcr = e=>e.getBoundingClientRect(), qsa = q=>D.body.querySelectorAll(q), qda = q=>D.querySelectorAll(q);
const AB = artboard, exempt = [], W = innerWidth, H = innerHeight, mobile = !AB&&W < 640, k = AB?AB.display/W:1, out = [], add = (level, id, msg)=>out.push({ level, id, msg });
const html = D.documentElement, ar = /^ar/.test(html.lang), rtl = gcs(html).direction==='rtl';
const cx = Object.assign(D.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
const rgba = c=>{ cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#0000'; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3]/255]; };
const lum = c=>{ const f = x=>((x /= 255)<=0.04045?x/12.92:((x+0.055)/1.055) ** 2.4); return 0.2126*f(c[0])+0.7152*f(c[1])+0.0722*f(c[2]); };
const ratio = (a, b)=>{ const [x, y] = [lum(a), lum(b)].sort((m, n)=>n-m); return (x+0.05)/(y+0.05); };
const over = (top, under)=>[0, 1, 2].map(i=>top[i]*top[3]+under[i]*(1-top[3])).concat(1);
const sel = e=>e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(typeof e.className==='string'&&e.className.trim()?'.'+e.className.trim().split(/\s+/)[0]:'');
const clip = s=>s.replace(/\s+/g, ' ').trim().slice(0, 40);
const vis = e=>{ const r = bcr(e); return r.width>=1&&r.height>=1&&gcs(e).visibility!=='hidden'; };
const txtOf = e=>String(e?.innerText ?? e?.textContent ?? ''), cls = e=>String(e?.getAttribute?.('class')||'');
const srMemo = new Map(), srOnly = el=>{
if(!el||el===D.body||el===html||!(el instanceof Element)) return false; if(srMemo.has(el)) return srMemo.get(el);
const cs = gcs(el), r = bcr(el), n = (cs.clip.match(/rect\(([^)]*)\)/)?.[1]||'').split(/[\s,]+/).map(parseFloat), ab = /absolute|fixed/.test(cs.position);
const v = (ab&&n.length===4&&(n[2]-n[0]<=1||n[1]-n[3]<=1))||/^inset\((50|100)%|^circle\(0/.test(cs.clipPath)||(/hidden|clip/.test(cs.overflowX+cs.overflowY)&&(r.width<=1.5||r.height<=1.5))||PF(cs.textIndent)<=-999||(ab&&(r.right < -999||r.left > W+999))||srOnly(el.parentElement);
srMemo.set(el, v); return v;
};
const pinMemo = new Map(), pinned = el=>{ if(!el||el===html||el===D.body) return null; if(pinMemo.has(el)) return pinMemo.get(el); const p = gcs(el).position, v = pinned(el.parentElement)||(p==='fixed'||p==='sticky'?el:null); pinMemo.set(el, v); return v; };
const panMemo = new Map(), panBox = a=>{ if(panMemo.has(a)) return panMemo.get(a); const cs = gcs(a), b = bcr(a);
const v = (/auto|scroll/.test(cs.overflowX)&&a.scrollWidth > a.clientWidth+1)||(/auto|scroll/.test(cs.overflowY)&&a.scrollHeight > a.clientHeight+1)||a.matches('[data-pan],[data-viz],[role=application]')||/grab|move/.test(cs.cursor)||cs.touchAction==='none'
|| (/hidden|clip/.test(cs.overflowX+cs.overflowY)&&[...a.children].some(k=>{ const r = bcr(k); return r.width > b.width*1.2+4||r.height > b.height*1.2+4; }));
panMemo.set(a, v); return v; };
const moving = (el, picture)=>{ for(let a = el.parentElement; a&&a!==D.body&&a!==html; a = a.parentElement) if(panBox(a)||(picture&&a.matches('svg,canvas'))) return a; return null; };
const clips = new Map(), clipOf = el=>{ if(!el||el===html||el===D.body) return { top: 0, left: 0, bottom: H, right: W }; if(clips.has(el)) return clips.get(el); const cs = gcs(el); let c = cs.position==='fixed'?{ top: 0, left: 0, bottom: H, right: W }:clipOf(el.parentElement); if(/(hidden|auto|scroll|clip)/.test(cs.overflowX+cs.overflowY)){ const b = bcr(el); c = { top: max(c.top, b.top), left: max(c.left, b.left), bottom: min(c.bottom, b.bottom), right: min(c.right, b.right) }; } clips.set(el, c); return c; };
const onFirst = (r, el)=>{ const c = clipOf(el.parentElement); return r.width>=1&&r.height>=1&&r.top < c.bottom-1&&r.bottom > c.top+1&&r.left < c.right-1&&r.right > c.left+1; };
const opac = e=>{ let o = 1; for(let p = e; p&&p!==html; p = p.parentElement) o *= +gcs(p).opacity; return o; };
const bgOf = e=>{ const st = []; for(let p = e; p; p = p.parentElement){ const cs = gcs(p); if(cs.backdropFilter&&cs.backdropFilter!=='none'&&bga(cs) < 0.95) return null; if(cs.backgroundImage!=='none') return null; const c = rgba(cs.backgroundColor); if(c[3] > 0){ st.push(c); if(c[3] > 0.99) break; } } return st.reverse().reduce((u, t)=>over(t, u), [255, 255, 255, 1]); };
const rg = D.createRange(), peOn = ()=>{ const s = D.createElement('style'); s.textContent = '*{pointer-events:auto!important}'; D.head.append(s); return s; };
const layersAt = (k, x, y)=>{ const cs = gcs(k), o = []; if(k.matches('img,video,canvas,image,foreignObject')) return null; if(!(isSv(k))) return cs.backgroundImage!=='none'?null:[rgba(cs.backgroundColor)];
const c = isGeo(k)&&k.getScreenCTM()?.inverse(), p = c&&new DOMPoint(x, y).matrixTransform(c); if(p) for(const f of ['stroke', 'fill']) if(cs[f]!=='none'&&k[f==='fill'?'isPointInFill':'isPointInStroke'](p)){ if(/^url/.test(cs[f])||cs.filter!=='none') return null; const v = rgba(cs[f]); v[3] *= cs[f+'Opacity']; for(let a = k; isSv(a); a = a.parentElement) v[3] *= gcs(a).opacity; o.push(v); } return o; };
const bgAt = e=>{ const own = isSv(e.el), out = []; for(const r of e.rects.filter((r, i, a)=>i % ceil(a.length/8)===0)){ const x = (r.left+r.right)/2, y = (r.top+r.bottom)/2, st = D.elementsFromPoint(x, y), i = st.findIndex(q=>q===e.el||(own&&q.contains(e.el))), c = [];
if(i < 0||st.slice(0, i).some(k=>!k.contains(e.el)&&!e.el.contains(k)&&(l=>!l||l.some(v=>v[3] > 0.99))(layersAt(k, x, y)))) continue;
for(const k of st.slice(i)){ const l = layersAt(k, x, y); if(!l) return null; c.push(...l.filter(v=>v[3] > 0)); if(l.some(v=>v[3] > 0.99)) break; }
out.push(c.reverse().reduce((u, t)=>over(t, u), [255, 255, 255, 1])); }
return out.length?out:own?null:(b=>b&&[b])(bgOf(e.el)); };
const det = m=>Math.sqrt(abs(m.a*m.d-m.b*m.c)), scMemo = new Map(), scaleOf = el=>{
if(!el||el===html||!(el instanceof Element)) return 1; if(scMemo.has(el)) return scMemo.get(el); let v;
if(el instanceof SVGGraphicsElement&&el.ownerSVGElement){ const m = el.getScreenCTM(); v = m?det(m):1; }
else { const cs = gcs(el), k = cs.scale&&cs.scale!=='none'?cs.scale.split(' ').map(parseFloat):null; v = scaleOf(el.parentElement)*(cs.transform!=='none'?det(new DOMMatrix(cs.transform)):1)*(k?Math.sqrt(abs(k[0]*(k[1] ?? k[0]))):1); }
scMemo.set(el, v); return v; };
const svgCores = el=>{ try {
const m = el.getScreenCTM(), n = min(el.getNumberOfChars(), 300); if(!m||!n) return null; const turn = Math.atan2(m.b, m.a)*180/Math.PI;
if(![...Array(n).keys()].some(i=>{ const a = abs((el.getRotationOfChar(i)+turn) % 180); return a > 4&&a < 176; })) return null;
const fs = PF(gcs(el).fontSize)||16, out = [];
for(let i = 0; i < n; i++){ const a = el.getStartPositionOfChar(i), b = el.getEndPositionOfChar(i), dx = b.x-a.x, dy = b.y-a.y, len = Math.hypot(dx, dy); if(len < 0.5) continue;
const ux = dy/len, uy = -dx/len, c = new DOMPoint((a.x+b.x)/2+ux*fs*0.35, (a.y+b.y)/2+uy*fs*0.35).matrixTransform(m), half = 0.3*min(len, fs)*det(m);
out.push({ left: c.x-half, right: c.x+half, top: c.y-half, bottom: c.y+half, width: 2*half, height: 2*half, core: true }); }
return out.length?out:null; } catch { return null; } };
const map = new Map(), tw = D.createTreeWalker(D.body, NodeFilter.SHOW_TEXT);
for(let n = tw.nextNode(); n; n = tw.nextNode()){
const t = n.nodeValue.replace(/\s+/g, ' ').trim(), el = n.parentElement;
if(!t||!el||el.closest('script,style,noscript,[inert],[hidden],.sr-only,.visually-hidden,.gb-switch,details:not([open]) > :not(summary)')||srOnly(el)||(AB&&el.closest('[data-3d]'))) continue;
rg.selectNodeContents(n); let rs = [...rg.getClientRects()].filter(r=>r.width>=1&&r.height>=1); if(!rs.length) continue;
if(el instanceof SVGTextContentElement){ if(map.get(el)?.rects[0]?.core) rs = []; else { const g = svgCores(el); if(g) rs = g; } }
const cs = gcs(el); if(cs.visibility==='hidden') continue;
const sc = scaleOf(el), e = map.get(el)||{ el, cs, text: '', rects: [], nodes: [], size: PF(cs.fontSize), px: PF(cs.fontSize)*(abs(sc-1) < 0.02?1:sc), op: opac(el) }; e.text += (e.text?' ':'')+t; e.rects.push(...rs); e.nodes.push(n); map.set(el, e);
}
const T = [...map.values()], shown = T.filter(e=>e.op>=0.1), total = T.reduce((a, e)=>a+e.text.length, 0)||1;
const fold = shown.filter(e=>e.rects.some(r=>onFirst(r, e.el)));
const ov = html.scrollWidth-W; if(ov > 1&&!AB){
const clipX = a=>{ for(; a&&a!==D.body&&a!==html; a = a.parentElement){ const cs = gcs(a), b = bcr(a); if((/hidden|clip/.test(cs.overflowX)||/paint|strict|content/.test(cs.contain))&&b.left>=-1&&b.right<=W+1) return true; } return false; }, wide = [];
for(const e of qsa('*')){ if(e.closest('.gb-switch')) continue; const r = bcr(e);
for(const ps of ['', '::before', '::after']){ let L = r.left, R = r.right;
if(ps){ const cs = gcs(e, ps); if(/^(none|normal)$/.test(cs.content)||!/absolute|fixed/.test(cs.position)) continue; const len = v=>/%$/.test(v)?PF(v)*r.width/100:PF(v), w = PF(cs.width)||0, l = len(cs.left), rr = len(cs.right), bl = 2*(PF((cs.filter.match(/blur\(([\d.]+)px/)||[])[1])||0); L = (Number.isFinite(l)?r.left+l:Number.isFinite(rr)?r.right-rr-w:r.left)-bl; R = L+w+2*bl; }
else if(!r.width) continue;
const o = max(R-W, -L); if(o > 1&&!clipX(ps?e:e.parentElement)) wide.push({ n: sel(e)+ps, o }); } }
wide.sort((a, b)=>b.o-a.o); add('FAIL', 'overflow', `page scrolls sideways by ${ov}px; widest: ${wide.slice(0, 3).map(x=>`${x.n} (${round(x.o)}px past the edge)`).join(', ')||'not found'}`);
}
const hidden = T.filter(e=>e.op < 0.1&&e.rects[0].top < H&&e.text.length > 2); if(hidden.length) add('FAIL', 'hidden-first-screen', `${hidden.length} text block(s) on the first screen are invisible after load: ${hidden.slice(0, 3).map(e=>'"'+clip(e.text)+'"').join(', ')}`);
if((ar||want==='ar')&&!rtl) add('FAIL', 'dir', `${ar?'lang is ar':'the Arabic run'} but the page is not dir="rtl"`);
const arChars = shown.reduce((n, e)=>n+(e.text.match(/[\u0600-\u06FF]/g)||[]).length, 0);
if(want==='ar'&&!arChars) add('FAIL', 'ar-missing', 'the Arabic run shows no Arabic text; the page language is Arabic, so its copy is Arabic');
if(!AB&&![...qda('h1')].some(vis)) add('WARN', 'no-h1', "no visible h1; a screen reader user finds the page by its h1 (copied from the hero, which shows none at its top? add one, visually hidden if need be)");
const tally = key=>{ const m = new Map(); for(const e of T) m.set(key(e), (m.get(key(e))||0)+e.text.length); return [...m.entries()].sort((a, b)=>b[1]-a[1]); };
const rpx = e=>round(e.px), sizes = [...new Set(shown.filter(e=>e.text.length>=2).map(rpx))].sort((a, b)=>a-b);
const fams = tally(fam).filter(([, n])=>n/total>=0.02);
const vizLab = e=>{ const v = e.el.closest('[data-viz]'); return v&&e.text.replace(/\d[\d.,:%/]*\s*(?:[A-Za-z]{1,3}(?![A-Za-z])|دقيقة|دقائق|ساعة|ساعات)?/g, ' ').split(/[\s,;:·()+\-\u2212]+/).filter(Boolean).length<=3?v:null; };
const words = e=>e.text.split(/\s+/).filter(w=>/[\p{L}\p{N}]/u.test(w)).length, isLabel = e=>e.cs.textTransform==='uppercase'||(/\p{Lu}/u.test(e.text)&&!/\p{Ll}/u.test(e.text))||(PF(e.cs.letterSpacing)||0)>=e.size*0.05||!!e.el.closest('h1,h2,h3,h4,h5,h6,[role=heading],th,caption,legend,label,button,[role=button]');
const prosey = e=>words(e)>=6&&!isLabel(e), bsz = e=>round(isSv(e.el)?e.px:e.size), share = ok=>{ const m = new Map(); for(const e of shown) if(!vizLab(e)&&ok(e)) m.set(bsz(e), (m.get(bsz(e))||0)+e.text.length); return [...m.entries()].sort((a, b)=>b[1]-a[1]||a[0]-b[0])[0]?.[0] ?? null; };
const body = share(prosey), labelPx = share(e=>words(e)>=1), big = max(...shown.map(e=>e.size), 0);
const bodyFloor = ar||want==='ar'?17:16;
const setBy = ()=>{ const m = new Map(); for(const e of shown) if(!vizLab(e)&&bsz(e)===body&&prosey(e)) m.set(sel(e.el), (m.get(sel(e.el))||0)+e.text.length); return [...m.entries()].sort((a, b)=>b[1]-a[1]).slice(0, 3).map(([k])=>k).join(', '); };
const shownPx = v=>(v == null?v:AB?round(v*k*10)/10:v), bodyAt = shownPx(body), atW = AB?`, ${bodyAt}px as shown ${AB.display}px wide`:'';
if(body&&bodyAt < bodyFloor) add('FAIL', 'body-size', `running text (blocks of 6 words or more) is set at ${body}px${atW}, by ${setBy()}; body is ${bodyFloor}px or more (${bodyFloor===17?'Arabic':'English'}), labels and data may stay at 14px when the running text is body size`);
const pxs = e=>`${round(e.px*10)/10}px${e.px!==e.size?` (${e.size}px scaled)`:''}${AB?`, ${round(e.px*k*10)/10}px as shown ${AB.display}px wide`:''}`;
const tiny = shown.filter(e=>e.px*k < 13.9&&e.text.trim().length>=2&&!e.el.closest('sup, sub'));
if(tiny.length) add('FAIL', 'small-text', `${tiny.length} text block(s) read under 14px as rendered: ${tiny.slice(0, 3).map(e=>'"'+clip(e.text)+'" '+pxs(e)).join(', ')}; nothing read goes under 14px (a transform or an SVG viewBox shrinks text too)`);
const blurOf = el=>{ for(let a = el, d = 0; a&&a!==D.body&&d < 8; a = a.parentElement, d++) if(/blur\(/.test(gcs(a).filter)) return true; return false; };
const blurred = shown.filter(e=>e.text.length>=2&&e.op>=0.1&&blurOf(e.el));
if(blurred.length) add('FAIL', 'blurred-text', `${blurred.length} text block(s) sit under a blur filter: ${blurred.slice(0, 3).map(e=>'"'+clip(e.text)+'"').join(', ')}; never blur text: show it sharp, or hide it (and say what is hidden in words)`);
const low = [], ground = [], pc = peOn(); let unmeasured = 0;
const PY = scrollY, PX = scrollX, picBg = el=>{ for(let a = el; a&&a!==html; a = a.parentElement) if(/url\(/.test(gcs(a).backgroundImage)) return true; return false; };
const underText = e=>{ // v23: the layer painted under the text
const covers = (k, r)=>{ const b = bcr(k); return min(b.bottom, r.bottom)-max(b.top, r.top)>=0.6*r.height&&min(b.right, r.right)-max(b.left, r.left)>=0.6*min(r.width, b.width||1e9); }; // a stroke or a dot through the glyphs is text-overlap, not the ground
const pin = pinned(e.el), cols = []; let other = false, pic = false, flat = true, seen = 0, hid = 0;
for(const r of e.rects.filter((r, i, a)=>i % ceil(a.length/4)===0)){ let x = r.left < W&&r.right > 0?(max(r.left, 0)+min(r.right, W))/2:(r.left+r.right)/2, y = (r.top+r.bottom)/2; // the part on screen when it runs off the side
if(!pin){ const ty = y < 0||y>=H?max(0, y+PY-H/2):PY, tx = x < 0||x>=W?max(0, x+PX-W/2):PX; if(scrollX!==tx||scrollY!==ty) scrollTo({ top: ty, left: tx, behavior: 'instant' }); y += PY-scrollY; x += PX-scrollX; } if(x < 0||x>=W||y < 0||y>=H) continue;
const dx = pin?0:PX-scrollX, dy = pin?0:PY-scrollY, rv = { left: r.left+dx, right: r.right+dx, top: r.top+dy, bottom: r.bottom+dy, width: r.width, height: r.height };
const st = D.elementsFromPoint(x, y), i = st.indexOf(e.el); if(i < 0) continue; if(st.slice(0, i).some(k=>!k.contains(e.el)&&!e.el.contains(k)&&covers(k, rv)&&(l=>!l||l.some(v=>v[3] > 0.99))(layersAt(k, x, y)))){ hid++; continue; } seen++;
const c = []; let shut = false; for(const k of st.slice(i)){ if(k!==e.el&&!k.contains(e.el)&&!covers(k, rv)) continue; const l = layersAt(k, x, y); if(!k.contains(e.el)&&(!l||l.some(v=>v[3] > 0.05))) other = true; if(!l){ shut = true; flat = false; pic ||= k.matches('img,video,canvas,image,picture')||/url\(/.test(gcs(k).backgroundImage); break; } c.push(...l.filter(v=>v[3] > 0)); if(l.some(v=>v[3] > 0.99)) break; }
if(!shut) cols.push(c.reverse().reduce((u, t)=>over(t, u), [255, 255, 255, 1])); }
scrollTo({ top: PY, left: PX, behavior: 'instant' }); return { other, pic, cols: flat?cols:[], under: hid > 0&&!seen }; };
const cutOf = el=>el.closest('[data-cut]')&&!el.closest('figcaption,caption,[data-caption],label');
for(const e of shown){
if(AB&&e.el.closest('[data-emboss],[data-foil]')){ exempt.push(`"${clip(e.text)}" (${e.el.closest('[data-emboss]')?'emboss':'foil'})`); continue; }
if(cutOf(e.el)){ exempt.push(`"${clip(e.text)}" (cut)`); continue; } // a culled idea's own drawing, faded on purpose; its caption is still read
const svgT = isSv(e.el), paint = svgT?e.cs.fill:e.cs.webkitTextFillColor||e.cs.color, isCol = v=>/^(rgb|#|hsl|color\(|lab|lch|oklab|oklch)/.test(v||''); let fg = isCol(paint)?rgba(paint):null;
if(fg) fg[3] *= e.op*(svgT?+e.cs.fillOpacity:1);
{ const sp = svgT?e.cs.stroke:e.cs.webkitTextStrokeColor, sw = parseFloat(svgT?e.cs.strokeWidth:e.cs.webkitTextStrokeWidth)||0; if((!fg||fg[3] < 0.05)&&sw > 0&&isCol(sp)){ fg = rgba(sp); fg[3] *= e.op*(svgT?+e.cs.strokeOpacity||1:1); } }
const halo = svgT&&/^stroke/.test(e.cs.paintOrder)&&e.cs.stroke!=='none'&&PF(e.cs.strokeWidth)*scaleOf(e.el)>=3?rgba(e.cs.stroke):null; // a knock-out halo is the text's ground
const own = !halo&&!AB&&!svgT?underText(e):null; if(own?.under) continue; // covered-content judges text under an opaque layer
const anc = !own?.other&&!svgT&&(b=>b&&[b])(bgOf(e.el)), pic = !!own?.pic||(!own?.other&&!AB&&picBg(e.el));
const bgs = halo&&halo[3] > 0.95?[halo]:AB?bgAt(e):svgT?null:own?.other?(own.cols.length?own.cols:null):anc||null, bg = bgs?.[0], w = +e.cs.fontWeight, need = e.size*k>=24||(e.size*k>=18.66&&w>=700)?3:4.5;
if(!bg||!fg||fg[3] < 0.05){ const c = clipOf(e.el), rs = e.rects.map(r=>[max(r.left, c.left, 0), max(r.top, c.top, 0), min(r.right, c.right, W), min(r.bottom, c.bottom, H)]).filter(([l, t, r2, b])=>r2-l>=2&&b-t>=2); if(!fg||fg[3] < 0.05||e.rects.some(r=>r.top>=H)) unmeasured++; else if(rs.length&&!(h=>h&&pinned(h)&&!pinned(h).contains(e.el))(D.elementFromPoint((rs[0][0]+rs[0][2])/2, (rs[0][1]+rs[0][3])/2))) ground.push({ text: clip(e.text), fg, need, pic, rects: rs.map(([l, t, r2, b])=>[l, t, r2-l, b-t].map(Math.round)) }); continue; }
const r = min(...bgs.map(b=>ratio(over(fg, b), b))); if(r < need) low.push(`"${clip(e.text)}" ${r.toFixed(2)}:1 needs ${need}${own?.other?' (on the layer painted under it)':''}${e.el.closest('[data-cut]')?' (a caption of a cut idea: fade only the drawing)':e.op < 0.95&&D.querySelector('[data-cut]')?' (faded: on a cut idea fade only the drawing, data-cut)':''}`);
}
pc.remove();
if(low.length) add('FAIL', 'contrast', `${low.length} text block(s) under AA: ${low.slice(0, 4).join('; ')}`);
if(unmeasured) add('WARN', 'contrast-unmeasured', `${unmeasured} text block(s) on an image or gradient could not be sampled (below the first screen, or a gradient fill): check them by eye at the darkest and lightest point; body text belongs on a solid or glass panel`);
const ctl = [...qda('a[href],button,input:not([type=hidden]),select,textarea,[role=button],[role=tab],[role=switch],[role=checkbox],[tabindex]:not([tabindex="-1"])')].filter(vis).filter(e=>!e.closest('.gb-switch')&&!srOnly(e)).filter(e=>!(e.tagName==='A'&&gcs(e).display==='inline'&&e.closest('p,li')));
const hitBox = e=>{ const r = bcr(e), lab = e.closest('label')||(e.id&&D.querySelector(`label[for="${CSS.escape(e.id)}"]`)); if(!lab) return r; const q = bcr(lab); return { width: max(r.width, q.width), height: max(r.height, q.height) }; };
const need = mobile?44:24, small = AB?[]:ctl.filter(e=>{ const r = hitBox(e); return gcs(e).pointerEvents!=='none'&&(round(r.width) < need||round(r.height) < need); }); // v23: WCAG 2.5.8
if(small.length) add('FAIL', 'target-size', `${small.length} control(s) under ${need}x${need}px${mobile?' on the phone (tap targets are 44px)':''}: ${small.slice(0, 3).map(e=>{ const r = hitBox(e); return sel(e)+' '+round(r.width)+'x'+round(r.height); }).join(', ')}`);
const noAlt = [...qda('img:not([alt]),[role=img]:not([aria-label]):not([aria-labelledby]),svg[role=img]:not([aria-label]):not([aria-labelledby])')].filter(e=>!e.closest('.gb-switch,[aria-hidden="true"]')&&vis(e)&&!(isSv(e)&&e.querySelector(':scope > title')?.textContent.trim()));
if(noAlt.length) add('FAIL', 'alt-missing', `${noAlt.length} image(s) with no alt text: ${noAlt.slice(0, 3).map(sel).join(', ')}; describe what it shows in alt, or alt="" when it is decoration`);
const CTL = 'a[href],button,input:not([type=hidden]),select,textarea,[role=button],[role=link],[role=tab],[role=switch],[role=checkbox],[role=menuitem],[tabindex]:not([tabindex^="-"])';
if(mobile){
const M = 16, near = [], seen = new Set(), skipEl = el=>el.closest('svg,canvas,[data-viz],[data-bleed],[aria-hidden="true"],.gb-switch')||moving(el, false);
const note = (key, label, l, r)=>{ if(seen.has(key)) return; const g = [l < M-0.5&&l > -W?`${max(0, round(l))}px from the left`:'', r > W-M+0.5&&r < 2*W?`${max(0, round(W-r))}px from the right`:''].filter(Boolean); if(g.length){ seen.add(key); near.push(`${label} ${g.join(', ')}`); } };
for(const e of shown){ if(e.text.length < 2||skipEl(e.el)) continue; const rs = e.rects.filter(r=>r.right > 0&&r.left < W); if(rs.length) note(e.el, `"${clip(e.text)}"`, min(...rs.map(r=>r.left)), max(...rs.map(r=>r.right))); }
const painted = el=>{ const cs = gcs(el); if(cs.boxShadow!=='none'||(cs.backgroundImage!=='none'&&!/url\(/.test(cs.backgroundImage))) return true; if(['Left', 'Right'].some(sd=>PF(cs['border'+sd+'Width'])>=1&&rgba(cs['border'+sd+'Color'])[3] > 0.3)) return true; const c = rgba(cs.backgroundColor); if(c[3] < 0.3) return false; const u = bgOf(el.parentElement); return !u||[0, 1, 2].some(k=>abs(c[k]-u[k]) > 6); };
for(const el of qsa('*')){
if(el.matches('img,video,picture,canvas,svg,iframe')||skipEl(el)||srOnly(el)||gcs(el).visibility==='hidden'||opac(el) < 0.1) continue;
const r = bcr(el); if(r.width < 8||r.height < 8||r.right<=0||r.left>=W||(r.left<=1&&r.right>=W-1)) continue;
if(painted(el)&&(txtOf(el).trim()||el.querySelector('img,svg,video,canvas,'+CTL))) note(el, sel(el), r.left, r.right);
else if(el.matches(CTL)){ const icons = [...el.querySelectorAll('svg,img')].map(bcr).filter(q=>q.width>=1); if(icons.length) note(el, sel(el), min(...icons.map(q=>q.left)), max(...icons.map(q=>q.right))); else if(!txtOf(el).trim()) note(el, sel(el), r.left, r.right); }
}
if(near.length) add('FAIL', 'side-margin', `${near.length} item(s) within 16px of the screen's side: ${near.slice(0, 4).join('; ')}; keep 16px side margins on the phone (only a full-bleed background or photo runs to the edge)`);
}
const controls = [...qda(CTL)].filter(e=>!e.closest('.gb-switch,[inert],[hidden],[aria-hidden="true"]')&&!srOnly(e)&&gcs(e).visibility!=='hidden'&&opac(e)>=0.1&&onFirst(bcr(e), e));
const navOf = e=>{ const n = e.closest('nav,[role=navigation],[role=tablist]'), p = n&&pinned(n); if(!p) return null; const r = bcr(p); return r.top > H*0.5&&r.bottom>=H-48?p:null; };
const langOf = e=>{ const c = e.closest(CTL)||e, l = c.getAttribute('lang')||c.getAttribute('hreflang'); return (l&&!html.lang.toLowerCase().startsWith(l.toLowerCase().slice(0, 2)))||/(^|[-_\s])(lang|language|locale)([-_\s]|$)/i.test(cls(c)+' '+c.id)||/language|اللغة/i.test(c.getAttribute('aria-label')||'')||/^(english|en|ar|ع|عربي|العربية)$/i.test(txtOf(c).trim())?'lang':null; };
const rowOf = e=>{ for(let a = e.parentElement, d = 0; a&&a!==D.body&&d < 5; a = a.parentElement, d++){ const n = a.querySelectorAll(CTL).length; if(n > 3) return null; if(n>=2&&bcr(a).height<=200&&(a.matches('li,tr,[role=row],[role=listitem],[role=option]')||[...(a.parentElement?.children||[])].some(k=>k!==a&&k.tagName===a.tagName&&cls(k)===cls(a)))) return a; } return null; };
const units = (list, key)=>new Set(list.map(x=>key(x))).size, ctlUnits = units(controls, e=>navOf(e)||langOf(e)||e);
const markish = k=>{ const cs = gcs(k); return bga(cs) > 0.3||['Top', 'Right', 'Bottom', 'Left'].some(sd=>PF(cs['border'+sd+'Width'])>=2&&rgba(cs['border'+sd+'Color'])[3] > 0.3); };
const onPic = e=>{ const v = vizLab(e); if(!v) return null; if(e.el.closest('svg,canvas')) return v; for(let a = e.el, d = 0; a&&a!==v; a = a.parentElement, d++){ if(/absolute|fixed/.test(gcs(a).position)) return v; if(d < 4&&markish(a)&&[...(a.parentElement?.children||[])].filter(k=>k.tagName===a.tagName&&cls(k)===cls(a)).length>=3) return v; } return null; };
const textUnits = units(fold, e=>navOf(e.el)||onPic(e)||(e.el.closest(CTL)&&langOf(e.el))||e);
const box = (r, k = 0)=>({ l: r.left, t: r.top+r.height*k, r: r.right, b: r.bottom-r.height*k }), area = x=>max(0, x.r-x.l)*max(0, x.b-x.t);
const meet = (a, b)=>({ w: min(a.r, b.r)-max(a.l, b.l), h: min(a.b, b.b)-max(a.t, b.t) }), cut = (x, c)=>({ l: max(x.l, c.left), t: max(x.t, c.top), r: min(x.r, c.right), b: min(x.b, c.bottom) });
const caseOf = e=>{ const t = e.text.slice(0, 200)||'x', tt = e.cs.textTransform; return tt==='uppercase'?t.toUpperCase():tt==='lowercase'?t.toLowerCase():tt==='capitalize'?t.replace(/(^|\s)(\S)/g, (m, a, b)=>a+b.toUpperCase()):t; };
const inkMemo = new Map(), inkOf = e=>{ const k = e.cs.font+'|'+e.cs.textTransform+'|'+e.text.slice(0, 80); if(inkMemo.has(k)) return inkMemo.get(k); cx.font = e.cs.font; const m = cx.measureText(caseOf(e)), fa = m.fontBoundingBoxAscent, fd = m.fontBoundingBoxDescent, v = fa+fd > 0?{ fa, fd, a: min(fa, m.actualBoundingBoxAscent), d: min(fd, m.actualBoundingBoxDescent) }:null; inkMemo.set(k, v); return v; };
const inkRect = (e, r)=>{ if(r.core) return { l: r.left, r: r.right, t: r.top, b: r.bottom }; const k = inkOf(e); if(!k) return box(r, 0.18); const s = r.height/(k.fa+k.fd), base = r.top+k.fa*s; return { l: r.left, r: r.right, t: base-k.a*s, b: base+k.d*s }; };
const ink = (k, f)=>{ const cs = gcs(k), c = cs[f]; return c==='none'?0:(/^url/.test(c)?1:rgba(c)[3])*+cs[f+'Opacity']*opac(k); };
const knock = el=>{ for(let a = el, d = 0; a&&d < 3&&a!==D.body&&!a.matches('[data-viz]'); a = a.parentElement, d++){ const cs = gcs(a), sh = [...cs.textShadow.matchAll(/(-?[\d.]+)px (-?[\d.]+)px ([\d.]+)px/g)];
if(bga(cs) > 0.5||(/^stroke/.test(cs.paintOrder)&&((cs.stroke!=='none'&&PF(cs.strokeWidth) > 0)||PF(cs.webkitTextStrokeWidth) > 0))||sh.some(m=>+m[3]>=2)||sh.length>=4) return true;
const t = bcr(a); for(let p = a.previousElementSibling, i = 0; p&&i < 3; p = p.previousElementSibling, i++){ const q = bcr(p); if(p.matches('rect,path,ellipse,circle,polygon')&&ink(p, 'fill') > 0.5&&q.left<=t.left+2&&q.right>=t.right-2&&q.top<=t.top+t.height/2&&q.bottom>=t.bottom-t.height/2) return true; } } return false; };
const lay = shown.filter(e=>e.op>=0.1).map(e=>({ e, pin: pinned(e.el), viz: e.el.closest('[data-viz]'), ko: e.el.closest('[data-viz]')?knock(e.el):isSv(e.el)&&/^stroke/.test(e.cs.paintOrder)&&e.cs.stroke!=='none'&&PF(e.cs.strokeWidth) > 0, bx: e.rects.map(r=>Object.assign(cut(inkRect(e, r), clipOf(e.el)), { core: r.core })).filter(x=>x.r-x.l>=1&&x.b-x.t>=1) })).filter(x=>x.bx.length);
const tilt = a=>{ const cs = gcs(a), m = cs.transform!=='none'?new DOMMatrix(cs.transform):null; return !!(m&&(abs(m.b) > 0.01||abs(m.c) > 0.01))||(!!cs.rotate&&cs.rotate!=='none'&&abs(PF(cs.rotate.split(' ').pop()) % 360) > 0.5); };
const flatInk = new Map(), flatBox = new Map(), tilted = [...qsa('*')].filter(a=>!(isSv(a))&&tilt(a)), tiltSet = new Set(tilted);
const rotOf = el=>{ let v = null; if(!tiltSet.size) return v; for(let a = el; a&&a!==D.body; a = a.parentElement) if(tiltSet.has(a)) v = a; return v; };
if(tilted.length){
const props = ['transition', 'transform', 'rotate'], kept = tilted.map(a=>props.map(p=>[p, a.style.getPropertyValue(p), a.style.getPropertyPriority(p)]));
for(const a of tilted) for(const p of props) a.style.setProperty(p, 'none', 'important');
const flatClip = el=>{ let c = { top: -1e9, left: -1e9, bottom: 1e9, right: 1e9 }; for(let a = el; a&&a!==D.body&&a!==html; a = a.parentElement){ const cs = gcs(a); if(/(hidden|auto|scroll|clip)/.test(cs.overflowX+cs.overflowY)){ const b = bcr(a); c = { top: max(c.top, b.top), left: max(c.left, b.left), bottom: min(c.bottom, b.bottom), right: min(c.right, b.right) }; } } return c; };
for(const e of shown) if(rotOf(e.el)){ const c = flatClip(e.el); flatInk.set(e, e.nodes.flatMap(n=>{ rg.selectNodeContents(n); return [...rg.getClientRects()]; }).filter(r=>r.width>=1&&r.height>=1).map(r=>cut(inkRect(e, r), c)).filter(x=>x.r-x.l>=1&&x.b-x.t>=1)); }
if(AB) for(const e of shown) for(let a = e.el, top = rotOf(e.el); top&&a; a = a===top?null:a.parentElement){ const cs = gcs(a); if(bga(cs) > 0.3||PF(cs.borderTopWidth)>=1||cs.boxShadow!=='none'||/hidden|clip/.test(cs.overflowX+cs.overflowY)){ flatBox.set(e, { a, ...box(bcr(a)) }); break; } }
tilted.forEach((a, i)=>{ for(const [p, v, pr] of kept[i].slice(1)) a.style.setProperty(p, v, pr); void a.offsetWidth; const [p, v, pr] = kept[i][0]; a.style.setProperty(p, v, pr); });
}
const gBox = e=>{ if(!rotOf(e.el)) return e.rects.map(r=>(isSv(e.el)||r.core?inkRect(e, r):box(r, 0.18))); const o = [];
for(const n of e.nodes) for(let i = 0; i < n.nodeValue.length&&o.length < 300; i++){ if(!n.nodeValue[i].trim()) continue; rg.setStart(n, i); rg.setEnd(n, i+1); const q = rg.getBoundingClientRect(), dx = q.width/4, dy = q.height/4; if(dx) o.push({ l: q.left+dx, r: q.right-dx, t: q.top+dy, b: q.bottom-dy }); }
return o; };
const flatHit = (A, C)=>(flatInk.get(A.e)||[]).some(a=>(flatInk.get(C.e)||[]).some(b=>{ const m = meet(a, b); return m.w>=3&&m.h>=3; }));
const solid = (el, other)=>{ for(let a = el; a&&a!==D.body&&!a.contains(other); a = a.parentElement){ const cs = gcs(a); if(bga(cs) > 0.9||cs.backdropFilter!=='none'||cs.backgroundImage!=='none') return true; } return false; };
const branch = (n, other, h)=>{ for(let a = n; a&&a!==D.body; a = a.parentElement){ if(a.contains(other)) return false; if(a.contains(h)) return true; } return false; };
const behind = (x, y, p, q, both)=>{ const h = D.elementFromPoint(x, y); return !!h&&((branch(p, q, h)&&solid(p, q))||(!!both&&branch(q, p, h)&&solid(q, p))); };
const hitBy = (A, bx, inside, other)=>A.bx.some(a=>bx.some(b=>{ const m = meet(a, b); return m.w>=3&&m.h>=3&&!(inside&&!a.core&&b.l<=a.l+2&&b.r>=a.r-2&&b.t<=a.t+2&&b.b>=a.b-2)&&!(other&&behind(max(a.l, b.l)+m.w/2, max(a.t, b.t)+m.h/2, A.e.el, other, !inside)); }));
const SX = scrollX, SY = scrollY, ownShape = (el, k)=>{ const d = el.closest('[data-on-shape]'), v = d?.dataset.onShape.trim(), t = el.closest('textPath')?.getAttribute('href'); try { if(d&&(v?[...qda(v)].some(s=>s.contains(k)):!txtOf(k).trim())) return true; } catch {} return !!t&&D.getElementById(t.slice(1))===k; };
const bm = new Map(), band = (A, k)=>{ if(!(isGeo(k))) return false; let m = bm.get(A.e.el); if(!m) bm.set(A.e.el, m = new Map()); if(!m.has(k)){ const c = k.getScreenCTM()?.inverse(), cs = gcs(k), on = (x, y)=>{ const p = new DOMPoint(x+SX-scrollX, y+SY-scrollY).matrixTransform(c); return (cs.stroke!=='none'&&k.isPointInStroke(p))||(cs.fill!=='none'&&k.isPointInFill(p)); };
m.set(k, !!c&&A.bx.every(b=>[[b.l+1, b.t+1], [b.r-1, b.t+1], [b.l+1, b.b-1], [b.r-1, b.b-1]].every(([x, y])=>on(x, y)))); } return m.get(k); };
const overlaps = new Set();
for(let i = 0; i < lay.length; i++) for(let j = i+1; j < lay.length; j++){ const A = lay[i], C = lay[j], ca = A.e.el.closest(CTL); if(A.pin!==C.pin||A.e.el.contains(C.e.el)||C.e.el.contains(A.e.el)||(ca&&ca===C.e.el.closest(CTL)&&[A.e.el, C.e.el].some(x=>{ for(let a = x; a&&a!==ca; a = a.parentElement) if(/absolute|fixed/.test(gcs(a).position)) return true; return false; }))) continue; const rot = rotOf(A.e.el); if(rot&&rot===rotOf(C.e.el)?flatHit(A, C):hitBy(A, C.bx, false, C.e.el)) overlaps.add(`"${clip(A.e.text)}" and "${clip(C.e.text)}"`); }
const veil = [...qsa('*')].filter(k=>{ const r = bcr(k); return gcs(k).pointerEvents==='none'&&r.width>=W*0.9&&r.height>=min(H, D.body.offsetHeight)*0.9&&!txtOf(k).trim(); });
const ctlBox = ctl.filter(c=>opac(c)>=0.1&&!(isSv(c)&&c.localName!=='svg')).map(c=>({ c, pin: pinned(c), bx: [...c.getClientRects()].map(r=>cut({ l: r.left+1, t: r.top+1, r: r.right-1, b: r.bottom-1 }, clipOf(c))).filter(x=>area(x) > 0) }));
for(const A of lay) for(const C of ctlBox){ const lab = A.e.el.closest('label,legend'); if(A.pin!==C.pin||C.c.contains(A.e.el)||A.e.el.contains(C.c)||(lab&&(lab.control===C.c||lab.contains(C.c)))) continue; if(hitBy(A, C.bx, true, C.c)) overlaps.add(`"${clip(A.e.text)}" and ${sel(C.c)}`); }
const marks = [...qsa('*')].filter(m=>{ if(m.closest('.gb-switch')||m.matches(CTL)) return false; const r = bcr(m); if(r.width < 4||r.height < 4||r.width > 40||r.height > 40) return false; const cs = gcs(m); if(cs.visibility==='hidden'||opac(m) < 0.25) return false; if(isSv(m)) return m.matches('circle,ellipse,rect,polygon,path,image,use')&&(m.matches('image,use')||ink(m, 'fill')>=0.25||ink(m, 'stroke')>=0.25); return !m.children.length&&!m.textContent.trim()&&(bga(cs) > 0.5||cs.backgroundImage!=='none'); }).map(m=>({ m, pin: pinned(m), r: cut(box(bcr(m)), clipOf(m)) })).filter(k=>area(k.r) > 0);
const inFill = (k, x, y)=>{ const m = k.getScreenCTM(); return !!m&&k.isPointInFill(new DOMPoint(x, y).matrixTransform(m.inverse())); };
for(const A of lay) for(const K of marks){ if(A.pin!==K.pin||A.e.el.contains(K.m)||ownShape(A.e.el, K.m)||(A.ko&&K.m.closest('[data-viz]')===A.viz)) continue; if(A.bx.some(a=>{ const m = meet(a, K.r), x = max(a.l, K.r.l)+m.w/2, y = max(a.t, K.r.t)+m.h/2; return area(K.r) < area(a)&&m.w > 0&&m.h > 0&&m.w*m.h>=max(12, area(K.r)*0.25)&&!(isSv(A.e.el)&&isGeo(K.m)&&!inFill(K.m, x, y))&&!behind(x, y, A.e.el, K.m); })) overlaps.add(`"${clip(A.e.text)}" and a ${K.m.localName}${cls(K.m).trim()?'.'+cls(K.m).trim().split(/\s+/)[0]:''}`); }
const pe = peOn();
const jobs = [], X0 = scrollX, Y0 = scrollY, solidHit = (k, x, y)=>{ if(isGeo(k)){ const cs = gcs(k), c = k.getScreenCTM()?.inverse(), p = c&&new DOMPoint(x, y).matrixTransform(c); return !!p&&['fill', 'stroke'].some(f=>cs[f]!=='none'&&cs[f+'Opacity']*opac(k) > 0.9&&k[f==='fill'?'isPointInFill':'isPointInStroke'](p)); } if(isSv(k)) return false; const cs = gcs(k); return k.matches('img,video,canvas,iframe')||bga(cs)>=0.6||cs.backdropFilter!=='none'||(cs.backgroundImage!=='none'&&!/transparent|rgba\([^)]*,\s*0\)/.test(cs.backgroundImage)); };
const paints = (k, x, y)=>{ if(isGeo(k)){ const m = k.getScreenCTM(); return ink(k, 'fill')>=0.25&&!!m&&k.isPointInFill(new DOMPoint(x, y).matrixTransform(m.inverse())); } if(opac(k) < 0.25) return false; if(k.matches('image,img,video,canvas,iframe')) return true; if(isSv(k)) return false; const cs = gcs(k), r = bcr(k); if(bga(cs)*opac(k) > 0.3||(cs.backgroundImage!=='none'&&!/transparent|rgba\([^)]*,\s*0\)/.test(cs.backgroundImage))) return true; return [['Top', y-r.top], ['Bottom', r.bottom-y], ['Left', x-r.left], ['Right', r.right-x]].some(([sd, d])=>{ const bw = PF(cs['border'+sd+'Width']); return bw > 0&&d<=bw&&rgba(cs['border'+sd+'Color'])[3] > 0.3; }); };
const hair = k=>!!AB&&!txtOf(k).trim()&&(min(bcr(k).width, bcr(k).height)<=2||(isGeo(k)&&(k.matches('line,polyline')||ink(k, 'fill') < 0.25)&&PF(gcs(k).strokeWidth)*scaleOf(k)<=2));
const kin = (A, k)=>!k||hair(k)||[k, A.e.el].some(x=>x.closest?.('[data-bleed]'))||ownShape(A.e.el, k)||veil.some(v=>v.contains(k))||k===A.e.el||k.contains(A.e.el)||A.e.el.contains(k)||pinned(k)!==A.pin||k.closest('.gb-switch')||opac(k) < 0.1||(mv=>mv&&!mv.contains(k))(moving(A.e.el, true));
const label = k=>`a ${k.localName}${cls(k).trim()?'.'+cls(k).trim().split(/\s+/)[0]:''}`, hits = new Map(), hit = (A, k)=>{ const key = `"${clip(A.e.text)}" and ${label(k)}`; hits.set(key, (hits.get(key)||0)+1); };
if(AB){ const pics = [...qsa('svg,img,div,span,i,b')].filter(m=>{ const r = bcr(m), cs = gcs(m), a = r.width*r.height; return a>=64&&a<=W*H/4&&!hair(m)&&opac(m)>=0.25&&!m.closest('.gb-switch,[data-viz]')&&(m.matches('svg:not(svg svg),img')||(!m.children.length&&!m.textContent.trim()&&(bga(cs) > 0.5||cs.backgroundImage!=='none'))); });
for(const A of lay) for(const m of pics){ if(m.closest('[data-bleed]')||A.e.el.closest('[data-bleed]')||m.contains(A.e.el)||A.e.el.contains(m)||ownShape(A.e.el, m)||pinned(m)!==A.pin) continue; const k = box(bcr(m)), hs = [];
for(const a of A.bx){ const o = meet(a, k); if(o.w>=3&&o.h>=3) for(let i = 0; i < 9; i++){ const x = a.l+(a.r-a.l)*(i % 3+0.5)/3, y = a.t+(a.b-a.t)*(floor(i/3)+0.5)/3, st = D.elementsFromPoint(x, y), ti = st.indexOf(A.e.el); if(ti < 0) continue; const u = st.slice(ti+1).find(q=>q.matches('use,image')||paints(q, x, y)); hs.push(u&&m.contains(u)?u:null); } }
if(hs.filter(Boolean)[1]&&(m.localName==='img'||new Set(hs).size > 1)) overlaps.add(`"${clip(A.e.text)}" and ${label(m)}`); } }
const glyphs = lay.map(A=>({ A, g: (AB&&rotOf(A.e.el)?gBox(A.e):A.e.rects.map(r=>{ const q = inkRect(A.e, r), h = (q.b-q.t)*(AB&&A.e.px*k>=24?0.04:0.15); return { ...q, t: q.t+h, b: q.b-h }; })).map(q=>({ l: q.l+scrollX, r: q.r+scrollX, t: q.t+scrollY, b: q.b+scrollY })).filter(g=>g.r-g.l>=2&&g.b > g.t) }));
for(const { A, g } of glyphs) for(const b of g) for(let i = 0; i < 6; i++) for(const f of [0, 1]) jobs.push({ x: b.l+(b.r-b.l)*(i+0.5)/6, y: b.t+(b.b-b.t)*f, fix: !!A.pin, fn: (st, x, y)=>{ const ti = st.indexOf(A.e.el); for(let j = 0; j < ti; j++) if(!kin(A, st[j])&&paints(st[j], x, y)){ hit(A, st[j]); break; } } });
const thin = [...qsa('line,polyline,path,polygon,circle,ellipse,rect,div,span,i,b,hr')].filter(k=>{ if(k.closest('.gb-switch,defs,clipPath,mask,marker,pattern,symbol')||opac(k) < 0.1) return false; const cs = gcs(k); if(cs.visibility==='hidden'||cs.display==='none') return false; if(isGeo(k)) return ink(k, 'stroke')>=0.25&&PF(cs.strokeWidth)*scaleOf(k)>=0.75; const r = bcr(k); return !k.children.length&&!k.textContent.trim()&&min(r.width, r.height)<=6&&max(r.width, r.height)>=10&&opac(k)>=0.25&&(bga(cs) > 0.3||PF(cs.borderLeftWidth)+PF(cs.borderTopWidth) > 0); });
for(const k of thin.slice(0, 600)){
let pts = []; const r = bcr(k);
if(!glyphs.some(({ g })=>g.some(b=>r.left+scrollX < b.r&&r.right+scrollX > b.l&&r.top+scrollY < b.b&&r.bottom+scrollY > b.t))) continue;
if(isGeo(k)){ const m = k.getScreenCTM(), len = k.getTotalLength?.()||0, n = min(300, ceil(len*scaleOf(k)/2)); if(m) for(let i = 0; i<=n; i++){ const p = k.getPointAtLength(len*i/max(1, n)).matrixTransform(m); pts.push([p.x+scrollX, p.y+scrollY]); } }
else { const v = r.height > r.width, n = min(300, ceil(max(r.width, r.height)/2)); for(let i = 0; i<=n; i++) pts.push(v?[r.left+r.width/2+scrollX, r.top+r.height*i/n+scrollY]:[r.left+r.width*i/n+scrollX, r.top+r.height/2+scrollY]); }
for(const [x, y] of pts) for(const { A, g } of glyphs) if(g.some(b=>x>=b.l&&x<=b.r&&y>=b.t&&y<=b.b)) jobs.push({ x, y, fix: !!A.pin, fn: (st, vx, vy)=>{ const ti = st.indexOf(A.e.el), ki = st.indexOf(k); if(ti < 0||ki < 0||kin(A, k)||(ki > ti&&((A.ko&&k.closest('[data-viz]')===A.viz)||band(A, k)))) return; if(ki < ti||!st.slice(ti, ki).some(o=>!o.contains(k)&&solidHit(o, vx, vy))) hit(A, k); } });
}
jobs.sort((a, b)=>(b.fix-a.fix)||a.y-b.y);
for(const j of jobs.slice(0, 20000)){ if(!j.fix&&(j.y-scrollY < 0||j.y-scrollY>=H)) scrollTo({ top: j.y-40, left: X0, behavior: 'instant' }); const x = j.x-scrollX, y = j.y-scrollY; if(x>=0&&x < W&&y>=0&&y < H) j.fn(D.elementsFromPoint(x, y), x, y); }
scrollTo({ top: Y0, left: X0, behavior: 'instant' }); pe.remove();
for(const [key, n] of hits) if(n>=2) overlaps.add(key);
if(AB){ const ch = [], tw = D.createTreeWalker(D.body, 4), g = D.createElement('canvas').getContext('2d', { willReadFrequently: true }); let n2 = 0;
for(let n = tw.nextNode(); n; n = tw.nextNode()){ const e = map.get(n.parentElement), f = e&&inkOf(e), t = n.nodeValue; for(let i = 0; i < min(t.length, 80); i++){ let r; if(f&&t[i].trim()&&e.op>=0.1&&e.px>=40&&e.px===e.size&&!(isSv(e.el))&&!rotOf(e.el)&&!e.el.closest('[data-mark],[data-logo],[data-brand],[data-bleed]')&&!/[\u0600-\u06FF]/.test(t)){ rg.setStart(n, i); rg.setEnd(n, i+1); r = rg.getBoundingClientRect(); } ch.push(r?.width?{ e, c: caseOf({ text: t[i], cs: e.cs }), r, y: r.top+f.fa*r.height/(f.fa+f.fd) }:null); } }
for(let i = 1; i < ch.length&&n2 < 40; i++){ const a = ch[i-1], b = ch[i]; if(!a||!b||abs(a.y-b.y) > 2||b.r.left < a.r.left) continue;
const m = x=>{ g.font = `${x.e.cs.fontStyle} ${x.e.cs.fontWeight} ${x.e.cs.fontSize} ${x.e.cs.fontFamily}`; return g.measureText(x.c); }, ma = m(a), mb = m(b), x0 = floor(min(a.r.left-ma.actualBoundingBoxLeft, b.r.left-mb.actualBoundingBoxLeft))-2, y0 = floor(a.y-max(ma.actualBoundingBoxAscent, mb.actualBoundingBoxAscent))-2, w = ceil(b.r.left+mb.actualBoundingBoxRight)-x0+2, h = ceil(a.y+max(ma.actualBoundingBoxDescent, mb.actualBoundingBoxDescent))-y0+2;
if(a.r.left+ma.actualBoundingBoxRight<=b.r.left-mb.actualBoundingBoxLeft+1||w*h > 4e6) continue; n2++; g.canvas.width = w; g.canvas.height = h;
const ink = x=>{ g.clearRect(0, 0, w, h); m(x); g.fillText(x.c, x.r.left-x0, x.y-y0); return g.getImageData(0, 0, w, h).data; }, da = ink(a), db = ink(b); let o = 0; for(let j = 3; j < da.length; j += 4) o += da[j] > 128&&db[j] > 128;
if(o>=max(6, a.e.px/50)) overlaps.add(`"${clip(a.e.text)}"${a.e===b.e?'':` and "${clip(b.e.text)}"`} touch at "${a.c}${b.c}" (loosen the tracking)`); } }
if(overlaps.size) add('FAIL', 'text-overlap', `${overlaps.size} overlap(s) of text with text, a control or a marker: ${[...overlaps].slice(0, 3).join('; ')}; give each label its own room (offset it, shorten it, wrap it, or give the object more room)`);
const ell = x=>{ const s = gcs(x); return s.textOverflow==='ellipsis'||(s.webkitLineClamp&&s.webkitLineClamp!=='none'); }, cutText = [];
for(const e of shown){
if(e.text.length < 2||e.op < 0.1||(e.px>=40&&e.el.closest('[data-bleed]'))) continue; let hit = null, rs = e.rects.map(r=>{ if(isSv(e.el)){ const k = inkRect(e, r); return { left: k.l, right: k.r, top: k.t, bottom: k.b }; } return { left: r.left, right: r.right, top: r.top+r.height*0.18, bottom: r.bottom-r.height*0.18 }; });
for(let a = e.el, d = 0; a&&a!==D.body&&a!==html&&d < 10&&!hit; a = a.parentElement, d++){
const cs = a===e.el?e.cs:gcs(a), cx = /hidden|clip/.test(cs.overflowX), cy = /hidden|clip/.test(cs.overflowY);
if((/auto|scroll/.test(cs.overflowX)&&a.scrollWidth > a.clientWidth+1)||(/auto|scroll/.test(cs.overflowY)&&a.scrollHeight > a.clientHeight+1)) break;
if(!cx&&!cy) continue;
const b = bcr(a), L = b.left+(a.clientLeft||0), T = b.top+(a.clientTop||0), R = a.clientWidth?L+a.clientWidth:b.right, Bm = a.clientHeight?T+a.clientHeight:b.bottom, pan = a.localName==='svg'?a.matches('[data-pan],[role=application]')||/grab|move/.test(cs.cursor)||cs.touchAction==='none':panBox(a);
rs = rs.filter(r=>r.right > L&&r.left < R&&r.bottom > T&&r.top < Bm);
if(!ell(a)) for(const r of rs){ const sx = cx&&(r.right > R+1||r.left < L-1), sy = cy&&(r.bottom > Bm+1||r.top < T-1); if(pan?sx&&(rtl?r.right<=R+1:r.left>=L-1):sx||sy){ hit = sel(a); break; } }
rs = rs.map(r=>({ left: cx?max(r.left, L):r.left, right: cx?min(r.right, R):r.right, top: cy?max(r.top, T):r.top, bottom: cy?min(r.bottom, Bm):r.bottom }));
}
if(!hit&&html.scrollWidth<=W+1&&!moving(e.el, true)&&rs.some(r=>(r.left < -1&&r.right > 1)||(r.right > W+1&&r.left < W-1))) hit = 'the screen edge';
if(hit) cutText.push(`"${clip(e.text)}" in ${hit}${sel(e.el)!==hit?` (${sel(e.el)})`:''}`);
}
const spill = [], spilled = new Set();
for(const e of shown){
if(e.text.length < 2||e.op < 0.1||isSv(e.el)||moving(e.el, true)) continue; let card = null;
for(let a = e.el, d = 0; a&&a!==D.body&&a!==html&&d < 8; a = a.parentElement, d++){ const cs = a===e.el?e.cs:gcs(a); if(/absolute|fixed/.test(cs.position)||/hidden|clip|auto|scroll/.test(cs.overflowX+cs.overflowY)) break; if(bga(cs) > 0.3||['Top', 'Right', 'Bottom', 'Left'].some(k=>PF(cs['border'+k+'Width']) > 0&&rgba(cs['border'+k+'Color'])[3] > 0.3)){ card = a; break; } }
if(!card) continue; const c = bcr(card); if(c.width>=W-2) continue;
const out = max(0, ...e.rects.map(r=>max(c.left-r.left, r.right-c.right, c.top-r.top-r.height*0.18, r.bottom-r.height*0.18-c.bottom)));
if(out > 2){ spill.push(`"${clip(e.text)}" ${round(out)}px out of ${sel(card)}`); spilled.add(e); }
}
if(spill.length) add('FAIL', 'text-spill', `${spill.length} text block(s) run out of their card: ${spill.slice(0, 3).join('; ')}; let it wrap, end it with text-overflow: ellipsis, or give the card room`);
if(cutText.length) add('FAIL', 'clipped-text', `${cutText.length} text block(s) cut off by their box (overflow hidden, no ellipsis): ${cutText.slice(0, 3).join('; ')}; let it wrap, give the box room, or end it with text-overflow: ellipsis`);
const trapOf = e=>{ for(let a = e.parentElement; a&&a!==html; a = a.parentElement){ const cs = gcs(a); for(const [k, v] of [['transform', cs.transform], ['filter', cs.filter], ['backdrop-filter', cs.backdropFilter], ['perspective', cs.perspective], ['contain', /paint|layout|strict|content/.test(cs.contain)?cs.contain:''], ['will-change', /transform|filter|perspective/.test(cs.willChange)?cs.willChange:''], ['container-type', /size/.test(cs.containerType)?cs.containerType:'']]) if(v&&v!=='none') return `${sel(a)} (${k}: ${v.slice(0, 28)})`; } return null; };
for(const f of [...qsa('*')].filter(e=>gcs(e).position==='fixed'&&vis(e)&&opac(e)>=0.1&&!e.closest('.gb-switch,[aria-hidden="true"],[inert]')&&!srOnly(e))){
const t = trapOf(f); if(!t) continue; const r = bcr(f), off = r.top < -1||r.left < -1||r.bottom > H+1||r.right > W+1;
add(off?'FAIL':'WARN', 'fixed-trapped', `position: fixed ${sel(f)} is pinned to ${t}, not the screen, so it ${off?'lands off screen':'scrolls away with that box'}; move it out of that box or drop that property`);
}
const scr = mobile?'first phone screen':`first screen at ${W}`;
{
const place = e=>{ const r = bcr(e), inView = r.top>=-1&&r.left>=-1&&r.bottom<=H+1&&r.right<=W+1, hit = inView&&D.elementFromPoint(r.left+r.width/2, r.top+r.height/2); return { r, inView, cover: hit&&!e.contains(hit)&&!hit.contains(e)?hit:null }; };
const itemOf = e=>{ for(let a = e.parentElement, d = 0; a&&a!==D.body&&d < 5; a = a.parentElement, d++){ if(a.querySelectorAll(CTL).length > 3) return null; if(bcr(a).height<=200&&(a.matches('li,tr,[role=row],[role=listitem],[role=option]')||(cls(a).trim()&&[...(a.parentElement?.children||[])].filter(k=>k!==a&&k.tagName===a.tagName&&cls(k)===cls(a)).length>=2))) return a; } return null; };
const wall = !mobile&&!landing&&html.scrollHeight < H*1.2;
let prim = D.querySelector('[data-primary]'), unsure = false; if(prim&&!vis(prim)) prim = null; const marked = !!prim;
if(!prim&&!/[?&]state=/.test(location.search)){
const cands = []; for(const e of (D.querySelector('main,[role=main]')||D.body).querySelectorAll('button,[role=button],a[href],input[type=submit]')){ if(!vis(e)||srOnly(e)||opac(e) < 0.1||e.closest('nav,[role=navigation],.gb-switch,[aria-hidden="true"],[inert]')||rowOf(e)||itemOf(e)) continue; const cs = gcs(e), bg = rgba(cs.backgroundColor), r = bcr(e); if((bg[3] < 0.5&&cs.backgroundImage==='none')||r.height > 120) continue; const k = bg[3]>=0.5?ratio(bg, bgOf(e.parentElement)||[255, 255, 255, 1]):3; if(k>=1.5) cands.push({ e, score: r.width*r.height }); }
const inv = cands.filter(c=>{ const r = bcr(c.e); return r.top < H-1&&r.bottom > 1; }), top = (inv.length||!wall?inv:cands).sort((a, b)=>b.score-a.score);
prim = top[0]?.e||null; unsure = !inv.length||(top.length > 1&&top[0].score < top[1].score*2);
}
const how = unsure?`; "${clip(txtOf(prim))}" is a guess between buttons of like weight: mark the main action data-primary`:marked||!prim?'':`; "${clip(txtOf(prim))}" is the guessed main action: mark the real one data-primary if it is not`;
const VAGUE = /^(click here|click|here|learn more|read more|find out more|discover more|see more|more|submit|go|ok)$/i;
if(prim&&!AB&&VAGUE.test(clip(txtOf(prim)||prim.getAttribute('aria-label')||'').replace(/[.!→›>]+$/, '').trim())) add(unsure?'WARN':'FAIL', 'vague-action', `the main action says "${clip(txtOf(prim)||prim.getAttribute('aria-label'))}", which names no action; say what happens ("Book a court", "Send the invoice")${how}`);
if(prim&&!AB){
const { r, inView, cover } = place(prim), trap = pinned(prim)&&trapOf(pinned(prim));
const meets = r.top < H-1&&r.bottom > 1&&r.left < W-1&&r.right > 1, sideways = r.top < H-1&&r.bottom > 1&&!!moving(prim)&&(r.left>=W-1||r.right<=1), cutOff = ((meets||wall)&&!inView)||sideways, name = clip(txtOf(prim)||prim.getAttribute('aria-label')||sel(prim));
if(cutOff||cover) add(unsure?'WARN':'FAIL', 'primary-offscreen', `the main action "${name}" ${cutOff?`is cut off by the ${r.bottom > H+1?'bottom':r.top < -1?'top':'side'} edge of the ${scr} (it sits ${round(r.top)} to ${round(r.bottom)}px down and ${round(r.left)} to ${round(r.right)}px across, in ${W}x${H})${moving(prim)?` in a sideways scroller ${sel(moving(prim))}`:''}`:`is covered by ${sel(pinned(cover)||cover)}`}${trap?`; its position: fixed is trapped by ${trap}`:''}; show it whole and uncovered, or move it clear of the edge (at 390 a sticky bottom bar works)${how}`);
}
if(wall&&!AB) for(const e of [...qsa('[data-primary]')].filter(x=>x!==prim&&vis(x)&&!place(x).inView)) add('FAIL', 'primary-offscreen', `"${clip(txtOf(e)||sel(e))}" (data-primary) sits outside the ${scr}; keep main actions in view`);
const ptsOf = e=>{ let rs = [bcr(e)]; if(!e.matches(CTL)){ rg.selectNodeContents(e); const q = [...rg.getClientRects()].filter(r=>r.width>=2&&r.height>=2); if(q.length) rs = q.slice(0, 4); } return rs.flatMap(r=>[[r.left+r.width/2, r.top+r.height/2], [r.left+min(4, r.width/4), r.top+r.height/2], [r.right-min(4, r.width/4), r.top+r.height/2], [r.left+r.width/2, r.top+min(3, r.height/4)], [r.left+r.width/2, r.bottom-min(3, r.height/4)]]); };
const coverOf = e=>{ for(const [x, y] of ptsOf(e)){ if(x < 0||x>=W||y < 0||y>=H) continue; const h = D.elementFromPoint(x, y), p = h&&pinned(h); if(p&&!p.contains(e)&&!e.contains(h)&&!p.closest('.gb-switch')) return p; } return null; }; // v23: any part of it, not only its middle
const root = D.scrollingElement||html, scrollerOf = e=>{ for(let a = e.parentElement; a&&a!==D.body&&a!==html; a = a.parentElement){ const cs = gcs(a); if(/auto|scroll|overlay/.test(cs.overflowY)&&a.scrollHeight > a.clientHeight+1) return a; } return root; };
const topBar = p=>{ const r = bcr(p); return r.top < H/4&&r.bottom < H/2; }, clear = (e, p, box)=>{ const pr = bcr(p), r = bcr(e); box.scrollBy({ top: topBar(p)?-(pr.bottom-r.top+4):r.bottom-pr.top+4, behavior: 'instant' }); };
const under = new Map(), end = new Map(), probe = (e, m)=>{
if(pinned(e)||opac(e) < 0.1||e.closest('[inert],[aria-hidden="true"]')) return; const p = coverOf(e); if(!p||m===end&&topBar(p)) return; // v26: a top bar at the end is scrolled past
const kept = []; for(let a = e.parentElement; a; a = a.parentElement) kept.push([a, a.scrollTop, a.scrollLeft]); if(!kept.some(([a])=>a===root)) kept.push([root, root.scrollTop, root.scrollLeft]);
if(e.matches(CTL)) e.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
else { const box = scrollerOf(e); let q = p; for(let i = 0; q&&i < 4; i++){ clear(e, q, i % 2&&box!==root?root:box); q = coverOf(e); } }
const g = bcr(e); if(coverOf(e)||g.bottom<=0||g.top>=H) m.set(e, p); for(const [a, t, l] of kept) a.scrollTo({ top: t, left: l, behavior: 'instant' });
};
const ex = m=>`${[...new Set([...m.values()].map(sel))].join(', ')} and stay there${m===end?'':' when scrolled or focused'}: ${[...m.keys()].slice(0, 3).map(e=>e.matches(CTL)?sel(e):`"${clip(txtOf(e))}"`).join(', ')}; give the page padding-bottom and scroll-padding-bottom on its scroller (html, or the app shell's main; top for a top bar) equal to the height of every bar pinned to that edge together`;
for(const e of new Set([...ctl.filter(c=>onFirst(bcr(c), c)), ...fold.filter(x=>!x.el.closest(CTL)).map(x=>x.el)])) probe(e, under);
if(under.size) add('FAIL', 'covered-content', `${under.size} item(s) on the ${scr} sit under ${ex(under)}; two bars on one edge (an action and a nav) read best as one fixed dock`);
const items = [...new Set([...ctl, ...shown.filter(x=>!x.el.closest(CTL)).map(x=>x.el)])].filter(e=>!under.has(e)), boxes = new Map([root, ...items.map(scrollerOf)].map(b=>[b, b.scrollTop]));
for(const b of boxes.keys()) b.scrollTo({ top: b.scrollHeight, behavior: 'instant' });
if([...boxes].some(([b, t])=>b.scrollTop!==t)) for(const e of items){ const r = bcr(e); if(r.bottom > 0&&r.top < H) probe(e, end); }
for(const [b, t] of boxes) b.scrollTo({ top: t, behavior: 'instant' });
if(end.size) add('FAIL', 'covered-content', `${end.size} item(s) at the end of the scroll sit under ${ex(end)}`);
if(mobile&&H>=600){
const pill = [...qsa('div,span,i,b,hr')].find(e=>{ const r = bcr(e); return r.width>=60&&r.width<=200&&r.height>=2&&r.height<=10&&abs(r.left+r.width/2-W/2) < 30&&r.bottom > H-34&&r.bottom<=H+1&&!txtOf(e).trim()&&rgba(gcs(e).backgroundColor)[3] > 0.3; }), pr = pill&&bcr(pill);
const envSel = [], envOf = rules=>{ for(const r of rules){ if(r.selectorText&&/safe-area-inset-bottom/.test(r.style?.cssText||'')) envSel.push(r.selectorText); if(r.cssRules) envOf(r.cssRules); } }; for(const sh of D.styleSheets) try { envOf(sh.cssRules); } catch {}
const padded = e=>{ for(let a = e; a&&a!==html; a = a.parentElement) if(/safe-area-inset-bottom/.test(a.getAttribute('style')||'')||envSel.some(q=>{ try { return a.matches(q); } catch { return false; } })) return true; return false; };
const still = root.scrollHeight<=H+1, barOf = e=>pinned(e)||(still&&scrollerOf(e)===root?e.closest('nav,footer,header,[role=tablist],[role=toolbar]')||e.parentElement:null), zone = new Map();
for(const x of shown){ if(x.el.closest('.gb-switch,[aria-hidden="true"]')) continue; const bar = barOf(x.el), ok = bar&&padded(x.el); if(x.rects.some(q=>{ const k = q.height/4; return (bar&&!ok&&(q.top+q.bottom)/2 > H-34&&q.top < H)||(pr&&q.right > pr.left&&q.left < pr.right&&q.bottom-k > pr.top&&q.top+k < pr.bottom); })) zone.set(x.el.closest(CTL)||x.el, bar); }
for(const c of ctl){ const r = bcr(c), bar = barOf(c); if(bar&&!padded(c)&&!c.closest('.gb-switch')&&min(r.bottom, H)-max(r.top, H-34)>=r.height/2) zone.set(c, bar); }
const bars = [...new Set([...zone.values()].filter(Boolean).map(sel))];
if(zone.size) add('FAIL', 'home-indicator', `${zone.size} item(s)${bars.length?' in '+bars.join(', '):''} sit in the bottom 34px of the phone screen, under the home indicator${pill?' '+sel(pill):''}: ${[...zone.keys()].slice(0, 3).map(e=>`"${clip(txtOf(e))||sel(e)}"`).join(', ')}; keep text and controls 34px clear of the bottom edge (the bar's padding-bottom: max(34px, env(safe-area-inset-bottom)))`);
}
}
const STATUS = /^(status|late|overdue|stale|error|failed|fail|failing|warning|warn|ok|success|done|complete|completed|pending|waiting|blocked|held|running|idle|online|offline|busy|away|danger|critical|urgent|review|approved|rejected|paused)$/i;
const stCls = e=>cls(e).split(/\s+/).filter(c=>c&&c.split(/[-_]+/).some(t=>STATUS.test(t))), keyOf = e=>e.dataset?.status ?? stCls(e).sort().join(' ');
const kindOf = e=>e.localName+'.'+cls(e).split(/\s+/).filter(c=>c&&!stCls({ getAttribute: ()=>c }).length).sort().join('.');
const named = e=>{ for(let a = e, d = 0; a&&a!==D.body&&d < 3; a = a.parentElement, d++){ const by = a.getAttribute('aria-labelledby'); if((a.getAttribute('aria-label')||'').trim()||(by&&D.getElementById(by.split(/\s+/)[0])?.textContent.trim())||(isSv(a)&&a.querySelector(':scope > title')?.textContent.trim())) return true; } return false; };
const seen = root=>root?shown.filter(x=>root.contains(x.el)).map(x=>x.text).join(' '):'', strip = s=>s.replace(/[\d\s.,:;·%+\-−()/]+/g, '').toLowerCase();
const sigs = new Map(), sig = e=>{ if(sigs.has(e)) return sigs.get(e); const cs = gcs(e), r = bcr(e), sv = e.querySelector('svg,img'), v = [strip(seen(e)||seen(e.parentElement)), cs.borderRadius, cs.clipPath, cs.transform, cs.borderStyle, round(r.width/4), round(r.height/4), isSv(e)?(cs.fill==='none')+cs.strokeDasharray:'', sv?sv.outerHTML.replace(/\s(fill|stroke|color|class|style)="[^"]*"/g, '').length:0].join('|'); sigs.set(e, v); return v; };
const flat = new Map();
for(const e of [...qsa('[data-status],[class]')].filter(x=>!x.closest('.gb-switch')&&(x.dataset?.status != null||stCls(x).length)&&vis(x)&&!srOnly(x)&&opac(x)>=0.1)){
if(named(e)||(e.localName==='text'&&!strip(txtOf(e)))) continue; if(!seen(e)&&!seen(e.parentElement)){ flat.set(e, `${sel(e)} "${keyOf(e)}" has no words`); continue; }
const k = kindOf(e), peers = [...(k.endsWith('.')?e.parentElement:D.body).querySelectorAll(e.localName)].filter(p=>p!==e&&kindOf(p)===k&&keyOf(p)!==keyOf(e)&&vis(p)&&!named(p));
const me = sig(e), twin = peers.find(p=>sig(p)===me); if(twin&&![...flat.keys()].some(x=>kindOf(x)===k)) flat.set(e, `${sel(e)} "${keyOf(e)}" looks like "${keyOf(twin)||'none'}" but for colour`);
}
if(flat.size) add('FAIL', 'colour-only-status', `${flat.size} status mark(s) told apart by colour alone: ${[...flat.values()].slice(0, 3).join('; ')}; add a word, an icon or a shape that changes with the status, or an aria-label that names it`);
const indicator = (e, cs)=>!!e.querySelector('input,select,textarea,[role=checkbox],[role=switch],[role=radio]')||!!e.closest('[role=status],[role=progressbar],[aria-busy=true]')||cs.animationName!=='none'||['Top', 'Right', 'Bottom', 'Left'].some(sd=>PF(cs['border'+sd+'Width']) > 0&&rgba(cs['border'+sd+'Color'])[3] < 0.05);
const TILE = /^(icon|icons|ic|ico|avatar|avi|thumb|thumbnail|logo|glyph|pic|photo|img|image|emblem|monogram|initials|tile)$/i, empty = [];
const gone = k=>{ const r = bcr(k), s = gcs(k); return r.width < 1||r.height < 1||s.visibility==='hidden'||+s.opacity < 0.05; };
for(const e of qsa('[class],[role=img]')){
if(isSv(e)||e.closest('.gb-switch,svg')||e.matches('img,svg,canvas,video,picture,object,embed,input')) continue;
const tile = e.getAttribute('role')==='img'||cls(e).split(/\s+/).some(c=>c.split(/[-_]+/).some(t=>TILE.test(t))), cs0 = gcs(e);
const capsule = !tile&&!e.matches('[role=progressbar],[role=meter],[role=slider],progress,meter')&&!/progress|bar|track|meter|gauge|slider|fill/i.test(cls(e))&&e.children.length > 0&&[...e.children].every(gone)&&(cs0.backdropFilter!=='none'||PF(cs0.borderTopWidth) > 0||rgba(cs0.backgroundColor)[3] > 0.05);
if((!tile&&!capsule)||indicator(e, cs0)) continue;
const r = bcr(e), small = /tile/i.test(cls(e))?96:160; if(r.width < 12||r.height < 12||r.width > (capsule?320:small)||r.height > (capsule?120:small)||!vis(e)||srOnly(e)||opac(e) < 0.1) continue;
const cs = cs0; if(!(bga(cs) > 0.05||PF(cs.borderTopWidth) > 0||cs.boxShadow!=='none'||cs.backdropFilter!=='none')) continue;
const art = x=>{ const s = gcs(x), b = gcs(x, '::before').content, a = gcs(x, '::after').content; return s.backgroundImage!=='none'||(s.maskImage&&s.maskImage!=='none')||(s.webkitMaskImage&&s.webkitMaskImage!=='none')||![b, a].every(c=>!c||c==='none'||c==='normal'||c==='""'); };
if(txtOf(e).trim()||e.getAttribute('aria-label')||e.getAttribute('aria-labelledby')||e.querySelector('img,svg,canvas,video,picture,object,embed')||art(e)||[...e.querySelectorAll('*')].some(k=>vis(k)&&(art(k)||rgba(gcs(k).backgroundColor)[3] > 0.3))) continue;
empty.push(sel(e));
}
if(empty.length) add('FAIL', 'empty-tile', `${empty.length} icon or avatar tile(s) or capsule(s) hold nothing (no image, icon, text or label; or their contents are hidden at ${W}px): ${[...new Set(empty)].slice(0, 3).join(', ')}; draw the icon or the initials, show the contents, or hide the box with them`);
const leak = [...qda('[hidden]:not([hidden=until-found])')].filter(e=>gcs(e).display!=='none'&&vis(e)&&opac(e)>=0.1&&!e.closest('.gb-switch')&&!e.parentElement?.closest('[hidden]:not([hidden=until-found])'));
if(leak.length) add('FAIL', 'hidden-shown', `${leak.length} element(s) carry the hidden attribute but still show, a display rule beats [hidden]: ${leak.slice(0, 3).map(e=>`${sel(e)} "${clip(txtOf(e))}"`).join(', ')}; add [hidden]{display:none!important}`);
const cutLab = [], worst = /[?&]data=worst/.test(location.search); let cutHead = 0, cutBtn = 0;
for(const a of qsa('*')){
const cs = gcs(a), lc = parseInt(cs.webkitLineClamp) > 0, vert = /vertical|sideways/.test(cs.writingMode); if(!(lc||(cs.textOverflow==='ellipsis'&&/hidden|clip/.test(vert?cs.overflowY:cs.overflowX)))) continue;
const t = txtOf(a).replace(/\s+/g, ' ').trim(), head = !worst&&!!a.closest('h1,h2,h3,h4,[role=heading]'), btn = !!a.closest('button,[role=button],input[type=submit],[data-primary]'); if(t.length < 2||(t.length>=24&&!head&&!btn)||!vis(a)||srOnly(a)||opac(a) < 0.1||a.closest('.gb-switch')) continue;
let k = 1;
if(lc){ const b = bcr(a), z = PF(cs.fontSize), mids = []; const w = D.createTreeWalker(a, NodeFilter.SHOW_TEXT); for(let n = w.nextNode(); n; n = w.nextNode()){ if(!n.nodeValue.trim()) continue; rg.selectNodeContents(n); for(const q of rg.getClientRects()){ const m = vert?q.left+q.width/2:q.top+q.height/2; if(q.width>=1&&q.height>=1&&(vert?q.width:q.height)>=z*0.35&&!mids.some(x=>abs(x-m) < z*0.55)) mids.push(m); } }
if(mids.length) k = mids.filter(m=>(vert?m>=b.left&&m<=b.right:m>=b.top&&m<=b.bottom)).length/mids.length; }
else { const sc = vert?a.scrollHeight:a.scrollWidth, cl = vert?a.clientHeight:a.clientWidth; if(sc > cl+1) k = cl/sc; }
if(k < 0.97){ if(head) cutHead++; if(btn) cutBtn++; cutLab.push(`"${clip(t)}" (shows about ${max(1, round(t.length*k))} of ${t.length} characters)`); }
}
if(cutLab.length) add(cutLab.length > 3||cutHead||cutBtn?'FAIL':'WARN', 'truncated-label', `${cutLab.length} short label(s) cut by an ellipsis${cutHead?` (${cutHead} of them heading(s), cut on a normal day)`:''}${cutBtn?` (${cutBtn} on a button or the main action)`:''}: ${cutLab.slice(0, 3).join(', ')}; a name under 24 characters, a heading and a button label at any length show whole: give it room, let it wrap, or shorten it`);
const txt = D.body.innerText;
const ownTxt = shown.filter(e=>!e.el.closest('[data-user-text]')).map(e=>e.text).join(' ');
const VERB = /^(?:hold|tap|swipe|press|click|slide|drag|enter|check|type|scan|sign|use|reply|text|call|pay|pull|double|select|choose|upload|add)\b/i, phTxt = [...new Set(shown.filter(e=>!e.el.closest('[data-user-text]')).flatMap(e=>{ const t = e.text.replace(/\s+/g, ' ').trim(), m = !VERB.test(t)&&!(AB&&/^(?:(?:primary|secondary|horizontal|stacked|reversed|one colour|mono) )?(?:wordmark|monogram|logotype|lockup|favicon|symbol)s?(?: (?:only|alone|on (?:light|dark)))?[.:]?$/i.test(t))&&/^\(?((?:[\w'’:,-]+ ){0,3}\(?to confirm\)?|wordmark|your logo|logo here)\)?[.:]?$/i.exec(t); return [...(t.match(/\b(?:lorem(?: ipsum)?|dolor sit|john doe|jane doe|acme|item \d|user name|tbd)\b/gi)||[]), ...(m?[m[1]]:[])]; }).map(x=>x.toLowerCase()))];
if(phTxt.length) add('FAIL', 'placeholder', `placeholder copy on the page (${phTxt.slice(0, 6).join(', ')}); write the product's own words or plausible sample names and data, each listed once under To confirm in the report, never in the UI`);
const LEFTOVER = /\[(?:[^\]\n]{0,60}(?:\.\.\.|…)[^\]\n]{0,20}|placeholder)\]|^\s*(?:half step|tile (?:one|two|three|four|\d+))\s*[:.]|\blorem ipsum\b/i, LEFTOVER_CASE = /\b(?:TODO|TBD|FIXME)\b|\[[A-Z][a-z]+(?: [a-z]+){1,4}\]/;
const left = [...new Set(shown.filter(e=>!e.el.closest('[data-user-text],code,pre,kbd,samp')&&(LEFTOVER.test(e.text)||LEFTOVER_CASE.test(e.text))).map(e=>`"${clip(e.text)}"`))];
if(left.length) add('FAIL', 'leftover-note', `${left.length} builder note(s) on the art: ${left.slice(0, 4).join(', ')}; remove them or write the real words`);
const STOCK = /\b(?:unlock(?:s|ing)? (?:your|their|the|its) (?:full |true )?potential|unleash(?:es|ing)? (?:your|the) (?:full )?(?:power|potential)|supercharge(?:s)? your \w+|seamless(?:ly)? (?:experience|integration|workflow|solution)s?|elevate(?:s)? your (?:experience|game|brand|business|workflow)|empower(?:s|ing)? (?:you|your (?:team|business)|teams|businesses) to|effortless(?:ly)? (?:experience|solution)s?|cutting[- ]edge (?:technology|solutions?|platform)|next[- ]gen(?:eration)? (?:platform|solutions?|experience)|world[- ]class (?:experience|solutions?|platform|service)|all[- ]in[- ]one (?:solution|platform|hub)|revolutioni[sz]e(?:s)? (?:the way|how) you|takes? (?:it|your \w+|things) to the next level|reimagined for the modern|streamline(?:s)? your workflow|game[- ]chang(?:er|ing))\b/gi;
const filler = [...new Set((ownTxt.match(STOCK)||[]).map(x=>x.toLowerCase()))];
if(filler.length) add('FAIL', 'stock-copy', `stock phrases on the page: ${filler.slice(0, 6).join(', ')}; write the product's own words (a real name, a real number, what it does), a claim not in the brief stays out; quote the user's own copy in [data-user-text]`);
const EMOJI = /\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F/u, emo = shown.filter(e=>EMOJI.test(e.text)&&!e.el.closest('code,pre,kbd,samp,[data-user-text]'));
if(emo.length) add('FAIL', 'emoji', `${emo.length} text block(s) with emoji in the interface ("${clip(emo[0].text)}"); use a drawn icon (inline SVG) or a word; a user's own message keeps its emoji in [data-user-text]`);
const artOf = x=>{ const st = gcs(x); return st.backgroundImage!=='none'||(st.maskImage&&st.maskImage!=='none')||['::before', '::after'].some(ps=>!/^(none|normal|""|)$/.test(gcs(x, ps).content)); };
const phBox = [...qsa('div,span,figure,picture,i,b,a')].filter(e=>{ if(e.closest('[data-viz],svg,.gb-switch,[data-shape],button,[role=button],[role=progressbar],[aria-busy=true],[role=img][aria-label],[role=img][aria-labelledby]')||e.matches(CTL)) return false; const r = bcr(e), k = r.width/r.height;
if(r.width < 80||r.height < 60||k < 0.5||k > 2.5||r.width*r.height > W*H*0.4||!vis(e)||opac(e) < 0.1||srOnly(e)) return false; const cs = gcs(e), bg = rgba(cs.backgroundColor), pb = bgOf(e.parentElement);
if(bg[3]<=0.5||artOf(e)||cs.filter!=='none'||cs.clipPath!=='none'||(/%/.test(cs.borderTopLeftRadius)?PF(cs.borderTopLeftRadius)*min(r.width, r.height)/100:PF(cs.borderTopLeftRadius))>=min(r.width, r.height)/2-1||(pb&&Math.hypot(...over(bg, pb).slice(0, 3).map((v, i)=>v-pb[i]))<=4)) return false;
const laid = shown.some(t=>t.op>=0.1&&t.text.trim().length>=2&&t.rects.some(q=>{ const x = (q.left+q.right)/2, y = (q.top+q.bottom)/2; return x > r.left&&x < r.right&&y > r.top&&y < r.bottom; }));
return !txtOf(e).trim()&&!e.textContent.trim()&&!laid&&!e.querySelector('img,svg,canvas,video,picture,iframe,object,embed,input,select,textarea')&&![...e.querySelectorAll('*')].some(k=>vis(k)&&(artOf(k)||rgba(gcs(k).backgroundColor)[3] > 0.3)); });
const phImg = [...qda('img')].filter(e=>!e.closest('.gb-switch')&&vis(e)&&((e.complete&&!e.naturalWidth)||/placehold|placeholder|dummyimage|placekitten|fakeimg|\/via\.placeholder/i.test(e.currentSrc||e.src||'')));
const ph = [...phBox.filter(e=>!phBox.some(o=>o!==e&&o.contains(e))).map(e=>[e, 'a flat colour box']), ...phImg.map(e=>[e, e.complete&&!e.naturalWidth?'an image that did not load':'a placeholder image service'])];
if(ph.length) add('FAIL', 'placeholder-media', `${ph.length} placeholder picture(s): ${ph.slice(0, 3).map(([e, why])=>{ const r = bcr(e); return `${sel(e)} ${round(r.width)}x${round(r.height)} (${why})`; }).join(', ')}; show the real picture (the pictures ladder in gobanana-draft/pictures), draw the thing with type and shapes, or cut the box (a drawn shape on purpose: data-shape)`);
const skew = [...qda('img,video')].filter(e=>!e.closest('.gb-switch,[data-viz],[aria-hidden="true"]')&&vis(e)&&opac(e)>=0.1).flatMap(e=>{ const nw = e.naturalWidth||e.videoWidth, nh = e.naturalHeight||e.videoHeight, cs = gcs(e), w = PF(cs.width), h = PF(cs.height); // v23
if(!nw||!nh||cs.objectFit!=='fill'||w < 16||h < 16||/\.svg(\?|#|$)|^data:image\/svg/i.test(e.currentSrc||e.src||'')) return []; const d = abs(w/h/(nw/nh)-1); return d > 0.03?[`${sel(e)} ${round(w)}x${round(h)} from ${nw}x${nh} (${round(d*100)}% out of shape)`]:[]; });
if(skew.length) add('FAIL', 'stretched-image', `${skew.length} picture(s) stretched or squashed: ${skew.slice(0, 3).join(', ')}; keep its shape: object-fit: cover (or contain), or set one side and height: auto`);
{ const big = e=>e.px>=20||!!e.el.closest('h1,h2,h3,[role=heading],[data-primary],button,[role=button],[role=status]'), when = (re, ar2)=>shown.filter(e=>big(e)&&words(e)>=2&&(re.test(e.text)||ar2.test(e.text))); // a claim, never a tab label
const td = when(/\b(today|tonight|this (morning|afternoon|evening))\b/i, /(^|[^؀-ۿ])(اليوم|الليلة)(?![؀-ۿ])/), tm = when(/\btomorrow\b/i, /(^|[^؀-ۿ])(غدا|غدًا|غداً|بكرة)(?![؀-ۿ])/);
if(td.length&&tm.length&&!td.every(e=>tm.includes(e))) add('WARN', 'time-claims', `the screen claims "today" ("${clip(td[0].text)}") and "tomorrow" ("${clip(tm.find(e=>!td.includes(e))?.text||tm[0].text)}") at once; one state makes one claim about when: pick it by the clock and shoot each side of the cut-off (--at <ISO time>)`); }
const picOk = e=>{ const r = bcr(e); return r.width>=64&&r.height>=64&&r.width*r.height>=9000&&vis(e)&&opac(e)>=0.1&&!e.closest('.gb-switch,[data-viz]'); };
if(!noSlot&&(subject||qsa('input:not([type=hidden]),select,textarea,[role=switch]').length < 2)&&![...qsa('img,video,canvas,svg,[data-sample-image],[data-3d]')].some(e=>picOk(e)&&!(isSv(e)&&e.ownerSVGElement)&&(e.localName!=='img'||e.naturalWidth > 0)&&(e.localName!=='svg'||e.querySelector('use')||e.querySelectorAll('path,circle,ellipse,polygon,rect,image').length>=2))&&![...qsa('*')].some(e=>/url\(/.test(gcs(e).backgroundImage)&&picOk(e))) add('WARN', 'no-picture', `no picture of the subject${subject?` (${subject})`:''} on the page: no image, illustration or background picture of 96px square or more (64px a side, 9,000 square px in all); show it (playbook gobanana-draft/pictures)`);
if(ar&&/[\u064B-\u065F\u0670]/.test(txt)) add('FAIL', 'ar-diacritics', 'Arabic diacritics on the page');
if(ar&&/[\u0660-\u0669\u06F0-\u06F9]/.test(txt)) add('FAIL', 'eastern-digits', 'Eastern Arabic digits; use Western digits 0 to 9');
if(ar&&/[\u0600-\u06FF] ?, ?[\u0600-\u06FF]/.test(txt)) add('WARN', 'ar-comma', 'Latin comma between Arabic words; use the Arabic comma');
const arT = shown.filter(e=>/[\u0600-\u06FF]/.test(e.text));
const trk = arT.filter(e=>PF(e.cs.letterSpacing) > 0); if(trk.length) add('FAIL', 'ar-tracking', `${trk.length} Arabic block(s) with letter-spacing ("${clip(trk[0].text)}"); it breaks the joins`);
const lead = arT.filter(e=>e.el.closest('h1,h2,h3,h4')&&PF(e.cs.lineHeight)/e.size < 1.3); if(lead.length) add('WARN', 'ar-leading', `${lead.length} Arabic heading(s) under 1.3 line height ("${clip(lead[0].text)}")`);
const dashed = T.filter(e=>/[\u2013\u2014]/.test(e.text)); if(dashed.length) add('FAIL', 'dash', `${dashed.length} text block(s) with an em or en dash ("${clip(dashed[0].text)}"); use a comma, a colon, a full stop or "to"`);
const AR_SLANG = 'عشان|علشان|دلوقتي|دلوقت|كده|كدا|ازاي|إزاي|مش|عايز|عايزة|عاوز|بتاع|بتاعت|بتاعك|ده|دي|برا|جوا|قايمة|مستني|مستنية|مستنيك|مستنياك|لسه|لسة|اتعمل|اتضاف|يتضاف|بيستعمل|بيسأل|بيشتغل|بيعمل|بتعمل|الحين|ايش|إيش|وش|ليش|شلون|وايد|يبغى|تبغى|هيك|شو|بدي|بدك|منيح|كتير';
const AR_LOAN = 'كونسبت|كونسبتس|كونسيبت|ديزاين|يوزر|يوزرز|فيدباك|تاسك|تاسكات|أبديت|ابديت|سيتنج|سيتنجز|بروجكت|بروجيكت|ريفيو|أبروف|ابروف|كوميت|ستيتس';
const arWord = list=>new RegExp('(?:^|[^\\u0600-\\u06FF])[وف]?('+list+')(?![\\u0600-\\u06FF])');
const RAW = /\bgit\s+(?:log|status|diff|commit|push|pull|checkout|branch)\b|(?:^|\s)--[a-z][a-z-]{2,}\b|(?:^|\s)\$\s+[a-z]|\b(?:npm|npx|pnpm|yarn|node|curl|claude)\s+[a-z][\w-]*\s+-|\b(?=[0-9a-f]*\d)(?=[0-9a-f]*[a-f])[0-9a-f]{7,40}\b/;
const prose = shown.filter(e=>!e.el.closest('code,pre,kbd,samp,[data-log]'));
if(ar) for(const [id, list, what] of [['ar-register', AR_SLANG, 'dialect words; write Gulf MSA'], ['ar-loanword', AR_LOAN, 'English spelled in Arabic letters; use the Arabic word']]){
const re = arWord(list), hits = shown.filter(e=>re.test(e.text)); if(hits.length) add('FAIL', id, `${hits.length} text block(s) with ${what}: ${[...new Set(hits.map(e=>e.text.match(re)[1]))].slice(0, 6).join('، ')} ("${clip(hits[0].text)}")`);
}
const raw = prose.filter(e=>RAW.test(e.text)); if(raw.length) add('FAIL', 'raw-telemetry', `${raw.length} text block(s) show a command, flag or hash as copy ("${clip(raw[0].text)}"); say what happened in product words, keep IDs quiet in mono, a real log only in a labelled <pre data-log>`);
if(ar){
const nameW = w=>/[A-Z\d]/.test(w)||/^(of|and|the|for|de|al|x|by|on|in|at|to|&)$/.test(w);
const uiW = /^(review|approve|waiting|queue|settings|overview|marketing|product|products|sales|today|yesterday|more|less|all|open|done|new|save|cancel|send|edit|delete|view|search|home|profile|account|next|back|continue|submit|close|add|remove|details|status|pending|draft|posts|changes|request|menu|help|sign|login|update|filter|total|order|orders|checkout|now|week|month|items|tasks|team|users|report|reports|messages|inbox|dashboard|loading|error|retry|again|buy|start|see|show|hide|your|you|social|unread)$/;
const enRun = p=>{ const ws = p.split(/[\s,:;]+/).filter(Boolean); if(ws.every(nameW)||(ws.length<=4&&ws.some(w=>/^v\d|^\d+(\.\d+)+$/i.test(w)))) return false;
return !(ws.length<=3&&!/[A-Z]/.test(p)&&!ws.some(w=>uiW.test(w.toLowerCase().replace(/[^a-z]/g, '')))); };
const en = prose.filter(e=>!e.el.closest('[lang^="en"],[translate="no"]')&&(e.text.match(/[A-Za-z][\w'’&.-]*(?:[\s,:;]+[A-Za-z\d&][\w'’&.-]*)+/g)||[]).some(enRun));
if(en.length) add('FAIL', 'untranslated', `${en.length} English label(s) or phrase(s) on the Arabic page ("${clip(en[0].text)}"); write it in Arabic, or mark a brand or product name translate="no" and a quoted original lang="en"`);
const wid = (f, t)=>{ cx.font = `40px ${f}`; return cx.measureText(t).width; }, gen = ['serif', 'sans-serif', 'monospace'], faceMemo = new Map();
const digitFace = e=>{ const k = e.cs.fontFamily; if(!faceMemo.has(k)) faceMemo.set(k, k.split(',').map(f=>f.replace(/["']/g, '').trim()).find(f=>/^(serif|sans-serif|monospace|system-ui|ui-\w+|cursive|fantasy)$/.test(f)||gen.some(g=>abs(wid(`"${f}", ${g}`, '0123456789')-wid(g, '0123456789')) > 0.5))||null); return faceMemo.get(k); };
const latD = shown.filter(e=>/\d/.test(e.text)&&!e.el.closest('[lang^="en"],code,pre,kbd,samp')&&(f=>f&&!/^(serif|sans-serif|monospace|system-ui|ui-\w+|cursive|fantasy)$/.test(f)&&gen.every(g=>abs(wid(`"${f}", ${g}`, 'ابتثجحخ')-wid(g, 'ابتثجحخ')) < 0.5))(digitFace(e)));
if(latD.length) add('WARN', 'latin-digits-in-arabic', `${latD.length} block(s) of figures on the Arabic page are set in ${digitFace(latD[0])}, a face with no Arabic ("${clip(latD[0].text)}"); set them in the Arabic face (Western digits), never a Latin mono`);
const bidi = shown.filter(e=>!e.el.closest('bdi,[dir="ltr"],[dir="auto"]')&&[...e.el.childNodes].some(n=>n.nodeType===3&&/[؀-ۿ]/.test(n.nodeValue)&&/[A-Za-z]{2,}[\s:.,()-]*\d|\d[\s:.,()-]*[A-Za-z]{2,}|\d\s*(?:\u00b0\s*[CF]\b|%)|(?:\u00b0\s*[CF]|%)\s*\d/.test(n.nodeValue)));
if(bidi.length) add('WARN', 'ar-bidi', `${bidi.length} Arabic text block(s) with a Latin word or a unit (°C, °F, %) next to digits and no <bdi> ("${clip(bidi[0].text)}"); wrap the Latin run or the number with its unit in <bdi>`);
}
const scripts = { latin: T.some(e=>/[A-Za-z]/.test(e.text)), arabic: T.some(e=>/[؀-ۿ]/.test(e.text)) };
const loadedFonts = [...D.fonts].filter(f=>f.status==='loaded').map(f=>f.family.replace(/["']/g, '').trim());
const GENERIC = /^(serif|sans-serif|monospace|cursive|fantasy|math|emoji|fangsong|system-ui|ui-[\w-]+|-apple-system|blinkmacsystemfont|inherit|initial|unset)$/i;
const SYSTEM = /^(arial|arial black|helvetica|helvetica neue|georgia|times|times new roman|verdana|tahoma|trebuchet ms|courier|courier new|impact|segoe ui|segoe ui variable|roboto|sf pro( text| display| rounded)?|sf mono|new york|menlo|monaco|consolas|lucida grande|lucida console|palatino|palatino linotype|book antiqua|garamond|baskerville|didot|optima|futura|gill sans|avenir|avenir next|charter|iowan old style|hoefler text|american typewriter|calibri|cambria|candara|constantia|corbel|aptos|ubuntu|cantarell|geeza pro|al nile|damascus|baghdad|sakkal majalla|simplified arabic|traditional arabic|arabic typesetting|dubai|(noto|dejavu|liberation) [\w ]+)$/i;
const famKey = f=>f.replace(/["']/g, '').trim().toLowerCase(), faces = [...D.fonts];
const linked = new Set([...qda('link[href]')].flatMap(l=>{ try { const u = new URL(l.href); return /fonts\.(googleapis|bunny)\.net|typekit|fontshare|cdnfonts/.test(u.host)?u.searchParams.getAll('family').flatMap(v=>v.split('|')).map(v=>famKey(v.split(':')[0])):[]; } catch { return []; } }));
const covers = (f, t)=>{ if(!f.unicodeRange||/^U\+0-10FFFF$/i.test(f.unicodeRange)) return true; const rs = f.unicodeRange.split(',').map(x=>x.trim().replace(/^U\+/i, '').split('-').map(h=>parseInt(h.replace(/\?/g, '0'), 16))); return [...t].some(ch=>{ const c = ch.codePointAt(0); return c > 32&&rs.some(([lo, hi])=>c>=lo&&c<=(hi ?? lo)); }); };
const unloaded = (f, t)=>{ const k = famKey(f), own = faces.filter(x=>famKey(x.family)===k); if(own.length||linked.has(k)) return !own.some(x=>x.status==='loaded')&&(!own.length||own.some(x=>covers(x, t))); return !SYSTEM.test(k); };
const declared = [...new Set(shown.filter(e=>e.text.length>=2).map(fam).filter(f=>f&&!GENERIC.test(f)))];
const missingFonts = declared.filter(f=>unloaded(f, shown.filter(e=>fam(e)===f).map(e=>e.text).join(' ')));
if(AB){
const cut1 = [], apart = (x, b)=>x.t>=b.b-1||x.b<=b.t+1||x.l>=b.r-1||x.r<=b.l+1;
for(const e of shown){
if(e.text.length < 2||(e.px>=40&&e.el.closest('[data-bleed]'))) continue; const g = gBox(e), past = g.filter(x=>x.b > H+1||x.t < -1||x.r > W+1||x.l < -1);
if(past.length){ cut1.push(`"${clip(e.text)}" ${past.length===g.length?'outside it':'cut by its edge'}`); continue; }
for(let a = e.el.parentElement; a&&a!==D.body&&a!==html; a = a.parentElement) if(/hidden|clip/.test(gcs(a).overflowX+gcs(a).overflowY)&&g.length&&g.every(x=>apart(x, box(bcr(a))))){ cut1.push(`"${clip(e.text)}" hidden by ${sel(a)}`); break; }
}
if(cut1.length) add('FAIL', 'artboard-clipped', `${cut1.length} text block(s) cut or hidden by the ${W}x${H} artboard: ${cut1.slice(0, 3).join('; ')}; fit it, never overflow: hidden`);
const bad = []; for(const [e, b] of flatBox){ const o = max(0, ...(flatInk.get(e)||[]).map(x=>max(b.l-x.l, x.r-b.r, b.t-x.t, x.b-b.b))); if(o > 2) bad.push(`"${clip(e.text)}" ${round(o)}px out of ${sel(b.a)}`); }
const whole = a=>{ const b = bcr(a); return b.left<=1&&b.top<=1&&b.right>=W-1&&b.bottom>=H-1; }, se = D.scrollingElement||html, out1 = [], outEl = [];
const panel = a=>{ const cs = gcs(a); return a!==D.body&&a!==html&&!whole(a)&&(bga(cs) > 0.3||cs.backgroundImage!=='none'||PF(cs.borderTopWidth)+PF(cs.borderLeftWidth)>=1); };
for(const el of qsa('*')){ if(el.closest('[data-bleed],[data-3d] *')||(isSv(el)&&el.localName!=='svg')||outEl.some(p=>p.contains(el))||opac(el) < 0.1||!(el.matches('img,svg,canvas,video')||panel(el))) continue;
let r = box(bcr(el)); for(let a = el.parentElement; a&&a!==html; a = a.parentElement) if(/hidden|clip/.test(gcs(a).overflowX+gcs(a).overflowY)&&!whole(a)) r = cut(r, bcr(a));
const o = max(r.r-W, -r.l, r.b-H, -r.t); if(r.r > r.l&&o > 2){ outEl.push(el); out1.push(`${sel(el)} ${round(o)}px`); } }
const scrollPast = (se.scrollWidth > W+2||se.scrollHeight > H+2)&&[...qsa('body *')].some(el=>{ if(el.closest('[data-bleed]')) return false; const r = bcr(el); return (r.width||r.height)&&(r.right > W+2||r.bottom > H+2); });
if(scrollPast||out1.length) add('FAIL', 'artboard-overflow', `the page is ${se.scrollWidth}x${se.scrollHeight} on a ${W}x${H} artboard${out1.length?`, ink past its edge: ${out1.slice(0, 3).join(', ')}`:''}; fit it inside (cut on purpose: data-bleed)`);
const cross = []; for(const e of shown){ if(e.text.length < 2||spilled.has(e)||rotOf(e.el)||isSv(e.el)||e.el.closest('[data-bleed]')) continue; let p = null;
for(let a = e.el; a&&!p&&!/hidden|clip/.test(gcs(a).overflowX+gcs(a).overflowY); a = a.parentElement) if(panel(a)) p = a;
const b = p&&box(bcr(p)), o = p?max(...e.rects.map(r=>{ const x = inkRect(e, r); return max(b.l-x.l, x.r-b.r, b.t-x.t, x.b-b.b); })):0; if(o > 2) cross.push(`"${clip(e.text)}" ${round(o)}px out of ${sel(p)}`); }
if(cross.length) add('FAIL', 'panel-crossing', `${cross.length} text block(s) cross their panel into the next region: ${cross.slice(0, 3).join('; ')}; keep it inside (across on purpose: data-bleed)`);
if(bad.length) add('FAIL', 'rotated-text', `${bad.length} turned text block(s) out of their box: ${bad.slice(0, 3).join('; ')}; give the label room`);
const f1 = fam, web = f=>!GENERIC.test(f)&&!SYSTEM.test(famKey(f))&&faces.some(x=>famKey(x.family)===famKey(f)&&x.status==='loaded'), fb = [];
if(shown.some(e=>web(f1(e)))) for(const e of shown){
const f = f1(e), t = [...new Set(e.text.replace(/\s+/g, ''))].slice(0, 40), wd = (g, c)=>{ cx.font = `${e.cs.fontStyle} ${e.cs.fontWeight} 40px "${f}", ${g}`; return cx.measureText(c).width; }, miss = web(f)?t.filter(c=>abs(wd('serif', c)-wd('monospace', c)) > 0.5):[];
if(!t.length||e.el.closest('code,pre,kbd,samp')) continue;
if(/^(arial|helvetica|times( new roman)?|system-ui|sans-serif|serif|segoe ui|roboto)$/i.test(f)) fb.push(`"${clip(e.text)}" (${sel(e.el)}) in ${f}`);
else if(miss.length) fb.push(`"${clip(e.text)}" (${sel(e.el)}): ${f} has no glyph for ${miss.slice(0, 3).join(' ')}`);
}
const light = [];
for(const e of arT){ const f = f1(e), w = +e.cs.fontWeight, own = faces.filter(x=>famKey(x.family)===famKey(f)&&x.status==='loaded'&&covers(x, e.text.replace(/[^\u0600-\u06FF]/g, ''))); if(web(f)&&own.length&&!own.some(x=>{ const [lo, hi = lo] = String(x.weight).split(' ').map(v=>(v==='bold'?700:+v||400)); return w>=lo&&w<=hi; })) light.push(`"${clip(e.text)}" ${f} ${w}`); }
if(light.length){ add('FAIL', 'arabic-weight-not-loaded', `${light.length} Arabic block(s) at a weight whose face is not loaded: ${light.slice(0, 3).join('; ')}; load it (a faked bold drops dots)`); fb.push(...light.map(t=>`${t} synthesized`)); }
if(fb.length) add('FAIL', 'fallback-face', `${fb.length} text block(s) in a system fallback face: ${fb.slice(0, 3).join('; ')}; font-family: inherit on buttons and inputs, a face with the glyphs for each script`);
const lines = e=>{ const m = []; for(const r of e.rects) if(!m.some(y=>abs(y-r.top) < r.height/2)) m.push(r.top); return m.sort((a, b)=>a-b); }, bump = [];
for(const e of arT){ const ls = lines(e); if(ls.length < 2) continue; const p = min(...ls.slice(1).map((y, i)=>y-ls[i])); cx.font = e.cs.font; const m = cx.measureText(e.text.slice(0, 120)), ink = m.actualBoundingBoxAscent+m.actualBoundingBoxDescent; if(ink > p+1) bump.push(`"${clip(e.text)}" ${round(ink)}px of ink on a ${round(p)}px line`); }
const ref = body ?? labelPx, figs = new Map(); if(ref) for(const e of shown) if(e.size>=3*ref&&!/\p{L}/u.test(e.text)){ let b = e.el; while(/^inline/.test(gcs(b).display)&&b.parentElement) b = b.parentElement; figs.set(b, [...(figs.get(b)||[]), ...e.rects]); }
const wrap = [...figs].filter(([, rects])=>lines({ rects }).length > 1); if(wrap.length) add('FAIL', 'figure-wrap', `${wrap.length} big figure(s) break onto a second line: ${wrap.slice(0, 3).map(([b])=>`"${clip(txtOf(b))}"`).join(', ')}; keep a figure on one line (nowrap, or smaller)`);
if(bump.length) add('FAIL', 'ar-collision', `${bump.length} Arabic block(s) whose lines collide: ${bump.slice(0, 3).join('; ')}; line-height 1.5 or more`);
if(!ar){
const span = arT.filter(e=>e.el.closest('[lang^="ar"]')), one = l=>`("${clip(l[0].text)}")`;
const ltr = span.filter(e=>e.cs.direction!=='rtl'); if(ltr.length) add('FAIL', 'ar-dir', `${ltr.length} lang="ar" block(s) left to right ${one(ltr)}; add dir="rtl"`);
const sm = span.filter(e=>prosey(e)&&e.size*k < 17); if(sm.length) add('FAIL', 'ar-size', `${sm.length} Arabic running text block(s) under 17px as shown: ${sm.slice(0, 3).map(e=>`"${clip(e.text)}" ${e.size}px`).join(', ')}`);
}
}
let used = null, d3 = 0, textShare = null; if(AB){ // v20
d3 = new Set([...qsa('[data-3d] *')].filter(x=>[...x.childNodes].some(n=>n.nodeType===3&&n.nodeValue.trim()))).size;
const big6 = a=>{ const b = bcr(a); return b.width*b.height>=W*H*0.6; }, painted = a=>{ if(a.matches('img,svg,canvas,video,[data-3d]')) return true; const cs = gcs(a); return bga(cs) > 0.3||cs.backgroundImage!=='none'||PF(cs.borderTopWidth)+PF(cs.borderLeftWidth)>=1; };
const blk = el=>{ let b = el; while(b.parentElement&&b.parentElement!==D.body&&/^(inline|contents)/.test(gcs(b).display)) b = b.parentElement; return b; }, BL = new Map();
for(const e of shown){ if(isSv(e.el)||e.el.closest('[data-bleed]')||rotOf(e.el)) continue; const b = blk(e.el), x = BL.get(b)||{ b, t: e.text, ink: [] }; x.ink.push(...e.rects.filter(r=>!r.core).map(r=>inkRect(e, r))); BL.set(b, x); }
const bl = [...BL.values()], pan = (b, o)=>{ for(let a = b; a&&a!==D.body; a = a.parentElement){ if(a.contains(o)) return null; if(painted(a)&&!big6(a)) return a; } return null; };
const hitR = (as, q, n)=>as.some(a=>{ const m = meet(a, q); return m.w>=n&&m.h>=n; }), said = t=>[...overlaps].some(s=>s.includes(`"${clip(t)}"`)), bo = new Map(), nm = x=>`"${clip(x.t)}" (${sel(x.b)})`;
for(const A of bl) for(const B of bl){ if(A===B||A.b.contains(B.b)||B.b.contains(A.b)||said(A.t)||bo.has(nm(B)+'>'+nm(A))) continue; const p = pan(B.b, A.b);
if(B.ink.some(q=>hitR(A.ink, q, 2))||(p&&hitR(A.ink, box(bcr(p)), 3))){ bo.set(nm(A)+'>'+nm(B), `${nm(A)} into ${nm(B)}`); if(p) bo.set(nm(A)+'|'+sel(p), 0); } }
const occ = [...qsa('*')].filter(o=>!o.closest('.gb-switch')&&(o.matches('[data-3d]')||!o.closest('[data-3d]'))&&!(isSv(o)&&o.localName!=='svg')&&opac(o)>=0.25&&!hair(o)&&!big6(o)&&painted(o));
const pe2 = peOn();
for(const A of bl) for(const o of occ){ if(o.contains(A.b)||A.b.contains(o)||ownShape(A.b, o)||bo.has(nm(A)+'|'+sel(o))||said(A.t)) continue; const ob = box(bcr(o)), d = o.matches('[data-3d]'); let n = 0;
for(const a of A.ink){ const m = meet(a, ob); if(m.w < 3||m.h < 3) continue; for(let i = 0; i < 9; i++){ const st = D.elementsFromPoint(max(a.l, ob.l)+m.w*(i % 3+0.5)/3, max(a.t, ob.t)+m.h*(floor(i/3)+0.5)/3), ti = st.findIndex(q=>A.b.contains(q)), oi = st.findIndex(q=>o.contains(q)&&(!d||q!==o)); if(oi>=0&&(d||(ti>=0&&oi < ti))) n++; } }
if(n>=2) bo.set(nm(A)+'|'+sel(o), `${nm(A)} under ${label(o)}${d?' ([data-3d] box)':''} (${sel(o)})`); }
pe2.remove();
const bos = [...bo.values()].filter(Boolean); if(bos.length) add('FAIL', 'block-overlap', `${bos.length} block(s) into another block or under a painted box: ${bos.slice(0, 3).join('; ')}; give each its own room (on purpose: data-bleed)`);
const tops = [...new Set(shown.filter(e=>e.text.trim().length>=2).map(e=>round(e.px)))].sort((a, b)=>b-a);
if(!/^(logo|brand)/.test(AB.kind||'')&&tops.length>=2&&tops[0]/tops[1] < 2) add('WARN', 'weak-hierarchy', `largest text ${shownPx(tops[0])}px, next ${shownPx(tops[1])}px: lead with one size twice the next`);
const NUM = /^[^\p{L}\d٠-٩]{0,3}[\d٠-٩][\d٠-٩.,:/٫٬]*\s*(%|٪|[kKmMbBxX+])?[^\p{L}\d]{0,2}$/u, ref = body ?? labelPx ?? 16, stats = shown.filter(e=>!e.el.closest('[data-viz]')&&NUM.test(e.text.trim())&&e.size>=ref*1.6);
const tile = e=>{ let t = e.el; while(t.parentElement&&t.parentElement!==D.body&&!stats.some(x=>x!==e&&t.parentElement.contains(x.el))) t = t.parentElement; return t; }, tiles = stats.map(e=>({ e, t: tile(e), r: bcr(tile(e)) }));
const same = tiles.filter(a=>tiles.filter(b=>b.t!==a.t&&abs(b.r.width-a.r.width)<=a.r.width*0.04&&abs(b.r.height-a.r.height)<=a.r.height*0.04).length>=2);
const ticks = s=>{ const v = s.map(x=>PF(x.e.text.replace(/[^\d.]/g, ''))).sort((a, b)=>a-b), d = v[1]-v[0]; return d > 0&&v.every((n, i)=>!i||abs(n-v[i-1]-d)<=d/100)&&['left', 'right', 'top', 'bottom'].some(q=>new Set(s.map(x=>round(x.r[q]/4))).size===1); }, grp = new Map();
for(const x of same){ const id = gcs(x.t).backgroundColor+x.e.cs.color+round(x.e.px/4); grp.set(id, [...(grp.get(id)||[]), x]); }
const eq = [...grp.values()].find(g=>g.length>=3&&!ticks(g)); if(eq) add('WARN', 'equal-stat-tiles', `${eq.length} equal stat tiles, none lifted (${eq.slice(0, 3).map(x=>`"${clip(x.e.text)}"`).join(', ')}); lift the one that matters`);
const zn = { story: { t: H*0.14, b: H*0.35, s: W*0.06 }, feed: { t: 250, b: 250, s: 0 } }[AB.safe];
if(zn){ const band = q=>q.t < zn.t-1||q.b > H-zn.b+1||q.l < zn.s-1||q.r > W-zn.s+1, z = [];
for(const e of shown) if(e.text.trim()&&e.rects.some(r=>band(inkRect(e, r)))) z.push(`"${clip(e.text)}"`);
for(const l of qsa('[data-logo],[data-brand],[aria-label*="logo" i],img[alt*="logo" i]')) if(vis(l)&&band(box(bcr(l)))) z.push(sel(l));
if(z.length) add('FAIL', 'safe-zone', `${new Set(z).size} text or logo item(s) in the ${AB.safe} bands, under the app's buttons: ${[...new Set(z)].slice(0, 3).join(', ')}`); }
{ const g = 8, gw = ceil(W/g), gh = ceil(H/g), c = new Uint8Array(gw*gh); for(const e of shown) for(const r of e.rects){ const q = inkRect(e, r); for(let y = max(0, floor(q.t/g)); y < min(gh, ceil(q.b/g)); y++) for(let x = max(0, floor(q.l/g)); x < min(gw, ceil(q.r/g)); x++) c[y*gw+x] = 1; }
textShare = round(c.reduce((s, v)=>s+v, 0)/c.length*1000)/1000; if(AB.ad&&textShare > 0.2) add('WARN', 'text-share', `text covers ${round(textShare*100)}% of the ad (20% at most)`); }
const cm = new Map(), put = (c, a)=>{ if(c[3] < 0.5||!a) return; const h = '#'+c.slice(0, 3).map(v=>round(v).toString(16).padStart(2, '0')).join(''); cm.set(h, (cm.get(h)||0)+a); };
for(const e of shown) put(rgba(e.cs.webkitTextFillColor||e.cs.color), e.text.length*e.size*e.size/2); for(const a of [html, D.body, ...qsa('*')]) if(!a.closest('[data-3d] *')&&!(isSv(a))){ const b = bcr(a); put(rgba(gcs(a).backgroundColor), b.width*b.height); }
const tot = [...cm.values()].reduce((s, v)=>s+v, 0)||1; used = { colors: [...cm].map(([hex, v])=>({ hex, share: round(v/tot*1000)/1000 })).filter(c=>c.share>=0.002).sort((a, b)=>b.share-a.share).slice(0, 16), families: [...new Set(shown.map(fam))] };
}
const measured = { lang: html.lang, dir: rtl?'rtl':'ltr', textElements: textUnits, controls: ctlUnits, bodyPx: shownPx(body ?? (AB?round(big)||null:shownPx(labelPx)>=bodyFloor?labelPx:null)), runningText: !!body, labelPx: shownPx(labelPx), smallText: tiny.length, arabicChars: arChars, largest: shownPx(round(big)), sizes: AB?[...new Set(sizes.map(shownPx))]:sizes, families: fams.map(([f])=>f), scripts, loadedFonts, declaredFonts: declared, missingFonts, ...(AB?{ exempt, d3, used, textShare, bodyCssPx: body, shownWidth: AB.display, langs: [...new Set(shown.map(e=>String(e.el.closest('[lang]')?.getAttribute('lang')||'').toLowerCase().split(/[-_]/)[0]).filter(l=>/^[a-z]{2,3}$/.test(l)))] }:{}) };
if(main&&!AB&&!allow.includes('static')&&!ctl.some(e=>{ const cs = gcs(e); return cs.animationName!=='none'||(cs.transitionProperty!=='none'&&cs.transitionDuration.split(',').some(d=>PF(d) > 0)); })){
const PS = /:(hover|active)\b/, hit = rules=>[...rules].some(r=>(r.selectorText&&PS.test(r.selectorText)&&!/gb-switch/.test(r.selectorText)&&r.style?.length&&r.selectorText.split(',').some(q=>{ try { return PS.test(q)&&!!D.querySelector(q.replace(/:(hover|active|focus-visible|focus-within|focus)\b/g, '').replace(/[\s>+~]+$/, '')||'*'); } catch { return false; } }))||(r.cssRules&&hit(r.cssRules)));
if(![...D.styleSheets].some(sh=>{ try { return hit(sh.cssRules); } catch { return false; } })) add('WARN', 'static', 'no interaction states: no control has a transition or animation, and no :hover or :active rule changes one (a focus ring is the floor, not a state); give the main controls a pressed state and a short transition (playbook gobanana-draft/motion-recipes)');
}
const kinds = [...qda('[data-mechanic]')].map(e=>[e.dataset.mechanic.trim().toLowerCase(), e]), ok = ([k])=>['scroll', 'tap', 'swipe'].includes(k), bad = kinds.find(k=>!ok(k));
if(main&&!AB&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!/[?&](state|data)=/.test(location.search)&&!allow.includes('mechanic-missing')){
if(!kinds.some(ok)&&landing){} // a landing page's static line needs none
else if(!kinds.length) add('FAIL', 'mechanic-missing', `no [data-mechanic] box at ${W}: mark the box its one action changes with data-mechanic="scroll", "tap" or "swipe" (none on purpose: only Calm or Stretch pages, restyles it does not reach, or the user's word: --taste-allows mechanic-missing)`);
else if(bad) add('FAIL', 'mechanic-value', `${sel(bad[1])} has data-mechanic${bad[0]?`="${bad[0]}"`:' with no value'}; it takes scroll, tap or swipe, the one action that changes the box`);
}
return { findings: out, measured, ground };
}

function squint(im){
const gw = 32, gh = Math.max(1, Math.round(gw * im.h / im.w)), n = gw * gh, C = [];
for(let j = 0; j < gh; j++) for(let i = 0; i < gw; i++){ const s = [0, 0, 0]; let k = 0; for(let y = Math.floor(j * im.h / gh); y < Math.floor((j + 1) * im.h / gh); y += 2) for(let x = Math.floor(i * im.w / gw); x < Math.floor((i + 1) * im.w / gw); x += 2){ const p = im.at(x, y); s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; k++; } C.push(s.map(v=>v / (k || 1))); }
const med = [0, 1, 2].map(c=>C.map(p=>p[c]).sort((a, b)=>a - b)[n >> 1]), w = C.map(p=>Math.hypot(p[0] - med[0], p[1] - med[1], p[2] - med[2])), mx = Math.max(...w) || 1, on = w.map(v=>v >= mx * 0.35), seen = new Uint8Array(n), blobs = [];
for(let i = 0; i < n; i++){ if(!on[i] || seen[i]) continue; let s = 0; const q = [i]; seen[i] = 1; while(q.length){ const j = q.pop(); s += w[j]; for(const k of [j % gw ? j - 1 : -1, (j + 1) % gw ? j + 1 : -1, j - gw, j + gw]) if(k >= 0 && k < n && on[k] && !seen[k]){ seen[k] = 1; q.push(k); } } blobs.push(s); }
const tot = blobs.reduce((s, v)=>s + v, 0); return { top: tot ? Math.round(Math.max(...blobs) / tot * 100) / 100 : 0, blobs: blobs.length }; }
function setAudit(dirs){
const hexes = v=>(JSON.stringify(v ?? '').match(/#[0-9a-f]{6}\b/gi) || []).map(h=>h.toLowerCase()), rgb = h=>[1, 3, 5].map(i=>parseInt(h.slice(i, i + 2), 16)), near = (a, L)=>L.some(b=>Math.hypot(...rgb(a).map((v, i)=>v - rgb(b)[i])) <= 12), fk = f=>String(f).replace(/["']/g, '').trim().toLowerCase(); let drift = 0;
for(const d of dirs){ const p = /\.json$/.test(d) ? d : join(d, 'measure.json'); let m; try { m = JSON.parse(readFileSync(p, 'utf8')); } catch { console.log(`${d}: no measure.json`); continue; }
const t = tokens || nearTokens(String(m.target || '')), u = m.used; if(!u){ console.log(`${d}: measure it again (v20)`); continue; } if(!t){ console.log(`${d}: no tokens.json; pass --tokens`); continue; }
const cols = [...hexes(t.colors), ...hexes(t.palette), '#ffffff', '#000000'], faces = Object.entries(t.fonts || {}).filter(([k, v])=>k!=='class' && typeof v==='string').map(([, v])=>fk(v));
const oc = u.colors.filter(c=>!near(c.hex, cols)).map(c=>`${c.hex} (${Math.round(c.share * 100)}%)`), of = u.families.filter(f=>!faces.includes(fk(f)) && !/^(serif|sans-serif|monospace|system-ui|inherit)$/i.test(f));
console.log(`${basename(dirname(resolve(p)))}: ${u.colors.length} colours, faces ${u.families.join(', ') || 'none'}`);
if(oc.length || of.length){ drift++; console.log(`WARN set-drift: ${basename(dirname(resolve(p)))} uses ${[oc.length && `colours not in the tokens: ${oc.slice(0, 5).join(', ')}`, of.length && `faces not in the tokens: ${of.join(', ')}`].filter(Boolean).join('; ')}`); } }
console.log(`${drift} artboard(s) drift from the tokens.`); }
const png = buf=>{
let p = 8, w = 0, h = 0, ct = 0; const idat = [];
while(p < buf.length){ const len = buf.readUInt32BE(p), type = buf.toString('ascii', p + 4, p + 8), d = buf.subarray(p + 8, p + 8 + len); if(type==='IHDR'){ w = d.readUInt32BE(0); h = d.readUInt32BE(4); ct = d[9]; if(d[8]!==8 || d[12]) throw new Error('unsupported PNG'); } else if(type==='IDAT') idat.push(d); else if(type==='IEND') break; p += 12 + len; }
const bpp = { 0: 1, 2: 3, 4: 2, 6: 4 }[ct], raw = inflateSync(Buffer.concat(idat)), st = w * bpp, out = Buffer.alloc(h * st);
for(let y = 0; y < h; y++){ const f = raw[y * (st + 1)], s = y * (st + 1) + 1, o = y * st; for(let x = 0; x < st; x++){ const a = x >= bpp ? out[o + x - bpp] : 0, b = y ? out[o - st + x] : 0, c = x >= bpp && y ? out[o - st + x - bpp] : 0, q = a + b - c; out[o + x] = raw[s + x] + (f===1 ? a : f===2 ? b : f===3 ? (a + b) >> 1 : f===4 ? (Math.abs(q - a) <= Math.abs(q - b) && Math.abs(q - a) <= Math.abs(q - c) ? a : Math.abs(q - b) <= Math.abs(q - c) ? b : c) : 0); } }
return { w, h, at: (x, y)=>{ const i = y * st + x * bpp; return bpp < 3 ? [out[i], out[i], out[i]] : [out[i], out[i + 1], out[i + 2]]; } };
};
const lum = c=>{ const f = x=>((x /= 255) <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4); return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
const contrast = (a, b)=>{ const [x, y] = [lum(a), lum(b)].sort((m, n)=>n - m); return (x + 0.05) / (y + 0.05); }, blend = (t, u)=>[0, 1, 2].map(i=>t[i] * t[3] + u[i] * (1 - t[3]));
const browser = guard(await pw.chromium.launch().catch(cannot)), runs = [], report = [];
const pageUrl = src=>{ const [fp, q] = src.split('?'); return new URL(/^https?:|^file:/.test(src) ? src : pathToFileURL(resolve(fp)).href + (q ? '?' + q : '')); };
const LAYOUT = ['overflow', 'text-overlap', 'clipped-text', 'text-spill', 'covered-content', 'home-indicator', 'hidden-shown', 'small-text'];
// v23: text over a photo, cell by cell; the worst cell under AA FAILs
const worstRegion = (g, full, bare)=>{ let worst = null, at = '', L = [];
for(const [x, y, w, h] of g.rects){ const s = Math.max(8, Math.round(h)); for(let cx0 = x; cx0 < x + w; cx0 += s){ const ink = [], all = [];
for(let j = y; j < Math.min(y + h, bare.h); j++) for(let i = cx0; i < Math.min(cx0 + s, x + w, bare.w); i++){ const a = full.at(i, j), b = bare.at(i, j); all.push(b); if(Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) > 40) ink.push(b); }
const px = ink.length >= 6 ? ink : all; if(px.length < 6) continue; const m = [0, 1, 2].map(k=>px.reduce((t, p)=>t + p[k], 0) / px.length), c = contrast(blend(g.fg, m), m); L.push(...px.map(lum));
if(worst==null || c < worst){ worst = c; at = lum(m) > 0.5 ? 'light' : 'dark'; } } }
if(worst==null) return null; L.sort((a, b)=>a - b); return { worst, at, spread: Math.round((L[Math.floor(L.length * 0.95)] - L[Math.floor(L.length * 0.05)]) * 100) / 100 }; };
const settle = settleFonts;
async function measureRun(r, src){
const page = await browser.newPage({ viewport: { width: r.w, height: r.h }, reducedMotion: r.reduce ? 'reduce' : 'no-preference' }); await clockAt(page, clockTime);
const u = pageUrl(urlFor[r.lang] || src); if(r.lang && !urlFor[r.lang]) u.searchParams.set('lang', r.lang); if(r.state) u.searchParams.set('state', r.state);
const wait = 1500;
await page.goto(u.href, { waitUntil: 'load' }); await page.evaluate(()=>Promise.race([Promise.all([...document.images].map(i=>{ if(i.loading==='lazy') i.loading = 'eager'; return i.decode().catch(()=>{}); })), new Promise(r=>setTimeout(r, 5000))])).catch(()=>{}); await settle(page, wait);
const res = await page.evaluate(MEASURE, { want: r.lang, allow, landing, main: r.w===mainW, subject, noSlot, artboard });
if(r.state){ res.findings = res.findings.filter(f=>LAYOUT.includes(f.id)); res.ground = []; }
if(artboard && !r.reduce && !r.state){ const q = squint(png(await page.screenshot({ type: 'png' }))); res.measured.squint = q; if(q.top < 0.3) res.findings.push({ level: 'WARN', id: 'no-focal-point', msg: `squinted, the strongest region holds ${q.top} of the contrast (${q.blobs} regions; 0.3 or more): make one thing lead` }); }
const kinds = await page.$$eval('[data-mechanic]', es=>es.map(e=>[e.dataset.mechanic.trim().toLowerCase()]));
const parts = await page.$$eval('[data-part],[data-gb-part]', es=>[...new Set(es.map(e=>(e.dataset.gbPart || e.dataset.part || '').trim().toLowerCase()).filter(Boolean))]);
if(!artboard && !r.reduce && !r.state && !allow.includes('mechanic-still')) for(const [i, [kind]] of kinds.entries()){
const act = { scroll: 'a scroll of one screen', tap: 'a tap on its control', swipe: 'a 200px drag toward the start edge' }[kind], el = page.locator('[data-mechanic]').nth(i); if(!act) continue;
const box = ()=>el.evaluate(e=>{ const { x, y, width, height } = e.getBoundingClientRect(), mx = x + width / 2, my = y + height / 2;
const on = k=>k.matches('[aria-selected=true],[aria-pressed=true],[aria-checked=true],[aria-current]:not([aria-current=false]),:checked,[data-primary],[disabled],[aria-disabled=true]') || /(^|[\s_-])(is-)?(active|selected|current)($|[\s_-])/.test(k.getAttribute('class') || '') || (k.matches('a[href]') && !/^(#|javascript:)/.test(k.getAttribute('href')));
const ok = k=>{ const r = k.getBoundingClientRect(), cs = getComputedStyle(k); return r.width >= 4 && r.height >= 4 && cs.visibility!=='hidden' && cs.pointerEvents!=='none'; };
const kids = [...e.querySelectorAll('button,a[href],input,select,textarea,summary,label,[role=button],[role=tab],[role=switch],[role=checkbox],[role=option],[role=radio],[role=slider],[tabindex]:not([tabindex="-1"]),[onclick]')].filter(k=>ok(k) && !on(k));
const t = [e.querySelector('[data-mechanic-target]'), ...kids, e.matches('button,a[href],[role=button],[onclick],[tabindex]') && !on(e) ? e : null].find(k=>k && ok(k)), tr = t?.getBoundingClientRect();
let sc = null; for(let a = e; a && a!==document.body && a!==document.documentElement && !sc; a = a.parentElement){ const cs = getComputedStyle(a); if(/auto|scroll/.test(cs.overflowY) && a.scrollHeight > a.clientHeight + 1) sc = 'box'; }
return { x: x + scrollX, y: y + scrollY, width, height, cx: Math.min(Math.max(mx, 1), innerWidth - 1), cy: Math.min(Math.max(my, 1), innerHeight - 1), tx: tr ? tr.left + tr.width / 2 : null, ty: tr ? tr.top + tr.height / 2 : null, scrolls: sc || ((document.scrollingElement || document.documentElement).scrollHeight > innerHeight + 1 ? 'page' : null), rtl: getComputedStyle(e).direction==='rtl', name: e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') }; });
if(kind!=='scroll') await el.scrollIntoViewIfNeeded().catch(()=>{});
let b = await box(); const shot = ({ x, y, width, height })=>page.screenshot({ fullPage: true, clip: { x, y, width, height } }); if(b.width < 1 || b.height < 1) continue;
if(kind==='scroll' && b.scrolls==='page' && b.y >= r.h){ await page.evaluate(y=>scrollTo(0, y), Math.round(b.y - r.h * 0.8)); await page.waitForTimeout(400); b = await box(); } // v24
const before = await shot(b), m = page.mouse;
if(kind==='scroll' && b.scrolls==='page') await page.evaluate(()=>scrollBy(0, innerHeight)); else if(kind==='scroll'){ await m.move(b.cx, b.cy); await m.wheel(0, r.h); }
else if(kind==='tap') await m.click(b.tx ?? b.cx, b.ty ?? b.cy); else { await m.move(b.cx, b.cy); await m.down(); await m.move(b.cx + (b.rtl ? 200 : -200), b.cy, { steps: 10 }); await m.up(); }
await page.waitForTimeout(400); let same = before.equals(await shot(await box()));
if(same && kind==='scroll'){
const alt = await el.evaluate(e=>{ const sc = [e, ...e.querySelectorAll('*')].find(k=>getComputedStyle(k).scrollSnapType!=='none' && (k.scrollWidth > k.clientWidth + 1 || k.scrollHeight > k.clientHeight + 1));
if(sc){ const x = sc.scrollLeft, y = sc.scrollTop, hz = sc.scrollWidth > sc.clientWidth + 1; sc.scrollBy({ left: hz ? sc.clientWidth : 0, top: hz ? 0 : sc.clientHeight, behavior: 'instant' }); return sc.scrollLeft!==x || sc.scrollTop!==y ? 'snap' : null; }
const a = [...e.querySelectorAll('a[href^="#"]')].find(k=>k.getAttribute('href').length > 1 && document.getElementById(decodeURIComponent(k.getAttribute('href').slice(1))));
if(!a) return null; window.__gbY = scrollY; a.click(); return 'anchor'; }).catch(()=>null);
if(alt==='anchor'){ await page.waitForTimeout(900); same = !(await page.evaluate(()=>scrollY!==window.__gbY)); } else if(alt==='snap') same = false;
}
if(same && kind==='scroll' && !b.scrolls) res.findings.push({ level: 'WARN', id: 'mechanic-unchecked', msg: `the [data-mechanic="scroll"] box ${b.name} sits on a page with nothing to scroll at ${r.w}, so the scroll was not tested; check it by hand` });
else if(same) res.findings.push({ level: 'FAIL', id: 'mechanic-still', msg: `the [data-mechanic="${kind}"] box ${b.name} did not change after ${act} at ${r.w}; wire the mechanic so its one action changes the box${kind==='tap' ? ' (the tap pressed its first control not already selected: mark the one to press data-mechanic-target)' : ''}` });
await page.evaluate(()=>scrollTo(0, 0)); await page.reload({ waitUntil: 'load' }); await settle(page, 1500);
}
if(res.ground.length && !r.reduce) try {
const full = png(await page.screenshot()); await page.addStyleTag({ content: '*,*::before,*::after{color:transparent!important;-webkit-text-fill-color:transparent!important;-webkit-text-stroke-color:transparent!important;text-shadow:none!important;caret-color:transparent!important;transition:none!important}text,tspan,textPath{fill:transparent!important;stroke:transparent!important}' });
await page.waitForTimeout(80); const bare = png(await page.screenshot()), low = [], onPic = [];
for(const g of res.ground){
const ink = [], box = [];
for(const [x, y, w, h] of g.rects) for(let j = y; j < Math.min(y + h, bare.h); j++) for(let i = x; i < Math.min(x + w, bare.w); i++){ const a = full.at(i, j), b = bare.at(i, j); if(Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) > 40) ink.push(b); else if(j >= y + h * 0.2 && j < y + h * 0.8) box.push(b); }
const px = ink.length >= 6 ? ink : box; if(!px.length) continue;
if(g.pic){ const r = worstRegion(g, full, bare); if(r && r.worst < g.need) onPic.push(`"${g.text}" ${r.worst.toFixed(2)}:1 needs ${g.need} where the picture is ${r.at} (spread ${r.spread} in luminance)`); continue; }
px.sort((a, b)=>lum(a) - lum(b));
const worst = Math.min(...[px[Math.floor(px.length * 0.05)], px[Math.floor(px.length * 0.95)]].map(b=>contrast(blend(g.fg, b), b)));
if(worst < g.need) low.push(`"${g.text}" ${worst.toFixed(2)}:1 needs ${g.need}`);
}
if(low.length) res.findings.push({ level: 'FAIL', id: 'contrast-ground', msg: `${low.length} text block(s) on glass, a gradient or an image fall under AA at the worst point of the ground: ${low.slice(0, 4).join('; ')}; darken or lighten the text, or put it on a more solid panel` });
if(onPic.length) res.findings.push({ level: 'FAIL', id: 'text-on-image', msg: `${onPic.length} text block(s) over a photo fall under AA in the worst part of the picture behind them: ${onPic.slice(0, 3).join('; ')}; a scrim or a dark fade under the text, a calmer crop, or a solid panel` });
} catch(e){ res.findings.push({ level: 'WARN', id: 'contrast-unmeasured', msg: `${res.ground.length} text block(s) on an image or gradient could not be sampled (${String(e.message || e).split('\n')[0]}): check them by eye` }); }
delete res.ground;
if(!r.reduce && !r.state && r.w===mainW) try {
await page.addStyleTag({ content: '*,*::before,*::after{transition:none!important;animation:none!important}' });
await page.evaluate(()=>{ const sig = e=>{ const s = getComputedStyle(e); return [s.outlineStyle!=='none' && parseFloat(s.outlineWidth) > 0 ? s.outlineStyle + s.outlineWidth + s.outlineColor : '', s.boxShadow, s.borderColor, s.borderWidth, s.backgroundColor, s.color, s.textDecorationLine, s.transform].join('|'); };
const near = e=>[e, e.parentElement, e.closest('label'), ...[...e.querySelectorAll('*')].slice(0, 40)].filter((n, i, a)=>n && n!==document.body && a.indexOf(n)===i);
window.__gbSig = sig; window.__gbNear = near; window.__gbRest = new Map([...document.querySelectorAll('a[href],button,input,select,textarea,summary,[tabindex]')].flatMap(e=>near(e)).map(n=>[n, sig(n)])); if(document.activeElement && document.activeElement!==document.body) document.activeElement.blur(); });
const bare = [];
for(let i = 0; i < 12; i++){
await page.keyboard.press('Tab');
const t = await page.evaluate(()=>{ const e = document.activeElement; if(!e || e===document.body || e.closest('.gb-switch')) return null; const r = e.getBoundingClientRect(), shows = window.__gbNear(e).some(n=>!window.__gbRest.has(n) || window.__gbRest.get(n)!==window.__gbSig(n)); return { name: e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + ' ' + (e.getAttribute('aria-label') || e.innerText || '').trim().slice(0, 24), shows, onScreen: r.width > 0 && r.height > 0 }; });
if(!t) break; if(t.onScreen && !t.shows) bare.push(t.name);
}
if(bare.length) res.findings.push({ level: 'FAIL', id: 'focus-visible', msg: `${bare.length} control(s) show no visible focus when tabbed to: ${bare.slice(0, 3).join(', ')}; give :focus-visible an outline or ring of 3:1 or more` });
} catch {}
if(r.reduce) res.findings = res.findings.filter(f=>f.id==='hidden-first-screen').map(f=>({ ...f, id: 'reduced-motion-hidden', msg: 'with reduced motion: ' + f.msg }));
if(r.lang && !r.reduce && !String(res.measured.lang).toLowerCase().startsWith(r.lang)) res.findings.push({ level: 'FAIL', id: 'lang-switch', msg: `asked for ?lang=${r.lang} but html lang is "${res.measured.lang}"; set <html lang> and dir from ?lang= (or pass --${r.lang} <url>)` });
await page.close();
const vw = viewports.length > 1 || r.w===390 || r.w===1440 ? `${r.w}` : `${r.w}x${r.h}`;
return { run: `${r.lang || res.measured.lang || 'page'}-${vw}${r.reduce ? '-reduced' : ''}${r.state ? '-state-' + r.state : ''}`, lang: r.lang || String(res.measured.lang || '').toLowerCase().split(/[-_]/)[0], width: r.w, height: r.h, reduced: r.reduce, ...(r.state ? { state: r.state } : {}), parts, ...res };
}
function summarize(report, src, langs, jsonPath){
const loaded = new Set(report.flatMap(x=>x.measured.loadedFonts.map(f=>f.toLowerCase())));
for(const f of [...new Set(report.flatMap(x=>x.measured.missingFonts || []))].filter(f=>!loaded.has(f.toLowerCase()))) report[0].findings.push({ level: 'FAIL', id: 'font-not-loaded', msg: `${f} is set on the page's text but never loaded (no font link, a wrong name, or a blocked file); screenshots show a fallback: link it, or set a face that loads` });
const ids = lvl=>[...new Set(report.flatMap(x=>x.findings.filter(f=>f.level===lvl).map(f=>f.id)))];
const failIds = ids('FAIL'), warnIds = ids('WARN'), fails = failIds.length, views = report.filter(x=>!x.reduced && !x.state), wide = views.filter(x=>x.width===mainW);
const defaultView = ![src, urlFor.ar, urlFor.en].filter(Boolean).some(u=>/[?&](state|data)=/.test(String(u)));
const bodies = views.map(x=>x.measured.bodyPx).filter(n=>typeof n==='number' && n > 0);
const own = langs.length ? langs : [...new Set(views.map(x=>x.lang).filter(Boolean))], languages = artboard ? [...new Set([...own, ...views.flatMap(x=>x.measured.langs || [])])] : own; // v17: an artboard's lang attributes, both scripts
const measure = defaultView && wide.length ? { fails, textElements: Math.max(0, ...wide.map(x=>x.measured.textElements)), ...(bodies.length ? { bodyPx: Math.min(...bodies) } : {}), ...(views.some(x=>x.measured.runningText) ? {} : { noRunningText: true }), languages } : null;
const by = new Map(); for(const x of report) for(const f of x.findings){ const k = f.level + ' ' + f.id, e = by.get(k) || { level: f.level, id: f.id, msgs: new Map() }; e.msgs.set(f.msg, [...(e.msgs.get(f.msg) || []), x.run]); by.set(k, e); }
const findings = [...by.values()].sort((a, b)=>(a.level===b.level ? 0 : a.level==='FAIL' ? -1 : 1)).map(e=>({ level: e.level, id: e.id, msgs: [...e.msgs].map(([msg, runs])=>({ msg, runs })) }));
const summary = { tool: 'gb-measure', version: 3, target: src || urlFor, at: new Date().toISOString(), viewports: viewports.map(([w, h])=>`${w}x${h}`), ...(clockTime ? { clock: clockTime.toISOString() } : {}), ...(artboard ? { artboard: { size: `${artboard.w}x${artboard.h}`, displayWidth: artboard.display } } : {}), languages, fails, warns: warnIds.length, failIds, warnIds, measure, ...(artboard && measure ? { textElements: measure.textElements } : {}), parts: [...new Set(report.flatMap(x=>x.parts || []))],
floor: { bodyPx: { default: 16, ar: 17 }, smallestPx: 14, tapPx: { 390: 44, 1440: 24 }, contrast: { text: 4.5, large: 3 } },
states: stateIds, runs: report.map(x=>({ run: x.run, lang: x.lang, width: x.width, ...(x.reduced || x.state ? { ...(x.reduced ? { reduced: true } : { state: x.state }) } : { textElements: x.measured.textElements, bodyPx: x.measured.bodyPx, smallText: x.measured.smallText, sizes: x.measured.sizes, arabicChars: x.measured.arabicChars, dir: x.measured.dir }), fails: [...new Set(x.findings.filter(f=>f.level==='FAIL').map(f=>f.id))], warns: [...new Set(x.findings.filter(f=>f.level==='WARN').map(f=>f.id))] })),
findings: findings.map(e=>({ level: e.level, id: e.id, msg: e.msgs[0].msg, runs: e.msgs.flatMap(m=>m.runs) })) };
if(artboard){ const v0 = views[0]?.measured || {}; Object.assign(summary, { exempt: [...new Set(views.flatMap(x=>x.measured.exempt || []))], skipped3d: v0.d3 || 0, used: v0.used || null, ...(v0.squint ? { squint: v0.squint } : {}), ...(v0.textShare != null ? { textShare: v0.textShare } : {}), safe: artboard.safe }); }
let prev = null; try { prev = JSON.parse(readFileSync(jsonPath, 'utf8')); } catch {}
const fp = fileOf(src), mtimeMs = fp ? (()=>{ try { return statSync(fp).mtimeMs; } catch { return null; } })() : null;
const same = prev?.tool==='gb-measure' && JSON.stringify(prev.target)===JSON.stringify(summary.target);
summary.round = same ? (prev.round || 1) + 1 : 1;
summary.round1 = same ? prev.round1 || { fails: prev.fails, warns: prev.warns, failIds: prev.failIds, at: prev.at } : { fails, warns: warnIds.length, failIds, at: summary.at };
if(prev?.lint && fp && prev.lint.file===fp && prev.lint.mtimeMs===mtimeMs){ summary.lint = prev.lint; summary.lintFails = prev.lint.fails; if(measure) measure.lintFails = prev.lint.fails; if(summary.round===1) summary.round1.lintFails = prev.lint.fails; summary.failIds = [...new Set([...failIds, ...(prev.lint.rules || [])])]; }
summary.checks = { fails: summary.round1.fails, warns: summary.round1.warns, ...(summary.round1.lintFails != null ? { lintFails: summary.round1.lintFails } : {}) };
try { mkdirSync(dirname(jsonPath), { recursive: true }); writeFileSync(jsonPath, JSON.stringify(summary, null, 1)); } catch(e){ console.error('could not write ' + jsonPath + ': ' + e.message); }
return { summary, findings, measure, fails };
}
const fileOf = src=>{ try { return src && !/^https?:/.test(src) ? (src.startsWith('file:') ? fileURLToPath(src.split('?')[0]) : resolve(src.split('?')[0])) : null; } catch { return null; } };
const firstLang = async src=>{ try { const p = await browser.newPage({ viewport: { width: mainW, height: mainH } }); await p.goto(pageUrl(src).href, { waitUntil: 'load' }); const l = (await p.evaluate(()=>document.documentElement.lang || '')).trim().toLowerCase().split(/[-_]/)[0]; await p.close(); return /^[a-z]{2,3}$/.test(l) ? l : null; } catch { return null; } };
const extra = (()=>{ try { const q = String(target || '').split('?')[1]; return q ? [...new URLSearchParams(q)].filter(([k])=>!/^(lang|shot)$/.test(k)).map(([k, v])=>`-${k}-${v}`).join('').replace(/[^\w-]/g, '') : ''; } catch { return ''; } })();
const jsonPath = join(resolve(outDir || outDefault('shots')), `measure${extra}.json`);
if(lint && !extra && fileOf(target)) spawnSync(process.execPath, [join(dirname(fileURLToPath(import.meta.url)), 'gb-lint.mjs'), fileOf(target), ...(tp ? ['--tokens', tp] : []), ...(artboard ? ['--artboard'] : fix ? ['--fix'] : []), '--measure-dir', dirname(jsonPath)], { stdio: [0, 2, 2] });
if(!langGiven && target){ const l = await firstLang(target); if(l) languages = [l]; }
for(const lang of languages) for(const [w, h] of viewports) runs.push({ lang, w, h, reduce: false });
runs.push({ lang: languages[0], w: mainW, h: mainH, reduce: true });
for(const state of stateIds) for(const [w, h] of viewports) runs.push({ lang: languages[0], w, h, reduce: false, state });
for(const r of runs) report.push(await measureRun(r, target));
await browser.close();
const { findings, measure, fails } = summarize(report, target, languages, jsonPath);
if(asJson) console.log(JSON.stringify(report, null, 1));
else {
for(const x of report){ if(x.reduced || x.state) continue; const m = x.measured; console.log(`${x.run}: body ${m.runningText ? `${m.bodyPx}px${m.bodyCssPx ? ` as shown (${m.bodyCssPx}px on the artboard)` : ''}` : `none (no running text; labels ${m.labelPx ?? 'n/a'}px)`}, under 14px ${m.smallText}, text ${m.textElements}, sizes [${m.sizes}], largest ${m.largest}px, faces [${m.families}]${m.shownWidth ? `; every px as shown ${m.shownWidth} wide` : ''}`); }
for(const e of findings) console.log(`${e.level} ${e.id}: ${e.msgs.map(({ msg, runs: at })=>`${msg}  [${at.join(', ')}]`).join('; also ')}`);
if(artboard){ const v0 = report.find(x=>!x.reduced && !x.state)?.measured || {}; if(v0.d3) console.log(`skipped text inside [data-3d]: ${v0.d3} elements`); if(v0.exempt?.length) console.log(`contrast not gated (data-emboss, data-foil): ${v0.exempt.slice(0, 6).join(', ')}`); if(v0.squint) console.log(`squint: top region ${v0.squint.top}`); if(v0.textShare != null) console.log(`text share: ${Math.round(v0.textShare * 100)}% of the artboard`); }
}
const at = artboard ? `${artboard.w}x${artboard.h}, shown ${artboard.display}px wide` : `${mainW}`;
{ const ps = [...new Set(report.flatMap(x=>x.parts || []))]; if(ps.length || !artboard) console.log(ps.length ? `Parts (data-part): ${ps.join(', ')}` : 'Parts (data-part): none; name each component, data-part="button|card|tabs|field|nav"'); }
if(measure) console.log(`${fails} failing check(s), body ${measure.noRunningText ? 'none (labels and data only, no running text)' : `${measure.bodyPx}px`}, ${measure.textElements} text elements read at ${at}. Summary: ${jsonPath}`);
else console.log(`${fails} failing check(s). No measure for add_to_canvas: ${![target, urlFor.ar, urlFor.en].filter(Boolean).some(u=>/[?&](state|data)=/.test(String(u))) ? `no ${at} run` : 'this run was a ?state or ?data view'}; measure the rendered default view (no ?state or ?data) for it. Summary: ${jsonPath}`);
console.log(fails ? 'Open FAILs go in measure.openFails; nothing here blocks placing.' : 'Numbers are evidence for the craft check; they never replace looking side by side.');
process.exit(0);
