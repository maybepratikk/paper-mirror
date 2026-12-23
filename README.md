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
  <a href="https://www.p-mirror.com">Website</a> ·
  <a href="https://www.p-mirror.com/docs">Docs</a> ·
  <a href="https://www.p-mirror.com/faq">FAQ</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#whats-new">What's new</a> ·
  <a href="#features">Features</a> ·
  <a href="docs/getting-started.md">Guide</a> ·
  <a href="docs/troubleshooting.md">Troubleshooting</a> ·
  <a href="#get-help">Get help</a>
</p>

---

Select a frame in Paper, and Paper Mirror shows it in your browser as real HTML and CSS: real text, real layout, at your window's size. It follows your edits as you work. Comment on the preview, and your own AI agent makes the changes in Paper. Free, open source, and nothing to sign up for.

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

## Good to know before you install

- **You need Paper Desktop.** Paper in a browser tab doesn't work yet.
- **Fields and buttons work, but it isn't your app.** You can type in a frame's text fields and press its buttons. A button only leads to another frame once your agent has linked them (**Make a prototype**), and nothing you type leaves the tab.
- **Paper limits how often it can be read:** 100 calls a week on its free plan. Paper Mirror starts in **Saver**, which spends as few as it can. **Live**, which follows every change, is best on Paper Pro.
- **Comments can send design content off your computer.** The preview never does. But when you send comments, your AI agent sends what it reads to its own provider, as it does whenever you use it.
- **Comments and Autopilot are new.** They're tested with Claude Code on a Mac. Codex's own MCP client has been tested too: it lists, picks up, waits for and resolves comments, and Autopilot has run Codex start to finish against a stand-in for Paper. Gemini CLI, Cursor and agents on Windows can connect, but we haven't run them start to finish yet.

## What's new

**0.8.0 · 16 December 2026**

- **Connect your agent once, and Send runs it with no app open.** Claude Code, Codex or Gemini CLI, in the background, on your own plan. Signed out, the same click opens its sign-in.
- **Prototypes.** Select a flow's screens in Paper, choose **Make a prototype** in the frame menu, and click through them in the mirror. Your agent links them; your design doesn't change.
- **Fields and buttons work in every frame,** with no agent: type in the fields, show a password, press the buttons.
- **Autopilot works only on what you send it,** and Cancel is per Paper file.
- **Frames with shaders load faster,** and saves on Windows are no longer lost.

**0.7.7 · 15 December 2026**

- **Responsive mode.** Click **Screen width** and see your frame at a phone's, a tablet's or a desktop's width, or drag the preview's edges to any width. The frame reflows the way it would on that screen.
- **The tab shows your frame's name,** so several mirror tabs are easy to tell apart.
- **A stopped helper gets the line that starts it,** not the install steps.
- **`npx pmirror doctor` checks Autopilot, Claude Code and your agents** too.

**0.7.6 · 15 December 2026**

- **Frames show again with the latest Paper.** Paper changed how it hands a frame over, and the mirror said it "can't read this frame yet". It now asks Paper in whatever words Paper accepts, so it keeps working as Paper updates itself.
- **Connecting Codex no longer breaks its settings,** however Paper Mirror is already written in Codex's `config.toml`.

Installed helpers update themselves. [Everything in this version, and the ones before](CHANGELOG.md)

## Features

<table>
<tr>
<td width="50%" valign="top">
<img src="docs/images/features/comments.png" alt="A comment, Make this bigger, being written on a headline in the browser, next to the same frame in Paper">
<h3>Comments for your agent</h3>
<p>Press <kbd>C</kbd>, click a layer and write. <b>Send to agent</b> hands your comments to Claude Code, Codex, Gemini CLI, Cursor or any MCP agent, and it makes the changes in Paper. Each comment carries the exact Paper layer it's on.</p>
</td>
<td width="50%" valign="top">
<img src="docs/images/features/autopilot.png" alt="The Agents menu with Autopilot turned on, and a button that says Send 2 to Autopilot">
<h3>Autopilot</h3>
<p>Connect your agent once, and Send runs it in the background: Claude Code, Codex or Gemini CLI, with no chat or terminal open. It's off until you connect one, and uses your own plan with that agent only when you send.</p>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<img src="docs/images/features/real-web-pages.png" alt="A frame in Paper with a shader and a line of serif type, and the same frame in a browser">
<h3>Real web pages, with shaders and fonts</h3>
<p>Frames are rebuilt as real HTML and CSS, so text is text. Paper's shaders run as they do on the canvas. Fonts load too: the ones installed on your computer, and the Google Fonts catalogue.</p>
</td>
<td width="50%" valign="top">
<img src="docs/images/features/fits-the-window.png" alt="A browser window made narrower, with the sidebar moved under the main content">
<h3>Fits the window</h3>
<p>Frames built with auto layout fill the window, wider, narrower or taller than the design, with text and images at their real size. When it gets narrow, cards go under each other, long names end in "…", and app layouts stack their sidebars. When it's tall, panels reach the bottom. Frames placed by hand are drawn smaller, so you see all of them. It's a best guess, so check key screens on a real device.</p>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<img src="docs/images/features/design-width.png" alt="A frame shown at its design width, centered in a wider window, with a tip that says Fit to window, 1920 px, F">
<h3>Design width</h3>
<p>Press <kbd>F</kbd> to see the frame at exactly the width you designed it. Press it again to fit the window. The mirror remembers it for each frame, and the tip says how wide the window is now.</p>
</td>
<td width="50%" valign="top">
<img src="docs/images/features/frames-inside-frames.png" alt="A card selected inside a frame in Paper, shown on its own in the browser">
<h3>Frames inside frames</h3>
<p>Select one screen inside a bigger frame and it's shown on its own, adapting like any other. Smaller pieces, like a card or a button, show at their real size.</p>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<img src="docs/images/features/several-frames.png" alt="Two frames selected in Paper, and the frame menu in the browser switching between them">
<h3>Several frames</h3>
<p>Shift-click frames in Paper and the mirror shows one, with a menu to switch between them. Going back to one it has already shown is free, as long as nothing on that Paper page has changed.</p>
</td>
<td width="50%" valign="top">
<img src="docs/images/features/pause.png" alt="A bar changed in Paper while the paused browser keeps showing the old one">
<h3>Pause any time</h3>
<p>Press <kbd>Space</kbd> and the preview stays as it is, and Paper isn't read until you press it again. After 5 minutes without any activity it pauses by itself, and goes on when you come back to it.</p>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<img src="docs/images/features/install-once.png" alt="npx pmirror install in a terminal, and the mirror bookmarked in the browser">
<h3>Install once, then open your bookmark</h3>
<p><code>npx pmirror install</code> sets up a helper that starts when you log in and keeps itself up to date. No terminal to keep open.</p>
</td>
<td width="50%" valign="top">
<img src="docs/images/features/private-by-design.png" alt="A browser address bar, close up, showing localhost:47831">
<h3>Private by design</h3>
<p>The preview goes from Paper to the helper to your browser, all on your own computer. No account, no tracking, and frames are never saved.</p>
</td>
</tr>
</table>

## Using it

The toolbar floats in the corner of the mirror. Drag it anywhere.

| Control | What it does |
|---|---|
| **Gear** | Settings: **Show what changed**, on unless you switch it off |
| **Plug** | Your agents: who's connected, and connecting one, which Send then runs in the background (**Autopilot**). The green dot means an agent is connected or Autopilot is on. |
| **Speech bubble** | Turns commenting on and off |
| **Screen width** | Shows the preview at a **Phone**, **Tablet** or **Desktop** width, or fills the **Window**. Drag the edges of a narrowed preview to any width; double-click one to fill the window again. |
| **Arrows** | Shows the frame at its design width, or fits it back to the window. Hidden when that's the same. |
| **Leaf or bolt** | Switches between **Saver** (leaf) and **Live** (bolt), and refreshes |
| **Pause / Resume** | Stops reading Paper and keeps the preview on screen |
| **Frame menu** | Appears when several frames are selected in Paper, to switch between them, or to **Make a prototype** of them. Until it's made, it says **Waiting for agent**, then **Iterating**, in place of the frame's name. Click it while it waits to cancel. |
| **ⓘ** | Appears when the frame, or part of it, won't adapt to the window, with a tip on how to fix it in Paper |
| **Download icon** | Appears when an update is waiting. Click it to update; it fills up as the update downloads. |
| **Send to agent** | Appears when you have draft comments: hands them all to your agent. Shows **Waiting for agent** until an agent picks them up, then **Iterating** until it resolves them. Click it while it waits, or while Autopilot works, to cancel: the comments come back as drafts. |

| Key | What it does |
|---|---|
| <kbd>Space</kbd> | Pause or resume |
| <kbd>R</kbd> | Refresh now |
| <kbd>F</kbd> | Show the frame at its design width, or fit it back to the window |
| <kbd>C</kbd> | Comment: click a layer and write (<kbd>↵</kbd> posts, <kbd>⇧</kbd> <kbd>↵</kbd> adds a line) |
| <kbd>↑</kbd> <kbd>↓</kbd> | While commenting: outline the layer around the one you point at, or go back |
| <kbd>⇧</kbd>-click | While writing a comment: make it about that layer too, or take it off |
| <kbd>V</kbd> or <kbd>Esc</kbd> | Stop commenting |
| <kbd>⇧</kbd> <kbd>S</kbd> | Send your draft comments to your agent |
| Arrow keys | Move the toolbar when it has focus (hold <kbd>Shift</kbd> for bigger steps) |
| <kbd>Home</kbd> | Put the toolbar back in its corner (when it has focus) |

### Comments for your agent

Comment on the preview, press Send, and your own agent makes the changes in Paper. The mirror then shows the result.

1. Press <kbd>C</kbd>, click anything in the preview, and write. <kbd>⇧</kbd>-click more layers to make one comment about all of them. <kbd>↵</kbd> posts it as a numbered pin.
2. Press **Send to agent** (or <kbd>⇧</kbd> <kbd>S</kbd>). The button shows **Waiting for agent** until your agent picks them up, then **Iterating** while it works. Until it picks them up, clicking it again cancels.
3. Each comment is resolved as it's done: its pin turns green, and you see the new design. Click the pin to read what the agent changed. It goes once you've read it. Press <kbd>⌘</kbd> <kbd>Z</kbd> (<kbd>Ctrl</kbd> <kbd>Z</kbd>) and the agent undoes its last change. (To have done pins just disappear, switch off **Show what changed** under the gear.)

The agent isn't guessing from a screenshot. Each comment carries the exact Paper layers it's on, their names, HTML and text, and where you clicked.

**Who does the work?** Click the plug in the toolbar and **Connect** your agent:

| | Autopilot | Your own agent, open |
|---|---|---|
| What happens on Send | Paper Mirror runs the agent you connected in the background. No chat or terminal open. | The agent you have open picks the comments up |
| Works with | Claude Code, Codex, Gemini CLI | Claude Code, Codex, Gemini CLI, Cursor, or any agent that supports MCP |
| Set up | **Connect** it, with Paper Desktop open. Signed out of Claude Code or Codex, the same click opens its sign-in. Claude Code needs 2.0.31 or newer. | **Connect**, then restart the agent and ask it to wait for your comments. It also needs [Paper's MCP server](https://paper.design/docs/mcp). |
| Can use | Paper and your comments, and as little else as each agent can be limited to. ([exact limits](docs/security.md#what-autopilot-can-and-cant-do)) | Whatever you allow it |

One agent runs in the background at a time: connecting another switches to it, and **Disconnect** turns it off. Connect also adds Paper Mirror to that agent's settings, so it works when you have it open too. If an agent is already waiting, it gets the comments; otherwise the one you connected runs. Both use your own plan with that agent; Paper Mirror has no account of its own.

Comments stay on your computer until you've read what the agent did, or you delete them. [More about comments](docs/getting-started.md#comments-for-your-agent).

### Prototypes

Select the screens of a flow in Paper (Shift-click), open the frame menu and choose **Make a prototype**. Your agent decides what each screen's main button, back arrow and text fields do, and links them. It doesn't change your design. Then click through it in the mirror: a button goes to the next screen, a sheet or menu opens over the one under it, and back goes back. [More about prototypes](docs/getting-started.md#prototypes).

Frames work a little like web pages too, with no agent and no Paper call: the mirror finds their text fields and buttons by itself. Fields take typing, the eye in a password field shows it, and buttons react to your pointer and press in.

**Saver or Live?**

| | Saver (default) | Live |
|---|---|---|
| Switching frames | When you come back to the mirror tab, or press <kbd>R</kbd> | Within about a second |
| Edits | A second or two after you stop, while the mirror is on screen. Colour and text-only edits when you rest your pointer on the mirror, come back to it or press <kbd>R</kbd>. | Within about 2 seconds for what you have selected. Someone else's colour and text edits can take up to 30. |
| Paper calls | 1 for an edit, or for resting your pointer on the mirror. Up to 2 when you open the mirror, come back to it or press <kbd>R</kbd>. None while idle. | A little more than one a second while the tab is visible |
| Best for | Paper's free plan (100 calls a week) | Paper Pro (1 million a week) |

On Paper Pro, Saver also follows your selection while the mirror is on screen, for example on a second monitor, and shows every edit to it within about 5 seconds (someone else's colour and text edits can take up to 30). [More about Saver and Live](docs/getting-started.md#saver-and-live).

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
- **Paper is read only while you can see a mirror tab.** When it's closed, paused or behind another tab, nothing is read, even with the helper running.
- **The helper only listens to your computer** (`127.0.0.1`) and refuses every other website.
- **Autopilot is off until you connect an agent.** It can change the open Paper file without asking first, and gets as few of the agent's own tools as that agent allows. [Exactly what each can and can't do](docs/security.md#what-autopilot-can-and-cant-do).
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
| Safari (Mac) | `localhost:47831` | Safari doesn't let secure websites reach programs on your computer (checked in Safari 18.5), so use this address even with a Vercel site |

## Get help

- **Something isn't working?** Run `npx pmirror doctor`: it checks everything and says what to fix. [Troubleshooting](docs/troubleshooting.md) covers each message the mirror shows. Short answers are on the [FAQ](https://www.p-mirror.com/faq).
- **Found a bug?** [Open a bug report](https://github.com/maybepratikk/paper-mirror/issues/new?template=bug_report.yml).
- **Tried it on your setup?** [Tell us how it went](https://github.com/maybepratikk/paper-mirror/issues/new?template=setup_report.yml), especially with Codex, Cursor, or any agent on Windows.
- **Have an idea?** [Suggest a feature](https://github.com/maybepratikk/paper-mirror/issues/new?template=feature_request.yml).
- **Found a security problem?** [Report it privately](https://github.com/maybepratikk/paper-mirror/security/advisories/new), not in a public issue. See [SECURITY.md](SECURITY.md).
- **Problem with Paper itself?** Contact [Paper](https://paper.design). Paper Mirror isn't made by Paper.

Most problems are one of these:

- **The browser can't connect to `localhost:47831`.** The helper isn't running. Run `npx pmirror install` so it runs in the background and starts at login. [More](docs/troubleshooting.md#localhost47831-doesnt-open)
- **It says "Select a frame in Paper".** Paper Desktop needs a file open with a frame selected. [More](docs/troubleshooting.md#the-preview-says-select-a-frame-in-paper)
- **The preview doesn't update.** It may be paused (press <kbd>Space</kbd>), or in Saver mode, which shows some edits when you come back to the tab. [More](docs/troubleshooting.md#the-preview-doesnt-update)
- **Paper shows a robot next to your avatar.** That's Paper Mirror reading your frame. It never changes your design, and it goes when you pause the mirror, close it or switch to another tab. [More](docs/troubleshooting.md#paper-shows-a-robot-next-to-your-avatar)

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
| Comments with Codex's MCP client on macOS (connect, list, pick up, wait, resolve) | ✅ Tested |
| Autopilot with Codex on macOS, against a stand-in for Paper | ✅ Tested |
| Autopilot with Gemini CLI, comments with Cursor, and anything with agents on Windows | Not tested yet. [Tell us how it went](https://github.com/maybepratikk/paper-mirror/issues/new?template=setup_report.yml) |

Tried it on another setup? A [setup report](https://github.com/maybepratikk/paper-mirror/issues/new?template=setup_report.yml) helps.

## Uninstall

| Installed with | Run |
|---|---|
| npm | `npx pmirror uninstall` |
| Vercel, Mac | `sh ~/.paper-mirror/uninstall.sh` |
| Vercel, Windows (PowerShell) | `powershell -ExecutionPolicy Bypass -File "$env:LOCALAPPDATA\paper-mirror\uninstall.ps1"` |

Each one stops the helper, removes the login item, and deletes the helper's folder, with any comments in it. If you connected an agent, click **Disconnect** in the Agents menu first: uninstalling doesn't change your agents' settings.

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
