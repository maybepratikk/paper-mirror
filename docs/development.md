# Development

How to work on Paper Mirror itself: run it locally, test it, and find your way around the code.

## Requirements

- Node.js 22.12 or newer (22 or 24 LTS), because the tests need it. The helper itself runs on Node.js 20 or newer.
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

Open http://localhost:3000, select a frame in Paper, and you're testing the full flow.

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
| `PAPER_MIRROR_IDLE_PAUSE_MS` | Pause after this long without activity instead of 5 minutes (for testing) |
| `PAPER_MIRROR_UPDATE_CHECK_MS` | Check for helper updates this often instead of every 2 minutes (and 30 seconds after start) |
| `PAPER_MIRROR_UPDATE_OFFER_MS` | Show the download icon this long after an update is found instead of an hour (for testing) |
| `PAPER_MIRROR_PAPER_CLI` | Use this `paper` command instead of the one Paper Desktop installs |
| `PAPER_MIRROR_MEMORY_STORE=1` | Use the in-memory relay store (set automatically by `npm run dev`) |
| `PAPER_MIRROR_PHONE_PREVIEW=1` | Turn the phone relay on. Without it `/api/relay` answers 404, because phone preview is off in the page for now. |

> Installing at login only works from an https site, because the login item downloads and runs `bridge.mjs` from that site at every start. To test the install flow, use a Vercel preview deployment, then remove it with `sh ~/.paper-mirror/uninstall.sh` (or your `PAPER_MIRROR_HOME`).

### Running the helper from source

```bash
npm run build                                      # the local Safari page is served from web/dist
node bridge/cli.mjs --site http://localhost:3000
```

## Repository layout

```
api/                    Vercel functions
  relay.js              phone relay (off unless PAPER_MIRROR_PHONE_PREVIEW=1, see PHONE_PREVIEW in web/src/app.js)
  start.js              serves /start, /start.ps1, /install, /install.ps1
  _lib/scripts.js       the Mac and Windows script templates
  _lib/store.js         Upstash REST client and the in-memory store
bridge/                 the helper (bundled into web/dist/bridge.mjs)
  cli.mjs               command line: run (with --site, or on its own from npm), install, uninstall, doctor, mcp, --background
  service.mjs           local HTTP server, origin checks, event stream, and the comments, Autopilot and agents routes
  watcher.mjs           decides when to read Paper (Saver and Live modes), only while a viewer is connected
  paper.mjs             Paper MCP client (the paper mcp relay, or HTTP), free vs counted calls
  store.mjs             call counter, settings and comments in ~/.paper-mirror (never a frame)
  comments.mjs          comments for the agent: checking, sending, waiting, resolving
  mcp.mjs               pmirror mcp: the MCP server agents start, over stdio, written without an SDK
  agents.mjs            which agents are connected and installed; connecting and disconnecting one
  autopilot.mjs         runs Claude Code in the background when comments are sent
  doctor.mjs            npx pmirror doctor: checks everything and says what to fix
  render.mjs            JSX → sanitized static HTML, how frames adapt, and the preview's own script
  fonts.mjs             installed fonts: reads font folders, picks faces, serves them to the preview
  update.mjs            downloads a new helper from the site or npm, with progress
  install.mjs           LaunchAgent / scheduled task / Startup shortcut, launchers, uninstallers
  commands.mjs          command strings shared with the web page
  assets.mjs            the local (Safari) page, embedded at build time
web/                    the site's pages
  index.html            mirror page and setup page
  phone.html            phone page (not linked while phone preview is off)
  style.css
  src/app.js            mirror page logic: find helper, stream, toolbar, comments, agents (phone sharing behind PHONE_PREVIEW)
  src/toolbar.js        draggable toolbar
  src/popover.js        menus and tips, placed and animated with UI SDK
  src/morph.js          the liquid morph between a comment's box and its pin
  src/frame-runtime.js  inlines the shader runtime into the sandboxed preview
  src/shader-props.js   turns shader settings into props, including images for image shaders
  src/shader-runtime.js Paper's shader package, bundled on its own as /shader-runtime.js
  src/phone.js          phone page logic: poll the relay
  src/relay-codec.js    gzip/base64 and random ids
npm/README.md           README of the npm package
scripts/
  build.mjs             builds web/dist (esbuild), injects CSP, bundles bridge.mjs, writes the npm package
  dev.mjs               local Vercel stand-in
tests/                  Vitest tests
.github/workflows/      ci.yml (tests and build), publish.yml (npm releases)
CHANGELOG.md            what each version changes; the first line of a release shows in the update tip
vercel.json             build settings, rewrites, headers
```

## How the build works

`npm run build` (also what Vercel runs):

1. Bundles `web/src/app.js` and `web/src/phone.js` for the browser, and `web/src/shader-runtime.js` (Paper's shader package) on its own.
2. Copies the CSS and the Inter font.
3. Writes `index.html` and `phone.html` with a `Content-Security-Policy` meta tag. The policy includes the hashes of the scripts rendered frames are allowed to run.
4. Bundles `bridge/cli.mjs` and its dependencies (Babel parser, React's server renderer) into one file, `web/dist/bridge.mjs`, with the local page embedded. The first line must stay `#!/usr/bin/env node`: the launchers check for it before replacing the helper.
5. Writes `THIRD-PARTY-NOTICES.txt` with the licence of every npm package in those bundles, and appends the same text to `bridge.mjs` as a comment. The build fails if a bundled package has no licence file.
6. Writes the npm package to `web/dist/npm/`: `bridge.mjs`, a `package.json` with no dependencies and the version from the root `package.json`, the release's first changelog line (`whatsNew`), `npm/README.md`, the licence and the notices.

## Publishing to npm

Releases publish themselves from GitHub Actions (`.github/workflows/publish.yml`), with [provenance](https://docs.npmjs.com/generating-provenance-statements):

1. Raise `"version"` in the root `package.json` (npm never accepts the same version twice) and `package-lock.json`.
2. Add an entry at the top of `CHANGELOG.md`: `## 0.6.4 · 1 December 2026`, then bullets. Keep the **first** bullet short (under about 100 characters): its first sentence is the "What's new" line in installed helpers' update tip, and a longer one is cut off. A test fails if the current version has no entry.
3. Push to `main`. The workflow runs the tests, builds, and publishes `web/dist/npm` if npm doesn't have that version yet. `npm view pmirror version` shows when it's live.

npm trusts the workflow directly (trusted publishing), so no token is stored. Set it up once on npmjs.com: **pmirror → Settings → Trusted Publisher → GitHub Actions**, repository `maybepratikk/paper-mirror`, workflow `publish.yml`.

To publish by hand instead: `npm run build`, then `npm publish web/dist/npm` (check first with `--dry-run`: 5 files).

Installed npm helpers pick up the new version within about 2 minutes, or as soon as a mirror tab is opened or reloaded. To update yours at once: `launchctl kickstart -k gui/$(id -u)/app.papermirror.helper`.

### The old package name

The package was first published as `paper-mirror` and renamed to `pmirror` to avoid confusion with `@adrianmg/paper-mirror`, which also installs a `paper-mirror` command. Helpers installed under the old name run `npm pack paper-mirror@latest` at each start. From 0.4.0, the helper rewrites that to `pmirror@latest` (`renameNpmLauncher` in `bridge/cli.mjs`). To reach those helpers, publish one last release under the old name, then deprecate it:

1. `npm publish web/dist/npm-paper-mirror` (the build writes it with the same version and code).
2. `npm deprecate paper-mirror "Renamed to pmirror: npx pmirror"`.

After that, publish only `web/dist/npm`. Test with `npx pmirror@latest`.

## Tests

```bash
npm test          # once
npm run test:watch
```

| File | Covers |
|---|---|
| `tests/frame-render.test.ts` | JSX sanitizing, tokens, layout modes, responsive shell |
| `tests/frame-fit.test.ts` | Which frames adapt to the window, and what the ⓘ flags |
| `tests/shaders-fallback.test.ts` | Shaders in the preview, image shaders, the screenshot fallback, Paper-only image hosts |
| `tests/fonts.test.ts` | Web fonts from Bunny and the frame's font policy |
| `tests/local-fonts.test.ts` | Reading installed fonts, picking faces, and the font route |
| `tests/watcher.test.ts` | Counted calls per action in Saver and Live, pausing after 5 idle minutes and resuming, edit settling, hidden tabs, the weekly limit, which frame stays selected |
| `tests/paper-stdio.test.ts` | Talking to Paper through the `paper mcp` relay, and noticing Paper closing |
| `tests/bridge.test.ts` | Origin, `Sec-Fetch-Site` and Host checks, the page opening from links, CORS, private-network preflight, event stream, reads stop when the tab closes |
| `tests/store.test.ts` | The helper's data folder never keeps a design |
| `tests/comments.test.ts` | Comments from draft to resolved, their routes and origin checks, the MCP server, Autopilot runs, finding and connecting agents |
| `tests/doctor.test.ts` | What `npx pmirror doctor` says about each problem |
| `tests/changelog.test.ts` | The current version has a changelog entry, and the update tip's line comes from it |
| `tests/update.test.ts` | Downloading a new helper: progress, refusing anything that isn't one, npm integrity hashes |
| `tests/relay.test.ts` | Store/fetch/304/410, ownership, size limits, the 45-second "stopped" rule, CORS |
| `tests/start-scripts.test.ts` | Site injection and host validation, `sh -n` syntax checks, install mode |
| `tests/install.test.ts` | LaunchAgent files (`plutil -lint`), quoting, Windows scripts, fake `launchctl` |

The tests never talk to real Paper, never register login items, and never touch real Redis.

## Manual test checklist

Run this before a release, on real Paper frames, and check the published version again afterwards. Note which of these you could check.

**Desktop**
- [ ] The setup page appears when the helper isn't running, and connects on its own after starting it
- [ ] "Just this time" and "Install once" on Mac
- [ ] "Just this time" and "Install once" on Windows, including the Startup-folder fallback
- [ ] The preview follows edits. Selecting a layer inside the frame keeps it. A different frame switches.
- [ ] The arrows and <kbd>F</kbd> on frames of different kinds (an app with a sidebar or icon rail, a page, a frame with a chart), narrower and wider than the design
- [ ] Comments: place, edit, delete, send; the pins follow the layout and disappear when resolved
- [ ] Autopilot, and each agent you can: connect, wait, send, resolve, disconnect
- [ ] Pause and Resume (button and <kbd>Space</kbd>, including with focus inside the preview)
- [ ] Closing the tab stops Paper reads (check `bridge.log`)
- [ ] Killing the helper shows "The Paper Mirror helper stopped"
- [ ] Chrome's local network prompt, Firefox, and Safari via `localhost:47831`

**Install**
- [ ] npm: `npx pmirror` opens localhost, `install` survives closing the terminal and a restart, `uninstall` removes everything
- [ ] macOS login item: notice shown, survives a restart, uninstall removes everything
- [ ] Redeploy → installed helper updates (kickstart on Mac, or wait for the check)
- [ ] Windows: scheduled task created as a standard user, survives a restart, uninstall removes everything

## Endpoint reference

### Helper (`127.0.0.1:47831`)

| Method & path | Response |
|---|---|
| `GET /status` | `{ app, version, allowed }` (`allowed` refers to the calling origin). Without an Origin header it also returns `sites` and `viewers`. |
| `GET /events?c=ID&visible=1` | `text/event-stream` with events `state` `{ state, paused, autoPaused, follows, mode, notice, frames, target, updatedAt, usage, update, autopilot, agents }`, `frame` `{ etag, html }`, `comments` `{ fileId, comments }`, `autopilot`, `agents`, and `ping` every 15 s. `state` is one of `waiting`, `select`, `rendering`, `ready`, `unavailable`, `limit`, `other-file`. |
| `POST /control/pause`, `resume`, `refresh` | The `state` object |
| `POST /control/activity` | A click or key press on the mirror; keeps it from pausing (sent at most every 15 s) |
| `POST /control/update` | Restarts an installed helper into the new version the toolbar offers (404 unless one is offered and a launcher can restart it) |
| `POST /control/mode?m=saver\|live`, `POST /control/frame?id=NODE`, `POST /control/view?c=ID&visible=1&returned=1` | The `state` object |
| `GET /comments?file=ID`, `PUT` `{ comment }`, `DELETE …&id=ID` | `{ comments }`: the file's list. One comment at a time, so tabs never overwrite each other. |
| `POST /comments/send?file=ID` | Sends the file's drafts: `{ comments, sent }` |
| `GET /autopilot`, `POST` `{ enabled }` | `{ enabled, available, running, step, error }` |
| `GET /agents`, `POST /agents/connect` or `/agents/disconnect` `{ key }` | `{ agents, others, waiting }`. `key` is `claude`, `codex` or `cursor`. |
| `POST /agent/hello`, `GET /agent/wait`, `/agent/next-send`, `/agent/comments`, `POST /agent/resolve` `{ ids }` | For `pmirror mcp`. The two waits are long polls (`timeout` in seconds, `agent` the session). `wait` picks the comments up; `next-send` only says there are some. |
| `GET /fonts/<key>/<id>` | An installed font a preview uses (see [Fonts](#fonts)) |
| `GET /` and the page's files | The local mirror page. Public, so it opens from links too. |

### Shaders and screenshot fallback

- **Shaders.** Paper exports shader layers as components from `@paper-design/shaders-react` (Apache-2.0, pinned to the version Paper uses). The renderer turns each into a `div[data-mirror-shader]` with its props as JSON and adds `<script src="/shader-runtime.js" data-mirror-runtime>`. The page (`web/src/frame-runtime.js`) fetches the runtime once and inlines it, because Chrome won't let the sandboxed, origin-less preview frame load scripts from `localhost`. The frame CSP and both page CSPs allow the runtime by its SHA-256 hash. The page also adds the hash of the runtime it inlines to the frame's CSP, so shaders keep working while an installed helper is still on an older deploy. Until it starts, or without WebGL, each shader shows its base colour. With reduced motion, shaders show their still frame.
- **Image shaders** (Liquid Metal, Gem Smoke, Heatmap, Image Dithering, Paper Texture, Fluted Glass, Water, Halftone, Lens Distortion) need two things in the preview. Their images load with CORS: Paper's shader code decides that by comparing with `location.origin`, which is `"null"` in the sandboxed frame, so `web/src/shader-props.js` passes it an `<img crossorigin="anonymous">` instead of the URL. And `img-src` allows `blob:`, because Liquid Metal, Gem Smoke and Heatmap prepare their image into a blob URL first.
- **After changing the helper**, restart an installed one so it downloads the new `bridge.mjs` (`launchctl kickstart -k gui/$(id -u)/app.papermirror.helper` on a Mac). Otherwise it keeps running the old build for up to 2 minutes, and longer while a preview tab stays open and in front.
- **Layers the preview can't draw** (anything that isn't HTML, allowed SVG or a known shader) are replaced by Paper's own screenshot of that layer (`get_screenshot`, 1 counted call each, at most 4 per frame). Screenshots are reused until that layer's JSX changes.
- **Frames that can't be rebuilt at all** are shown as one screenshot of the whole frame.

### Fonts

The renderer collects each font family, weight and italic the frame uses (including fonts set through design tokens). Paper itself uses fonts installed on the user's machine and Google Fonts, so the preview does the same:

- **Installed fonts** (`bridge/fonts.mjs`): the helper reads the font folders (macOS: `~/Library/Fonts`, `/Library/Fonts`, `/System/Library/Fonts`; Windows: `%WINDIR%\Fonts` and the per-user folder), taking each `.ttf`/`.otf` file's family, weight, width, style and variable weight range from its `name`, `OS/2` and `fvar` tables. For each weight a frame uses it picks the closest face (normal width first) and adds an `@font-face` rule. The files are served at `/fonts/<key>/<id>`: the key is random at every start and the id is only issued for faces a preview uses, so other websites can't probe installed fonts. The route allows the preview frame's `null` origin and your site, and nothing else.
- **Everything else** comes from [Bunny Fonts](https://fonts.bunny.net), the Google Fonts catalogue served without logging visitors, in one stylesheet. Bunny only has weights in hundreds, so 450 asks for 400 and 500.

**Fallback:** every design font that isn't a system font gets `"Inter"` inserted right after it in its stack, and Inter is loaded (installed copy first, else Bunny) at the weights of design fonts that aren't installed. A font that's neither installed nor on Bunny then shows in Inter, not the browser's default serif. Family names may use any letters (like Söhne); only plain-letter names are requested from Bunny.

System and generic fonts aren't loaded. The frame CSP allows exactly the font sources it uses; both page CSPs allow `fonts.bunny.net` and the helper for fonts. It costs no Paper calls.

### Paper's agent indicators

Every counted read makes Paper mark the nodes as being worked on by an agent (an outline and name tag, also shown to collaborators) and play a short reveal shimmer. The helper calls the free `finish_working_on_nodes` after each counted read to clear the marker right away. The shimmer itself can only be turned off in Paper, with **Reduce agent animations** (next to Layout guides and Multiplayer cursors in Paper's menus).

### Paper's weekly allowance

Paper counts MCP tool calls per week (100 on the free plan, 1M on Pro). `get_basic_info`, `get_guide` and `finish_working_on_nodes` are not counted, so the helper polls `get_basic_info` to notice edits and spends counted calls (`get_selection`, `get_jsx`) only when needed:

| Action | Counted calls |
|---|---|
| Open a tab | 2 (the selection, then the frame) |
| Pick a frame from the toolbar's frame menu (several frames selected) | 0 if shown before and the page hasn't changed, else 1 |
| An edit that changes size, children or tokens (Saver) | 1, after it settles |
| Come back to the tab, press R, or resume | 1 or 2: the selection, then the frame (free if it's another frame already shown and the page hasn't changed) |
| Live mode | selection every 1 s and the frame every 2–30 s while visible; both modes pause after 5 minutes without activity (`IDLE_PAUSE` in `watcher.mjs`) |

### Relay (`/api/relay` on your site, unused while phone preview is off)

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
| `75` | The helper has downloaded a newer `bridge.mjs` and put it in place. The launcher restarts right away (and refreshes it again, as on every start). |

---

[README](../README.md) · [Getting started](getting-started.md) · [How it works](how-it-works.md) · [Troubleshooting](troubleshooting.md) · [Security](security.md) · [Privacy](privacy.md) · **Development**
