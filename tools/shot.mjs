// Screenshot a page at several widths with headless Chrome (no Playwright or other dependencies).
//   node tools/shot.mjs <url> [name] [widths] [outDir]
//   node tools/shot.mjs http://localhost:5173/#/ home 390,1280 ../shots
// Saves <outDir>/<name>-<width>.png at full page height (capped at 5000px). Keep outDir outside the repo.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const [url, name = 'page', widths = '390,1280', outDir = path.join(os.tmpdir(), 'bookready-shots')] = process.argv.slice(2);
if (!url) {
  console.error('usage: node tools/shot.mjs <url> [name] [widths] [outDir]');
  process.exit(1);
}
fs.mkdirSync(outDir, { recursive: true });

const chromePath = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => p && fs.existsSync(p));
if (!chromePath) throw new Error('Chrome not found. Set CHROME_PATH.');

const port = 9400 + Math.floor(Math.random() * 400);
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'shot-'));
const chrome = spawn(chromePath, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let ws;
for (let i = 0; i < 60 && !ws; i++) {
  try {
    const page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page');
    if (page) ws = new WebSocket(page.webSocketDebuggerUrl);
  } catch {}
  if (!ws) await sleep(250);
}
await new Promise((r) => (ws.onopen = r));
let id = 0;
const pending = new Map();
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  if (d.id && pending.has(d.id)) (pending.get(d.id)(d), pending.delete(d.id));
};
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.result?.value;

await send('Page.enable');
for (const w of widths.split(',').map(Number)) {
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: 900, deviceScaleFactor: 1, mobile: w < 600 });
  await send('Page.navigate', { url });
  await sleep(3000); // fonts, data and entrance animations
  const h = Math.min(await evaluate('document.documentElement.scrollHeight'), 5000);
  const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: w, height: h, scale: 1 } });
  const file = path.join(outDir, `${name}-${w}.png`);
  fs.writeFileSync(file, Buffer.from(shot.result.data, 'base64'));
  console.log('saved', file, `(${w}x${h})`);
}
chrome.kill();
process.exit(0);
