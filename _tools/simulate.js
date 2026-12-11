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
    await p.goto('file://' + path.join(root, 'index.html'));
    await p.click('#startBtn'); await p.waitForFunction(() => document.getElementById('status').textContent === 'Point at a QR code' && document.getElementById('video').srcObject, null, { timeout: 10000 });
    const writes = () => p.evaluate(() => JSON.parse(sessionStorage.getItem('__writes') || '[]'));
    const code = c => p.evaluate(c => sessionStorage.setItem('__code', c), c);
    const tap = () => p.evaluate(() => window.__tap());

    await code('https://example.com/a'); await p.waitForTimeout(2000);
    check('scan hands off to a fresh page that waits for the card, with Write now',
      (await writes()).length === 0 && await p.isVisible('#nudgeBtn') && (await p.evaluate(() => !document.getElementById('video').srcObject)));
    await tap(); await p.waitForTimeout(500);
    check('failed write shows Retry in the middle', await p.isVisible('#retryBtn'));
    await p.click('#retryBtn'); await p.waitForTimeout(800);
    await tap(); await p.waitForTimeout(400);
    check('Retry writes the same link', JSON.stringify(await writes()) === '["https://example.com/a"]');
    await p.waitForTimeout(2000);
    check('after success the link is cleared and camera is back',
      (await p.textContent('#url')) === '' && (await p.textContent('#status')) === 'Point at a QR code' && !(await p.isVisible('#overlay')));
    await p.waitForTimeout(1500);
    check('same QR still in view is not written twice', !(await p.isVisible('#tap')) && (await writes()).length === 1);
    await code('https://example.com/b'); await p.waitForTimeout(1200);
    await tap(); await p.waitForTimeout(400);
    check('next QR goes straight to writing, no confirm', (await writes()).at(-1) === 'https://example.com/b');
    await p.waitForTimeout(2200);
    await code('hello'); await p.waitForTimeout(600);
    check('QR without a link warns and keeps scanning', (await p.textContent('#status')) === 'That QR code has no link');
    await code(''); await p.click('#refreshBtn'); await p.waitForTimeout(1500);
    check('Refresh reloads back to the camera without the Start screen',
      !(await p.isVisible('#overlay')) && (await p.textContent('#status')) === 'Point at a QR code');
    check('no script errors', errs.length === 0, errs.join('; '));
  } catch (e) {
    check('test ran to the end', false, e.message.split('\n')[0]);
  } finally { await b.close(); }

  const failed = results.filter(r => !r.ok);
  const lines = [failed.length ? `fail: ${failed.map(r => r.name).join(', ')}` : 'pass', '',
    `# Verify check - ${new Date().toISOString().slice(0, 10)}`, '',
    ...results.map(r => `- ${r.ok ? 'PASS' : 'FAIL'}: ${r.name}${r.detail ? ' (' + r.detail + ')' : ''}`), ''];
  fs.writeFileSync(out, lines.join('\n'));
  console.log(lines.join('\n'));
  process.exit(failed.length ? 1 : 0);
})();
