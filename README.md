# Scan & Write

Scan a QR code with the camera and write its link to an NFC card in one step.

- Works in **Chrome on Android** with NFC turned on (uses Web NFC, which needs https).
- Flow: Start → point at a QR code → tap the card → it writes, clears, and goes back to the camera.
- If a write fails, tap **Retry** in the middle of the screen.
- "Confirm first" (top right) shows the link before writing. Off by default.

## For agents and maintainers
Start at [AGENTS.md](AGENTS.md). Changes run through `stages/` (request, build, verify, release).
