# Feasibility report

Status: implementation complete; real capture and physical-device checks remain unverified in this coding session.

## API validation

- Electron 45.5.0 exposes `session.setDisplayMediaRequestHandler()` with `useSystemPicker: true`. Electron documents the macOS system picker as experimental and available on macOS 15 or later.
- The app requests display video only through `navigator.mediaDevices.getDisplayMedia()` and rejects display-capture permission requests from any web contents except the host window.
- Paper's current official downloads list an Apple Silicon macOS build. Paper also has MCP, but Paper Mirror intentionally does not use it; screen capture remains independent of Paper's document APIs.
- WebRTC uses browser-native `RTCPeerConnection`, no public STUN/TURN, and queues ICE until `remoteDescription` exists.

## Automated result

To update after each run:

```text
npm run typecheck  — pending final run
npm test           — pending final run
npm run build      — pending final run
```

## Mandatory manual M0 checks

These are not claimed as passed. Run them before treating V1 as validated:

| Check | Result |
| --- | --- |
| Capture a real Paper window through the macOS picker | Untested |
| Live edits while Paper is foreground/background/occluded | Untested |
| Behavior while Paper is minimized | Untested; macOS may pause/freeze window capture |
| Resize Paper and confirm crop alignment | Untested |
| iPhone Safari receive-only playback over LAN HTTP | Untested |
| Android Chrome receive-only playback over LAN HTTP | Untested |
| Median/p95 latency and 24–30 fps | Not measured |
| Text sharpness at 1080p maximum long edge | Not measured |
| 30-minute CPU/memory stability | Not measured |

If the native picker does not appear, confirm macOS 15+ and Electron screen recording permission. Do not bypass browser security. If Safari/Chrome blocks the LAN HTTP origin, the next step is trusted local HTTPS with a proper pairing design.
