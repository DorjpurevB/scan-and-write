# Handover - start here

Scan & Write is a working Android web app: scan a QR code, tap the screen, tap an NFC card, and the card now holds the QR code's link. This folder is for the designer who will redesign it and the developer who will turn it into an app or build it into one.

Live: the Vercel deployment of this repo (Chrome on Android only).

## Read in this order

| Who | Read | What it gives you |
|---|---|---|
| Everyone | [../_shared/requirements.md](../_shared/requirements.md) | what the owner needs, as numbered rules |
| Designer | [design-brief.md](design-brief.md) | the flow, every screen and message, what must not change |
| Designer | [screens/](screens/) | a screenshot of every screen state (phone size, 2x) |
| Developer | [dev-notes.md](dev-notes.md) | how the code works, why it reloads, routes to a native app |
| Developer | [../_shared/web-nfc.md](../_shared/web-nfc.md) | browser NFC limits found on the owner's phone |

## The one thing to know

On the owner's Galaxy S23+, Chrome cannot write NFC on a page that has used the camera, and only listens for NFC after a tap on the screen. That's why the web app reloads itself between scanning and writing and asks for a screen tap. A native app doesn't have either limit (see [dev-notes.md](dev-notes.md)).

## Status

The web app works on the owner's phone. Its files (`index.html`, `manifest.json`) were left untouched for this handover; cleanup ideas are listed in [dev-notes.md](dev-notes.md) instead of applied.
