# Privacy

Paper Mirror runs on your computer, from npm or from your own Vercel site. There's no Paper Mirror company, server, or account. Your designs only go to places you control, and only when you use the feature that needs them.

## Where your design goes

| You use… | Your frame travels | Leaves your computer? |
|---|---|---|
| Desktop preview | Paper → helper → mirror tab | **No** |
| Safari preview (`localhost:47831`) | Paper → helper → Safari | **No** |

The mirror page itself is downloaded from your Vercel site, but your frames never go back to it.

## What's collected

**Nothing is collected for analytics.** Paper Mirror has no telemetry, tracking, crash reporting, cookies, or third-party scripts. The pages load code only from your own site.

**Fonts installed on your computer stay on it.** If a frame uses a font installed on your computer (like in Paper), the helper reads it from your font folders and hands it to the preview at `127.0.0.1`. The helper reads font names and files only, and nothing is sent anywhere.

**Web fonts come from Bunny Fonts.** When a frame uses fonts that aren't installed, like Geist or JetBrains Mono, the preview asks [Bunny Fonts](https://fonts.bunny.net) for them. Bunny receives the viewer's IP address and the font names (not your design), and says it doesn't log or track visitors. Frames that use only system fonts make no such request.

**Images from Paper:** if your frame contains images you placed in Paper (or shader images), the preview loads them straight from Paper (`app.paper.design/file-assets/`, `shaders.paper.design`), as Paper itself does. No referrer is sent. A frame with no images and only system fonts makes no outside requests.

## What's stored, where, and for how long

### On your computer

| What | Where | How long |
|---|---|---|
| Helper, Node.js copy, launcher, uninstaller | `~/.paper-mirror/` (Mac), `%LOCALAPPDATA%\paper-mirror\` (Windows) | Until you uninstall |
| Helper log: start and stop times, "tab opened/closed" events, update notices | `bridge.log` in the same folder | Emptied when the helper restarts after it passes 1 MB, deleted on uninstall |
| Login item | LaunchAgent (Mac), scheduled task or Startup shortcut (Windows) | Until you uninstall |
| How many Paper calls the mirror made each day (last 7 days), and Saver or Live | `usage.json` and `settings.json` in the same folder | Older days drop off automatically, deleted on uninstall |

**Your designs are never stored.** The preview only exists in memory while a mirror tab is open; when the last tab closes, the helper forgets it, and a new tab always shows what Paper shows at that moment. (Older versions kept the last frame in `last-frame.json`; the helper now deletes that file when it starts.) The log never contains your designs, file names, or frame contents. On Mac (and Linux) the folder is readable only by your user account.

### In your browser

| What | Where | How long |
|---|---|---|
| Toolbar position | Local storage | Until you clear site data |

### At Vercel

Vercel keeps standard request logs for your project (time, path, status, and similar), as on any Vercel site: when your mirror page, the helper or the install commands are downloaded. Your frames never reach Vercel. See Vercel's own privacy documentation for details.

## Services it contacts

| Service | When | What it learns |
|---|---|---|
| Your mirror site (Vercel) | When you open the mirror; the helper downloads itself at each start and checks for updates every 2 minutes | Your IP address and standard request details. Never your designs. |
| nodejs.org | Once, when the start command downloads Node.js | Your IP address |
| npm (`registry.npmjs.org`) | npm installs only: when you run `npx pmirror`, at each login, and every 2 minutes to check for updates | Your IP address and the package name. Never your designs. |
| Bunny Fonts | When a frame uses web fonts | The viewer's IP address and the font names |
| Paper (`app.paper.design/file-assets/`, `shaders.paper.design`) | When a frame contains images or shader images | The viewer's IP address and which images |

Nothing else. No referrer is sent with any of these.

## What the helper reads from Paper

Only while a mirror tab is open and not paused, the helper reads:

- your current selection (which file and frame)
- the selected frame's layout and content, as JSX
- your file's basic info: frame names and sizes, layer counts and design tokens, used to notice edits and to style the preview
- a screenshot of a layer, only if the preview can't draw it (or of the whole frame, if it can't be rebuilt)

It doesn't open other files or change your design. The one thing it tells Paper is to clear the "agent is working on this" outline after each read. No design content is kept on disk.

## Deleting everything

1. On each computer, run the uninstall line from [Getting started → Removing the helper](getting-started.md#removing-the-helper). It deletes the helper's folder, log, Node.js copy, and login item.
2. Clear site data for your mirror site in your browser to remove the toolbar position.
3. Delete the Vercel project, **after** step 1. [Security](security.md#if-you-stop-using-paper-mirror) explains why the order matters.

---

[README](../README.md) · [Getting started](getting-started.md) · [How it works](how-it-works.md) · [Troubleshooting](troubleshooting.md) · [Security](security.md) · **Privacy** · [Development](development.md)
