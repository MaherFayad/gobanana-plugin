// gb-tools v28: the fetch tag.
// gb-canvas: 2 or more drafts as ONE Claude Design canvas: writes <out>/project/ (canvas.json and one .dc.html artboard per draft).
//   node gb-canvas.mjs <a.html> "<title a>" <b.html> "<title b>" [...] --title "<product>: N drafts" [--size 390x844] [--out <dir>]
//   desk.html@1440x900: its own size (1024 wide or more: a page). Copied, never redesigned: CSS into <helmet>, body into <x-dc>,
//   pictures as GB-UPLOAD-<n> until --fill <out> 1=/_blob/<id> [...], scripts listed as REBUILD.
// Exit 0, 1 a draft missing or not convertible (FAIL with its line), 2 usage. Node only; installs nothing, fetches nothing.
import { outDefault } from './gb-guard.mjs';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path'; import { pathToFileURL } from 'node:url';

const USAGE = 'usage: node gb-canvas.mjs <a.html> "<title a>" <b.html> "<title b>" [...] --title "<product>: N drafts" [--size 390x844] [--out dir]\n   or: node gb-canvas.mjs --fill <out> 1=/_blob/<id> [...]';
const VOID = new Set('area base br col embed hr img input link meta source track wbr'.split(' '));
const RAW = new Set(['script', 'style', 'textarea', 'title', 'noscript']);
const BANNED = new Set(['iframe', 'object', 'embed', 'frame', 'frameset', 'portal']);
const FILES = /\.(png|jpe?g|gif|webp|svg|woff2?|ttf|otf)$/i;
const FONTS = /^https:\/\/fonts\.googleapis\.com\/css2\?/;
export const pageTitle = t=>{ const m = /^(.+?):\s*\d+\s+drafts?$/i.exec(t.trim()); return m ? `${m[1]} drafts` : t.trim(); };
export const slug = s=>String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'draft';
const q = s=>String(s).replace(/&(?!(#\d+|#x[0-9a-f]+|[a-z][a-z0-9]*);)/gi, '&amp;').replace(/"/g, '&quot;');
const lineAt = (s, i)=>s.slice(0, i).split('\n').length;

// The draft as tokens: text and tags (attributes, offset); script, style, textarea and title keep their body.
export function tokens(src){
const out = []; let i = 0;
while(i < src.length){
const lt = src.indexOf('<', i);
if(lt < 0){ out.push({ t: 'text', v: src.slice(i), at: i }); break; }
if(lt > i) out.push({ t: 'text', v: src.slice(i, lt), at: i });
if(src.startsWith('<!--', lt)){ const e = src.indexOf('-->', lt + 4); i = e < 0 ? src.length : e + 3; continue; }
if(/^<[!?]/.test(src.slice(lt, lt + 2))){ const e = src.indexOf('>', lt); i = e < 0 ? src.length : e + 1; continue; }
const m = /^<(\/?)([a-zA-Z][\w:-]*)/.exec(src.slice(lt, lt + 80));
if(!m){ out.push({ t: 'text', v: '<', at: lt }); i = lt + 1; continue; }
let j = lt + m[0].length; const attrs = [];
for(;;){
const a = /^\s*([^\s"'>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/.exec(src.slice(j));
if(!a || !a[1]) break; attrs.push({ n: a[1], v: a[2] ?? a[3] ?? a[4] ?? null }); j += a[0].length; }
const tail = /^\s*(\/?)>/.exec(src.slice(j)); if(!tail) throw new Error(`line ${lineAt(src, lt)}: <${m[2]}> is not closed with >`);
const name = m[2].toLowerCase(), tag = { t: m[1] ? 'end' : 'start', name, raw: m[2], attrs, self: !!tail[1], at: lt };
i = j + tail[0].length; out.push(tag);
if(tag.t==='start' && RAW.has(name)){ const e = src.toLowerCase().indexOf(`</${name}`, i); const stop = e < 0 ? src.length : e;
tag.body = src.slice(i, stop); i = e < 0 ? src.length : src.indexOf('>', e) + 1; }
}
return out;
}

// CSS: rules for body move to the artboard's root (.gb-draft); every brace on its own line, so no "}}" is read as a hole.
export function css(text){
const walk = (s, keep)=>{ let o = '', i = 0;
while(i < s.length){
let j = i, depth = 0, str = null;
for(; j < s.length; j++){ const c = s[j];
if(str){ if(c==='\\') j++; else if(c===str) str = null; continue; }
if(c==='"' || c==="'"){ str = c; continue; }
if(c===';' && depth===0){ break; }
if(c==='{'){ if(depth===0) break; depth++; } }
const head = s.slice(i, j).trim();
if(j >= s.length || s[j]===';'){ if(head) o += head + ';\n'; i = j + 1; continue; }
let k = j + 1; depth = 1; str = null;
for(; k < s.length && depth; k++){ const c = s[k];
if(str){ if(c==='\\') k++; else if(c===str) str = null; continue; }
if(c==='"' || c==="'"){ str = c; continue; }
if(c==='{') depth++; else if(c==='}') depth--; }
const inner = s.slice(j + 1, k - 1);
if(head[0]==='@' && inner.includes('{')) o += `${head}{\n${walk(inner, keep || !/^@(media|supports|layer|container|document|scope)\b/i.test(head))}}\n`;
else if(head[0]==='@' || keep) o += `${head}{${inner.trim()}}\n`;
else o += `${head.replace(/(^|[\s>+~,(])body(?=$|[\s>+~,.:#[)])/g, '$1.gb-draft')}{${inner.trim()}}\n`;
i = k; }
return o; };
return walk(text.replace(/\/\*[\s\S]*?\*\//g, ''), false);
}

// One draft to one artboard.
export function convert(path, opts){
const { title, w, h, page, file, siblings, uploads } = opts;
const src = readFileSync(path, 'utf8'), dir = dirname(path), fail = [], warn = [], rebuild = [];
const ln = at=>`${basename(path)}:${lineAt(src, at)}`;
const up = (u, at)=>{
if(/^(#|about:|blob:)/i.test(u)) return u;
if(/^(data|https?):/i.test(u)){ if(!FONTS.test(u)) warn.push(`${ln(at)}: ${u.slice(0, 60)} left out: an artboard loads uploads and Google Fonts only`); return FONTS.test(u) ? u : ''; }
const p = resolve(dir, decodeURI(u.split(/[?#]/)[0]));
if(!FILES.test(p) || !existsSync(p) || !statSync(p).isFile()){ warn.push(`${ln(at)}: ${u} left out: not a picture or font here`); return ''; }
const had = uploads.find(x=>x.file===p); if(had) return `GB-UPLOAD-${had.n}`;
const n = uploads.length + 1; uploads.push({ n, file: p, in: opts.name }); return `GB-UPLOAD-${n}`; };
const urls = (s, at)=>s.replace(/url\(\s*(["']?)([^"')]+)\1\s*\)/gi, (m, qq, u)=>{ const v = up(u.trim(), at); return v ? `url("${v}")` : 'none'; });
let toks; try { toks = tokens(src); } catch(e){ return { fail: [`${basename(path)}: ${e.message}`] }; }
const styles = [], links = []; let lang = 'en', docTitle = '', rootAttrs = [], inBody = false, body = '';
const stack = [], parts = [];
for(const k of toks){
if(k.t==='text'){ if(inBody){ if(/\{\{/.test(k.v)) fail.push(`${ln(k.at)}: "{{" in the text would read as a hole`); parts.push(k.v); } continue; }
const name = k.name;
if(name==='html' && k.t==='start'){ const l = k.attrs.find(a=>a.n.toLowerCase()==='lang'); if(l?.v) lang = l.v; const d = k.attrs.find(a=>a.n.toLowerCase()==='dir'); if(d?.v) rootAttrs.push({ n: 'dir', v: d.v }); continue; }
if(name==='html' || name==='head') continue;
if(name==='body'){ if(k.t==='start'){ inBody = true; rootAttrs.push(...k.attrs); } else inBody = false; continue; }
if(k.t==='start' && name==='title'){ docTitle = k.body.trim(); continue; }
if(k.t==='start' && name==='style'){ styles.push(urls(k.body, k.at)); continue; }
if(k.t==='start' && name==='script'){ const s = k.attrs.find(a=>a.n.toLowerCase()==='src'), type = k.attrs.find(a=>a.n.toLowerCase()==='type')?.v || '';
if(/json|template/i.test(type)) continue;
rebuild.push(`${ln(k.at)}: <script${s ? ` src="${s.v}"` : ''}> ${(k.body || '').trim().replace(/\s+/g, ' ').slice(0, 160)}`); continue; }
if(k.t==='start' && name==='noscript') continue;
if(k.t==='start' && name==='link'){ const rel = (k.attrs.find(a=>a.n.toLowerCase()==='rel')?.v || '').toLowerCase(), href = k.attrs.find(a=>a.n.toLowerCase()==='href')?.v || '';
if(rel.split(/\s+/).includes('stylesheet')){ if(FONTS.test(href)) links.push(href); else warn.push(`${ln(k.at)}: stylesheet ${href.slice(0, 60)} left out: put its rules in the draft's <style>`); }
continue; }
if(k.t==='start' && name==='meta' || k.t==='start' && name==='base') continue;
if(!inBody) continue;
if(BANNED.has(name)){ if(k.t==='start') fail.push(`${ln(k.at)}: <${name}> is not allowed on a canvas artboard: show a still in its place`); continue; }
const svg = stack.some(s=>s.name==='svg') || name==='svg';
if(k.t==='end'){
if(VOID.has(name)) continue;
const top = stack.pop();
if(!top || top.name!==name){ fail.push(`${ln(k.at)}: </${k.raw}> closes ${top ? `<${top.raw}> from line ${lineAt(src, top.at)}` : 'nothing'}: close every element in the draft`); if(top) stack.push(top); continue; }
parts.push(`</${k.raw}>`); continue; }
const out = [];
for(const a of k.attrs){ const n = a.n.toLowerCase();
if(/^on/.test(n)){ rebuild.push(`${ln(k.at)}: <${k.raw}> ${a.n}="${(a.v || '').slice(0, 120)}"`); continue; }
let v = a.v ?? a.n;
if(/\{\{/.test(v)){ fail.push(`${ln(k.at)}: "{{" in ${a.n} would read as a hole`); continue; }
if(n==='srcset'){ warn.push(`${ln(k.at)}: srcset left out (src stays)`); continue; }
if(n==='style') v = urls(v, k.at);
if(n==='src' || n==='poster' || name==='image' && /href$/.test(n)){ v = up(v, k.at); if(!v) continue; }
if(n==='href' && name==='a'){
if(/^javascript:/i.test(v)){ rebuild.push(`${ln(k.at)}: <a href="${v.slice(0, 100)}">`); v = '#'; }
else if(!/^([a-z][a-z0-9+.-]*:|#|\/\/)/i.test(v) && v){ const t = siblings.get(resolve(dir, v.split(/[?#]/)[0]));
if(t) v = t; else warn.push(`${ln(k.at)}: link to ${v} goes nowhere on the canvas`); } }
out.push(` ${a.n}="${q(v)}"`); }
if(name==='textarea'){ if(/\{\{/.test(k.body)) fail.push(`${ln(k.at)}: "{{" in a textarea`); parts.push(`<textarea${out.join('')}>${k.body}</textarea>`); continue; }
if(k.self && !VOID.has(name) && !svg){ fail.push(`${ln(k.at)}: <${k.raw}/> is not closed in HTML: write <${k.raw}></${k.raw}>`); continue; }
parts.push(`<${k.raw}${out.join('')}${k.self && svg ? ' /' : ''}>`);
if(!VOID.has(name) && !k.self) stack.push(k); }
for(const s of stack) fail.push(`${ln(s.at)}: <${s.raw}> is never closed: close every element in the draft`);
body = parts.join('').trim();
const cls = rootAttrs.filter(a=>a.n.toLowerCase()==='class').map(a=>a.v).join(' '), own = rootAttrs.find(a=>a.n.toLowerCase()==='style')?.v || '';
const rest = rootAttrs.filter(a=>!/^(class|style)$/i.test(a.n) && !/^on/i.test(a.n)).map(a=>` ${a.n}="${q(a.v ?? a.n)}"`).join('');
for(const a of rootAttrs) if(/^on/i.test(a.n)) rebuild.push(`${basename(path)}: <body> ${a.n}="${(a.v || '').slice(0, 120)}"`);
const size = page ? 'box-sizing: border-box; min-height: 100vh' : `box-sizing: border-box; width: ${w}px; height: ${h}px; overflow: auto`;
const props = JSON.stringify({ $preview: { width: w, height: h } });
const markup = `<!doctype html>
<html lang="${q(lang)}">
<head>
<meta charset="utf-8">
<title>${(docTitle || title).replace(/</g, '&lt;')}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
${links.map(l=>`<link rel="stylesheet" href="${q(l)}">\n`).join('')}<style>
body{margin:0}
${css(styles.join('\n'))}</style>
</helmet>
<div class="gb-draft${cls ? ' ' + q(cls) : ''}"${rest} style="${size}${own ? '; ' + q(urls(own, 0)) : ''}">
${body}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='${props}'>
class Component extends DCLogic {
renderVals() {
return {};
}
}
</script>
</body>
</html>
`;
return { file, markup, warn, fail, rebuild };
}

const size = s=>{ const m = /^(\d{3,4})x(\d{3,5})$/.exec(s || ''); return m ? [+m[1], +m[2]] : null; };
export function build(argv){
const opt = n=>{ const i = argv.indexOf(`--${n}`); if(i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v ?? ''; };
const title = opt('title'), sz = opt('size'), outGiven = opt('out');
const def = sz == null ? [390, 844] : size(sz);
if(!title || !def || argv.length % 2 || argv.length < 4) return { code: 2, err: `2 or more drafts, each with its title, and --title\n${USAGE}` };
const root = resolve(outGiven || outDefault('canvas')), drafts = [];
for(let i = 0; i < argv.length; i += 2){ const [f, s] = argv[i].split(/@(?=\d+x\d+$)/), t = argv[i + 1].trim();
const wh = s ? size(s) : def; if(!t || !wh) return { code: 2, err: `${argv[i]}: no title or a bad size\n${USAGE}` };
const n = drafts.length + 1, page = wh[0] >= 1024, w = page ? Math.min(1440, Math.max(1280, wh[0])) : wh[0];
drafts.push({ path: resolve(f), title: t, w, h: wh[1], page, n, name: n===1 ? 'Main.dc.html' : `${String(n).padStart(2, '0')}-${slug(t)}.dc.html` }); }
const miss = drafts.filter(d=>!existsSync(d.path)); if(miss.length) return { code: 1, err: miss.map(d=>`FAIL ${d.path}: not found`).join('\n') };
const siblings = new Map(drafts.map(d=>[d.path, d.name])), uploads = [], made = [];
for(const d of drafts) made.push({ d, ...convert(d.path, { ...d, file: d.name, siblings, uploads, root }) });
const fails = made.flatMap(m=>m.fail || []);
if(fails.length) return { code: 1, err: fails.map(f=>`FAIL ${f}`).join('\n') };
const boards = {}, order = []; let x = 0;
for(const { d } of made){ boards[d.name] = { x, y: 0, w: d.w, h: d.h, title: `${String(d.n).padStart(2, '0')} ${d.title}`, is_interactive: true, ...(d.page ? { expand: 'fill' } : {}) }; order.push(d.name); x += d.w + 80; }
const index = { v: 3, createdOnFiles: { v: 1, at: new Date().toISOString().replace(/\.\d+Z$/, 'Z') }, title: pageTitle(title), launch: { view: 'canvas' }, pages: [], boards, order,
notes: { drafts: { x: 0, y: -300, text: title.trim(), kind: 'title1', maxW: x - 80 } }, designSystems: [] };
mkdirSync(join(root, 'project'), { recursive: true });
writeFileSync(join(root, 'project', 'canvas.json'), JSON.stringify(index, null, 2) + '\n');
for(const m of made) writeFileSync(join(root, 'project', m.file), m.markup);
const lines = [`gb-canvas: ${made.length} artboards in ${join(root, 'project')}`];
for(const u of uploads) lines.push(`UPLOAD ${u.n} ${u.file} (in ${u.in}): publish it with asset: true, then --fill ${u.n}=<its url>`);
lines.push(`PUBLISH 1 project/canvas.json and project/Main.dc.html, one call`);
made.slice(1).forEach((m, i)=>lines.push(`PUBLISH ${i + 2} project/${m.file}`));
for(const m of made) for(const r of m.rebuild) lines.push(`REBUILD ${m.file} ${r}`);
for(const m of made) for(const r of m.warn) lines.push(`WARN ${m.file} ${r}`);
return { code: 0, out: lines.join('\n') };
}

export function fill(argv){
const root = resolve(argv[0] || ''), pairs = argv.slice(1).map(p=>/^(\d+)=(\/_blob\/[\w-]+|https:\/\/\S+)$/.exec(p));
if(!argv[0] || !existsSync(join(root, 'project')) || !pairs.length || pairs.some(p=>!p)) return { code: 2, err: USAGE };
const left = [];
for(const f of readdirSync(join(root, 'project')).filter(f=>f.endsWith('.dc.html'))){ const p = join(root, 'project', f);
let s = readFileSync(p, 'utf8'); for(const [, n, u] of pairs) s = s.replace(new RegExp(`GB-UPLOAD-${n}(?!\\d)`, 'g'), u);
writeFileSync(p, s); for(const m of s.matchAll(/GB-UPLOAD-\d+/g)) left.push(`${f} ${m[0]}`); }
return { code: 0, out: left.length ? `still to fill: ${[...new Set(left)].join(', ')}` : 'every upload filled' };
}

export function main(argv = process.argv.slice(2)){
const r = argv[0]==='--fill' ? fill(argv.slice(1)) : build([...argv]);
if(r.out) console.log(r.out); if(r.err) console.error(r.err); process.exitCode = r.code; return r;
}
if(process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href) main();
