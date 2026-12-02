<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/lockup-white.png">
    <img alt="Paper Mirror" src="docs/images/lockup-navy.png" height="48">
  </picture>
</h1>

<p align="center"><b>See the frame you're designing in <a href="https://paper.design">Paper</a> as a live web page in your browser.</b></p>

<p align="center">
  <a href="https://www.npmjs.com/package/pmirror"><img alt="npm" src="https://img.shields.io/npm/v/pmirror?color=172554&label=npm"></a>
  <a href="https://github.com/maybepratikk/paper-mirror/actions/workflows/ci.yml"><img alt="Tests" src="https://img.shields.io/github/actions/workflow/status/maybepratikk/paper-mirror/ci.yml?branch=main&label=tests"></a>
  <a href="LICENSE"><img alt="MIT licence" src="https://img.shields.io/badge/licence-MIT-172554"></a>
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> ·
  <a href="#features">Features</a> ·
  <a href="docs/getting-started.md">Guide</a> ·
  <a href="docs/troubleshooting.md">Troubleshooting</a> ·
  <a href="#get-help">Get help</a> ·
  <a href="https://mirror.maybepratik.com">Website</a>
</p>

---

Select a frame in Paper, and Paper Mirror shows it in your browser as real HTML and CSS: real text, real layout, at real device sizes. It follows your edits as you work. Comment on the preview, and your own AI agent makes the changes in Paper. Free, open source, and nothing to sign up for.

## Quick start

You need [Paper Desktop](https://paper.design) and [Node.js](https://nodejs.org) 20 or newer, on a Mac or Windows.

1. Open a file in Paper Desktop.
2. In Terminal (Mac) or PowerShell (Windows), install the helper:

   ```bash
   npx pmirror install
   ```

3. Your browser opens `http://localhost:47831`. Select a frame in Paper and it appears.
4. **Bookmark `http://localhost:47831`.** That's all you need from now on.

You only do this once. The helper starts by itself whenever you log in and keeps itself up to date, so you can close the terminal and never open it again.

<sub>Just want to try it first? `npx pmirror` runs it without installing anything, until you close the terminal. No Node.js, or want your own web address? [Host your own copy on Vercel](#two-ways-to-run-it).</sub>

## Features

<table>
<tr>
<td width="50%" valign="top">
<img src="docs/images/features/real-web-pages.png" alt="A frame in Paper with a moving shader and a line of serif type, and the same frame in a browser">
<h3>Real web pages, with shaders and fonts</h3>
Frames are rebuilt as real HTML and CSS, so text is text. Paper shaders run just as they do on the canvas, and fonts load too: the ones installed on your computer, the rest from Google Fonts.
</td>
<td width="50%" valign="top">
<img src="docs/images/features/follows-selection.png" alt="Two frames selected in Paper, and the frame menu in the browser switching between them">
<h3>Follows what you select</h3>
Pick a frame in Paper and the mirror switches to it. Shift-click several frames and it shows one, with a menu in the toolbar to switch between them.
</td>
</tr>
<tr>
<td width="50%" valign="top">
<img src="docs/images/features/install-once.png" alt="npx pmirror install in a terminal, and the mirror bookmarked in the browser">
<h3>Install once, then open your bookmark</h3>
<code>npx pmirror install</code> sets up a helper that starts by itself when you log in and keeps itself up to date. No terminal to keep open.
</td>
<td width="50%" valign="top">
<img src="docs/images/features/fits-the-window.png" alt="A browser window narrowed until its sidebar stacks below the main content">
<h3>Fits the window</h3>
Frames built with auto layout shrink to fit a narrower window, and layouts with sidebars stack below a set width, main content first. When a frame can't adapt, a tip says why.
</td>
</tr>
<tr>
<td width="50%" valign="top">
<img src="docs/images/features/pause.png" alt="A bar changed in Paper while the paused browser keeps showing the old one">
<h3>Pause any time</h3>
Press Space and the preview stays as it is, and Paper isn't read until you press it again. It also pauses by itself after 5 quiet minutes. Saver, the default, is easy on Paper's free plan, and Live follows every change.
</td>
<td width="50%" valign="top">
<img src="docs/images/features/private-by-design.png" alt="A browser address bar, close up, showing localhost:47831">
<h3>Private by design</h3>
Your designs go from Paper to the helper to your browser, all on your own computer. No accounts, no tracking. Works in Chrome, Edge, Firefox and Safari.
</td>
</tr>
</table>

## Using it

The toolbar floats in the corner of the mirror. Drag it anywhere.

| Control | What it does |
|---|---|
| **Plug** | Your agents: who's connected, connecting one, and **Autopilot**. A green dot means someone can take your comments. |
| **Speech bubble** | Turns commenting on and off |
| **Arrows** | Shows the frame at its design width, or fits it back to the window. Hidden when the frame can't adapt. |
| **Leaf or bolt** | Switches between **Saver** (leaf) and **Live** (bolt), and refreshes |
| **Pause / Resume** | Stops reading Paper and keeps the preview on screen |
| **Frame menu** | Appears when several frames are selected in Paper, to switch between them |
| **ⓘ** | Appears when the frame won't adapt to other window sizes, with a tip to fix it |
| **Download icon** | Appears when an update is waiting. Click it to update; it fills up as the update downloads. |
| **Send to agent** | Appears when you have draft comments: hands them all to your agent. Shows **Iterating** until the agent resolves them. |

| Key | What it does |
|---|---|
| <kbd>Space</kbd> | Pause or resume |
| <kbd>R</kbd> | Refresh now |
| <kbd>F</kbd> | Show the frame at its design width, or fit it back to the window |
| <kbd>C</kbd> | Comment: click a layer and write (<kbd>↵</kbd> posts, <kbd>⇧</kbd> <kbd>↵</kbd> adds a line) |
| <kbd>V</kbd> or <kbd>Esc</kbd> | Stop commenting |
| <kbd>⇧</kbd> <kbd>S</kbd> | Send your draft comments to your agent |
| Arrow keys | Move the toolbar when it has focus (hold <kbd>Shift</kbd> for bigger steps) |
| <kbd>Home</kbd> | Put the toolbar back in its corner (when it has focus) |

### Comments for your agent

Comment on the preview, press Send, and your own agent makes the changes in Paper. The mirror then shows the result.

1. Press <kbd>C</kbd>, click anything in the preview, and write. <kbd>↵</kbd> posts it as a numbered pin.
2. Press **Send to agent** (or <kbd>⇧</kbd> <kbd>S</kbd>). The button shows **Iterating** while the agent works.
3. Each comment is resolved as it's done: its pin disappears, and you see the new design.

The agent isn't guessing from a screenshot. Each comment carries the exact Paper layer it's on, that layer's HTML and text, and where you clicked.

**Who does the work?** Click the plug in the toolbar and choose:

| | Autopilot | Your own agent |
|---|---|---|
| What happens on Send | Paper Mirror runs Claude Code in the background. No chat or terminal open. | The agent you have open picks the comments up |
| Works with | Claude Code | Claude Code, Codex, Cursor, or any agent that supports MCP |
| Set up | **Turn on** (needs Claude Code installed and signed in) | **Connect**, then restart the agent and ask it to wait for your comments. It also needs [Paper's MCP server](https://paper.design/docs/mcp). |
| Can use | Paper and Paper Mirror only: no shell, files or web | Whatever you allow it |

If an agent is already waiting, it gets the comments. Otherwise Autopilot does, if it's on. Both use your own plan with that agent; Paper Mirror has no account of its own.

Comments stay on your computer until they're resolved or you delete them. [More about comments](docs/getting-started.md#comments-for-your-agent).

**Saver or Live?**

| | Saver (default) | Live |
|---|---|---|
| Switching frames | When you come back to the mirror tab, or press <kbd>R</kbd> | Within about a second |
| Edits | About a second after you stop editing. Colour and text-only edits when you come back or press <kbd>R</kbd>. | Within a few seconds |
| Paper calls | About 1 per update you see, none while idle | About one a second while the tab is visible |
| Best for | Paper's free plan (about 100 calls a week) | Paper Pro |

On Paper Pro, Saver also follows your selection while the mirror is on screen, for example on a second monitor. [More about Saver and Live](docs/getting-started.md#saver-and-live).

## Two ways to run it

| | From npm | Your own copy on Vercel |
|---|---|---|
| Setup | `npx pmirror install`, about a minute | Fork, deploy, paste the **Install once** line. About 10 minutes. |
| Needs | Node.js 20 or newer | Free GitHub and Vercel accounts. No Node.js. |
| Your mirror page | `http://localhost:47831` | Your own `https://…vercel.app` address |
| When the helper isn't running | The browser says it can't connect | Your site shows a setup page with the line to paste |
| Updates come from | npm | Your site |

<details>
<summary><b>Set up your own copy on Vercel</b></summary>

1. **Fork** this repository, then **import it into Vercel**. The default settings work. ([step by step](docs/getting-started.md#part-1-put-your-mirror-site-on-vercel))
2. **Open your site.** It shows one line to paste:

   | | Install once (recommended) | Just this time |
   |---|---|---|
   | **Mac** (Terminal) | `curl -fsSL https://YOUR-SITE/install \| sh` | `curl -fsSL https://YOUR-SITE/start \| sh` |
   | **Windows** (PowerShell) | `powershell -c "irm https://YOUR-SITE/install.ps1 \| iex"` | `powershell -c "irm https://YOUR-SITE/start.ps1 \| iex"` |

3. **Select a frame in Paper.** The preview appears.

If Node.js isn't installed, the helper downloads its own checksum-verified copy into a folder in your home. Nothing is installed system-wide and no admin password is needed.

</details>

The [Getting started guide](docs/getting-started.md) walks through both, with every choice explained.

## How it works

```mermaid
flowchart LR
  P["Paper Desktop"] --> H["Helper on your computer"]
  H --> T["Mirror tab in your browser"]
```

Paper only shares designs with programs running on your own computer, and it blocks web pages from asking. So a small **helper** runs on your computer: it reads the selected frame from Paper, rebuilds it as safe HTML, and streams it to the mirror tab. It listens only to your computer, and only answers your mirror page.

[How it works](docs/how-it-works.md) covers every part in detail.

## Privacy and security

- **The mirror keeps your designs on your computer.** Paper → helper → your browser tab. If you send comments to an AI agent, that agent reads the design through Paper and sends what it reads to its own provider, as it does whenever you use it.
- **Paper is read only while a mirror tab is open.** No tab, no reads, even with the helper running.
- **The helper only listens to your computer** (`127.0.0.1`) and refuses every other website.
- **Autopilot is off until you turn it on.** It can use Paper and Paper Mirror, and nothing else on your computer.
- **Comments are the one thing it keeps.** Each is saved in the helper's folder with the HTML and text of the layer it's on, until it's resolved or you delete it. Frames themselves are never stored.
- **Paper's export is never run as code.** It's rebuilt from an allow-list of static HTML and SVG and shown in a sandboxed frame.
- **No telemetry, tracking, cookies or accounts.** The preview only fetches web fonts from [Bunny Fonts](https://fonts.bunny.net) and images from Paper's own servers. [Everything it contacts](docs/privacy.md#services-it-contacts).
- **Installed helpers update themselves** from npm, or from your Vercel site. If you host your own copy, protect your Vercel and GitHub accounts, and [uninstall the helper before deleting the project](docs/security.md#if-you-stop-using-paper-mirror).

Read more: [Security](docs/security.md) · [Privacy](docs/privacy.md)

## Browser support

| Browser | Open | Notes |
|---|---|---|
| Chrome, Edge | `localhost:47831`, or your Vercel site | On your Vercel site, allow "local network access" when asked |
| Firefox | `localhost:47831`, or your Vercel site | |
| Safari (Mac) | `localhost:47831` | Safari doesn't let secure websites reach programs on your computer, so use this address even with a Vercel site |

## Get help

- **Something isn't working?** Start with [Troubleshooting](docs/troubleshooting.md). It has a fix for each message the mirror shows.
- **Found a bug?** [Open a bug report](https://github.com/maybepratikk/paper-mirror/issues/new?template=bug_report.yml).
- **Tried it on your setup?** [Tell us how it went](https://github.com/maybepratikk/paper-mirror/issues/new?template=setup_report.yml), especially on Windows.
- **Have an idea?** [Suggest a feature](https://github.com/maybepratikk/paper-mirror/issues/new?template=feature_request.yml).
- **Found a security problem?** [Report it privately](https://github.com/maybepratikk/paper-mirror/security/advisories/new), not in a public issue. See [SECURITY.md](SECURITY.md).
- **Problem with Paper itself?** Contact [Paper](https://paper.design). Paper Mirror isn't made by Paper.

Most problems are one of these:

- **The browser can't connect to `localhost:47831`.** The helper isn't running. Run `npx pmirror install` so it runs in the background and starts at login. [More](docs/troubleshooting.md#localhost47831-doesnt-open)
- **It says "Select a frame in Paper".** Paper Desktop needs a file open with a frame selected. [More](docs/troubleshooting.md#the-preview-says-select-a-frame-in-paper)
- **The preview doesn't update.** It may be paused (press <kbd>Space</kbd>), or in Saver mode, which shows some edits when you come back to the tab. [More](docs/troubleshooting.md#the-preview-doesnt-update)

## Documentation

| Guide | What's in it |
|---|---|
| [Getting started](docs/getting-started.md) | Setting up from npm or Vercel, daily use, updating, removing |
| [How it works](docs/how-it-works.md) | The parts, how a frame travels, when Paper is read, rendering, install and updates |
| [Troubleshooting](docs/troubleshooting.md) | Fixes for each message you might see, install problems |
| [Security](docs/security.md) | What you're trusting, every protection, remaining risks, a hardening checklist |
| [Privacy](docs/privacy.md) | Where your designs go, what's stored and for how long, deleting everything |
| [Development](docs/development.md) | Running it locally, repository layout, build, tests, endpoint reference, releasing |
| [Changelog](CHANGELOG.md) | What each version changes |

## Project status

Paper Mirror is new. Here's what has been tested so far:

| Setup | Status |
|---|---|
| Desktop preview with real Paper | ✅ Tested |
| `npx pmirror` on macOS | ✅ Tested |
| `npx pmirror install` across a restart, and updates from npm | ✅ Tested |
| "Just this time" on macOS, including the private Node.js download | ✅ Tested |
| Helper self-update and launcher restart on macOS | ✅ Tested |
| macOS login item across a real restart | ✅ Tested |
| Windows install, scheduled task and Startup fallback | ✅ Tested |
| Deployed on Vercel | ✅ Tested |
| Chrome, Firefox and Safari | ✅ Tested (comments: Chrome only so far) |
| Comments and Autopilot with Claude Code on macOS | ✅ Tested |
| Comments with Codex or Cursor, and anything with agents on Windows | Not tested yet. [Tell us how it went](https://github.com/maybepratikk/paper-mirror/issues/new?template=setup_report.yml) |

Tried it on another setup? A [setup report](https://github.com/maybepratikk/paper-mirror/issues/new?template=setup_report.yml) helps.

## Uninstall

| Installed with | Run |
|---|---|
| npm | `npx pmirror uninstall` |
| Vercel, Mac | `sh ~/.paper-mirror/uninstall.sh` |
| Vercel, Windows (PowerShell) | `powershell -ExecutionPolicy Bypass -File "$env:LOCALAPPDATA\paper-mirror\uninstall.ps1"` |

Each one stops the helper, removes the login item, and deletes the helper's folder.

## Contributing

Bug reports, setup reports, ideas and fixes are all welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

```bash
npm install
npm test
npm run dev    # the site at http://localhost:3000, plus a helper for it
```

[Development](docs/development.md) explains the code, the build and the tests.

## License

[MIT](LICENSE). Libraries bundled into the site and the npm package keep their own licences, listed in `THIRD-PARTY-NOTICES.txt`.

## Disclaimer

Paper Mirror is an independent, personal project. It is **not affiliated with, endorsed by, or supported by Paper** or its makers. "Paper" is used only to describe what this tool works with.

It's also not related to [`@adrianmg/paper-mirror`](https://www.npmjs.com/package/@adrianmg/paper-mirror), a separate project for previewing Paper designs on phones. That's why this project's npm package and command are called `pmirror`. (Helpers installed under the old name `paper-mirror` switch to `pmirror` by themselves.)
