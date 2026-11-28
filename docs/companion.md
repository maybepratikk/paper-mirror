# Mac companion verification

The native companion embeds the local HTTP service in Electron's main process. Its menu bar remains available after the browser and pairing window close. Launch at login is a native, opt-in macOS setting. This project does not install a LaunchAgent or change system login settings during its automated checks.

The menu bar service starts paused and makes no MCP requests until the viewer resumes. Browser close/navigation sends an authenticated keepalive pause request. An expired viewer lease stops further MCP requests even when a close event is lost. A fresh viewer must resume after lease expiry.

Automated checks cover service startup, stable port and credential reuse across restarts, loopback bookmark bootstrap, cross-site bootstrap rejection, authenticated pause/resume, interval changes, lease expiry, and bundled viewer/font rendering. The companion supports a developer-only `--smoke-test` argument that uses a temporary user-data directory, creates the tray and a hidden browser test window, checks the paused HTTP service and QR generation, and exits without changing login settings or reading Paper.

Manual checks still required for release include native login registration across a real logout/login, phone QR pairing on physical iPhone/Android devices, firewall permission, switching Wi-Fi/hotspot interfaces, and long-duration sessions. Paper's MCP quota may prevent real preview checks until it resets. Automated tests do not claim those checks passed.

The package is ad-hoc signed for local testing. Developer ID signing, notarization, Gatekeeper assessment, and distribution from a download server remain release work requiring signing credentials.
