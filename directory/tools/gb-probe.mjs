// gb-tools v26: the fetch tag.
// node gb-probe.mjs <url|file.html> <outdir>: each keyboard stop at 390 (ring, label, covered) and page.under44 (tap targets)
// node gb-probe.mjs <url|file.html> [outdir] --tap [--keys "ArrowRight,j"] [--viewport 390x844] [--at <ISO time>]: taps [data-mechanic-target],
//   records the state change, a 4-frame strip per run (also reduced motion); FAIL mechanic-still when nothing changes
import { atTime, clockAt, guard, outDefault, playwright, settle } from './gb-guard.mjs';
import { mkdirSync, writeFileSync } from 'node:fs'; import { join, resolve } from 'node:path'; import { pathToFileURL } from 'node:url';
let pw; try { pw = playwright(); } catch(e){ console.error(e.message); process.exit(3); }
const { chromium } = pw, argv = process.argv.slice(2), tapI = argv.indexOf('--tap');
if(tapI >= 0){ argv.splice(tapI, 1); await tapProbe(argv); process.exit(0); }
let [url, out = '.'] = argv; if(!/^[a-z]{2,}:/i.test(url)) url = pathToFileURL(resolve(url)) + '?shot=1'; const tag = new URL(url).searchParams.get('lang') || 'page';
const b = guard(await chromium.launch()), r = {};
let p = await b.newPage({ viewport: { width: 320, height: 568 } });
await p.goto(url); await p.waitForTimeout(800);
r.reflow320 = await p.evaluate(()=>{
const W = document.documentElement.clientWidth, root = [document.documentElement, document.body];
const inScroller = e=>{ for(let a = e.parentElement; a && !root.includes(a); a = a.parentElement)
if(/(auto|scroll|hidden|clip)/.test(getComputedStyle(a).overflowX)) return true; return false; };
const wide = [...document.querySelectorAll('body *')].filter(e=>{ const x = e.getBoundingClientRect(); return x.width && (x.right > W + 1 || x.left < -1) && !inScroller(e) && !e.closest('table,pre,.gb-switch'); });
return { scrollsX: document.documentElement.scrollWidth > W, masked: root.some(e=>/(hidden|clip)/.test(getComputedStyle(e).overflowX)),
wide: wide.slice(0, 6).map(e=>e.tagName.toLowerCase() + (e.getAttribute('class') ? '.' + e.getAttribute('class') : '')) };
});
await p.screenshot({ path: `${out}/probe-320-${tag}.png`, fullPage: true }); await p.close();
p = await b.newPage({ viewport: { width: 390, height: 844 } });
await p.goto(url); await p.waitForTimeout(800);
r.page = await p.evaluate(()=>{
const q = s=>[...document.querySelectorAll(s)].filter(e=>!e.closest('.gb-switch'));
const named = e=>e.getAttribute('aria-label') || e.getAttribute('aria-labelledby') || e.closest('label') || (e.id && document.querySelector(`label[for="${e.id}"]`));
const lv = q('h1,h2,h3,h4,h5,h6').map(h=>+h.tagName[1]);
return { main: q('main,[role=main]').length, nav: q('nav,[role=navigation]').length, h1: q('h1').length,
headingSkips: lv.filter((l, i)=>i && l > lv[i - 1] + 1).length,
unlabelled: q('input:not([type=hidden]),select,textarea').filter(e=>!named(e)).map(e=>e.name || e.type),
noAutocomplete: q('input[type=email],input[type=tel],input[type=password],input[name*=name i],input[name*=phone i],input[name*=card i]').filter(e=>!e.getAttribute('autocomplete')).map(e=>e.name || e.type),
under44: q('a,button,input,select,textarea,[role=button],[tabindex="0"]').filter(e=>{ const x = e.getBoundingClientRect(); return x.width && (x.width < 44 || x.height < 44) && !e.closest('p'); }).map(e=>e.tagName.toLowerCase() + ' ' + (e.textContent || e.name || '').trim().slice(0, 20)),
liveRegions: q('[aria-live],[role=status],[role=alert]').length,
unnamedDialogs: q('dialog,[role=dialog],[role=alertdialog]').filter(d=>!d.getAttribute('aria-labelledby') && !d.getAttribute('aria-label')).length };
});
r.tabs = [];
for(let i = 0; i < 80; i++){
await p.keyboard.press('Tab');
const t = await p.evaluate(()=>{
const e = document.activeElement; if(!e || e===document.body || e.dataset.gbSeen) return null; e.dataset.gbSeen = 1;
if(e.closest('.gb-switch')) return { skip: true };
const x = e.getBoundingClientRect(), s = getComputedStyle(e);
const PAINT = /outline|box-shadow|border|background|stroke|fill|opacity|transform|filter|text-decoration|color|visibility|display/;
const parts = sel=>{ const out = []; let d = 0, cur = ''; for(const ch of sel){ if(ch==='(') d++; if(ch===')') d--; if(ch===',' && !d){ out.push(cur); cur = ''; } else cur += ch; } return [...out, cur].map(p=>p.trim()).filter(p=>/:focus/.test(p)); };
const rules = list=>{ const o = []; for(const r of list){ if(r.cssRules && (!r.media || matchMedia(r.media.mediaText).matches) && !(r instanceof CSSStyleRule)) o.push(...rules(r.cssRules)); if(r instanceof CSSStyleRule && /:focus/.test(r.selectorText)) o.push(r); } return o; };
const near = n=>n===e || e.contains(n) || (n.contains(e) && [e.parentElement, e.parentElement?.parentElement].includes(n)) || (e.getAttribute('aria-activedescendant') && n.id===e.getAttribute('aria-activedescendant'));
const styled = [...document.styleSheets].some(sh=>{ let l; try { l = sh.cssRules; } catch { return false; } return rules(l).some(r=>[...r.style].some(p=>PAINT.test(p) && !/^(none|0px|0|transparent|initial)$/.test(r.style.getPropertyValue(p).trim()) && !(/^outline/.test(p) && /none|0px/.test(r.style.getPropertyValue(p)))) && parts(r.selectorText).some(p=>{ try { return [...document.querySelectorAll(p)].some(near); } catch { return false; } })); });
const hit = document.elementFromPoint(Math.min(Math.max(x.left + x.width / 2, 0), innerWidth - 1), Math.min(Math.max(x.top + x.height / 2, 0), innerHeight - 1));
return { el: e.tagName.toLowerCase(), name: (e.getAttribute('aria-label') || e.innerText || e.textContent || e.name || '').trim().slice(0, 24),
size: `${Math.round(x.width)}x${Math.round(x.height)}`, ring: [e, e.closest('label')].some(n=>n && getComputedStyle(n).outlineStyle!=='none') || s.boxShadow!=='none' || styled, covered: !!hit && !e.contains(hit) && !hit.contains(e) };
});
if(!t) break; if(!t.skip) r.tabs.push(t);
}
await p.addStyleTag({ content: '*{line-height:1.5!important;word-spacing:.16em!important}p{margin-bottom:2em!important}*{letter-spacing:.12em!important}' });
r.spacingClipped = await p.evaluate(()=>[...document.querySelectorAll('body *')].filter(e=>{ const s = getComputedStyle(e);
return /(hidden|clip)/.test(s.overflowX + s.overflowY) && (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1) && !e.matches('.sr-only,.visually-hidden') && e.getBoundingClientRect().height > 1 && !e.closest('[inert],[hidden],[aria-hidden="true"],.gb-switch'); })
.slice(0, 6).map(e=>e.tagName.toLowerCase() + (e.getAttribute('class') ? '.' + e.getAttribute('class') : '')));
await p.screenshot({ path: `${out}/probe-spacing-${tag}.png`, fullPage: true });
console.log(JSON.stringify(r, null, 1)); await b.close();

// --tap: change seen before the tap (a clock, a loop) is not counted
function SNAP(){
const box = document.querySelector('[data-mechanic]') || document.body, A = ['aria-pressed', 'aria-selected', 'aria-checked', 'aria-expanded', 'aria-current', 'data-state', 'class', 'hidden', 'style', 'value'];
const name = e=>e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + ((e.getAttribute('class') || '').trim() ? '.' + e.getAttribute('class').trim().split(/\s+/)[0] : '');
const els = [box, ...box.querySelectorAll('*')].filter(e=>!e.closest('.gb-switch')).slice(0, 3000);
return { els: els.map(e=>[name(e), A.map(a=>(a==='value' ? e.value ?? '' : e.getAttribute(a) ?? '')).concat(e.childElementCount ? '' : (e.textContent || '').trim().slice(0, 80))]), A };
}
function LONG(){
const box = document.querySelector('[data-mechanic]') || document.body, ms = v=>String(v).split(',').map(x=>parseFloat(x) * (/ms\s*$/.test(x) ? 1 : 1000) || 0); let m = 0;
for(const e of [box, ...box.querySelectorAll('*')].slice(0, 3000)){ const cs = getComputedStyle(e), td = ms(cs.transitionDuration), tl = ms(cs.transitionDelay); td.forEach((v, i)=>{ m = Math.max(m, v + tl[i % tl.length]); });
if(cs.animationName!=='none' && !/infinite/.test(cs.animationIterationCount)){ const ad = ms(cs.animationDuration), al = ms(cs.animationDelay); ad.forEach((v, i)=>{ m = Math.max(m, v + al[i % al.length]); }); } }
return Math.min(Math.round(m), 5000);
}
function TARGET(){
const ok = e=>{ const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width >= 1 && r.height >= 1 && cs.visibility!=='hidden' && cs.display!=='none'; }, hit = e=>{ e.scrollIntoView({ block: 'center', inline: 'center' }); const r = e.getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!h && (e.contains(h) || h.contains(e)); };
const t = [...document.querySelectorAll('[data-mechanic-target]')].find(ok) || [...document.querySelectorAll('[data-mechanic] :is(button,[role=button],[role=tab],[role=option],[role=switch],[role=slider],a[href],input,select,[tabindex="0"])')].find(e=>ok(e) && hit(e));
if(!t) return null; t.setAttribute('data-gb-tap', '1'); t.scrollIntoView({ block: 'center' }); const m = (document.querySelector('[data-mechanic]') || document.body).getBoundingClientRect(), q = t.getBoundingClientRect();
let l = Math.min(m.left, q.left), r = Math.max(m.right, q.right), tp = Math.min(m.top, q.top), bt = Math.max(m.bottom, q.bottom); const cx = (l + r) / 2, cy = (tp + bt) / 2, w = Math.max(r - l, Math.min(innerWidth, 360)), h = Math.max(bt - tp, Math.min(innerHeight, 260));
l = Math.max(0, Math.min(cx - w / 2, innerWidth - w)); tp = Math.max(0, Math.min(cy - h / 2, innerHeight - h)); // the box and the target, at least 360x260, so a thin mechanic still shows its context
return { name: t.tagName.toLowerCase() + ((t.getAttribute('class') || '').trim() ? '.' + t.getAttribute('class').trim().split(/\s+/)[0] : '') + (t.textContent.trim() ? ` "${t.textContent.trim().slice(0, 24)}"` : ''), marked: t.hasAttribute('data-mechanic-target'), box: { x: l, y: tp, width: Math.min(innerWidth - l, w), height: Math.min(innerHeight - tp, h) } };
}
function STRIP({ srcs }){ return Promise.all(srcs.map(src=>{ const i = new Image(); i.src = src; return i.decode().then(()=>i); })).then(imgs=>{ const g = 8, h = Math.min(600, Math.max(...imgs.map(i=>i.naturalHeight))), ws = imgs.map(i=>Math.round(i.naturalWidth * h / i.naturalHeight));
const c = Object.assign(document.createElement('canvas'), { width: ws.reduce((a, b)=>a + b, 0) + g * (imgs.length + 1), height: h + 2 * g }), x = c.getContext('2d'); x.fillStyle = '#888'; x.fillRect(0, 0, c.width, c.height);
let at = g; imgs.forEach((im, k)=>{ x.drawImage(im, at, g, ws[k], h); at += ws[k] + g; }); return c.toDataURL('image/png').split(',')[1]; }); }
function tapDiff(a, b, ambient = new Set()){ if(a.els.length!==b.els.length) return [`elements ${a.els.length} to ${b.els.length}`]; const out = [];
for(let i = 0; i < a.els.length; i++){ const [n, va] = a.els[i], vb = b.els[i][1]; va.forEach((v, k)=>{ if(v!==vb[k] && !ambient.has(`${i}:${k}`)) out.push(`${n} ${k < a.A.length ? a.A[k] : 'text'} "${String(v).slice(0, 30)}" to "${String(vb[k]).slice(0, 30)}"`); }); }
return out; }
function ambientOf(a, b){ const s = new Set(); if(a.els.length===b.els.length) a.els.forEach(([, va], i)=>va.forEach((v, k)=>{ if(v!==b.els[i][1][k]) s.add(`${i}:${k}`); })); return s; }
async function tapProbe(av){
const take = n=>{ const i = av.indexOf('--' + n); return i < 0 ? null : av.splice(i, 2)[1]; }, keys = String(take('keys') || '').split(',').map(k=>k.trim()).filter(Boolean), vs = take('viewport') || '390x844', clock = atTime(take('at')), m = /^(\d{3,4})x(\d{3,4})$/.exec(vs);
if(!m || !av[0]){ console.error('usage: node gb-probe.mjs <url|file.html> [outdir] --tap [--keys "ArrowRight,j"] [--viewport 390x844] [--at <ISO time>]'); process.exit(2); }
const [fp, fq] = av[0].split('?'), target = /^[a-z]{2,}:/i.test(av[0]) ? av[0] : pathToFileURL(resolve(fp)) + '?' + (fq ? fq + '&' : '') + 'shot=1', dir = resolve(av[1] || outDefault('probe')); mkdirSync(dir, { recursive: true });
const b = guard(await chromium.launch()), runs = [], fails = [];
for(const reduced of [false, true]){
const run = reduced ? 'reduced' : 'motion', p = await b.newPage({ viewport: { width: +m[1], height: +m[2] }, reducedMotion: reduced ? 'reduce' : 'no-preference' }); await clockAt(p, clock);
await p.goto(target, { waitUntil: 'load' }); await settle(p, 400);
const t = await p.evaluate(TARGET); if(!t){ fails.push('FAIL mechanic-target-missing: no [data-mechanic-target] and no control inside [data-mechanic]; mark the one control the mechanic answers to'); await p.close(); break; }
const s0 = await p.evaluate(SNAP); await p.waitForTimeout(300); const s1 = await p.evaluate(SNAP), amb = ambientOf(s0, s1), long = Math.max(await p.evaluate(LONG), 200);
const clip = t.box.width >= 8 && t.box.height >= 8 ? t.box : undefined, frames = [], t0 = Date.now();
const tapped = await p.locator('[data-gb-tap]').first().click({ timeout: 5000 }).then(()=>true, e=>{ if(!fails.some(f=>f.startsWith('FAIL mechanic-untappable'))) fails.push(`FAIL mechanic-untappable: ${t.name} could not be tapped (${String(e.message).split('\n')[0].slice(0, 80)}); something covers it or it is off screen`); return false; });
for(const k of [0, 0.25, 0.5, 1]){ const wait = t0 + k * long - Date.now(); if(wait > 0) await p.waitForTimeout(wait); frames.push('data:image/png;base64,' + (await p.screenshot({ type: 'png', clip })).toString('base64')); }
const long2 = Math.max(await p.evaluate(LONG), long); if(long2 > long) await p.waitForTimeout(long2 - long); const s2 = await p.evaluate(SNAP), changed = tapDiff(s1, s2, amb);
const strip = join(dir, `tap-${run}.png`); writeFileSync(strip, Buffer.from(await p.evaluate(STRIP, { srcs: frames }), 'base64'));
const keyRows = []; let prev = s2; for(const k of keys){ await p.locator('[data-gb-tap]').first().focus().catch(()=>{}); await p.keyboard.press(k).catch(()=>{}); await p.waitForTimeout(long2 + 100); const s = await p.evaluate(SNAP), c = tapDiff(prev, s, amb); keyRows.push({ key: k, changed: c.slice(0, 6), n: c.length }); prev = s; }
runs.push({ run, tapped, target: t.name, marked: t.marked, longestMs: long2, frames: [0, 25, 50, 100].map(k=>`${k}% (${Math.round(k * long / 100)}ms)`), strip, changed: changed.slice(0, 8), n: changed.length, keys: keyRows });
await p.close();
}
await b.close();
for(const r of runs){ console.log(`tap ${r.run}: ${r.target}${r.marked ? '' : ' (no data-mechanic-target; the first control in [data-mechanic])'}: ${r.n ? `${r.n} change(s): ${r.changed.slice(0, 3).join('; ')}` : 'nothing changed'}; frames at ${r.frames.join(', ')}: ${r.strip}`);
for(const k of r.keys) console.log(`  key ${k.key}: ${k.n ? `${k.n} change(s): ${k.changed.slice(0, 2).join('; ')}` : 'nothing changed'}`); }
const still = runs.filter(r=>r.tapped && !r.n).map(r=>r.run), stillKeys = [...new Set(runs.flatMap(r=>r.keys.filter(k=>!k.n).map(k=>k.key)))];
if(still.length) fails.push(`FAIL mechanic-still: tapping the mechanic target changed nothing (no aria-pressed, -selected, -checked, data-state, class or text change) [${still.join(', ')}]; make the tap change the state it promises, and keep that change with reduced motion`);
if(stillKeys.length) fails.push(`FAIL mechanic-still: ${stillKeys.map(k=>`"${k}"`).join(', ')} changed nothing after the tap; wire the key or drop it from the hint`);
for(const f of fails) console.log(f);
writeFileSync(join(dir, 'tap.json'), JSON.stringify({ tool: 'gb-probe', mode: 'tap', target, viewport: vs, ...(clock ? { clock: clock.toISOString() } : {}), runs, fails: fails.map(f=>f.split(':')[0].slice(5)) }, null, 1));
console.log(`Look at the strips in ${dir} (local only, never upload them). ${fails.length ? `${fails.length} failing check(s).` : 'The tap changes state.'}`);
}
