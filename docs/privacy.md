# Privacy

Paper Mirror is self-hosted. There's no Paper Mirror company, server, or account. Your designs only go to places you control, and only when you use the feature that needs them.

## Where your design goes

| You use… | Your frame travels | Leaves your computer? |
|---|---|---|
| Desktop preview | Paper → helper → mirror tab | **No** |
| Safari preview (`localhost:47831`) | Paper → helper → Safari | **No** |
| Phone preview | Paper → helper → mirror tab → **your** Vercel site → **your** Redis → your phone | Yes, to your own Vercel and Upstash accounts |

The mirror page itself is downloaded from your Vercel site, but your frames never go back to it unless phone preview is on.

## What's collected

**Nothing is collected for analytics.** Paper Mirror has no telemetry, tracking, crash reporting, cookies, or third-party scripts. The pages load code only from your own site.

**Web fonts come from Bunny Fonts.** When a frame uses fonts like Geist or JetBrains Mono, the preview asks [Bunny Fonts](https://fonts.bunny.net) for them. Bunny receives the viewer's IP address and the font names (not your design), and says it doesn't log or track visitors. Frames that use only system fonts make no such request.

**One outside request:** if your frame contains images you placed in Paper, the device showing the preview loads them straight from Paper's file storage (`app.paper.design/file-assets/`), as Paper itself does. No referrer is sent. Frames without images make no outside requests.

## What's stored, where, and for how long

### On your computer

| What | Where | How long |
|---|---|---|
| Helper, Node.js copy, launcher, uninstaller | `~/.paper-mirror/` (Mac), `%LOCALAPPDATA%\paper-mirror\` (Windows) | Until you uninstall |
| Helper log: start and stop times, "tab opened/closed" events, update notices | `bridge.log` in the same folder | Cleared when it passes 1 MB, deleted on uninstall |
| Login item | LaunchAgent (Mac), scheduled task or Startup shortcut (Windows) | Until you uninstall |
| Latest rendered frame | The helper's memory only | Until the helper stops. Never written to disk. |

The log never contains your designs, file names, or frame contents.

### In your browser

| What | Where | How long |
|---|---|---|
| Toolbar position | Local storage | Until you clear site data |
| Phone link secret and write key, and whether phone preview is on | Local storage | Until you use **New link** or clear site data |

### In your Redis store (only with phone preview on)

| What | How long |
|---|---|
| Your latest frame, gzipped | 30 minutes after your mirror tab last checked in. Deleted right away when you use **Stop phone preview**, and when you close the tab (if the browser delivers the closing message). |
| A short version tag for that frame, used for "live" or "stopped" | 45 seconds after the last check-in (30 minutes if you stopped sharing) |
| A SHA-256 hash of the write key, so only your computer can update the link | 30 minutes after the last check-in |

Entries are named by a SHA-256 hash of the phone link, so the store never contains the link itself. Only one frame per link is kept, and each new frame replaces the previous one. There's no history.

### At Vercel

Vercel keeps standard request logs for your project (time, path, status, and similar), as on any Vercel site. Phone link secrets aren't in those logs, because they travel after the `#` in the URL and in request headers. Frames are request bodies, which Vercel doesn't log by default. See Vercel's own privacy documentation for details.

## What the helper reads from Paper

Only while a mirror tab is open and not paused, the helper reads:

- your current selection (which file and frame)
- the selected frame's layout and content, as JSX
- your file's basic info, which includes its design tokens (colors, sizes). Only the tokens are used. It's re-read only when the tokens change.
- occasionally, a parent layer's details, to find which frame a selected layer belongs to

It doesn't open other files, export other frames, or write anything back to Paper. Nothing it reads is stored on disk.

## Deleting everything

1. On each computer, run the uninstall line from [Getting started → Removing the helper](getting-started.md#removing-the-helper). It deletes the helper's folder, log, Node.js copy, and login item.
2. Clear site data for your mirror site in your browser to remove the phone link and toolbar position.
3. Delete the Upstash Redis database in your Vercel project's **Storage** tab, or let entries expire within 30 minutes.
4. Delete the Vercel project, **after** step 1. [Security](security.md#if-you-stop-using-paper-mirror) explains why the order matters.
