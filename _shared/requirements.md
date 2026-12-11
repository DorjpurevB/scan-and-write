# Requirements - what the owner wants the app to do

Every run reads this. Change it only when the owner changes what they want.

## The workflow it replaces
Before: scan with a QR scanner app (auto-copies the link) → paste into an NFC writer app's Custom Link → Write → clear the link → back to the scanner.
Now: scan the QR code and write. Nothing in between.

## Rules
1. Platform: Android, Chrome, as a web page (no app store). Added to the home screen, it opens full screen.
2. Camera opens and scans continuously. A QR code with a link starts a write at once; no confirm step by default.
3. "Confirm first" is an optional toggle, off by default, remembered on the device.
4. A scanned link opens a fresh page with the camera off (see `web-nfc.md`). The whole screen says "Tap the screen to write"; tapping it starts the write, then the card is tapped. (Chrome on the owner's phone only listens for NFC after a screen tap.)
5. On success: a clear tick, vibrate and beep, Chrome holds NFC for 1.5 s so the card isn't re-read, then the link is cleared and the camera comes back on by itself.
6. On failure: a **Retry** button in the middle of the screen (and Cancel). Retry writes the same link again.
7. The same QR code still in view must not trigger a second write; it has to leave the camera first.
8. A QR code with no link shows a short warning and keeps scanning.
9. The screen stays awake while the app is open.
10. Hosted on Vercel from this repo; every push to `main` redeploys. Only `index.html` and `manifest.json` are served (see `.vercelignore`).
11. Camera: use the main back lens with continuous autofocus (Samsung Chrome may open the wide lens, which can't focus close). A Zoom button (1×/2×/3×) and a Lens button to switch back cameras; both remembered.
12. A Refresh button at the top reloads the page and goes straight back to the camera.
13. A Camera off / Camera on button pauses scanning and frees the camera.
