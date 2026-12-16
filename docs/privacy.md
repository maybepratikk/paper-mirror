# Privacy

Paper Mirror runs on your computer, from npm or from your own Vercel site. There's no Paper Mirror company, server, or account. The preview keeps your designs on your computer. Comments are the exception: when you send them, your AI agent sends what it reads to its own provider ([below](#what-an-agent-sees)).

## Where your design goes

| You use… | Your frame travels | Leaves your computer? |
|---|---|---|
| Desktop preview | Paper → helper → mirror tab | **No** |
| Safari preview (`localhost:47831`) | Paper → helper → Safari | **No** |
| Comments sent to an agent or Autopilot | Helper → your agent → **the agent's provider** (Anthropic for Claude Code, OpenAI for Codex, Google for Gemini CLI) | **Yes**, and only when you send ([below](#what-an-agent-sees)) |

The mirror page itself comes from the helper (npm) or from your Vercel site. Your frames never go to Vercel.

## What's collected

**Nothing is collected for analytics.** Paper Mirror has no telemetry, tracking, crash reporting, cookies, or third-party scripts. The pages load code only from the helper or your own site.

**Fonts installed on your computer stay on it.** If a frame uses a font installed on your computer (like in Paper), the helper reads it from your font folders and hands it to the preview at `127.0.0.1`. The helper reads font names and files only, and nothing is sent anywhere.

**Web fonts come from Bunny Fonts.** When a frame uses fonts that aren't installed, like Geist or JetBrains Mono, the preview asks [Bunny Fonts](https://fonts.bunny.net) for them. Bunny receives the viewer's IP address and the font names (not your design), and says it doesn't log or track visitors. Frames that use only system fonts make no such request.

**Images from Paper:** if your frame contains images you placed in Paper (or shader images), the preview loads them straight from Paper (`app.paper.design/file-assets/`, `shaders.paper.design`), as Paper itself does. No referrer is sent. A frame with no images and only system fonts makes no outside requests.

## What an agent sees

Comments are the one feature where design content can leave your computer, because AI agents run on their provider's servers. When you press **Send**, the agent gets your comments, each with the name, HTML and text of the layer it's on (or of each layer, for a comment about several), and your window's width with the frame's and the layer's size in the mirror. When you press ⌘Z (Ctrl+Z), it gets one done comment back, with its own note on what it changed, to undo it. When you choose **Make a prototype**, it gets the ids and names of the selected frames and a short outline of each: its layers' names, ids and sizes, and the first 60 characters of each text. To make the changes, it then reads the design through Paper's own MCP server. What it reads goes to its provider under your own account and their terms, as it does whenever you use that agent.

Nothing goes to an agent until you send, undo or make a prototype, and nothing goes to Paper Mirror, which has no server. If you don't send comments, none of this applies.

## What's stored, where, and for how long

### On your computer

| What | Where | How long |
|---|---|---|
| Helper, Node.js copy, launcher, uninstaller | `~/.paper-mirror/` (Mac), `%LOCALAPPDATA%\paper-mirror\` (Windows) | Until you uninstall |
| Helper log: start and stop times, "tab opened/closed" events, update notices, and error messages from Paper or Claude Code | `bridge.log` in the same folder | Emptied when the helper restarts after it passes 1 MB, deleted on uninstall |
| Login item | LaunchAgent (Mac), scheduled task or Startup shortcut (Windows) | Until you uninstall |
| How many Paper calls the mirror made each day (last 7 days) | `usage.json` in the same folder | Older days drop off automatically, deleted on uninstall |
| Saver or Live, which agent Autopilot runs (if any), whether **Show what changed** is on, whether you seem to be on Paper Pro, and the last update it tried | `settings.json` in the same folder | Until you uninstall |
| Your comments: what you wrote, when, and where on the layer and the frame you clicked; how the mirror showed it (your window's width, whether the frame fit it, the frame's width there and its design width, and the layer's size); the Paper file, frame and layer ids; the frame's and the layer's names; and the HTML and text of the layer (up to 4,000 and 300 characters), and the same for up to 10 more layers you ⇧-clicked | `comments-….json` in the same folder, one per Paper file, with the agent's note on what it changed (up to 300 characters) once it's done, or its reason (up to 300 characters) when it couldn't do one, and while it's being undone, your earlier words and that note | Until you've read what the agent did, or you delete them. With **Show what changed** off, until the agent resolves them. Deleted on uninstall. |
| Prototype links: for each, the Paper ids of a frame, a layer on it, and the frame it opens and how (or that it's a text field) | `links-….json` in the same folder, one per Paper file | Until you make that prototype again, which replaces them. Deleted on uninstall. What you type in a prototype's fields isn't stored: the mirror tab keeps it in memory until it closes. |
| Claude Code's own record of each Autopilot run, with what it read from the design | Claude Code's folder (`~/.claude/projects`) | As long as Claude Code keeps its sessions. Uninstalling Paper Mirror doesn't remove it. |
| Codex's and Gemini CLI's own logs of an Autopilot run. Codex saves no session for it (`--ephemeral`). | Their folders (`~/.codex`, `~/.gemini`) | As long as they keep them. Uninstalling Paper Mirror doesn't remove them. |
| Paper Mirror's entry in an agent's settings, if you clicked **Connect**, and a copy of the old file (`.bak-pmirror`) | That agent's own settings file | Until you click **Disconnect** (the copy stays). Uninstalling Paper Mirror doesn't remove them. |

**Frames are never stored.** The preview, and the names of its layers while you comment, only exist in memory while a mirror tab is open; when the last tab closes, the helper forgets it, and a new tab always shows what Paper shows at that moment. (Older versions kept the last frame in `last-frame.json`; the helper now deletes that file when it starts.) The log doesn't record your designs, file names, or frame contents. If an Autopilot run fails, it records up to 200 characters of Claude Code's error message. On Mac (and Linux) the folder is readable only by your user account.

### In your browser

| What | Where | How long |
|---|---|---|
| Toolbar position, which frames you set to their design width (only the Paper file and frame ids, up to 200), and whether you've read the two-screens tip | Local storage | Until you clear site data |
| Your own site's address, if you open a Vercel install's helper at `localhost:47831` (so it can show the right command) | Local storage | Until you clear site data, or the helper is an npm install |

### At Vercel

Vercel keeps standard request logs for your project (time, path, status, and similar), as on any Vercel site: when your mirror page, the helper or the install commands are downloaded. Your frames never reach Vercel. See Vercel's own privacy documentation for details.

## Services it contacts

| Service | When | What it learns |
|---|---|---|
| Your mirror site (Vercel) | When you open the mirror; the helper downloads itself at each start and checks for updates every 2 minutes | Your IP address and standard request details. Never your designs. |
| nodejs.org | Once, when the start command downloads Node.js | Your IP address |
| npm (`registry.npmjs.org`) | npm installs: when you run an `npx pmirror` command, at each login, and every 2 minutes to check for updates. Vercel installs: only if you use an `npx pmirror` command. | Your IP address and the package name. Never your designs. |
| Bunny Fonts | When a frame uses web fonts | The viewer's IP address and the font names |
| Paper (`app.paper.design/file-assets/`, `shaders.paper.design`) | When a frame contains images or shader images | The viewer's IP address and which images |

Paper Mirror contacts nothing else. The pages send no referrer. An agent you send comments to has its own connections (its provider, and Paper).

## What the helper reads from Paper

Only while you can see a mirror tab, and it isn't paused, the helper reads:

- your current selection (which file and frame)
- the selected frame's layout and content, as JSX (in Live, and in Saver on Paper Pro, also the selected layer's on its own)
- your file's basic info: frame names and sizes, layer counts and design tokens, used to notice edits and to style the preview
- a screenshot of a layer, only if the preview can't draw it (or of the whole frame, if it can't be rebuilt)
- when you make a prototype, the outline of the frames selected (layer names, sizes and text), for your agent. It's kept in memory only, until the agent has linked them.

It doesn't open other files or change your design; only an agent you send comments to does that. The one thing it tells Paper is to take its own "agent is working" dots off a frame you've left, and off the file when it stops reading. When it connects, it also asks Paper for its list of tools, which says nothing about your designs. The only design content Paper Mirror keeps on disk is the snippet saved with each comment, above.

## Deleting everything

1. If you connected an agent, click **Disconnect** in the Agents menu first, and delete the `.bak-pmirror` copy next to its settings file.
2. On each computer, run the uninstall line from [Getting started → Removing the helper](getting-started.md#removing-the-helper). It deletes the helper's folder, log, Node.js copy, and login item.
3. Clear site data for your mirror site in your browser to remove the toolbar position and other preferences.
4. Delete the Vercel project, **after** step 2. [Security](security.md#if-you-stop-using-paper-mirror) explains why the order matters.

---

[README](../README.md) · [Getting started](getting-started.md) · [How it works](how-it-works.md) · [Troubleshooting](troubleshooting.md) · [Security](security.md) · **Privacy** · [Development](development.md)
