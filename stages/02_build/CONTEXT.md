# 02_build - change the app

One job: edit the live site files so the latest agreed request is true.

## Inputs
- Working (this run): `../01_request/output/` (the highest-numbered request with `Status: agreed`)
- Working (this run): `../../index.html`, `../../manifest.json`
- Reference (every run): `../../_shared/requirements.md`
- Reference (every run): `../../_shared/web-nfc.md`

Do NOT load: old requests, `_tools/links.py`, other stages' outputs.

## Process
1. If no agreed request exists, stop and say so.
2. Edit `index.html` (one self-contained file: HTML, CSS and JS inline) and `manifest.json` in place. They stay at the root, which Vercel serves.
3. Update `_tools/simulate.js` so it exercises the new behaviour.
4. Update `README.md` if what a person does changes.

## Outputs
- edited `index.html` / `manifest.json` / `_tools/simulate.js` at their existing paths

## Check
Opening `index.html` throws no script errors (the verify stage runs this). Move on to 03_verify.
