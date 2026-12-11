# 03_verify - test the build in a simulated browser

One job: prove the flow works with a mocked camera and NFC before it reaches the owner's phone.

## Inputs
- Working (this run): `../../index.html`
- Reference (every run): `../../_tools/simulate.js`
- Reference (every run): `../../_shared/requirements.md`

Do NOT load: old requests, `_shared/web-nfc.md` (the mocks already encode it).

## Process
1. Run `node _tools/simulate.js` from the repo root (needs Playwright with Chromium).
2. It writes `output/check.md`: first line `pass` or `fail: <why>`, then one line per scenario.
3. On fail, go back to 02_build. Do not edit `check.md` by hand.

## Outputs
- `check.md` -> `output/`

## Check
`output/check.md` first line is `pass`.
