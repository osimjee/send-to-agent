#!/usr/bin/env node
/**
 * Renders docs/demo.gif: highlight → ⌥⇧S → pick a target once → text waits in the
 * prompt box → add instructions → next time it's one keystroke.
 *
 * Uses the real quick-send picker from background.js inside a mock browser window,
 * screenshots each frame with headless Chrome, then encodes the GIF.
 *
 * Usage:
 *   npm i --no-save gifenc pngjs     (or point NODE_PATH at a folder that has them)
 *   node scripts/make-demo-gif.js
 * Needs Google Chrome at the default macOS path (or set CHROME=/path/to/chrome).
 */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

let GIFEncoder, quantize, applyPalette, PNG;
try {
  ({ GIFEncoder, quantize, applyPalette } = require('gifenc'));
  ({ PNG } = require('pngjs'));
} catch {
  console.error('Needs gifenc and pngjs: npm i --no-save gifenc pngjs');
  process.exit(1);
}

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'docs/demo.gif');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const WORK = fs.mkdtempSync(path.join(os.tmpdir(), 'sta-gif-'));
const W = 960;
const H = 600;
const url = (p) => 'file://' + p;
const rootUrl = url(ROOT) + '/';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

// The real picker, with the first option shown as focused (headless Chrome doesn't draw focus-visible).
const bg = fs.readFileSync(path.join(ROOT, 'background.js'), 'utf8');
const start = bg.indexOf('function quickPicker(');
const quickPicker = bg
  .slice(start, bg.indexOf('\n}\n', start) + 3)
  .replace('button.opt:hover, button.opt:focus-visible', 'button.opt:hover, button.opt:focus')
  .replace(/@media \(prefers-color-scheme: dark\)[^\n]*\n/, ''); // the article is light, so keep the picker light too

const P2 =
  'When a starter runs out of food, stressed yeast start producing ethyl acetate, the same solvent found in nail ' +
  'polish remover. The sharp smell is a hunger signal, not spoilage.';
const P3 =
  'Temperature matters as much as food. Below about 20 °C the bacteria outpace the yeast, so the starter gets sour ' +
  'but rises slowly.';

// Article with the first `n2` characters of P2 (or `n3` of P3) highlighted.
function article(n2 = 0, n3 = 0) {
  const hl = (text, n) => (n ? `<mark>${esc(text.slice(0, n))}</mark>${esc(text.slice(n))}` : esc(text));
  return `
  <article>
    <p class="kicker">Kitchen science</p>
    <h1>Why your sourdough starter smells like nail polish</h1>
    <p class="by">8 min read</p>
    <p>A starter is a small, hungry ecosystem of wild yeast and lactic acid bacteria. Feed it flour and water and the
    yeast make carbon dioxide while the bacteria make acids, which give sourdough its tang.</p>
    <p>${hl(P2, n2)}</p>
    <p>${hl(P3, n3)}</p>
  </article>`;
}

const ARTICLE_CSS = `
  html, body { margin: 0; background: #fff; color: #1d1d22; }
  body { font: 18px/1.65 Georgia, "Times New Roman", serif; }
  article { max-width: 640px; margin: 0 0 0 64px; padding: 34px 0 60px; }
  .kicker { font: 600 12px/1 system-ui, sans-serif; letter-spacing: .08em; text-transform: uppercase; color: #8a5a2b; margin: 0 0 12px; }
  h1 { font-size: 32px; line-height: 1.2; margin: 0 0 8px; }
  .by { font: 13px system-ui, sans-serif; color: #888; margin: 0 0 22px; }
  mark { background: #b4d5fe; color: inherit; }`;

// A plain chat page: an earlier exchange and the prompt box. No site branding.
const CHAT_CSS = `
  html, body { margin: 0; height: 100%; background: #faf9f7; color: #1d1d22; font: 15px/1.55 system-ui, -apple-system, sans-serif; }
  .log { max-width: 680px; margin: 0 auto; padding: 28px 24px 0; }
  .me { margin: 0 0 14px auto; max-width: 70%; background: #ecebe7; border-radius: 14px; padding: 10px 14px; width: fit-content; }
  .ai { margin: 0 0 18px; color: #3a3a40; }
  .composer { position: absolute; left: 50%; transform: translateX(-50%); bottom: 22px; width: 680px; min-height: 96px;
    background: #fff; border: 1px solid #dcdad4; border-radius: 18px; box-shadow: 0 4px 18px rgba(0,0,0,.06); padding: 14px 16px 44px; }
  .composer .txt { white-space: pre-wrap; }
  .composer .ins { color: #1d1d22; font-weight: 600; }
  .caret { display: inline-block; width: 2px; height: 1.15em; background: #1d1d22; vertical-align: text-bottom; margin: 0 1px; }
  .send { position: absolute; right: 12px; bottom: 10px; width: 30px; height: 30px; border-radius: 9px; background: #c9c7c0;
    color: #fff; display: grid; place-items: center; font-weight: 700; }`;

function chat(text, typed = '', caret = true) {
  return `
  <div class="log">
    <div class="me">What hydration should a beginner use for a first loaf?</div>
    <div class="ai">Start around 70%. It's forgiving to shape, and you can push higher once the dough feels familiar.</div>
  </div>
  <div class="composer"><span class="txt">${typed ? `<span class="ins">${esc(typed)}</span>` : ''}${
    caret ? '<span class="caret"></span>' : ''
  }${text ? (typed ? '\n\n' : '') + esc(text) : ''}</span><div class="send">↑</div></div>`;
}

const FRAME_CSS = `
  html, body { margin: 0; }
  body { width: 1280px; height: 800px; overflow: hidden; font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
    background: radial-gradient(120% 120% at 0% 0%, #6b6be0 0%, #4646c4 55%, #34349e 100%); color: #fff; }
  .cap { position: absolute; left: 80px; right: 80px; top: 40px; height: 100px; display: flex; align-items: center; gap: 18px; }
  .cap .n { flex: none; width: 46px; height: 46px; border-radius: 50%; background: rgba(255,255,255,.18); display: grid; place-items: center;
    font-size: 22px; font-weight: 700; }
  .cap h2 { margin: 0; font-size: 40px; font-weight: 700; letter-spacing: -0.02em; }
  .win { position: absolute; left: 80px; top: 170px; width: 1120px; height: 600px; border-radius: 12px; overflow: hidden;
    background: #fff; box-shadow: 0 30px 80px rgba(10,10,40,.45); }
  .tabs { height: 38px; background: #dfe1e5; display: flex; align-items: flex-end; gap: 2px; padding: 0 10px 0 80px; position: relative; }
  .dots { position: absolute; left: 14px; top: 13px; display: flex; gap: 7px; }
  .dots i { width: 12px; height: 12px; border-radius: 50%; background: #ff5f57; display: block; }
  .dots i:nth-child(2) { background: #febc2e; } .dots i:nth-child(3) { background: #28c840; }
  .tab { font-size: 12px; color: #3c4043; padding: 9px 14px; border-radius: 8px 8px 0 0; width: 190px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .tab.on { background: #fff; color: #1d1d22; }
  .bar { height: 42px; background: #fff; display: flex; align-items: center; gap: 10px; padding: 0 12px; border-bottom: 1px solid #e3e3e8; }
  .url { flex: 1; height: 28px; border-radius: 14px; background: #f1f3f4; color: #5f6368; font-size: 13px; display: flex; align-items: center; padding: 0 14px; }
  .ext img { width: 20px; height: 20px; border-radius: 5px; display: block; }
  iframe { border: 0; width: 100%; height: 520px; display: block; }
  .keys { position: absolute; left: 50%; transform: translateX(-50%); bottom: 34px; display: flex; gap: 12px; z-index: 5; }
  .keys kbd { min-width: 72px; height: 72px; padding: 0 16px; border-radius: 14px; background: #1d1d26; color: #fff; display: grid; place-items: center;
    font: 600 34px/1 system-ui, -apple-system, sans-serif; box-shadow: 0 6px 0 #000, 0 14px 30px rgba(0,0,0,.35); }`;

const TABS = ['Why your sourdough starter smells…', '[Research] Fermentation notes', '[Code review] PR #214 feedback'];
const ARTICLE_URL = 'kitchen-notes.example/sourdough/starter-smells';
const CHAT_URL = 'claude.ai/chat/fermentation-notes';

let count = 0;
function render({ step, caption, inner, active = 0, address = ARTICLE_URL, keys = null, ms }) {
  const id = String(count++).padStart(2, '0');
  const innerFile = path.join(WORK, `inner-${id}.html`);
  fs.writeFileSync(innerFile, `<!doctype html><html><head><meta charset="utf-8">${inner}</head></html>`);
  const tabHtml = TABS.map((t, i) => `<div class="tab${i === active ? ' on' : ''}">${t}</div>`).join('');
  const keyHtml = keys ? `<div class="keys">${keys.map((k) => `<kbd>${k}</kbd>`).join('')}</div>` : '';
  const frameFile = path.join(WORK, `frame-${id}.html`);
  fs.writeFileSync(
    frameFile,
    `<!doctype html><html><head><meta charset="utf-8"><style>${FRAME_CSS}</style></head><body>
      <div class="cap"><div class="n">${step}</div><h2>${caption}</h2></div>
      <div class="win">
        <div class="tabs"><div class="dots"><i></i><i></i><i></i></div>${tabHtml}</div>
        <div class="bar"><div class="url">${address}</div><div class="ext"><img src="${rootUrl}icons/icon48.png"></div></div>
        <iframe src="${url(innerFile)}"></iframe>
      </div>${keyHtml}</body></html>`
  );
  const png = path.join(WORK, `frame-${id}.png`);
  execFileSync(
    CHROME,
    [
      '--headless=new', `--user-data-dir=${path.join(WORK, 'profile')}`, '--allow-file-access-from-files',
      '--hide-scrollbars', `--force-device-scale-factor=${W / 1280}`, '--virtual-time-budget=2000',
      '--window-size=1280,800', `--screenshot=${png}`, url(frameFile),
    ],
    { stdio: 'ignore' }
  );
  return { png, ms };
}

const articlePage = (n2, n3) => `<style>${ARTICLE_CSS}</style><body>${article(n2, n3)}</body>`;
const pickerPage = `<style>${ARTICLE_CSS}</style><body>${article(P2.length)}<script>${quickPicker.replace(/<\//g, '<\\/')}
  quickPicker([
    { id: 'tab:1', title: 'Research', subtitle: 'Claude tab · Fermentation notes' },
    { id: 'tab:2', title: 'Code review', subtitle: 'ChatGPT tab · PR #214 feedback' },
    { id: 'new:claude', title: 'New Claude chat', subtitle: 'Opens a new claude.ai tab each time' },
    { id: 'api', title: 'Anthropic sidebar', subtitle: 'Answers in a sidebar on the page, using your API key' },
  ], '⌥⇧S');
</script></body>`;
const chatPage = (text, typed, caret) => `<style>${CHAT_CSS}</style><body>${chat(text, typed, caret)}</body>`;

const INSTR = 'Explain this simply:';
const frames = [];
const add = (f) => frames.push(render(f));

const s1 = { step: 1, caption: 'Highlight text on any page' };
add({ ...s1, inner: articlePage(0, 0), ms: 900 });
for (const n of [30, 75, 120]) add({ ...s1, inner: articlePage(n, 0), ms: 140 });
add({ ...s1, inner: articlePage(P2.length, 0), ms: 700 });

add({ step: 2, caption: 'Press ⌥⇧S', inner: articlePage(P2.length, 0), keys: ['⌥', '⇧', 'S'], ms: 1100 });

const s3 = { step: 3, caption: 'The first time, pick where it goes', inner: pickerPage };
add({ ...s3, ms: 1700 });
add({ ...s3, keys: ['1'], ms: 600 });

const s4 = { step: 4, caption: 'It waits in the prompt box, unsent', active: 1, address: CHAT_URL };
add({ ...s4, inner: chatPage(P2, '', true), ms: 1500 });
const s5 = { ...s4, step: 5, caption: 'Add your instructions, then press Enter' };
for (const n of [3, 8, 13, 17, INSTR.length]) add({ ...s5, inner: chatPage(P2, INSTR.slice(0, n), true), ms: 110 });
add({ ...s5, inner: chatPage(P2, INSTR, true), ms: 2000 });

const s6 = { step: 6, caption: 'After that, one keystroke' };
add({ ...s6, inner: articlePage(0, P3.length), ms: 700 });
add({ ...s6, inner: articlePage(0, P3.length), keys: ['⌥', '⇧', 'S'], ms: 800 });
add({ ...s6, inner: chatPage(P3, '', true), active: 1, address: CHAT_URL, ms: 2400 });

// --- Encode ------------------------------------------------------------------------
const gif = GIFEncoder();
for (const { png, ms } of frames) {
  const { data, width, height } = PNG.sync.read(fs.readFileSync(png));
  if (width !== W || height !== H) throw new Error(`frame is ${width}×${height}, expected ${W}×${H}`);
  const palette = quantize(data, 256);
  gif.writeFrame(applyPalette(data, palette), width, height, { palette, delay: ms });
}
gif.finish();
fs.writeFileSync(OUT, gif.bytes());
if (process.env.KEEP_FRAMES) console.log('frames kept in', WORK);
else fs.rmSync(WORK, { recursive: true, force: true });
const total = frames.reduce((a, f) => a + f.ms, 0);
console.log(`wrote ${path.relative(ROOT, OUT)}: ${frames.length} frames, ${(total / 1000).toFixed(1)} s, ${(fs.statSync(OUT).size / 1e6).toFixed(2)} MB`);
