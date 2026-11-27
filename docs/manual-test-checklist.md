# Manual test checklist

## Host capture

- Open Paper, run `npm run dev`, and click **Start mirroring**.
- Confirm macOS shows its system window picker and select only Paper.
- Deny permission once and verify the recovery message points to System Settings.
- Edit, scroll, zoom, resize, occlude, and minimize Paper; record exact behavior.
- Draw a crop, resize Paper, and verify only the crop reaches the viewer. Reset and adjust it.

## Pairing and security

- Select the correct private Wi-Fi interface and start a session.
- Scan on iPhone Safari and Android Chrome on the same Wi-Fi.
- Verify no video appears before host approval.
- Try the link with an altered token and verify rejection.
- Open a second viewer and verify rejection.
- Stop sharing and verify both capture indicator and viewer session end immediately.
- Start again and verify the old URL is invalid.

## Viewer and recovery

- Verify contain/fit, aspect ratio, pinch-equivalent zoom/pan, Fit, fullscreen, safe areas, and orientation changes.
- Toggle Wi-Fi briefly and confirm bounded reconnect attempts and clear status.
- Close Paper and verify an actionable host error and ended viewer session.
- Run for 30 minutes while editing; record Activity Monitor CPU/memory, median/p95 latency, fps, Mac model, OS, phone/browser versions, and network conditions in `docs/feasibility.md`.

## Packaging

- Run `npm run package:mac` on Apple Silicon.
- Verify the unsigned build locally. Distribution outside the developer Mac requires an Apple Developer ID certificate, hardened-runtime signing, and notarization.
