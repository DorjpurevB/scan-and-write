// Mocked-browser test for index.html. Run from the repo root: node _tools/simulate.js
// Writes stages/03_verify/output/check.md (first line: pass | fail: <why>).
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..');
const out = path.join(root, 'stages/03_verify/output/check.md');

(async () => {
  const results = [];
  const check = (name, ok, detail = '') => results.push({ name, ok, detail });
  const b = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
  try {
    const ctx = await b.newContext({ permissions: ['camera'], viewport: { width: 390, height: 844 } });
    const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    // Mocks survive the app's self-reloads by keeping their state in sessionStorage.
    await p.addInitScript(() => {
      const ss = sessionStorage, get = (k, d) => JSON.parse(ss.getItem(k) || JSON.stringify(d));
      const put = (k, v) => ss.setItem(k, JSON.stringify(v));
      if (ss.getItem('__fail') === null) put('__fail', 1);
      // write() waits until window.__tap() simulates a card touching the phone.
      window.NDEFReader = class { async scan() {} async write(msg, opt) {
        await new Promise((r, j) => { window.__pending = r;
          opt && opt.signal && opt.signal.addEventListener('abort', () => { const e = new Error('a'); e.name = 'AbortError'; j(e); }); });
        const f = get('__fail', 0); if (f > 0) { put('__fail', f - 1); const e = new Error('x'); e.name = 'NetworkError'; throw e; }
        put('__writes', get('__writes', []).concat(msg.records[0].data)); } };
      window.__tap = () => window.__pending && window.__pending();
      window.BarcodeDetector = class { static async getSupportedFormats() { return ['qr_code']; }
        async detect() { const c = ss.getItem('__code'); return c ? [{ rawValue: c }] : []; } };
    });
    // Serve over http: file:// pages can lose sessionStorage across reloads.
    const server = require('http').createServer((req, res) => {
      const f = path.join(root, decodeURIComponent(req.url.split('?')[0]).replace(/^\/$/, '/index.html'));
      fs.readFile(f, (e, d) => { if (e) { res.writeHead(404); res.end(); return; }
        res.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); res.end(d); });
    });
    await new Promise(r => server.listen(0, '127.0.0.1', r));
    process.on('exit', () => server.close());
    await p.goto('http://127.0.0.1:' + server.address().port + '/');
    const writes = () => p.evaluate(() => JSON.parse(sessionStorage.getItem('__writes') || '[]'));
    const code = c => p.evaluate(c => sessionStorage.setItem('__code', c), c);
    const tap = () => p.evaluate(() => window.__tap());
    // Wait (across the app's self-reloads) until the screen matches; false on timeout.
    const until = (fn, ms = 15000) => p.waitForFunction(fn, null, { timeout: ms, polling: 100 }).then(() => true, () => false);
    const scanning = () => until(() => !document.getElementById('overlay').classList.contains('hidden') === false
      && document.getElementById('video').srcObject && document.getElementById('status').textContent === 'Point at a QR code');
    const writeScreen = () => until(() => document.getElementById('tapText').textContent === 'Tap the screen to write');

    await p.click('#startBtn');
    check('Start opens the camera', await scanning());

    await code('https://example.com/a');
    check('scan hands off to a fresh camera-free page asking to tap the screen',
      await writeScreen() && (await writes()).length === 0 && await p.evaluate(() => !document.getElementById('video').srcObject));
    await p.click('#tapIcon');
    check('tapping the screen starts the write', (await p.textContent('#tapText')) === 'Now tap your card');
    await tap();
    check('failed write shows Retry in the middle', await until(() => !document.getElementById('retryBtn').closest('.hidden')));
    await p.click('#retryBtn');
    check('Retry returns to the write screen', await writeScreen());
    await p.click('#tapIcon'); await tap();
    check('Retry writes the same link', await until(() => document.getElementById('tapText').textContent === 'Written')
      && JSON.stringify(await writes()) === '["https://example.com/a"]');
    check('after success the link is cleared and camera is back', await scanning() && (await p.textContent('#url')) === '');
    await p.waitForTimeout(1500);
    check('same QR still in view is not written twice', !(await p.isVisible('#tap')) && (await writes()).length === 1);

    await code('https://example.com/b');
    check('next QR goes straight to the write screen, no confirm', await writeScreen());
    await p.click('#tapIcon'); await tap();
    check('next card is written', await until(() => document.getElementById('tapText').textContent === 'Written')
      && (await writes()).at(-1) === 'https://example.com/b');
    await scanning();
    await code('hello');
    check('QR without a link warns and keeps scanning', await until(() => document.getElementById('status').textContent === 'That QR code has no link'));

    await code(''); await p.click('#camBtn');
    check('Camera off stops the camera', (await p.textContent('#status')) === 'Camera is off' && await p.evaluate(() => !document.getElementById('video').srcObject));
    await p.click('#camBtn');
    check('Camera on starts it again', await scanning());
    await p.click('#refreshBtn'); await p.waitForTimeout(300);
    check('Refresh reloads back to the camera without the Start screen', await scanning());
    check('no script errors', errs.length === 0, errs.join('; '));
  } catch (e) {
    let st = ''; try { st = await b.contexts()[0].pages()[0].evaluate(() => document.getElementById('status').textContent + ' | ' + document.getElementById('tapText').textContent + ' | ' + document.getElementById('startErr').textContent); } catch (_) {}
    check('test ran to the end', false, e.message.split('\n')[0] + ' [screen: ' + st + ']');
  } finally { await b.close(); }

  const failed = results.filter(r => !r.ok);
  const lines = [failed.length ? `fail: ${failed.map(r => r.name).join(', ')}` : 'pass', '',
    `# Verify check - ${new Date().toISOString().slice(0, 10)}`, '',
    ...results.map(r => `- ${r.ok ? 'PASS' : 'FAIL'}: ${r.name}${r.detail ? ' (' + r.detail + ')' : ''}`), ''];
  fs.writeFileSync(out, lines.join('\n'));
  console.log(lines.join('\n'));
  process.exit(failed.length ? 1 : 0);
})();
