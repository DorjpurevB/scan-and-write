# Design brief - what the app does and what each screen is for

For the designer. The facts here come from the working web app; rules live in [../_shared/requirements.md](../_shared/requirements.md).

## Who and why

One person writing many NFC cards in a row. Before this app: scan with a QR app, copy the link, paste it into an NFC app, write, clear, go back. Now: scan, tap, done. Speed and one-handed use matter more than anything else.

## The loop

1. **Scan**: camera is open, the person points at a QR code.
2. **Hand-off**: a link is found; the camera closes and the write screen opens (under a second).
3. **Tap the screen**: the whole screen is one button. (Web only; see "Must keep" below.)
4. **Tap the card**: hold the card to the back of the phone.
5. **Written**: green tick, vibration and beep, then back to step 1 by itself.

Failure at step 4 shows a big **Retry** in the middle, plus Cancel.

## Screens

| # | Screenshot | When it shows | Text on screen |
|---|---|---|---|
| 1 | [01-start](screens/01-start.png) | first open in a tab | "Scan & Write", explainer, **Start**; errors appear under Start |
| 2 | [02-scanning](screens/02-scanning.png) | camera running | "Point at a QR code" |
| 3 | [03-qr-without-link](screens/03-qr-without-link.png) | QR holds text, not a link | "That QR code has no link" + the text, then back to 2 |
| 4 | [04-confirm-first-optional](screens/04-confirm-first-optional.png) | only if "Confirm first" is on | "Write this link?", link, **Write to card** / **Skip** |
| 5 | [05-tap-screen-to-write](screens/05-tap-screen-to-write.png) | link found | "Tap the screen to write", link, Cancel |
| 6 | [06-now-tap-your-card](screens/06-now-tap-your-card.png) | after the screen tap | "Now tap your card", link, Cancel |
| 7 | [07-write-failed-retry](screens/07-write-failed-retry.png) | write failed | reason (see below), **Retry**, Cancel |
| 8 | [08-written](screens/08-written.png) | write worked (1.5 s) | "Written" with tick |
| 9 | [09-camera-off](screens/09-camera-off.png) | Camera off pressed | "Camera is off" |

The camera picture in the screenshots is Chrome's test pattern, not a real camera.

Always on screen: **Written: N** counter (top left), **Refresh** (top centre), **Confirm first** toggle (top right), **Camera off/on**, **Lens** (switch back camera) and **Zoom** 1×/2×/3× (only when the phone supports zoom).

Failure reasons shown on screen 7:
- "Write failed. Hold the card still and try again."
- "This card cannot be written (it may be locked or not NDEF)."
- "NFC is off. Turn on NFC in your phone settings."
- "NFC needs a tap to start. Tap Retry, then tap the card."

Start-screen errors: browser can't write NFC (not Chrome on Android); NFC permission blocked; NFC off; camera permission blocked; camera busy.

## Must keep (in the web version)

- The camera must be closed while writing, and the write must start on a fresh screen.
- The "tap the screen" step must be a real tap target the size of the screen; a timed or automatic start does not work on the owner's phone.
- Feedback for success and failure must not depend on sound alone (it may be muted).

A native app can drop both of the first two (see [dev-notes.md](dev-notes.md)), so the native flow can be scan, then tap the card.

## Open questions for design

- Where settings live (Confirm first, Lens, Zoom, Camera off) instead of loose buttons on the camera view. Refresh currently overlaps the top row.
- Whether the counter needs a reset, or a history of written links.
- App name, icon and colours (the web manifest has no icon yet).
- A short first-run explainer for the camera and NFC permission prompts.
- The status line at the bottom repeats the overlay text on screens 5 to 8; one of the two can go.
