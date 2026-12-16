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
| `PAPER_MIRROR_PAPER_CLI` | Use this `paper` command instead of the one Paper Desktop installs. A `.js`, `.mjs` or `.cjs` file is run with Node.js (the tests' stand-ins do this, so they run on Windows too) |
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
  paper-tools.mjs       every request the mirror makes to Paper, and noticing that Paper changed
  frame-code.mjs        the frame's JSX, to put one edited layer into it (Live)
  store.mjs             call counter, settings and comments in ~/.paper-mirror (never a frame)
  comments.mjs          comments for the agent: checking, sending, waiting, resolving
  mcp.mjs               pmirror mcp: the MCP server agents start, over stdio, written without an SDK
  agents.mjs            which agents are connected and installed; connecting and disconnecting one
  toml.mjs              enough of TOML to find Paper Mirror in Codex's config.toml however it's written, and change only that
  autopilot.mjs         runs the connected agent in the background when comments are sent (Autopilot)
  runners.mjs           how each agent runs in the background: its command line, how it's locked down, reading its output, signed in or not
  agent-cli.mjs         finding each agent's command, asking it short questions, running its sign-in in the background (or in a Terminal window, for Gemini CLI)
  doctor.mjs            npx pmirror doctor: checks everything and says what to fix
  render.mjs            JSX → sanitized static HTML, how frames adapt, and the preview's own script
  frame-narrow.mjs      the part of that script that fits a frame into a window narrower than its design
  frame-update.mjs      the part of that script that puts an edit into the preview on screen
  frame-detect.mjs      which layers are text fields and buttons, so they work in any frame; open the preview with `?detect=only` to see only what it finds, without a prototype's own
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
  src/fit-memory.js     which frames are shown at their design width (F), kept in the browser
  src/preview-width.js  responsive mode: the preview at a width of its own (Screen width menu, or `?width=375` in the address), kept for the tab
  src/width-handles.js  the handles on both edges of a narrowed preview: drag to any width, snapping to the menu's, double-click to fill the window
  src/morph.js          the liquid morph between a comment's box and its pin
  src/send-stage.js     what the Send button says: send, waiting for an agent, or iterating
  src/undo-pick.js      which change ⌘Z undoes: the newest done one you haven't read yet
  src/box-room.js       how tall a comment's words may grow so its box stays on screen, on its point
  src/tab-title.js      the tab's title: the frame on screen, like "Overview · Paper Mirror"
  src/helper-seen.js    whether this browser reached a helper before: then setup leads with the line that starts it again
  src/frame-runtime.js  downloads the shader runtime once and gives it to each sandboxed preview
  src/shader-props.js   turns shader settings into props, including images for image shaders
  src/shader-runtime.js Paper's shader package, bundled on its own as /shader-runtime/<hash>.js
  src/phone.js          phone page logic: poll the relay
  src/relay-codec.js    gzip/base64 and random ids
npm/README.md           README of the npm package
scripts/
  build.mjs             builds web/dist (esbuild), injects CSP, bundles bridge.mjs, writes the npm package
  dev.mjs               local Vercel stand-in
  check-paper.mjs       npm run check:paper: every request the mirror makes, against the real Paper
  check-render.mjs      npm run check:render: the mirror's drawing of your frames against Paper's screenshots
  render-diff.mjs       how far two pictures of a frame differ, and whether that's drift
  chrome.mjs            a Chrome without a window, for check:render
tests/                  Vitest tests
.github/workflows/      ci.yml (tests and build, on macOS and Windows), publish.yml (npm releases)
CHANGELOG.md            what each version changes; the first line of a release shows in the update tip
vercel.json             build settings, rewrites, headers
```

## How the build works

`npm run build` (also what Vercel runs):

1. Bundles `web/src/shader-runtime.js` (Paper's shader package) on its own, with a copy at `/shader-runtime/<hash>.js`, then `web/src/app.js` and `web/src/phone.js` for the browser, which are told that address and the hash.
2. Copies the CSS and the Inter font.
3. Writes `index.html` and `phone.html` with a `Content-Security-Policy` meta tag. The policy includes the hashes of the scripts rendered frames are allowed to run.
4. Bundles `bridge/cli.mjs` and its dependencies (Babel parser, React's server renderer) into one file, `web/dist/bridge.mjs`, with the local page embedded. The first line must stay `#!/usr/bin/env node`: the launchers check for it before replacing the helper.
5. Writes `THIRD-PARTY-NOTICES.txt` with the licence of every npm package in those bundles, and appends the same text to `bridge.mjs` as a comment. The build fails if a bundled package has no licence file.
6. Writes the npm package to `web/dist/npm/`: `bridge.mjs`, a `package.json` with no dependencies and the version from the root `package.json`, the release's first changelog line (`whatsNew`), `npm/README.md`, the licence and the notices.

## Publishing to npm

Releases publish themselves from GitHub Actions (`.github/workflows/publish.yml`), with [provenance](https://docs.npmjs.com/generating-provenance-statements):

1. Raise `"version"` in the root `package.json` (npm never accepts the same version twice) and `package-lock.json`.
2. Add an entry at the top of `CHANGELOG.md`: `## 0.6.4 · 1 December 2026`, then bullets. Keep the **first** bullet short (under about 100 characters): its first sentence is the "What's new" line in installed helpers' update tip, and a longer one is cut off. A test fails if the current version has no entry.
3. Put the same changes in "What's new" in `README.md`, in a few lines.
4. Push to `main`. The workflow runs the tests, builds, and publishes `web/dist/npm` if npm doesn't have that version yet. `npm view pmirror version` shows when it's live.

npm trusts the workflow directly (trusted publishing), so no token is stored. Set it up once on npmjs.com: **pmirror → Settings → Trusted Publisher → GitHub Actions**, repository `maybepratikk/paper-mirror`, workflow `publish.yml`.

To publish by hand instead: `npm run build`, then `npm publish web/dist/npm` (check first with `--dry-run`: 5 files).

Installed npm helpers pick up the new version within about 2 minutes, or as soon as a mirror tab is opened or reloaded. To update yours at once: `launchctl kickstart -k gui/$(id -u)/app.papermirror.helper`. For up to 5 minutes after a release, npm can still give out the version before it. Helpers keep the newest one they have.

**To take back a bad release, publish a new version** with the old code. Pointing npm's `latest` to the old version doesn't reach helpers that already have the bad one, because they never go back to an older version.

### The old package name

The package was first published as `paper-mirror` and renamed to `pmirror` to avoid confusion with `@adrianmg/paper-mirror`, which also installs a `paper-mirror` command. Helpers installed under the old name run `npm pack paper-mirror@latest` at each start. From 0.4.0, the helper rewrites that to `pmirror@latest` when it starts, like everything else that's out of date in an installed launcher (`refreshNpmLauncher` in `bridge/install.mjs`). To reach those helpers, publish one last release under the old name, then deprecate it:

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
| `tests/frame-render.test.ts` | JSX sanitizing, tokens, layout modes, responsive shell; the hosts of the pictures it leaves out (not Paper's own or inline ones) |
| `tests/frame-fit.test.ts` | Which frames adapt to the window, and what the ⓘ flags |
| `tests/frame-narrow.test.ts` | Windows narrower than the design, in a real Chrome: no broken words, no text over other text, no scrolling sideways, apps opening with their main panel, fixed widths adapting, frames placed by hand drawn as wide as the window, nothing changed at the design width, the same after an edit as when opened; Shift-clicking more layers for a comment without taking focus, and their outlines; pins of deleted layers staying where they were clicked; how the frame looked where a comment was made; scrolling back at once to make room for a comment box; prototype links only out of comment mode, and their flash when a click misses; typing in fields; sheets, modals and menus over a screen; hover and press, the eye, a blinking caret, spinners, Enter and Tab in a prototype |
| `tests/frame-tall.test.ts` | Windows taller than the design, in a real Chrome: panels down to the bottom, the middle in the middle, footers at the bottom, what's placed by hand, and what stays as it is |
| `tests/vectors.test.ts` | Arrowheads, filters and other vector parts, what's left out of them, elements that only add meaning |
| `tests/frame-detect.test.ts` | Which layers are text fields and buttons, in a real Chrome: never a tag, chip, tab, toast, tooltip, chat bubble, read-only box, an app's top bar or a bar that says what was searched for, an info box, location pill or link to copy with grey words in it, a dashed "Add card" row or a card under its column's title, nor a control drawn switched off or under a dimmed layer behind a modal, named a button or not. A button with just an icon counts where one is (a back arrow, a toolbar, after a field, beside a button, floating by the side), never a quick action's circle over its words, a tinted or grey tile, a pin on a map or an avatar. A field with words before what's typed ("$", "@", "https://", "+44") counts, and typing goes after them; a terminal's "$" line, a balance in big numbers or a price on a button doesn't. A box to write a few lines in counts under a label or with grey words that ask, takes Enter as a new line and wraps what's typed inside it; a quote, a tinted note, a card with a shadow, a place to drop files or a command doesn't. A label above a box needs one more sign that it's typed in: a value shown under its label in view mode (a time, an empty state, a region, a date, an address, in other languages too: "vor 3 Stunden", "暂无数据", "Jamais", "—") stays as drawn, and a tag's icon in a code field isn't a search's. Typed-looking words in a box (dark words, or grey ones that could be a saved value) count only in a box a Save, Continue or Send button sends, never for a box nearby that asks for something. Never on a page with an Edit button or one that says it's done ("Order confirmed", a "Paid" tag by its title), nor a box shaded darker than what's around it, nor a value with its own action inside or after it ("Change", "Update", "Switch", a plain or outlined "→", a pencil or copy button, "Remove", a meter, a copy button beside it), a lock after its value or "Can't be changed" under it, "Change URL" right under it, with "Change" or "Edit" at the far end of its row or of the heading above it ("Contact … Edit") or right after the words of its part's heading ("Address  Change"), a saved secret, hidden in full or in part ("sk_live_••••9c71"), with "Share password", "Copy" or "Forget this network" under it or a reveal eye and a copy button inside it, with a tag inside it ("Verified"), or among boxes that mostly have one (a checkout's review step), unless its own Save is right under it (the one row open for editing). Grey words alone don't count under a label that says when ("Created", "Last edited") or on a line of boxes that show values ("TBD" by "∅"). A box Paper names "Input" or "Field" still shows a value on such a page, with its own action, or shaded unlike the form's other boxes. A filled box with no border, lighter or darker than its card where the form's bordered boxes are the other way, shows a value; so do numbers under grey captions in a card of their own with no button ("Sessions 128"), which a Save elsewhere doesn't send. A value's own action or tag ("Production" and a menu after masked dots) beats every other sign, so a list of saved secrets isn't a form of passwords. A solid "→" right after a box sends it, so the box counts and so does the arrow. A button from 32 px that says what it does counts beside a button even when only outlined ("重置" by "查询"); alone it looks like a chip. Lower than 32 px, a solid one counts only beside a button: its words alone don't ("New post" by a FAB). A countdown ("Skip ad in 5") isn't one yet. Buttons side by side that each say what they do and end with a solid one ("Filter", "Share", "New task") are a toolbar's, not a set of chips; tabs drawn as buttons with the chosen one solid aren't. A raised label right over, under or beside an icon button ("Mute microphone") is its tooltip, never a button; so is a label in a colour of its own placed by hand by an icon, an avatar, or over or under a worded button, disabled or not, centred or clamped to an edge ("Upgrade to export" under Export). Solid pills down a column, each a colour of its own and as wide as its words, most saying how it went ("Deploy failed", "Build passing"), are a status, not buttons; an icon button much fainter than its twins is switched off. A rounded solid button wider than 720 px inside the page's margins counts only when Paper names it a button (a desktop form's full-width "Pay"; a "Complete" upload bar isn't one). Round solid icon buttons side by side count only with a worded button on their line (a call's bar by "Stop recording"); alone they're logos or steps done. A paperclip's loop in a chat box isn't a menu's ⌄, and a toolbar's divider between two groups of icons isn't a caret. Never a magnifier box in a row of stats. Scored on our own frames (`detect-frames.ts`) and on sets written by someone who hadn't seen the rules (`detect-blind-*.ts`), with and without Paper's layer names. `DETECT_SETS=own,blind-1` runs only those; `DETECT_REPORT=<file>` writes what was found and missed |
| `tests/frame-update.test.ts` | An edit changes only the layers that are different, waits for fonts but not long, and every preview has the same rules |
| `tests/shaders-fallback.test.ts` | Shaders in the preview, image shaders, the screenshot fallback, Paper-only image hosts |
| `tests/shader-cache.test.ts` | In a real Chrome, as it is by default: the page downloads the shaders' script once, previews never do, and it's kept when the page opens again. While the download fails or is stuck, edits and switches show at once (skipped without Chrome) |
| `tests/fonts.test.ts` | Web fonts from Bunny and the frame's font policy |
| `tests/local-fonts.test.ts` | Reading installed fonts, picking faces, and the font route |
| `tests/watcher.test.ts` | Counted calls per action in Saver and Live, pausing after 5 idle minutes, every way of coming back to it and what that costs, edit settling, reading nothing while you can't see the mirror, the weekly limit, which frame stays selected, when the robot and dots in Paper stay and go, layer names for comments |
| `tests/live.test.ts` | Live, and Saver on Paper Pro: how soon edits show for a selected layer, a selected frame and everything else, and how many calls that takes |
| `tests/frame-code.test.ts` | Putting one layer into a frame gives exactly what reading the whole frame gives |
| `tests/paper-stdio.test.ts` | Talking to Paper through the `paper mcp` relay, and noticing Paper closing |
| `tests/paper-tools.test.ts` | Every request fits what Paper accepts, noticing that Paper changed, asking for pictures sparingly, reading layer names from Paper's outline |
| `tests/bridge.test.ts` | Origin, `Sec-Fetch-Site` and Host checks, the page opening from links, CORS, private-network preflight, event stream, reads stop when the tab closes |
| `tests/store.test.ts` | The helper's data folder never keeps a design |
| `tests/store-busy.test.ts` | Saving a file another program has open (as on Windows): only the first try of a file waits, nothing is lost when the helper stops or restarts (also what Autopilot gives back as it stops), a save cut short loses only its own change, a helper waiting for the port leaves the folder alone, the start drops old or broken waiting files and says so (not by a file stamped ahead of the clock), keeps one it can't read yet and reads it again, deleting the last comments empties the file before what waits beside it goes, the stop says when a change was only in memory, the last save comes before the port is free, and a prototype request stays until its links are saved |
| `tests/helper-start.test.ts` | The helper as it runs: one started while another runs (at login, or a second terminal) leaves the data folder alone, and closing the terminal window stops it as Ctrl+C does, with its last save |
| `tests/comments.test.ts` | Comments from draft to resolved, their routes and origin checks, open tabs hearing when an agent picks them up, Cancel, done comments with the agent's note, undo, comments about several layers, how the mirror showed the frame, prototype requests and their links, Settings, the MCP server, Autopilot runs, finding and connecting agents |
| `tests/send-stage.test.ts` | What the Send button says before and after an agent picks the comments up |
| `tests/undo-pick.test.ts` | Which change ⌘Z undoes |
| `tests/box-room.test.ts` | How tall a comment's words may grow near the window's edges |
| `tests/docs-and-names.test.ts` | The docs no longer say prototypes or the fields and buttons need something in the address, and every toolbar button has a name |
| `tests/doctor.test.ts` | What `npx pmirror doctor` says about each problem |
| `tests/agents-background.test.ts` | Each agent's background run: its exact command line and lockdown, finding Codex, sign-in in the background, a model the account can't use, one agent at a time, a waiting agent first, a failed run handing the comments back, Connect, Disconnect and Sign in, and the dev build's pmirror mcp |
| `tests/agents-menu.test.ts` | The Agents menu's rows: Connect, on in the background, signed out, signing in, waiting |
| `tests/prototype-progress.test.ts` | Make a prototype in the real page in Chrome, against a helper of its own: the frame menu's button says how it's going, exactly as wide as its words (with a short and a long frame name), never cut, no width change on hover, Cancel, no Send button, and the frame's name again at exactly its width |
| `tests/codex-config.test.ts` | Connect and Disconnect in Codex's config.toml, whichever way Paper Mirror's server is written there (a table, keys with dots, an inline table), change only that server, and leave a file that isn't TOML alone |
| `tests/changelog.test.ts` | The current version has a changelog entry, and the update tip's line comes from it |
| `tests/update.test.ts` | Downloading a new helper: progress, refusing anything that isn't one, npm integrity hashes, and which version counts as newer. A helper that can't put its update in place says so, keeps running and goes on checking |
| `tests/relay.test.ts` | Store/fetch/304/410, ownership, size limits, the 45-second "stopped" rule, CORS |
| `tests/start-scripts.test.ts` | Site injection and host validation, `sh -n` syntax checks, install mode. On Windows: every PowerShell script the helper writes parses, and the start and install scripts run with `-File` against a site on the computer (install mode with its own Node.js copy), failing when the site has no helper |
| `tests/render-diff.test.ts` | What `npm run check:render` counts as drift: JPEG noise, a pixel's shift and text a fraction of a pixel over pass; a layer moved, letters of another shape, a small thing gone and a soft shadow gone fail; the 1x tolerance; each frame's own tolerance; the list of frames and the command line; folder names; what the report's folder may hold (a `.DS_Store` doesn't count, a folder called `index.html` is refused) and its list written in place of a link; the calls and notes it prints, the hosts of images left out among them; and the example having only made-up frames, and keeping the 1x allowance |
| `tests/check-render.test.ts` | `npm run check:render` against a stand-in Paper, in a real Chrome: a frame that matches passes; other letter-spacing, and Arial for Helvetica on a phone screen, fail, with both scores; a quarter of a pixel over passes; the report's folder (it refuses one it didn't make, replaces only its own, and writes in place of links, never through them); Paper's limit, `--max-calls` (also before a frame's layer pictures), another file open, Paper closed or not answering (also as a frame is let go), Chrome dying, `SIGTERM`, `SIGHUP` and `SIGQUIT` each stop it, with a report and nothing left running; Paper not answering as the only frame is let go is said; Ctrl-C ending Paper's relay first still says "Stopped."; Chrome looks up only the hosts a preview loads from; a frame it can't draw (only its `get_jsx` is spent), layers shown as Paper's pictures, an image from another host named on its frame's line and in the report, a screenshot at another scale, and a shader without the build, which stops it. Also the Chrome it drives: a request it doesn't answer fails in time, every waiting one fails when it dies, its profile goes, and it reaches no host on the internet but those it's given |
| `tests/browser.test.ts` | The Chrome the layout tests drive (`tests/browser.ts`): when it dies, what's waiting fails at once; when it stops answering, a request fails in time and `close()` ends it by force in a few seconds; when its tab crashes, what's waiting fails at once; one that quits as it starts, or never gets ready, fails the test instead of hanging. A file that doesn't close it has it closed after the file, and a worker killed outright takes it down (its profile goes with the next one opened). Profiles of Chromes that are gone are taken away, and only those. None leaves Chrome running or its profile |
| `tests/install.test.ts` | LaunchAgent files (`plutil -lint`), quoting, Windows scripts, fake `launchctl`, the Mac launcher with a stand-in for npm (on Windows, the PowerShell launcher), and bringing older launchers up to date. On GitHub's Windows machines only, installing at sign-in and uninstalling for real |

The tests never talk to real Paper, never register login items, and never touch real Redis. Their fake Paper (`tests/fake-paper.ts`) refuses what the real one refuses, from a copy of its tools in `tests/fixtures/paper-tools.json`.

Layout needs a real browser, so `tests/frame-narrow.test.ts` and `tests/frame-tall.test.ts` start Chrome without a window (`tests/browser.ts`). Nothing there waits for ever: Chrome has 30 s to start, a request or a page 120 s, and when it quits or its tab crashes everything waiting fails at once. It's driven over a pipe, with no port open, so it quits when its test worker goes, however that ends. One a test file didn't close is closed after the file (`tests/close-browsers.ts`), and the profile of one whose worker was ended is taken away the next time one is opened. They're skipped when Chrome isn't installed. Set `CHROME_PATH` if it's somewhere else.

### Checking against the real Paper

Paper Desktop updates itself, and its tools change with it. Version 0.5.19, for example, started requiring a `fileId` for pictures and for `finish_working_on_nodes`, and refused the mirror's requests without one. So before each release, select a frame in Paper and run:

```bash
npm run check:paper
```

It makes every request the mirror makes, through the same client (3 counted calls, nothing in the design changes), and fails if Paper refuses one. If it says Paper's tools differ from the tests' copy, run `npm run check:paper -- --record` and then the tests.

### Comparing the mirror with Paper's screenshots

`check:paper` makes sure Paper still answers. `check:render` makes sure the mirror still draws your frames the way Paper does: for each frame in a list, it takes Paper's own screenshot, draws the frame with the mirror in a Chrome without a window, at the same size and scale, and compares the two pictures. It fails when fonts, spacing, shadows or other effects drifted.

The first time, copy the example and put your frames in it:

```bash
cp render-check.example.json render-check.json
```

`render-check.json` is git-ignored, so the list of real frames stays on your Mac:

```json
{
  "file": "the file's id in Paper (optional)",
  "scale": 2,
  "frames": [
    "Home",
    { "frame": "Checkout with a shader", "tolerance": { "spot": 20 } },
    { "frame": "Settings", "page": "the page's id in Paper", "scale": 1 }
  ]
}
```

- `frames`: a frame's name or id, or an object with `frame` and any of `page`, `scale` and `tolerance` for that frame alone. Without a `page`, the frame is looked for on the page you're viewing in Paper.
- `file`: when it's set, the check stops at the first frame if another file is open in Paper, before any counted call. Each run prints the id of the file that's open, once it got that far.
- `scale`: 2 (the default) or 1. Both pictures are made at this scale. A frame fails, and says why, when Paper's screenshot is at the other scale or isn't the frame's size.
- `tolerance`: what a frame may drift. `changed` is the % of the frame that differs, `spot` the % of its worst 24 px square, and `size` how many px its size may be off, each a number from 0 to 100. The defaults are 1, 10 and 1, and a `spot` of 15 at 1x. A top-level one applies to every frame, at 1x too, in place of that allowance; a frame's own goes over it.

Then open that file in Paper and run:

```bash
npm run build
```

```bash
npm run check:render
```

Build first: shaders are drawn by the script in `web/dist`. Without it, the check says so before it starts, and stops at the first frame with a shader ("run npm run build first"), having spent only that frame's `get_jsx`, before any of its layer pictures. `--config <file>` reads another list, `--out <folder>` writes somewhere else, and `--max-calls <number>` caps the counted calls. It needs Google Chrome (or `CHROME_PATH`) and Node.js 22 or newer.

Before it starts, it prints how many counted calls it plans: 2 a frame, and 1 more for each layer the mirror shows as Paper's picture. With `--max-calls`, it never goes over. It stops before a frame when that frame's 2 would go over, and says after how many frames that is at most. A frame's `get_jsx` says how many layer pictures it needs: when those and its screenshot would go over, it stops there, before any of them, so only that `get_jsx` is spent.

For each frame, it prints ✓ or ✗ with both scores, why it failed, and how many layers are shown as Paper's own pictures, with their share of the frame: there, Paper is compared with itself. Paper gives 4 pictures a frame, so it also says how many more had none and are drawn as the mirror can. It names the hosts of images it leaves out (an `<img>`, a vector's `<image>` or a style's `url()` that isn't inline or Paper's own): the mirror leaves them out on screen too, so Paper's picture differs there, and the score counts it as it did before. It exits with 1 when any frame drifted or the run stopped, so it can stop a release script.

In `render-check/` (also git-ignored) it leaves `index.html`, a report to open in a browser, and a folder for each frame, with Paper's screenshot, the mirror's (`ours.png`), what differs in red over a faded copy of Paper's (`diff.png`) and the two overlaid at half strength (`overlay.png`). Its `.render-check` file lists what the check made there. Each run replaces only that, and leaves anything else in the folder alone. It won't use a file, a folder it didn't make that has something in it (a `.DS_Store` doesn't count), or one with a folder called `index.html`: it says so before asking Paper anything. A link in its folder under a name it uses is replaced, never written through. What it can't stop: another program of yours that swaps one of the frame folders for a link while the check writes into it could have pictures written where the link points.

It stops, closes Chrome and Paper's relay, and removes Chrome's profile when Paper's counted calls are used up, Paper Desktop is closed or doesn't answer a call in 15 s (when that's `finish_working_on_nodes`, after its frame), Chrome quits or crashes, `--max-calls` is reached, or on Ctrl-C (exit 130), `SIGTERM` (exit 143), closing the terminal (`SIGHUP`, exit 129) or Ctrl-\ (`SIGQUIT`, exit 131); a second one ends it at once. Those reach Paper's relay too, which can quit first: it still says "Stopped.", not that Paper stopped answering. An error nothing caught, a bug in the check itself, stops it the same way, with the error in the report (exit 1). When Paper doesn't answer as the last frame is let go, it says the mirror's marks may stay on that frame until Paper drops them. It still writes the report for the frames it compared, and the calls it used. A call Paper didn't answer is noted on its own, since Paper may have counted it.

What it can't stop: killed outright (`SIGKILL`), or with Node.js itself crashing (out of memory, say), it gets no time for a report or to tidy up. Chrome still quits with it, as it talks to Chrome over a pipe that closes then, and Paper's relay does too, but Chrome's profile (`pmirror-check-…`) stays in the temporary folder. A bug that calls `process.exit` takes Chrome and its profile away, but writes no report either.

Its Chrome is offline but for what the mirror's pages load: Bunny Fonts and Paper's image hosts (`PREVIEW_HOSTS` in `bridge/render.mjs`), and the check's own pages on `127.0.0.1`. Any other name isn't found (`--host-resolver-rules`), and Chrome's own services are turned off, so it doesn't talk to Google (sign-in, Safe Browsing, component updates) and leaves no `com.google.Chrome.*` folders in the temporary folder.

It only reads Paper, and changes nothing in it, not even which layer is selected: per page, `get_basic_info` (free); per frame, `get_jsx` and `get_screenshot` (2 counted calls), a counted picture for each layer the mirror can't draw itself (up to 4), and `finish_working_on_nodes` (free). A frame the mirror can't draw at all takes only its `get_jsx`. It prints how many counted calls it used. Nothing it makes is kept by the helper or the mirror.

How it compares: two pixels differ when their colours are further apart than JPEG noise, after both pictures are softened by a pixel, and neither has a matching pixel a pixel away, since Paper smooths edges a little differently from Chrome. Then each 12 px square with pixels that differ, unless most of it does, is tried again with the mirror's picture moved by up to a pixel, in quarter-pixel steps. When a move matches better, the square is judged at that move. So text a fraction of a pixel over passes, and letters of another shape don't. Changes too faint for all that, like a soft shadow that's gone, are looked for in brightness only, in smooth areas. `spot` is there so one small thing gone wrong, like a missing icon, still fails in a big frame.

How the defaults were chosen: frames of 390 × 640, 390 × 844 and 1440 × 2400 were drawn with the mirror in Chrome, once as they are and once changed, and compared with a JPEG of the first (Paper's screenshots are JPEGs) at quality 0.8 and 0.5. At 2x:

- JPEG noise alone scored at most 0.14% changed and a 4.8% spot.
- Arial for Helvetica scored a spot of 14 to 18%, text made black 17 to 19%, one wrong letter 22.5%, a letter added 15%, an underline gone 14.2%, opacity 0.9 11 to 12%, button corners of 24 px for 8 22%, and 0.01em more letter-spacing 18.7%. So a frame fails above 1% changed or a 10% spot.
- 0.25 px more padding passes. 0.5 px fails (a 23% spot): Chrome puts text on whole pixels, so half a pixel moves it by one.
- Some sit right on the 10% line, so they pass or fail with the frame and the JPEG: a grey a shade lighter (#555 for #333, 9.7 to 10.1%), opacity 0.9 at quality 0.5 (10.9%), and 0.005em more letter-spacing on short labels (10.4%).
- It doesn't catch a "…" gone (8.3%), or corners of 8 px for 12 on a white card on white (0.2%).
- At 1x, JPEG noise alone scored up to a 9.6% spot, so 1x allows 15%. Then a swapped font (Arial for Helvetica scored 3 to 6%), one wrong letter (9.6%), something moved by 1 px (under 1%), text a shade darker (#000 for #333, 12.3%) and a layer at 90% opacity (3.1%) all pass. It warns when a frame is at 1x. Compare at 2x when you can: it catches those.

These numbers are the mirror against itself. They still need checking against Paper's own screenshots: Paper may draw text a little differently from Chrome. Before trusting a pass, run the check on a frame you know matches, and on one you changed, and look at their scores and `diff.png`.

When a frame fails, open its `diff.png` and `overlay.png` to see what moved before changing anything. If a frame keeps failing for something that isn't drift, like a shader that doesn't hold still, give that frame a higher `spot` in the list instead of raising everyone's.

## Manual test checklist

Run this before a release, on real Paper frames, and check the published version again afterwards. Note which of these you could check.

**Paper**
- [ ] `npm run check:paper` passes with a frame selected
- [ ] `npm run check:render` passes on your frames in `render-check.json` (after `npm run build`), and nothing in its report looks off
- [ ] In Live, the robot next to your avatar in Paper stays while you work and switch frames, without blinking, and the dots are only on the frame you're on
- [ ] It goes within 2 seconds of pausing the mirror, switching to another browser tab, closing the last mirror tab or stopping the helper, and doesn't blink when you reload the tab
- [ ] The dots by the frame's name go with it, also when Paper's window was covered or on another desktop at that moment
- [ ] After it paused by itself (start the helper with `PAPER_MIRROR_IDLE_PAUSE_MS=20000`), it goes on when you go back to its tab, when you switch to its window, when you move the pointer over it, and when you rest the pointer on it with Paper in front. Moving to the play button and clicking it leaves it playing. A pause of your own stays through all of that.

**Desktop**
- [ ] The setup page appears when the helper isn't running, and connects on its own after starting it
- [ ] "Just this time" and "Install once" on Mac
- [ ] "Just this time" and "Install once" on Windows, including the Startup-folder fallback
- [ ] The preview follows edits. Selecting a layer inside the frame keeps it. A different frame switches.
- [ ] Nothing goes blank or jumps when a colour, a text, a size or a font changes, when layers come and go, or when you switch frames. Scrolling stays, also inside the frame.
- [ ] In Saver with Paper in front and the mirror beside it: change a colour, then rest the pointer on the mirror without clicking. It shows within a second (free plan), or by itself within 5 seconds (Paper Pro).
- [ ] In Live, leave a text selected for a minute, then change its colour: it shows within about 2 seconds. The same with the frame selected and its background.
- [ ] The arrows and <kbd>F</kbd> on frames of different kinds (an app with a sidebar or icon rail, a page, a frame with a chart), narrower and wider than the design, and remembered for each frame. The tip has the window's width, also while you change it.
- [ ] Drag the window from the design width down to about 350 and back: no broken words, nothing over anything else, no sideways scrolling, and the design is back exactly at the end. An app starts with its main panel, and its sidebar comes right after it. The same with an edit in Paper while it's narrow.
- [ ] Make the window taller than the design and lower again: an app's panels and sidebar reach the bottom, what's in them stays in place, and a login card stays in the middle.
- [ ] Responsive mode: **Screen width** → Phone shows the preview 390 wide and centred, the frame reflows to it, <kbd>F</kbd>'s tip says 390, and a frame at its design width fits again. Drag either handle: both edges follow, it snaps to 390, 768 and 1280 with the width at the top, and a double-click fills the window. A comment being written is kept when the width changes, and comments open on their spot. Desktop in a smaller window fills the window with no handles. A reload keeps the width, a new tab fills the window
- [ ] Comments: place, edit, delete, send; the pins follow the layout, turn green when resolved and open like any pin (green to dark glass), show the agent's note, and go once read (or at once with Show what changed off); ⌘Z (Ctrl+Z) sends the newest done one, or the open one, back to be undone, and does nothing while you type; the outline shows the layer's Paper name, ↑ and ↓ move it to the layer around it and back, and a click comments on the outlined layer; ⇧-click adds a layer to the comment you're writing (outlined while it's open, and again when you reopen it) and takes it off again
- [ ] Prototype: select screens and a smaller frame, **Make a prototype**, click through and back; type in a field, leave and come back; show the password with its eye; press Enter in a field; open a sheet, modal or menu and close it by clicking outside; while commenting, a click comments; meanwhile the frame menu's button says Waiting for agent, then Iterating, in full, with no Send button, and is the name's width again after; Cancel while it waits or works leaves no links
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
| `GET /events?c=ID&visible=1` | `text/event-stream` with events `state` `{ state, paused, autoPaused, follows, mode, notice, frames, target, updatedAt, usage, update, autopilot, agents }`, `frame` `{ etag, html }`, `comments` `{ fileId, comments }`, `links` `{ fileId, links }`, `autopilot`, `agents`, and `ping` every 15 s. `state` is one of `waiting`, `select`, `rendering`, `ready`, `unavailable`, `limit`, `other-file`. |
| `POST /control/pause`, `resume`, `refresh` | The `state` object |
| `POST /control/activity` | You're using the mirror; keeps it from pausing (sent at most every 15 s). After it paused itself, the page sends `resume` instead. |
| `POST /control/update` | Restarts an installed helper into the new version the toolbar offers (404 unless one is offered and a launcher can restart it) |
| `POST /control/mode?m=saver\|live`, `POST /control/frame?id=NODE`, `POST /control/view?c=ID&visible=1&returned=1` | The `state` object |
| `GET /comments?file=ID`, `PUT` `{ comment }`, `DELETE …&id=ID` | `{ comments }`: the file's list. One comment at a time, so tabs never overwrite each other. |
| `POST /comments/send?file=ID` | Sends the file's drafts: `{ comments, sent }` |
| `GET /settings`, `POST /settings` | The page's settings: `{ showChanges }`. Turning it off deletes done comments |
| `POST /comments/cancel?file=ID` | Takes back the file's sent comments no agent has yet, Autopilot's, and those a run of Autopilot the helper lost had. It stops Autopilot only if its Claude Code had listed some of them, or has nothing else (a new run goes on with other files'): `{ comments, cancelled }` |
| `POST /comments/undo?file=ID&id=ID` | Sends one done comment back to the agent to be undone (⌘Z): `{ comments, sent }` |
| `GET /layer-names?frame=ID` | The names of the frame's layers, for the outline while you comment: `{ frame, names }`. `names` is `null` while the mirror can't read Paper. `&again=1` asks Paper again when they're over 30 s old. |
| `GET /links?file=ID` | The file's prototype links: `{ links }`, each `{ screen, layer, to, as }` (`to` is a frame's id, or `back`; `as` is `sheet`, `modal` or `menu` for one that opens over it, and none when it takes its place), or a field, `{ screen, layer, input }` (`text` or `password`) |
| `POST /prototype?file=ID` | Asks the agent for a prototype of the frames selected in Paper, by itself, like a sent comment with `kind: 'prototype'`: `{ comments }`. 409 unless two or more frames of that file are selected. One at a time. |
| `GET /autopilot`, `POST` `{ enabled }` | `{ enabled, agent, name, available, running, step, error }`. `agent` is the one Autopilot runs (`claude`, `codex`, `gemini` or null); `enabled: true` turns it on with that one, or Claude Code. |
| `GET /agents` (`?check=1` asks each agent again whether it's signed in), `POST /agents/connect`, `/agents/disconnect` or `/agents/sign-in` `{ key }` | `{ agents, others, waiting, autopilot }`. Each agent says `installed`, `configured`, `runs` (its command is found), `signedIn` (true, false or null when unknown), `signingIn` (its sign-in is under way), `signsInInTerminal` (Gemini CLI: Sign in opens a terminal) and `background` (Autopilot runs it). `key` is `claude`, `codex`, `gemini` or `cursor`; Sign in takes only one that runs. Connect on a signed-out agent that signs in in the background (Claude Code, Codex) starts its sign-in too. |
| `POST /agent/hello`, `GET /agent/wait`, `/agent/next-send`, `/agent/comments`, `POST /agent/resolve` `{ ids, notes, reasons, agent, helper, sends }`, `POST /agent/links` `{ id, links, agent, helper, sends }` | For `pmirror mcp`. The two waits are long polls (`timeout` in seconds, `agent` the session). Autopilot's run (`agent=autopilot`) also sends `helper`, the start of the helper that ran it (`PMIRROR_HELPER_ID`, the id `GET /agent/helper` gives): a run of an earlier start gets nothing. Resolve and links change only comments that agent picked up and still has, and only the send of each it read: `sends` is `{ id: sentAt }` of what it listed, so its answer for your old words never lands on a comment you changed and sent again, whoever has it now, also after the helper restarted. Autopilot's run: those this start of the helper handed it, as the run listed them (it notes each comment's `sentAt` and `deliveredAt` then), so one the user changed and sent again during the run is the next run's. A run of an earlier start, which the helper lost in a crash, may still finish what that start handed it, if this start hasn't handed it on, it was picked up before this start began, and it's the send the run read. One the user took back, or changed and sent again, isn't the agent's any more, and stays as it is. A `pmirror mcp` from before 0.8 sends no `agent` or `sends`: it may change any picked-up comment except Autopilot's, and what it lists is picked up by no one, so only it frees that, by resolving it. Agents that were open when the helper updated to 0.8 should be restarted. `wait` picks the comments up; `next-send` only says there are some. A prototype request comes with `outlines`, `{ id: outline }` of its screens, when the helper could read them. |
| `GET /fonts/<key>/<id>` | An installed font a preview uses (see [Fonts](#fonts)) |
| `GET /shader-runtime/<hash>.js` | Paper's shader package, for the local page, which gives it to its previews. Public, like the page's files: `GET` and `HEAD`, the same answer whoever asks, no CORS. Kept by the browser for a year (`immutable`): another version has another address. |
| `GET /` and the page's files | The local mirror page. Public, so it opens from links too. |

### Shaders and screenshot fallback

- **Shaders.** Paper exports shader layers as components from `@paper-design/shaders-react` (Apache-2.0, pinned to the version Paper uses). The renderer turns each into a `div[data-mirror-shader]` with its props as JSON and adds `<script src="/shader-runtime.js" data-mirror-runtime>`. The page (`web/src/frame-runtime.js`) puts `<template data-mirror-runtime>` in its place, so a preview is about 100 KB instead of 590 KB. It downloads the script itself, once, from its own site's copy at `/shader-runtime/<hash>.js` (the helper, for its local page), checked by `integrity`. A preview with a shader asks the page for it (`mirror-need-shaders`), gets its text (`{ mirrorShaders }`) and runs it as an inline script, which the frame CSP allows by its SHA-256 hash. The preview never downloads it: it has no origin, and Chrome keeps nothing a page without one loads (its cache is split by site), so each preview would download it again. A preview loading out of sight says it's ready (`mirror-ready`) once its shaders run, or after a second without them. The page also adds the hash to the frame's CSP, so shaders keep working while an installed helper is still on an older deploy. A helper of another version has a preview script this page doesn't allow, which can't ask: its previews get the script in their page, as before 0.8. `/shader-runtime.js` is still served, without caching, for pages opened before an update. Until it starts, without WebGL, or while the page can't get the script, each shader shows its base colour. Only the edit that asks for the script waits for it, for a second at most, and only until the page says it hasn't got it yet. That second is the first ask's, and only until a try has failed: while a download is stuck or slow, a preview that asks after it is told at once that the page hasn't got it, and gets it when it comes, and once a try has failed every ask is told at once, the first of a new try too. A preview from a helper of another version is shown without it after a second (at once after a try that failed), and loaded again once it's there, if it's still the frame on screen with no edit since. The page gives up a download after 30 seconds (it stalled), then after 60 and 120 seconds following ones that failed, for a slow network. A 404, a reset or an `integrity` that doesn't match fail at once. It tries again with the next edit, at most every 5 seconds, by itself while a preview waits for it (5 seconds on, then 10, up to a minute apart), and when the network comes back (`online`), at once but no sooner than 5 seconds after the last failed try. So after a long failure, shaders can take a minute or more to appear once it's fixed, and two or three minutes after a long stall. A preview that asked is told when a try fails, a second after the first ask during the try on its way, or at once after a try has failed (`{ mirrorShaders: null }`), so it stops waiting, and gets the script whenever it comes. Its ask ends when it shows a frame without shaders (`mirror-no-shaders`) or another page takes its place, and nothing is tried for it after that. A tab still open after the helper went back to an older version shows base colours until it's reloaded. With reduced motion, shaders show their still frame.
- **Image shaders** (Liquid Metal, Gem Smoke, Heatmap, Image Dithering, Paper Texture, Fluted Glass, Water, Halftone, Lens Distortion) need two things in the preview. Their images load with CORS: Paper's shader code decides that by comparing with `location.origin`, which is `"null"` in the sandboxed frame, so `web/src/shader-props.js` passes it an `<img crossorigin="anonymous">` instead of the URL. And `img-src` allows `blob:`, because Liquid Metal, Gem Smoke and Heatmap prepare their image into a blob URL first.
- **After changing the helper**, restart an installed one so it downloads the new `bridge.mjs` (`launchctl kickstart -k gui/$(id -u)/app.papermirror.helper` on a Mac). Otherwise it keeps running the old build for up to 2 minutes, and longer while a preview tab stays open and in front.
- **Vectors** are drawn from a list of SVG elements in `render.mjs`, with everything that only draws: markers, filters, masks, patterns, text on a path. Nothing else ever goes inside an `<svg>`: an HTML element there makes the browser close the drawing at that point.
- **Layers the preview can't draw** (unknown elements, more than 12 shaders, or a shader that's newer than the package the preview ships) are replaced by Paper's own picture of that layer (`get_screenshot`, 1 counted call each, at most 4 per frame). Pictures are reused until that layer's JSX changes. The picture is cut out of the canvas at 2x: what's behind the layer, its padding, border, opacity and rotation are already in it, and its shadow isn't, so the preview only keeps the layer's place, size, corners and shadow. If Paper can't give one, the layer keeps its place and shows what's inside it, the log says why, and the helper asks again after 5 minutes, or when you press <kbd>R</kbd>.
- **Frames that can't be rebuilt at all** are shown as one screenshot of the whole frame.

### Fonts

The renderer collects each font family, weight and italic the frame uses (including fonts set through design tokens). Paper itself uses fonts installed on the user's machine and Google Fonts, so the preview does the same:

- **Installed fonts** (`bridge/fonts.mjs`): the helper reads the font folders (macOS: `~/Library/Fonts`, `/Library/Fonts`, `/System/Library/Fonts`; Windows: `%WINDIR%\Fonts` and the per-user folder), taking each `.ttf`/`.otf` file's family, weight, width, style and variable weight range from its `name`, `OS/2` and `fvar` tables. For each weight a frame uses it picks the closest face (normal width first) and adds an `@font-face` rule. The files are served at `/fonts/<key>/<id>`: the key is random at every start and the id is only issued for faces a preview uses, so other websites can't probe installed fonts. The route allows the preview frame's `null` origin and your site, and nothing else.
- **Everything else** comes from [Bunny Fonts](https://fonts.bunny.net), the Google Fonts catalogue served without logging visitors, in one stylesheet. Bunny only has weights in hundreds, so 450 asks for 400 and 500.

**Fallback:** every design font that isn't a system font gets `"Inter"` inserted right after it in its stack, and Inter is loaded (installed copy first, else Bunny) at the weights of design fonts that aren't installed. A font that's neither installed nor on Bunny then shows in Inter, not the browser's default serif. Family names may use any letters (like Söhne); only plain-letter names are requested from Bunny.

System and generic fonts aren't loaded. The frame CSP and both page CSPs allow `fonts.bunny.net` and the helper for fonts; a frame only asks for the ones it uses. The Bunny stylesheet comes after the frame, so a slow answer doesn't hold it up. It costs no Paper calls.

### Narrow windows

Paper's export has exact sizes and `overflow-wrap: anywhere`, and says nothing about what should happen with less room. CSS alone can't decide that either: whether a label may wrap depends on its row, and whether cards fit next to each other depends on what's in them. So the preview's own script (`bridge/frame-narrow.mjs`) does it, only below the frame's design width:

1. `look` measures every layer at the design width. `needs` works out the least width each can have, and the width it still looks right at.
2. `adapt` lays the frame out at the window's width, from the outside in: rows without room fold (`divide` picks the lines, `share` the widths) and panels as high as the screen pile up (`pile`, and `settle` for their heights), then headings, then heights. It returns how much wider the frame should have been.
3. If that's more than nothing, it tries again that much wider, and the result is drawn smaller to fit.

What's placed by hand in the frame itself isn't part of that layout. `render.mjs` (`keep`) gives it its place in proportion, and when `covers` sees it land on a text that it wasn't on before, the frame is laid out wider again. A frame with nothing but such layers isn't laid out at all, only drawn smaller. `canReflow` and `goesWider` in `render.mjs` decide which is which.

It runs before the frame is drawn, so nothing jumps: at first, after a resize or an edit, and when fonts have come in. On the biggest frames tried (about 340 layers) that takes 10 to 15 ms. All its changes are inline `!important` styles that it remembers and takes back (`reset`), and a comment sends a layer's HTML without them (`plain`). If anything in it fails, the preview shows the frame without it.

Whatever you change there, **at the design width nothing may change**. The tests compare every layer.

### Tall windows

This one is in the CSS. `renderTree` makes the frame at least `100vh` high (one that hugs what's in it only when it's an app layout), and `planFill` in `render.mjs` passes the extra height on, from the outside in: `down` for what's in the flow (a layer as high as its row, one that grows, or the panel that takes up most of a column where nothing grows), `placed` for what's placed by hand. Each rule keeps the design's height as the least, so **at the design height nothing may change** either. A layer that gets no rule ends it there. One that ends a little above the bottom (`endsAbove`) gets that space as a margin, marked with `data-mirror-short` so `frame-narrow.mjs` can drop it when panels pile up.

In a window that's narrower too, `frame-narrow.mjs` measures the frame at its design height and goes on from these rules.

`follows` has the layers that follow the window's width. The ⓘ looks at those only: a layer that just gets higher is still fixed in width.

### Showing edits

Every edit arrives as a whole new preview. Loading it into the iframe again would blank it for a moment, fetch its fonts again (a sandboxed frame has no cache to share) and restart its shaders and scrolling. So the page (`showFrame` in `web/src/app.js`) sends it to the preview that's on screen, and the preview's own script (`bridge/frame-update.mjs`) changes what's different:

- Layers are matched by their Paper id, anything else by its place. What a shader draws is left to the shader (`web/src/shader-runtime.js`), which takes over new settings.
- New pictures and fonts are loaded first, for at most a second. A font that the frame on screen uses too isn't waited for. A newer edit takes the place of one that's still waiting, without starting that second again.
- Only the sheets marked `data-mirror-style` and `data-mirror-fonts` are replaced. Paper's shaders add a sheet of their own, and draw at the wrong scale without it.
- With a frame's first shader, the preview asks the page for the shaders' script (`mirror-need-shaders`), and waits for it as long as for a picture (a second) before it patches in the layers, or until the page says it hasn't got it yet. Later edits don't wait for it. Without it, the shaders show their base colour until the page gives it, and they run then: the preview isn't loaded anew. A frame without shaders ends the ask (`mirror-no-shaders`), and the next shader asks again.
- The script is a string in the source, because the pages allow it by its hash: the same text has to come out of the build and the helper. `mirrorupdate` tells the rest of the preview's script (Fit, comment pins, the ⓘ) that something changed.

**A preview's CSP and scripts can't change once it's loaded,** so `render.mjs` gives every frame the same ones, whatever it uses. Keep it that way, or switching between frames loads a new preview each time. That happens only for the first frame and after a helper update: the new one loads out of sight (`loadFrame`), and takes over when it's drawn and its fonts are there, or after 1.5 seconds. It's also what the page does when the preview doesn't answer within 3 seconds, and for a helper whose script the page doesn't know (a Vercel site that's newer than the installed helper).

### Paper's agent indicators

Every counted read makes Paper mark the nodes as being worked on by an agent (dots next to the frame's name and a robot next to your avatar, also shown to collaborators) and play a 1.5-second highlight. There's no way to read without it. A mark lasts 40 seconds.

- **The robot stays while the mirror follows you.** Clearing the marks after each read (`finish_working_on_nodes`) makes it blink every second in Live, which is worse than a robot that stays.
- **It goes when the mirror stops reading.** Paper drops an agent's marks as soon as its connection ends, so the watcher ends it when you pause, when the mirror pauses by itself, 0.3 seconds after you can't see it any more, 2 seconds after the last tab closes (so a reload doesn't blink) and when the helper stops. Coming back costs little: connecting takes about 25 ms. It waits for a read that's still running: Paper marks that one even if the connection is gone, and then the robot stays for 40 seconds. The client closes the relay's input instead of killing it, so the relay can say goodbye.
- **The dots are only on the frame you're on.** When you select another one, the watcher takes them off the ones before with the free `finish_working_on_nodes` and that frame's id. That clears only the helper's own marks, never another agent's.
- **The dots are gone before it leaves.** Paper draws them on its canvas and fades them out over 400 ms, but it doesn't draw while its window is out of sight. Taking them off then leaves them on the canvas, standing still, until something redraws it, and that looks like an agent at work. Paper does draw while it's answering, so `#unmark` repeats the free `finish_working_on_nodes` until they've faded.
- **Never name a file you've left.** A call with a `fileId` opens that file in a tab if it was closed. So marks are only taken off in the file that's in front. In any other they go by themselves after 40 seconds at most.
- **The highlight** greys out what's read for a moment, and can only be turned off in Paper, with **Reduce agent animations** (next to Layout guides and Multiplayer cursors in Paper's menus). In Live, reading the selection already does it every second to what's selected (every 3 to 5 in Saver on Paper Pro). So the watcher reads what's selected right after that, when it's greyed out anyway, and everything else as little as it can.

To check this with Paper on another Space or behind other windows, keep a free request running: Paper stops painting a window you can't see, so a capture of it can show a robot that's already gone.

### Paper's weekly allowance

Paper counts MCP tool calls per week (100 on the free plan, 1M on Pro). `get_basic_info`, `get_guide` and `finish_working_on_nodes` are not counted, so the helper polls `get_basic_info` to notice edits and spends counted calls (`get_selection`, `get_jsx`) only when needed, and none of them while you can't see a mirror tab:

| Action | Counted calls |
|---|---|
| Open a tab | 2 (the selection, then the frame) |
| Pick a frame from the toolbar's frame menu (several frames selected) | 0 if shown since you came back to the mirror and no edit was seen, else 1 |
| An edit that changes size, children or tokens (Saver) | 1, after it settles |
| Come back to the tab | 2: the selection, then the frame, each only if it wasn't read in the last second (3 if the pointer was resting on the mirror already) |
| Press R, or resume | 2 (none for R within a second of coming back, which reads the same) |
| Rest the pointer on the mirror while another app is in front (`GLANCE` in `app.js`) | 1, unless the frame was read in the last second |
| An agent resolves a comment | 1, after it settles |
| Saver on Paper Pro, a layer or frame selected | about 26 a minute while visible, up to 45 while you work in Paper: the selection and what's selected every 5 or 3 s (`SAVER_FOLLOW` in `watcher.mjs`), and the whole frame after you've clicked around or edited, and every 30 s. About 6 while the mirror has focus. |
| Live, a layer selected | about 75 a minute while visible: the selection every 1 s, the layer every 2 s, and the whole frame twice a minute or less while nothing changes |
| Live, a frame selected | about 65 a minute while visible: the selection every 1 s and the frame every 2–3 s |
| 5 minutes without activity (`IDLE_PAUSE` in `watcher.mjs`) | none: both modes pause |
| Come back to a mirror that paused by itself | what it costs when it isn't paused: 2 for its tab or window, 1 for resting the pointer on it (2 on Paper Pro and in Live, which follow the selection) |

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
| `1` | Error (bad arguments, port used by another app). Launchers retry after 30 s. On a Mac, also after an update when the launcher itself has changed, so that it starts again with its new text. |
| `75` | The helper has downloaded a newer `bridge.mjs` and put it in place. The launcher restarts right away (and looks for a newer one again, as on every start). |
| `76` | Only from `bridge.mjs keep <package>`, which the launcher of an npm install runs: that package isn't newer, so keep the current helper. |

---

[README](../README.md) · [Getting started](getting-started.md) · [How it works](how-it-works.md) · [Troubleshooting](troubleshooting.md) · [Security](security.md) · [Privacy](privacy.md) · **Development**
