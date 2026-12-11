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
    await p.addInitScript(() => {
      window.__writes = []; window.__fail = 1;
      // Mock reader: scan() registers it; window.__tap() simulates a card touching the phone.
      // Mock reader: write() waits until window.__tap() simulates a card touching the phone.
      window.NDEFReader = class { async scan() {} async write(msg, opt) {
        await new Promise((r, j) => { window.__pending = r; if (window.__auto && msg.records[0].recordType === 'url') setTimeout(r, 50); opt && opt.signal && opt.signal.addEventListener('abort', () => { const e = new Error('a'); e.name = 'AbortError'; j(e); }); });
        if (window.__fail-- > 0) { const e = new Error('x'); e.name = 'NetworkError'; throw e; }
        if (msg.records[0].recordType === 'url') window.__writes.push(msg.records[0].data); } };
      window.__tap = () => { window.__auto = true; window.__pending && window.__pending(); };
      window.BarcodeDetector = class { static async getSupportedFormats() { return ['qr_code']; }
        async detect() { return window.__code ? [{ rawValue: window.__code }] : []; } };
    });
    await p.goto('file://' + path.join(root, 'index.html'));
    await p.click('#startBtn'); await p.waitForTimeout(400);
    const writes = () => p.evaluate(() => window.__writes);

    await p.evaluate(() => window.__code = 'https://example.com/a'); await p.waitForTimeout(600);
    check('waits for a card before writing, with a Write now button', (await writes()).length === 0 && await p.isVisible('#nudgeBtn'));
    await p.evaluate(() => window.__tap()); await p.waitForTimeout(600);
    check('failed write shows Retry in the middle', await p.isVisible('#retryBtn'));
    await p.click('#retryBtn'); await p.evaluate(() => window.__tap()); await p.waitForTimeout(500);
    check('Retry writes the same link', JSON.stringify(await writes()) === '["https://example.com/a"]');
    await p.waitForTimeout(1500);
    check('after success the link is cleared and camera is back',
      (await p.textContent('#url')) === '' && (await p.textContent('#status')) === 'Point at a QR code');
    await p.waitForTimeout(2000);
    check('same QR still in view is not written twice', (await writes()).length === 1);
    await p.evaluate(() => window.__code = 'https://example.com/b'); await p.waitForTimeout(600);
    await p.evaluate(() => window.__tap()); await p.waitForTimeout(600);
    check('next QR goes straight to writing, no confirm', (await writes()).at(-1) === 'https://example.com/b');
    await p.waitForTimeout(1500);
    await p.evaluate(() => window.__code = 'hello'); await p.waitForTimeout(500);
    check('QR without a link warns and keeps scanning', (await p.textContent('#status')) === 'That QR code has no link');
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
