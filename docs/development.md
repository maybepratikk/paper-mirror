# Development

How to work on Paper Mirror itself: run it locally, test it, and find your way around the code.

## Requirements

- Node.js 22 or newer
- Paper Desktop, for end-to-end testing (unit tests don't need it)

## Quick start

```bash
npm install
npm test
npm run dev
```

`npm run dev`:

1. builds everything into `web/dist`
2. serves the site at **http://localhost:3000** the way Vercel would, with the `/api` functions, the rewrites, and an **in-memory store** in place of Redis
3. runs the helper for `http://localhost:3000`

Open http://localhost:3000, select a frame in Paper, and you're testing the full flow, phone preview included (open the phone link in another tab, or use your browser's device emulation).

### Testing the real install flow locally

```bash
npm run dev -- --site-only
```

This serves the site without a helper, so you can try what users do:

```bash
curl -fsSL http://localhost:3000/start | sh
```

Useful environment variables for the scripts and helper:

| Variable | Effect |
|---|---|
| `PAPER_MIRROR_HOME` | Use this folder instead of `~/.paper-mirror` (keeps test runs separate) |
| `PAPER_MIRROR_PRIVATE_NODE=1` | Force the private Node.js download even if Node is installed |
| `PAPER_MIRROR_UPDATE_CHECK_MS` | Check for helper updates this often instead of every 6 hours |
| `PAPER_MIRROR_MEMORY_STORE=1` | Use the in-memory relay store (set automatically by `npm run dev`) |

> `curl … /install | sh` registers a **real** login item for `localhost:3000`. Remove it afterwards with `sh ~/.paper-mirror/uninstall.sh` (or your `PAPER_MIRROR_HOME`).

### Running the helper from source

```bash
npm run build                                      # the local Safari page is served from web/dist
node bridge/cli.mjs --site http://localhost:3000   # add --interval 5 to refresh faster
```

## Repository layout

```
api/                    Vercel functions
  relay.js              phone relay (GET for phones, POST for computers)
  start.js              serves /start, /start.ps1, /install, /install.ps1
  _lib/scripts.js       the Mac and Windows script templates
  _lib/store.js         Upstash REST client and the in-memory store
bridge/                 the helper (bundled into web/dist/bridge.mjs)
  cli.mjs               command line: run, --background, --install
  service.mjs           local HTTP server, origin checks, event stream, refresh state
  refresh-loop.mjs      paces Paper reads, only while a viewer is connected
  paper.mjs             Paper MCP client (JSON-RPC over HTTP, SSE responses)
  active-frame.mjs      decides which frame to keep showing
  render.mjs            JSX → sanitized static HTML, plus responsive rules
  install.mjs           LaunchAgent / scheduled task / Startup shortcut, launchers, uninstallers
  commands.mjs          command strings shared with the web page
  assets.mjs            the local (Safari) page, embedded at build time
web/                    the site's pages
  index.html            mirror page and setup page
  phone.html            phone page
  style.css
  src/app.js            mirror page logic: find helper, stream, toolbar, phone sharing
  src/phone.js          phone page logic: poll the relay
  src/relay-codec.js    gzip/base64 and random ids
  src/toolbar.js        draggable toolbar
scripts/
  build.mjs             builds web/dist (esbuild), injects CSP, bundles bridge.mjs
  dev.mjs               local Vercel stand-in
tests/                  Vitest tests
vercel.json             build settings, rewrites, headers
```

## How the build works

`npm run build` (also what Vercel runs):

1. Bundles `web/src/app.js` and `web/src/phone.js` for the browser.
2. Copies the CSS and the Inter font.
3. Writes `index.html` and `phone.html` with a `Content-Security-Policy` meta tag. The policy includes a hash of the one inline script that rendered frames are allowed to run.
4. Bundles `bridge/cli.mjs` and its dependencies (Babel parser, React's server renderer) into one file, `web/dist/bridge.mjs`, with the local page embedded. The first line must stay `#!/usr/bin/env node`: the launchers check for it before replacing the helper.

## Tests

```bash
npm test          # once
npm run test:watch
```

| File | Covers |
|---|---|
| `tests/frame-render.test.ts` | JSX sanitizing, tokens, layout modes, responsive shell |
| `tests/active-frame.test.ts` | Which frame stays selected |
| `tests/refresh-loop.test.ts` | Reads only while active, pacing, no overlap, pause |
| `tests/bridge.test.ts` | Origin, `Sec-Fetch-Site` and Host checks, CORS, private-network preflight, event stream, reads stop when the tab closes |
| `tests/relay.test.ts` | Store/fetch/304/410, ownership, size limits, the 45-second "stopped" rule, CORS |
| `tests/start-scripts.test.ts` | Site injection and host validation, `sh -n` syntax checks, install mode |
| `tests/install.test.ts` | LaunchAgent files (`plutil -lint`), quoting, Windows scripts, fake `launchctl` |

The tests never talk to real Paper, never register login items, and never touch real Redis.

## Manual test checklist

Run this before a release. Note which of these you could check.

**Desktop**
- [ ] The setup page appears when the helper isn't running, and connects on its own after starting it
- [ ] "Just this time" and "Install once" on Mac
- [ ] "Just this time" and "Install once" on Windows, including the Startup-folder fallback
- [ ] The preview follows edits. Selecting a layer inside the frame keeps it. A different frame switches.
- [ ] Pause and Resume (button and <kbd>Space</kbd>, including with focus inside the preview)
- [ ] Closing the tab stops Paper reads (check `bridge.log`)
- [ ] Killing the helper shows "The Paper Mirror helper stopped"
- [ ] Chrome's local network prompt, Firefox, and Safari via `localhost:47831`

**Phone**
- [ ] QR → frame on iPhone Safari and Android Chrome, on Wi-Fi and on mobile data
- [ ] Closing the computer tab → "stopped sharing" within about a minute
- [ ] **New link** turns off the old link

**Install**
- [ ] macOS login item: notice shown, survives a restart, uninstall removes everything
- [ ] Redeploy → installed helper updates (kickstart on Mac, or wait for the check)
- [ ] Windows: scheduled task created as a standard user, survives a restart, uninstall removes everything

## Endpoint reference

### Helper (`127.0.0.1:47831`)

| Method & path | Response |
|---|---|
| `GET /status` | `{ app, version, allowed }` (`allowed` refers to the calling origin). Without an Origin header it also returns `sites` and `viewers`. |
| `GET /events` | `text/event-stream` with events `state` `{ state, paused, interval }`, `frame` `{ etag, html }`, and `ping` every 15 s. `state` is one of `waiting`, `select`, `rendering`, `ready`, `open-paper`, `unavailable`. |
| `POST /control/pause`, `POST /control/resume` | `{ state, paused, interval }` |
| `GET /`, `/app.js`, `/style.css` | The local mirror page |

### Relay (`/api/relay` on your site)

| Request | Response |
|---|---|
| `GET` with `X-Mirror-Id: <id>` and optional `If-None-Match` | `200 { etag, data }` (`data` is base64 gzip HTML), `304` unchanged, `404` nothing yet or stale, `410` stopped, `503` no store configured |
| `POST` `{ id, key, etag, data }` | Store a frame |
| `POST` `{ id, key, touch: true }` | Check in. Returns `{ resend: true }` if the frame should be sent again. |
| `POST` `{ id, key, stop: true }` | Mark as stopped and delete the frame |

POST bodies are sent as `text/plain` so the Safari page at `localhost:47831` can post without a CORS preflight.

### Helper exit codes

| Code | Meaning |
|---|---|
| `0` | Normal stop. Launchers don't restart. |
| `1` | Error (bad arguments, port used by another app). Launchers retry after 30 s. |
| `75` | A newer `bridge.mjs` is available. The launcher downloads it and restarts right away. |
