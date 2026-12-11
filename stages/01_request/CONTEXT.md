# 01_request - turn an ask into a request

One job: write down one change the owner asked for, in a form the build can follow.

## Inputs
- Working (this run): the owner's message
- Reference (every run): `../../_shared/requirements.md`
- Reference (every run): `../../_templates/request.md`

Do NOT load: `index.html`, other stages, old requests beyond the latest one.

## Process
1. Copy `_templates/request.md` to `output/NN-short-name.md` (next number).
2. Fill it in from the owner's words. If it changes a standing rule, edit `_shared/requirements.md` in the same change and name the rule.
3. Set `Status: agreed` once the owner agrees.

## Outputs
- `NN-short-name.md` -> `output/`

## Check
The owner agrees the request (their message is enough). Until then, `Status: draft` and stop.
