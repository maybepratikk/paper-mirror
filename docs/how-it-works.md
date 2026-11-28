# How it works

This page explains what each part of Paper Mirror does, how a frame travels from Paper to your screen, and when Paper is read. You don't need any of this to use Paper Mirror, but it helps when deciding whether to trust it, or when something goes wrong.

## The short version

```mermaid
flowchart LR
  P["Paper Desktop<br/>(local MCP server)"] -- "reads selection<br/>and frame JSX" --> H["Helper<br/>127.0.0.1:47831"]
  H -- "rendered HTML<br/>(live stream)" --> T["Mirror tab<br/>in your browser"]
  T -- "gzipped frame<br/>(only if phone preview is on)" --> R["Your Vercel site<br/>/api/relay + Redis"]
  R -- "polls every 2 s" --> M["Phone"]
```

- **Paper Desktop** runs a local server (MCP) that programs on your computer can use to read your designs.
- **The helper** is the only part that talks to Paper. It reads your selected frame, turns it into safe HTML, and streams it to your browser.
- **Your mirror tab** shows the frame and, if you turned on phone preview, forwards it to your Vercel site.
- **Your Vercel site** serves the web pages and passes frames to your phone through a small Redis store.

## Why a helper is needed

Paper's MCP server deliberately rejects requests that come from web pages. Any request carrying a browser `Origin` header gets `403 Browser requests not allowed`. That's a good protection: without it, any website you visit could read your design files.

It also means a website, including your mirror site, can't read from Paper directly, and Vercel's servers can't reach your computer at all. So something has to run on your computer. That's the helper: one JavaScript file (`bridge.mjs`, about 1 MB) run by Node.js.

## The parts

### Your mirror site (Vercel)

| Address | What it is |
|---|---|
| `/` | The mirror page: preview, toolbar, and the setup page when the helper isn't found |
| `/p#…` | The phone page. The part after `#` is the phone link's secret. |
| `/install`, `/install.ps1` | Install scripts for Mac and Windows (start at login) |
| `/start`, `/start.ps1` | "Just this time" scripts (run while the terminal is open) |
| `/bridge.mjs` | The helper itself, built from this repository |
| `/api/relay` | Passes frames from your computer to your phone |

The scripts are generated per request so that they contain your site's own address. Nothing else about them changes.

### The helper (your computer)

The helper is a tiny local web server on **`127.0.0.1:47831`**. `127.0.0.1` means "this computer only": other devices on your network can't connect to it. It offers:

| Endpoint | Who can use it | Purpose |
|---|---|---|
| `GET /status` | Any page | Says "a Paper Mirror helper is running" and whether the asking site is allowed. Nothing else. |
| `GET /events` | Your site only | A live stream of status updates and rendered frames |
| `POST /control/pause`, `/control/resume` | Your site only | The Pause and Resume buttons |
| `GET /` | This computer | The same mirror page, for Safari |

[Security](security.md) explains how "your site only" is enforced.

### The phone relay (your Vercel site plus Redis)

Your phone can't reach the helper on your computer, so frames go through your own Vercel site. The relay is a single function, `api/relay.js`, that stores the latest frame for each phone link in your Upstash Redis database.

## What happens when you open the mirror page

```mermaid
sequenceDiagram
  participant Tab as Mirror tab
  participant H as Helper
  participant P as Paper
  Tab->>H: GET /status
  alt helper not running
    Tab-->>Tab: show setup page, check again every 2 s
  else running for this site
    Tab->>H: open /events stream
    H->>P: connect (first time only)
    loop every 10 s while the tab is connected
      H->>P: get selection
      H->>P: get frame JSX (and tokens, if changed)
      H->>P: get selection again (did you switch files?)
      H-->>Tab: frame (only when it changed)
    end
  end
  Tab--xH: tab closed, stream ends
  H-->>H: stop reading Paper
```

1. The page asks the helper `GET /status`. If nothing answers, it shows the setup page and keeps checking every 2 seconds, so it connects by itself as soon as the helper starts.
2. Once found, the page opens a live connection (`/events`, a standard [server-sent events](https://developer.mozilla.org/docs/Web/API/Server-sent_events) stream).
3. **That open connection is what allows the helper to read Paper.** The first connection starts the refresh loop, and closing the last one stops it.

## When Paper is read

Paper is read **only while at least one mirror tab is connected and not paused.** That's the whole rule.

- Opening a mirror tab starts reading immediately.
- Each refresh runs about 10 seconds after the previous one finishes, so refreshes never overlap and a slow one doesn't cause a pile-up.
- **Pause** (or <kbd>Space</kbd>) stops reading. The preview stays on screen.
- **Closing the tab** closes the connection, and the helper stops right away. If a refresh is halfway through, its remaining Paper calls are refused.
- If the browser crashes or the computer sleeps, the operating system closes the connection, with the same result.
- A paused session resumes automatically the next time you open the page.

An idle helper with no tabs open makes **no Paper calls at all**.

### What a refresh reads

Each refresh uses Paper's MCP tools:

| Call | Why |
|---|---|
| `get_selection` | Which file and frame you have selected |
| `get_node_info` | Only when needed, to find which frame a selected layer belongs to |
| `get_basic_info` | Your file's design tokens (colors and so on). Only re-read when they change. |
| `get_jsx` | The selected frame as JSX with inline styles |
| `get_selection` | A second check that you didn't switch files during the refresh |

When the helper first connects, it also calls `initialize` and `get_guide`, as Paper's MCP instructions require. A typical refresh is three calls.

### Which frame is shown

The preview follows the frame you're working in:

- Select a frame or artboard → it's shown.
- Select text or a layer inside it → the preview stays on that frame.
- Select a nested frame inside the frame being previewed → it stays on the outer frame.
- Select a different top-level frame → it switches.
- Switch to another file → it waits until you select a frame there.

## From JSX to a safe web page

Paper exports the frame as JSX, a React-style markup with inline styles. The helper doesn't run that code. It **parses** it and rebuilds the page from a fixed list of allowed parts:

1. The JSX is parsed into a syntax tree. Anything that isn't plain, static markup is rejected or dropped.
2. Only an allow-list of HTML and SVG tags is kept (layout, text, lists, images, buttons, and SVG shapes, gradients and filters). Anything else, including `<script>`, `<iframe>`, `<style>` and `<object>`, is removed, though the text inside is kept.
3. Event handlers (`onClick` and friends) and React escape hatches are removed. Only literal values survive, never expressions like `{someVariable}`.
4. Images are kept only if they come from Paper's own file storage (`app.paper.design/file-assets/`) or are inline `data:image` images. Links are kept only for in-document SVG references (`#gradient`).
5. Your file's design tokens become CSS variables, so `var(--color-text)` works.
6. The result is wrapped in a page with a strict [Content Security Policy](https://developer.mozilla.org/docs/Web/HTTP/CSP): no network requests except those images, and no scripts except one tiny known script that forwards the <kbd>Space</kbd> key.
7. The page is shown in a **sandboxed iframe**, which can't reach the mirror page, your cookies, or the helper.

### Responsive previews

Paper frames have a fixed width. To make them useful on a phone, the renderer looks at the layout:

- A frame built from flexible rows and columns keeps the authored width but may shrink to fit a narrow screen.
- A desktop "shell" layout (a main column with fixed-width sidebars, 2 to 4 panels) gets a breakpoint. Below it, the panels stack vertically with the main content first.
- Anything else is shown at its authored size and centered.

This is a best-effort reading of the layout, not a full responsive design. Check important screens on a real device.

## How the phone preview works

```mermaid
sequenceDiagram
  participant Tab as Mirror tab (computer)
  participant V as Your Vercel site (/api/relay)
  participant DB as Your Redis
  participant Ph as Phone
  Tab->>V: POST frame (gzipped) + link id + write key
  V->>DB: store frame (30 min) and "live" marker (45 s)
  loop every 15 s
    Tab->>V: check in
    V->>DB: renew the live marker
  end
  loop every 2 s while the phone page is visible
    Ph->>V: GET latest (with the last version it saw)
    V-->>Ph: "unchanged", the new frame, or "stopped"
  end
```

- When you click the phone icon, your browser creates two random 256-bit secrets and saves them in the browser:
  - the **link id**, which goes in the QR code (`/p#<id>`), and
  - the **write key**, which never leaves your computer's browser except to the relay.
- The first frame sent for a link **claims** it. After that, only the computer holding the write key can send to that link. Someone with just the phone link can watch but can't change what it shows.
- Frames are gzipped in the browser before upload. Paper exports compress very well, which keeps the store small.
- The phone only downloads a frame when it changed. Otherwise the relay answers "unchanged", which is a few bytes.
- **Knowing when you stopped:** your tab checks in with the relay every 15 seconds. If check-ins stop for 45 seconds, the phone shows "Your computer stopped sharing". Closing the tab also sends an immediate "stopped" message, but browsers don't always deliver messages sent during a tab close, so the 45-second rule is the reliable backstop.
- The phone stops polling while its screen is off or the page is in the background, and resumes when you come back.

The relay stores keys as a hash of the link id, so the database never contains the link itself. See [Privacy](privacy.md) for what's stored and for how long.

## How the helper is installed and kept up to date

### The one-line scripts

Both the Mac (`sh`) and Windows (PowerShell) scripts do the same thing:

1. **Find Node.js.** "Just this time" uses Node.js 22 or newer if it's installed. "Install once" always uses its own copy, so a system update can't break your login item.
2. **If needed, download Node.js** from `nodejs.org` (the current Node 24 LTS for your processor), and check it against the SHA-256 checksum that nodejs.org publishes. A mismatch stops the install.
3. **Download `bridge.mjs`** from your site.
4. **Start the helper** ("Just this time") or **register it to start at login** ("Install once").

The Mac script wraps everything in a function that runs only on its last line, so a script cut off mid-download never runs half-way.

### Files it creates

| | Mac | Windows |
|---|---|---|
| Folder | `~/.paper-mirror/` | `%LOCALAPPDATA%\paper-mirror\` |
| Node.js | `node-v24.x.y-darwin-<arch>/` | `node-v24.x.y-win-<arch>\` |
| Helper | `bridge.mjs` | `bridge.mjs` |
| Launcher | `Paper Mirror Helper` | `launcher.ps1` |
| Uninstaller | `uninstall.sh` | `uninstall.ps1` |
| Log | `bridge.log` (cleared when over 1 MB) | `bridge.log` (cleared when over 1 MB) |
| Login item | `~/Library/LaunchAgents/app.papermirror.helper.plist` | Scheduled task "Paper Mirror", or a "Paper Mirror" shortcut in your Startup folder |

### Starting at login

- **Mac:** a per-user LaunchAgent starts the launcher when you log in. If the helper crashes, macOS restarts it after 30 seconds. A normal stop (logging out, or uninstalling) isn't restarted.
- **Windows:** a per-user scheduled task runs the launcher, hidden, when you sign in. It doesn't need admin rights. If Windows refuses to create the task (some managed PCs do), the installer adds a shortcut to your Startup folder instead. If the helper crashes, the launcher restarts it after 30 seconds.

### Updates

The launcher downloads the latest `bridge.mjs` from your site every time it starts, and keeps the old copy if you're offline. It only accepts a file that starts with the expected first line, so an error page can't replace it.

While running, the helper checks your site every 6 hours. If `bridge.mjs` changed and no mirror tab is open, it exits with a special code (75), and the launcher downloads the new version and starts it again. If a tab is open, it waits and checks again in 10 minutes.

### Running both modes at once

Only one helper can use port 47831.

- If you run "Just this time" while an installed helper is running, it says the helper is already running and exits.
- If the installed helper starts while a "Just this time" helper is running, it waits quietly and takes over once that one is closed.

## Limits

- **Fonts:** the preview uses fonts installed on the viewing device. Web fonts aren't loaded, because the rendered page isn't allowed to make network requests.
- **Refresh rate:** about every 10 seconds, plus however long Paper takes to export. Each refresh is about three Paper calls.
- **Frame size:** Paper exports over 4 MB are refused. Phone previews are limited to about 700 KB after compression, which is usually several megabytes of HTML.
- **One site per helper:** a helper only answers the site it was installed for. Several people can each install a helper for the same site on their own computers.
- **Interactivity:** the preview is static. Buttons and inputs render as they look in Paper, but nothing happens when you click them.
