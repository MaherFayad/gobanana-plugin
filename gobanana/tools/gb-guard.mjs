// gb-tools v26: the fetch tag.
// gb-guard: a page the render scripts open loads file:// only inside the working folder, $TMPDIR or /tmp (read only).
// playwright(): Playwright from the user's project (the working folder's node_modules) only; nothing is installed.
import { realpathSync } from 'node:fs'; import { createRequire } from 'node:module'; import { tmpdir } from 'node:os'; import { join, sep } from 'node:path'; import { fileURLToPath } from 'node:url';
export const PW_MISSING = 'Playwright is not installed in this project. Install it in your project: npm i -D playwright (then node_modules/.bin/playwright install chromium), and run the check again.';
export const playwright = ()=>{ try { return createRequire(join(process.cwd(), 'package.json'))('playwright'); } catch(e){ if(e?.code==='MODULE_NOT_FOUND') throw new Error(PW_MISSING); throw e; } };
export const outDefault = tool=>join(process.cwd(), 'design', 'gobanana', '.checks', tool); // default output: inside the project
const real = p=>{ try { return realpathSync(p); } catch { return ''; } };
export const fileOk = url=>{ const roots = [real(process.cwd()), real(tmpdir()), real('/tmp')].filter(Boolean); let f = ''; try { f = real(fileURLToPath(url)); } catch {} return !!f && roots.some(d=>f===d || f.startsWith(d + sep)); };
export const guard = browser=>{ const open = browser.newPage.bind(browser); browser.newPage = async o=>{ const page = await open(o); await page.route(/^file:/i, r=>(fileOk(r.request().url()) ? r.continue() : r.abort())); return page; }; return browser; };
// settle(): web fonts first (each face the shown text uses is asked for, then fonts.ready, up to 8s), two frames, then ms; a shot never shows fallback digits
export const settle = async (page, ms = 300)=>{ await page.evaluate(async ()=>{ const want = new Map(), tw = document.createTreeWalker(document.body || document.documentElement, NodeFilter.SHOW_TEXT);
for(let n = tw.nextNode(), i = 0; n && i < 4000; n = tw.nextNode(), i++){ const t = n.nodeValue.trim(), el = n.parentElement; if(!t || !el) continue; const cs = getComputedStyle(el), k = `${cs.fontStyle} ${cs.fontWeight} 16px ${cs.fontFamily}`; want.set(k, (want.get(k) || '') + t.slice(0, 40)); }
const wait = p=>Promise.race([p, new Promise(r=>setTimeout(r, 8000))]); await wait(Promise.all([...want].map(([k, t])=>document.fonts.load(k, t).catch(()=>null)))); await wait(document.fonts.ready);
await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))); }).catch(()=>{}); await page.waitForTimeout(ms); };
// at(): --at <ISO time> sets the page clock before it loads (Playwright clock), so a draft is shot past a cut-off
export const atTime = v=>{ if(v == null) return null; const t = new Date(v); if(!/^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(v) || isNaN(t)){ console.error(`--at takes an ISO time, for example 2026-12-03T14:30:00 (got "${v}")`); process.exit(2); } return t; };
export const clockAt = async (page, t)=>{ if(!t) return; if(!page.clock){ console.error('--at needs Playwright 1.45 or newer in this project'); process.exit(2); } await page.clock.setFixedTime(t); };
