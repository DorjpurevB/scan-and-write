# Developer notes - how the web app works and how to take it native

For the developer. Platform limits are in [../_shared/web-nfc.md](../_shared/web-nfc.md); what the owner needs is in [../_shared/requirements.md](../_shared/requirements.md).

## Files

| Path | What |
|---|---|
| `index.html` | the whole app: HTML, CSS and JS inline, no build step, no dependencies except jsQR from jsDelivr as a fallback QR decoder |
| `manifest.json` | web app manifest (no icons yet) |
| `.vercelignore` | only the two files above are deployed; Vercel redeploys on every push to `main` |
| `_tools/simulate.js` | mocked-browser test of the whole flow: `node _tools/simulate.js` (needs Playwright + Chromium); writes `stages/03_verify/output/check.md` |
| `_tools/screens.js` | regenerates `handover/screens/`: `node _tools/screens.js` |
| `_tools/nfc-test.html` | standalone NFC/camera test page used to find the phone's limits; open it over https on the phone |
| `stages/` | the change log as a pipeline: every change the owner asked for is a request in `stages/01_request/output/` |

## Flow and state

`state` in the script: `idle` (Start screen) → `scanning` → optional `confirm` → `handoff` → page reload → `writing` → success → page reload → `scanning`. `paused` = camera off.

- **Scan**: `getUserMedia` (main back lens, see below) → `BarcodeDetector` (`qr_code`), fallback jsQR. A link (`scheme://…` or `www.…`) triggers the hand-off; other text shows a warning.
- **Hand-off**: camera tracks stopped, then `location.reload()` carrying the link in `sessionStorage`. The new page never starts the camera.
- **Write**: the full-screen `#tap` overlay is the button. Its click calls `new NDEFReader().write({records:[{recordType:'url', data:url}]}, {overwrite:true, signal})`.
- **After success**: a throwaway `NDEFReader().scan()` keeps Chrome holding NFC for 1.5 s (so Android's tag popup doesn't take the card), then reload back to scanning. The written link is ignored while its QR stays in view.
- **Retry / Cancel / Refresh**: all reload the page.

Storage keys: `sessionStorage` `swRunning` (skip Start screen on reload), `sw` (`pendingUrl` / `lastUrl`, read once); `localStorage` `confirmFirst`, `writtenCount`, `camId`, `zoom`.

Camera: Samsung Chrome often opens the wide lens (no close focus), so on first run the lowest-numbered back camera is chosen and saved as `camId`; `focusMode: continuous` and `zoom` are applied when supported. Camera start retries while a previous page releases it.

## Why the reloads and the screen tap

Found by testing on the owner's Galaxy S23+ with Chrome 158 (see `stages/01_request/output/03-card-not-written.md`):
1. After the page has used the camera, NFC writes never complete, even after the camera is stopped.
2. On a fresh page, a write started without a user tap never receives the card (Android's "Choose an action" popup takes it).
3. A write started from a tap on a page that never used the camera works every time.

## Cleanup candidates (not applied, to keep the live app stable)

- `#cancelBtns` / `#cancelBtn` in the bottom panel are never shown any more.
- `backToScanning()` and `stopNfc()` are only used by Skip on the confirm screen.
- `#diag` now only shows the link on the write screen.
- jsQR is fetched from a CDN on browsers without `BarcodeDetector`; bundle it for offline use.
- Inline styles on the top buttons; the Refresh button overlaps the top row.
- Add icons to `manifest.json` (needed for a proper home-screen icon and for a TWA).

## Routes to an app

| Route | NFC | Effort | Notes |
|---|---|---|---|
| **TWA** (Trusted Web Activity, e.g. Bubblewrap) | Web NFC, same as Chrome | lowest | Ships this web app as a Play Store / APK app running in Chrome. Same limits: reload + screen tap stay. Needs manifest icons and Digital Asset Links on the domain. |
| **WebView inside an existing app** | none | medium | Android WebView has no Web NFC. Keep the page for UI and expose a native NFC write through a JS bridge; then the reload and tap aren't needed. |
| **Native Android** (Kotlin) | `NfcAdapter.enableReaderMode` | medium | CameraX + ML Kit barcode scanning; write with `Ndef.writeNdefMessage(NdefMessage(NdefRecord.createUri(url)))`, `NdefFormatable.format()` for blank cards. Reader mode in the foreground stops the Android popup. No reload or screen tap: scan, then tap the card. |
| **Cross-platform** (React Native / Flutter) | native NFC plugins | medium | e.g. react-native-nfc-manager + a camera/barcode library, or Flutter nfc_manager + mobile_scanner. iPhone can write NDEF with Core NFC (iOS 13+, iPhone 7+) but shows the system NFC sheet for each write. |

Owner's cards: plain NDEF cards (one read showed serial `0c:83:f3:c1`, empty). The owner noted some cards need a second write or a format first in other apps; a native writer should retry once on `IOException`.
