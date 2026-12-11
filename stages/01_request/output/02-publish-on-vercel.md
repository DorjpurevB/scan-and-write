# Request - publish on Vercel

Status: agreed

## What the owner asked
"lets publish with vercel" (2026-12-11)

## What changes
- The site is hosted on Vercel, imported from this GitHub repo; every push to `main` redeploys.
- `.vercelignore` keeps workspace files (`stages/`, `_shared/`, `_templates/`, `_tools/`, `*.md`) off the live site.
- Vercel can deploy a private repo, so the repo no longer has to be public.

## Requirements touched
Rule 10 in `../../../_shared/requirements.md`.

## Done when
- The Vercel link opens the app in Chrome on the owner's phone and writes a real card.
