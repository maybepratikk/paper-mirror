# Paper Mirror

Paper Mirror renders the selected Paper frame as HTML and CSS in the browser. It keeps that frame visible while you edit its layers or clear the selection. Select a different frame outside the current one to switch the preview. Desktop layouts with a flexible main area and fixed side panels use the browser width. On narrow screens those panels stack below the main area. Small frames retain their authored width on desktop, and fixed artwork can still scroll at its original size.

1. Open a design file in Paper Desktop.
2. From this repository, run `npm ci` once, then run `npm start`.
3. Open the link printed in Terminal on your Mac, or scan the QR code on a phone on the same Wi-Fi or hotspot.
4. Click a frame in Paper. To end the session, press **Ctrl+C** in Terminal.

Enter `npm start -- --host 127.0.0.1` for a Mac-only session. If the Mac has multiple private interfaces, the default is Mac-only and Terminal lists the commands for enabling a viewer on one interface. Pick the address assigned to your Wi-Fi or hotspot connection. Hotspots that isolate clients or firewalls that block incoming connections may prevent phone access.

The preview uses the documented [Paper Desktop MCP endpoint](https://paper.design/docs/mcp) on loopback. Paper's export speed determines the update rate. Browser rendering depends on the styles and assets Paper exports and the fonts available on the viewing device. An imported image stays an image. Use a trusted network and share the session link only with intended viewers. The link grants access to the current selection while the process is running, and LAN traffic uses plain HTTP.

## Clipboard mode (no MCP calls)

1. Run `npm start -- --mode clipboard` and open the printed link or QR code.
2. Select one frame in Paper Desktop and press **Option+R** to copy it as React CSS.
3. Return to Terminal and press **Enter**. Repeat after any edit to refresh the same viewer link.

Paper Mirror reads the macOS clipboard only when you submit a command in Terminal. If a design uses CSS variables, copy the relevant tokens from Paper's Theme panel and enter `tokens` in Terminal. The app keeps them for the session. Clipboard mode shares the most recent imported frame until you replace it or stop the session.

To return to automatic selection and edit updates, restart with `npm start` or `npm start -- --mode live`.

## Earlier window-capture prototype

The rest of this document applies to the earlier Electron prototype. The default start command now runs the selection-based viewer above.

Paper Mirror is an unofficial, read-only companion for streaming a user-selected Paper window or canvas crop from a Mac to one phone on the same trusted Wi-Fi network. It is pixel streaming, not a Paper document renderer or prototype engine.

## Requirements

- Apple Silicon Mac with macOS 15 or later for Electron's native system capture picker
- Paper open in its own window
- Node.js 22+
- Phone and Mac on the same trusted private Wi-Fi network

## Run locally

```bash
npm install
npm run build
npm run start -w @paper-mirror/desktop
```

Open Paper first. In Paper Mirror, click **Start mirroring**, select the Paper window in the macOS picker, optionally drag a crop over the preview, choose the private Wi-Fi interface, and start the session. Scan the QR code and approve the phone.

macOS may ask for Screen & System Audio Recording permission even though Paper Mirror requests no audio. If capture is denied, enable Paper Mirror (or the terminal during development) in **System Settings → Privacy & Security → Screen & System Audio Recording**, then restart it.

## Verify and build

```bash
npm run typecheck
npm test
npm run build
npm run package:mac
```

`package:mac` creates an unsigned Apple Silicon DMG under `apps/desktop/release`. A public distributable build requires your Apple Developer ID signing and notarization credentials; this repository does not claim to produce a signed/notarized release.

## Trust and limitations

- Use only on a trusted private LAN. Signaling is plain HTTP/WS and is not confidential or authenticated against an active network attacker. Do not expose the port publicly or add router forwarding.
- WebRTC media is encrypted and stays peer-to-peer on the LAN; no STUN, TURN, cloud relay, accounts, or telemetry are used.
- One host and one viewer only. The viewer cannot control Paper.
- The macOS native picker used here is currently experimental in Electron and is documented for macOS 15+ only.
- Window behavior while minimized or heavily occluded, LAN HTTP playback on target mobile browsers, performance targets, and 30-minute stability require the real-device M0 run. See [docs/feasibility.md](docs/feasibility.md).

## Repository

- `apps/desktop/src/main` — secure Electron window, LAN server, sessions
- `apps/desktop/src/preload` — narrow typed IPC bridge
- `apps/desktop/src/renderer` — capture, preview, crop, host WebRTC
- `apps/viewer/src` — approval states and receive-only mobile WebRTC
- `packages/protocol/src` — Zod message schemas and state transitions
- `packages/shared/src` — crop and private-network utilities
- `tests` — protocol, token, state, crop, and signaling integration tests

See [docs/architecture.md](docs/architecture.md) and [docs/manual-test-checklist.md](docs/manual-test-checklist.md) for implementation and validation details.
