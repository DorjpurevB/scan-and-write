pass

# Verify check - 2026-12-11

- PASS: Start opens the camera
- PASS: scan hands off to a fresh camera-free page asking to tap the screen
- PASS: tapping the screen starts the write
- PASS: failed write shows Retry in the middle
- PASS: Retry returns to the write screen
- PASS: Retry writes the same link
- PASS: after success the link is cleared and camera is back
- PASS: same QR still in view is not written twice
- PASS: next QR goes straight to the write screen, no confirm
- PASS: next card is written
- PASS: QR without a link warns and keeps scanning
- PASS: Camera off stops the camera
- PASS: Camera on starts it again
- PASS: Refresh reloads back to the camera without the Start screen
- PASS: no script errors
