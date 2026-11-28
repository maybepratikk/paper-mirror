# Paper Mirror

Paper Mirror is a macOS menu bar companion that previews a selected Paper frame as HTML and CSS in your browser. It keeps the frame active while you edit its layers. The browser viewer includes Space to pause/resume, a draggable toolbar, and responsive layout rules.

## Install and use

1. Open `apps/desktop/release/Paper Mirror-0.2.0-arm64.dmg`.
2. Drag **Paper Mirror** into **Applications**, then launch it.
3. The app opens your browser. Pin or bookmark **http://localhost:47831/**.
4. Keep Paper Desktop open with a design file. Select a frame and press **Space** in the viewer to resume.
5. Choose **Enable Launch at Login** when prompted, or use the menu bar setting later.

Once installed, the app includes its own runtime. Node.js and Terminal are only needed for development. Closing the browser page sends a pause request. If the browser crashes, its five-second activity lease expires and prevents subsequent Paper calls. A request already in progress can finish. Reopening the viewer requires Resume again.

The menu bar includes **Open Mirror**, **Pause Updates**, **Update Interval**, **Network**, **Connect a Phone**, and **Launch at Login**. The default interval is ten seconds after each completed refresh, and the service starts paused. Each refresh uses several Paper MCP calls.

## Phone preview

Choose the Mac's Wi-Fi or hotspot address under **Network**, then choose **Connect a Phone** and scan the QR code. The phone must be on the same trusted network. Mac-only access is the default. The desktop bookmark stays unchanged when the Wi-Fi address changes.

The QR code grants preview access. LAN traffic uses HTTP. Do not expose the port publicly. Some hotspots isolate devices and macOS may require allowing incoming connections for Paper Mirror.

## Build status and requirements

The current package targets Apple Silicon macOS. It is an ad-hoc-signed developer build. Public distribution and reliable native login registration require an Apple Developer ID certificate and notarization. Neither is claimed by this build. If login registration needs approval, use **System Settings → General → Login Items & Extensions**. Paper Desktop and its local MCP endpoint must be available for preview updates.

Fonts and assets depend on Paper's export and what the viewing device can load. Responsive rules infer desktop columns and flexible layouts from the export. Physical-device rendering and arbitrary Paper files still require manual verification.

## Develop

Use Node.js 22 or newer.

```bash
npm ci
npm start
npm test
npm run typecheck
npm run build
npm run package:mac
```

`npm start` runs the development server and prints a session link. Use `npm start -- --host 127.0.0.1` for Mac-only access or select an available private IPv4 address with `--host`. Use `--interval 20` to change the refresh buffer.

`npm run package:mac` builds the companion and creates DMG/ZIP artifacts in `apps/desktop/release`. For a development app launch, build the desktop workspace and run `npm run start -w @paper-mirror/desktop`. The earlier capture prototype remains under `apps/desktop/src/main/index.ts`, with its renderer and preload sources.

## Local architecture

- `apps/mirror/service.mjs` owns authenticated HTTP preview access and the MCP refresh lifecycle.
- `apps/mirror/paper.mjs` reads selection, frame details, tokens, and code from Paper Desktop.
- `apps/mirror/render.mjs` renders static JSX with a restricted element/attribute set and an isolated browser frame.
- `apps/desktop/src/main/companion.ts` owns the menu bar, settings, login preference, pairing window, and server listeners.
- The Mac listener binds to loopback at port 47831. Phone access adds a listener bound only to the selected private IPv4 address.
- Settings and the pairing credential are stored in the app's user-data directory with private file permissions. The credential survives app restarts so bookmarks and phone links remain usable.
- Only loopback requests can obtain the local bookmark credential. Cross-site browser requests are rejected and no CORS access is granted.
- No recording, screenshot storage, telemetry, or cloud hosting is used by Paper Mirror.

See [the companion verification notes](docs/companion.md) for checks and distribution limits.
