# Requirements - what the owner wants the app to do

Every run reads this. Change it only when the owner changes what they want.

## The workflow it replaces
Before: scan with a QR scanner app (auto-copies the link) → paste into an NFC writer app's Custom Link → Write → clear the link → back to the scanner.
Now: scan the QR code and write. Nothing in between.

## Rules
1. Platform: Android, Chrome, as a web page (no app store). Added to the home screen, it opens full screen.
2. Camera opens and scans continuously. A QR code with a link starts a write at once; no confirm step by default.
3. "Confirm first" is an optional toggle, off by default, remembered on the device.
4. While writing, the screen says "Tap your card". Each tap first clears the card (empty record), then writes the link as a URL record, retrying the link once. The owner's cards need this ("either needs to write twice or format memory first then write"). A "Write now" button restarts the write from a tap.
5. On success: a clear tick, vibrate and beep, then the link is cleared and it goes straight back to the camera.
6. On failure: a **Retry** button in the middle of the screen (and Cancel). Retry writes the same link again.
7. The same QR code still in view must not trigger a second write; it has to leave the camera first.
8. A QR code with no link shows a short warning and keeps scanning.
9. The screen stays awake while the app is open.
10. Hosted on Vercel from this repo; every push to `main` redeploys. Only `index.html` and `manifest.json` are served (see `.vercelignore`).
