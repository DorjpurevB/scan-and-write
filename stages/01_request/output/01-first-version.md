# Request - first version

Status: agreed

## What the owner asked
"Goal is to just scan the QR code and write" (2026-12-11), Android, as a web page.
"if write was failed, i need a button in the middle to retry. Once write is success, it clears the write URL and goes to camera for the next scan" (2026-12-11)

## What changes
- New app: continuous QR scan → write link to NFC card → back to camera.
- Retry button in the middle of the screen when a write fails.

## Requirements touched
Rules 1-10 in `../../../_shared/requirements.md` (all new).

## Done when
- On the owner's phone, scanning a QR code and tapping a card writes the link, then the camera is ready for the next one.
