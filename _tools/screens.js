// Screenshots of every screen state for the design handover.
// Run from the repo root: node _tools/screens.js  -> handover/screens/*.png
// The camera picture is Chrome's fake test pattern; NFC and QR decoding are mocked.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), http = require('http');
const root = path.resolve(__dirname, '..'), outDir = path.join(root, 'handover/screens');

(async () => {
  const server = http.createServer((req, res) => {
    const f = path.join(root, decodeURIComponent(req.url.split('?')[0]).replace(/^\/$/, '/index.html'));
    fs.readFile(f, (e, d) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'content-type': 'text/html' }); res.end(d); });
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const url = 'http://127.0.0.1:' + server.address().port + '/';
  const b = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
  const ctx = await b.newContext({ permissions: ['camera'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  await p.addInitScript(() => {
    const ss = sessionStorage;
    window.NDEFReader = class { async scan() {} async write(msg, opt) {
      await new Promise((r, j) => { window.__pending = r; window.__reject = j; }); } };
    window.BarcodeDetector = class { static async getSupportedFormats() { return ['qr_code']; }
      async detect() { const c = ss.getItem('__code'); return c ? [{ rawValue: c }] : []; } };
  });
  const until = fn => p.waitForFunction(fn, null, { timeout: 15000, polling: 100 });
  const shot = async (name, wait = 300) => { await p.waitForTimeout(wait); await p.screenshot({ path: path.join(outDir, name + '.png') }); console.log(name); };
  const code = c => p.evaluate(c => sessionStorage.setItem('__code', c), c);
  const scanning = () => until(() => document.getElementById('video').srcObject && document.getElementById('overlay').classList.contains('hidden'));

  await p.goto(url);
  await shot('01-start');
  await p.click('#startBtn'); await scanning();
  await shot('02-scanning', 800);
  await code('just some text'); await until(() => document.getElementById('status').textContent === 'That QR code has no link');
  await shot('03-qr-without-link', 100);
  await code('');
  await p.click('#confirmToggle'); await code('https://example.com/menu');
  await until(() => document.getElementById('status').textContent === 'Write this link?');
  await shot('04-confirm-first-optional', 100);
  await p.click('#writeBtn'); await until(() => document.getElementById('tapText').textContent === 'Tap the screen to write');
  await shot('05-tap-screen-to-write');
  await p.click('#tapIcon');
  await shot('06-now-tap-your-card', 600);
  await p.evaluate(() => { const e = new Error('x'); e.name = 'NetworkError'; window.__reject(e); });
  await until(() => document.getElementById('retryBtn').offsetParent);
  await shot('07-write-failed-retry');
  await p.click('#retryBtn'); await until(() => document.getElementById('tapText').textContent === 'Tap the screen to write');
  await p.click('#tapIcon'); await p.evaluate(() => window.__pending());
  await until(() => document.getElementById('tapText').textContent === 'Written');
  await shot('08-written', 100);
  await code(''); await scanning();
  await p.evaluate(() => { const c = document.getElementById('confirmToggle'); if (c.checked) c.click(); });
  await p.click('#camBtn');
  await shot('09-camera-off');
  await b.close(); server.close();
})();
