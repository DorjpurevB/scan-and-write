pass

# Verify check - 2026-12-11

- PASS: scan hands off to a fresh page that waits for the card, with Write now
- PASS: failed write shows Retry in the middle
- PASS: Retry writes the same link
- PASS: after success the link is cleared and camera is back
- PASS: same QR still in view is not written twice
- PASS: next QR goes straight to writing, no confirm
- PASS: QR without a link warns and keeps scanning
- PASS: Refresh reloads back to the camera without the Start screen
- PASS: no script errors
