# 04_release - ship to Vercel and test on the phone

One job: put the verified build live and confirm it on a real phone with a real card.

## Inputs
- Working (this run): `../03_verify/output/check.md` (must say `pass`)
- Reference (every run): `../../_shared/web-nfc.md`

Do NOT load: `index.html` (already verified), old requests.

## Process
1. If `check.md` does not start with `pass`, stop.
2. Commit and push to `main`. Vercel (project imported from this repo, preset Other, no build command) redeploys in under a minute. The link is on the project's page at vercel.com.
3. Ask the owner to open it in Chrome on their phone and write one real card.
4. Append one line to `output/releases.md`: date, commit, request number, owner's result.

## Outputs
- `releases.md` -> `output/` (one line per release)

## Check
The owner says a real card was written and reads back the right link. Record it in `releases.md`.
