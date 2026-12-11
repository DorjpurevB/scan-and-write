# Web NFC platform rules - what the browser allows

Every build reads this. These are limits of the platform, not choices.

- Web NFC (`NDEFReader`) works only in Chrome on Android, on https, in a top-level page. Not in iframes, not on iPhone, not from a downloaded file.
- The first NFC use needs a user tap (the Start button asks for NFC and camera permission).
- It writes NDEF cards (NTAG213/215/216 and similar). MIFARE Classic and other non-NDEF cards fail with `NotSupportedError`.
- `NotReadableError` usually means NFC is turned off in the phone's settings. `NotAllowedError` means permission was blocked.
- QR decoding uses Chrome's built-in `BarcodeDetector`; if missing, it loads `jsQR` from jsDelivr.
- Locking a card (`makeReadOnly`) can't be undone; only add it if the owner asks.
