# Request - tap to write, NFC hold, camera on/off

Status: agreed

## What the owner asked
"written" after tapping Write now (Android's "Choose an action" popup took the card otherwise). (2026-12-11)
"Do not read NFC for like 1s after writing. Also auto turn on camera after successful write" (2026-12-11)
"and i need a button to close the camera" (2026-12-11)

## What changes
- The write screen is one full-screen button: tap the screen, then tap the card (Chrome only listens after a screen tap).
- After a write, Chrome keeps holding NFC for 1.5 s so the card isn't re-read or grabbed by Android, then the page reloads to the camera.
- If the camera can't start after the reload, it retries (and again when Chrome comes back to the front) instead of showing Start.
- Camera off / Camera on button.
- Any reload in the same tab skips the Start screen.

## Requirements touched
Rules 4, 5 and 13 in `../../../_shared/requirements.md`.

## Done when
- On the owner's phone: scan, tap screen, tap card, green "Written", camera back on its own; no Android popup.
