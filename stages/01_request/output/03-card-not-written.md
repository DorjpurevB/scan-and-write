# Request - card is not written

Status: agreed

## What the owner asked
"i see tap your card and when i tap it, its now reading. In NFC Tool, it reads" (2026-12-11)

## What changes
- While waiting for a card, the app also listens for cards and shows what the phone sees under "Tap your card":
  "Card detected (serial), writing…" or "Chrome cannot use this card type".
- This tells apart three causes: Chrome never sees the card, sees an unsupported card, or sees it but the write stalls.

## Requirements touched
none

## Done when
- On the owner's phone, tapping the card either writes it or shows one of the messages above.

## Update
Owner: "nothing. Its not reading nor writing." (2026-12-11). Chrome gets no tap at all.
- Camera is now switched off while waiting for a card (some phones pause NFC while the camera runs), and back on after.
- Owner's test page result: Chrome reads the card and writes it when started from a button tap. So the app now starts one NFC reader from the Start tap, keeps it listening, and writes when a card is tapped while a link is waiting.
- Owner: the persistent reader never wrote either, and while "Tap your card" shows, other NFC apps can't read (expected: Chrome holds NFC while it waits).
- Now: each attempt is a fresh write, same as the test page; a "Write now" button restarts it from a tap.
- Owner: "this specific card either needs to write twice or format memory first then write." Now each tap clears the card, then writes the link (retried once). Rule 4 updated.
- Test page results: writes work on a fresh page; "cam on breaks it". Final design: QR scan → page reloads with the link and no camera → write (Write now button as backup) → page reloads back to the camera. The clear-first step was removed (it was a second write).
