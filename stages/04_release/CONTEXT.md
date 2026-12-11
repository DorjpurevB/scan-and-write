# 04_release - ship to GitHub Pages and test on the phone

One job: put the verified build live and confirm it on a real phone with a real card.

## Inputs
- Working (this run): `../03_verify/output/check.md` (must say `pass`)
- Reference (every run): `../../_shared/web-nfc.md`

Do NOT load: `index.html` (already verified), old requests.

## Process
1. If `check.md` does not start with `pass`, stop.
2. Commit and push to `main`. GitHub Pages (Settings → Pages: main, / root) republishes in a minute or two at https://dorjpurevb.github.io/scan-and-write/
3. Ask the owner to open it in Chrome on their phone and write one real card.
4. Append one line to `output/releases.md`: date, commit, request number, owner's result.

## Outputs
- `releases.md` -> `output/` (one line per release)

## Check
The owner says a real card was written and reads back the right link. Record it in `releases.md`.
