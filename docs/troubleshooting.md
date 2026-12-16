# Troubleshooting

Find what you're seeing below. Most problems come down to one of three things: the helper isn't running, the browser is blocking the connection, or Paper isn't ready.

**Opening the mirror**
- [`localhost:47831` doesn't open](#localhost47831-doesnt-open)
- ["Access to localhost was denied" (HTTP ERROR 403)](#access-to-localhost-was-denied-http-error-403)
- [The mirror site keeps showing the setup page](#the-mirror-site-keeps-showing-the-setup-page)
- ["Paper Mirror is running for a different site"](#paper-mirror-is-running-for-a-different-site)
- ["The Paper Mirror helper stopped"](#the-paper-mirror-helper-stopped)

**The preview**
- [It says "Select a frame in Paper"](#the-preview-says-select-a-frame-in-paper)
- [It says "Paper couldn't render this frame"](#the-preview-says-paper-couldnt-render-this-frame-retrying)
- [It doesn't update](#the-preview-doesnt-update)
- [It looks different from Paper](#the-preview-looks-different-from-paper)
- [There's no button to fit the window](#theres-no-button-to-fit-the-window)
- [Everything gets tiny in a narrow window](#everything-gets-tiny-in-a-narrow-window)
- [Paper shows a robot next to your avatar](#paper-shows-a-robot-next-to-your-avatar)

**Comments and agents**
- [The Send button says "Connect an agent"](#the-send-button-says-connect-an-agent)
- [The button stays on "Waiting for agent"](#the-button-stays-on-waiting-for-agent)
- [The button stays on "Iterating"](#the-button-stays-on-iterating)
- [Your agent isn't in the Agents menu](#your-agent-isnt-in-the-agents-menu)
- [An agent says "Sign in first"](#an-agent-says-sign-in-first)
- [Autopilot stopped, or couldn't do a comment](#autopilot-stopped-or-couldnt-do-a-comment)
- [An agent says "Set up", but not "Connected"](#an-agent-says-set-up-but-not-connected)
- [Codex stops waiting after a minute](#codex-stops-waiting-after-a-minute)
- [Codex won't start after you connected it ("duplicate key")](#codex-wont-start-after-you-connected-it-duplicate-key)

**Installing and running**
- [Install problems](#installing)
- [npx: "could not determine executable to run"](#npx-could-not-determine-executable-to-run)
- ["Paper Mirror needs Node.js 20 or newer"](#paper-mirror-needs-nodejs-20-or-newer)
- [`irm http://localhost:47831/install.ps1`: "Unable to connect"](#irm-httplocalhost47831installps1-unable-to-connect)
- [The localhost page stops when I close the terminal](#the-localhost-page-stops-when-i-close-the-terminal)
- [Port 47831 is in use](#port-47831-is-in-use)

[Still stuck?](#still-stuck)

---

## Start here: run the doctor

```bash
npx pmirror doctor
```

It checks everything Paper Mirror needs (Node.js, Paper Desktop with a design file, the helper and its port, Autopilot and the agent it runs, your Claude Code's version, the agents connected to Paper Mirror, the login item, updates) and says what to do about each problem. It only reads: it never changes an agent's settings or turns Autopilot on or off, and it costs no Paper calls. It works for Vercel installs too.

## Two quick checks

**Is the helper running?** Open http://127.0.0.1:47831/status in your browser. If it's running, you'll see something like `{"app":"paper-mirror","version":"0.7.4","allowed":true,…}`. If the page doesn't load, the helper isn't running.

**What does the helper's log say?**

```bash
tail -n 50 ~/.paper-mirror/bridge.log                                  # Mac
```

```powershell
Get-Content "$env:LOCALAPPDATA\paper-mirror\bridge.log" -Tail 50      # Windows
```

The log only exists for installed helpers. When you run it in a terminal (`npx pmirror` or "Just this time"), the messages appear in that terminal instead.

---

## Opening the mirror

### `localhost:47831` doesn't open

The browser says "This site can't be reached", "Unable to connect" or `ERR_CONNECTION_REFUSED`. **The helper isn't running.**

- **Installed it?** Log out and back in. On a Mac you can also restart it with:

  ```bash
  launchctl kickstart -k gui/$(id -u)/app.papermirror.helper
  ```

- **Ran `npx pmirror` without `install`?** That only runs until you close its terminal window. Run `npx pmirror install` so it runs in the background and starts at login.

- **Still nothing?** Check the log (above) for an error.

### "Access to localhost was denied" (HTTP ERROR 403)

Chrome shows this when an older helper (before 0.5.8) refused to open its page from a link, for example a link in a chat, a README or the setup page. Typing the address worked; clicking a link didn't.

- **Update the helper.** Installed helpers update by themselves within a few minutes, or when you log out and back in. If you run it in a terminal, stop it and run `npx pmirror@latest`.
- **Meanwhile,** type `localhost:47831` into the address bar instead of clicking a link.

### The mirror site keeps showing the setup page

This is your Vercel site saying it can't find the helper.

**The helper isn't running.**
- Installed it? Log out and back in, or on a Mac run `launchctl kickstart -k gui/$(id -u)/app.papermirror.helper`.
- Using "Just this time"? The terminal window must stay open. Run the line again.

**Chrome or Edge blocked the connection.** If you dismissed or denied the "connect to devices on your local network" prompt, the page can't reach the helper. Click the icon at the left of the address bar, open **Site settings**, allow local network access (its exact name depends on your Chrome version), and reload.

**You're using Safari.** Safari doesn't let secure websites reach programs on your computer. Open http://localhost:47831 instead.

**A browser extension is blocking it.** Privacy or ad-blocking extensions sometimes block requests to `127.0.0.1`. Try a private window with extensions off.

### "Paper Mirror is running for a different site"

A helper is running, but it was installed or started for another mirror site address. That happens if you redeployed under a new name or have two copies. Remove the old helper with the line under **Remove the helper** on the setup page (or close its terminal window), then install again from the site you want.

### "The Paper Mirror helper stopped"

The helper was running and then went away: its terminal window was closed, it crashed, or it was uninstalled. Install it once so it restarts by itself, or run the line again. If it keeps stopping, check the log.

---

## The preview

### The preview says "Select a frame in Paper"

**Nothing is selected.** Click a frame or artboard in Paper's canvas or layers panel. Selecting a layer inside a frame works too. If you select several frames, the mirror shows one and adds a menu to switch between them.

**Or the helper can't reach Paper.** The mirror also shows this while Paper is closed, so it never shows a frame from a file that isn't open. When Paper is back, it shows your selection by itself. If it doesn't:
- Make sure **Paper Desktop** (not the web app) is open with a design file. Keep Paper Desktop up to date: it installs the `paper` command the helper connects through.
- Paper's local MCP server needs to be available. If you've turned it off, turn it back on (see Paper's documentation).
- Quit and reopen Paper. The helper reconnects by itself.

### The preview says "Paper couldn't render this frame. Retrying…"

Paper answered, but the export failed or wasn't static markup.
- Wait for the next refresh. It's often temporary while Paper is busy.
- Very large frames (over 4 MB of export) are refused. Try a smaller frame.
- If one particular frame always fails, please [open a bug report](https://github.com/maybepratikk/paper-mirror/issues/new?template=bug_report.yml) describing what's in it (no need to share the design itself).

### The preview doesn't update

- **Is it paused?** The toolbar shows a play button when it is. Press <kbd>Space</kbd> or click it. The mirror also pauses by itself after 5 minutes without activity, and goes on when you come back to it. With Paper in front and the mirror beside it, rest your pointer on the mirror or click it.
- **Saver mode** shows colour and text-only edits when you rest your pointer on the mirror (not in Safari), come back to it or press <kbd>R</kbd>. On Paper Pro, edits to what you have selected show by themselves within about 5 seconds while the mirror is on screen, and anything else within 30. Switch to **Live** (click the leaf in the toolbar) if you want them to follow on their own.
- **Live mode** shows edits to what you have selected within about 2 seconds. Someone else's colour and text edits can take up to 30: press <kbd>R</kbd> to see them now.
- **Paper's weekly limit.** If the toolbar says Paper's weekly MCP limit is used up, the mirror keeps the last frame until the limit resets (Paper's message gives the date). Paper Pro raises the limit.
- **A different frame?** The preview stays on the frame you were working in until you select another frame, and in Saver until you then come back to the mirror.

### The preview looks different from Paper

- **Fonts:** fonts installed on your computer and fonts from the Google Fonts catalogue load, like in Paper. A font that's neither shows in Inter instead.
- **Images:** only images stored in Paper (or inline images) are shown.
- **Effects:** a few CSS effects Paper supports may look different, or be dropped, in a browser. Check on the device you care about.
- **Layout on narrow screens:** see [Adapting to the window](how-it-works.md#adapting-to-the-window). It's a best guess from how the frame is built.
- **Not at your design's width?** Press <kbd>F</kbd> to see it at exactly the width you designed.

### There's no button to fit the window

The arrows are hidden when there's nothing to switch. That's a small frame inside another one, like a card, or a frame that doesn't get wider than its design, in a window that has room for it. Make the window narrower than the design and they're there. To let a frame fill a wider window, use auto layout with fill width in Paper. [Which frames adapt](how-it-works.md#adapting-to-the-window).

### Everything gets tiny in a narrow window

The frame is placed by hand, without auto layout, so nothing says what should go where when there's less room. The mirror draws all of it smaller instead. Press <kbd>F</kbd> for its real size, with scrolling. To make it adapt, use auto layout with fill width in Paper.

### Paper shows a robot next to your avatar

While the mirror is on, Paper shows a robot next to your avatar, and moving dots by the name of the frame you're on. That's Paper Mirror reading your frame, and it never changes your design. Anyone else in the file sees it too.

- **It goes within a second or two** when you pause the mirror, when you close it or can't see it (another tab in front, its window minimized or on another desktop), and when it pauses by itself after 5 minutes without activity.
- **In Saver on the free plan it can come and go.** Saver reads less often there, and Paper takes the robot away 40 seconds after the last read.
- **What you've selected turns grey for a moment** each time it's read, which is often in Live, and every 3 to 5 seconds in Saver on Paper Pro. To turn that off, turn on **Reduce agent animations** in Paper, next to Layout guides and Multiplayer cursors in its menu.
- **Still there with the mirror paused or closed?** Then another agent is working in your file.

---

## Comments and agents

### The Send button says "Connect an agent"

Nothing can take your comments yet. Click it, then **Connect** an agent. Your comments stay as drafts until then. Connect Claude Code, Codex or Gemini CLI in the menu that click opens and they go at once, with no second Send.

### The button stays on "Waiting for agent"

The comments were sent, and no agent has picked them up yet. Connected isn't the same as waiting. Ask your agent: *"Wait for my Paper Mirror comments and make the changes."* It gets the ones you've already sent.

To take them all back, click the button (it reads **Cancel**): they're drafts again. To change one, click its pin and edit or delete it.

Connecting an agent doesn't take comments that are already waiting: Autopilot only takes what you send while it's on. To give them to it, click **Cancel**, then Send again.

### The button stays on "Iterating"

An agent picked the comments up and hasn't resolved them yet.

- **Using your own agent?** Look at its chat: it may be asking you something, or it stopped before calling `resolve_comments`. Ask it to resolve the ones it has done. The mirror can't stop an agent that has the comments: stop it in its chat. If you quit the agent, about 15 seconds later its comments say **Waiting for agent** again, with Cancel, and the next agent (or Autopilot) gets them.
- **Using Autopilot?** Open the Agents menu (the plug) to see what it's doing. To stop it, click the button (it reads **Cancel**): this file's comments come back as drafts, and it goes on with any other file's. It also stops by itself after 15 minutes, or when the helper stops. Either way, what it didn't finish comes back as drafts. If the helper stopped, it's picked up again about 15 seconds after the helper is back: by an agent that's waiting, or else by Autopilot if it's on. Otherwise it says **Waiting for agent**, with Cancel.
- To change a comment, click its pin and edit it. It becomes a draft, and the agent's resolve leaves it alone.

### Your agent isn't in the Agents menu

An agent is listed when the helper finds its command:

- **Claude Code:** `claude` (`claude.exe` on Windows). Having only the Claude desktop app isn't enough.
- **Codex:** `codex`, the Codex plugin's own copy (`~/.codex/plugins/.plugin-appserver/codex`), or the one inside the ChatGPT app on a Mac.
- **Gemini CLI:** `gemini`.
- **Cursor:** the Cursor app.

The helper looks in your `PATH` and in `~/.local/bin`, `/opt/homebrew/bin` and `/usr/local/bin` (and `~/.claude/local` for Claude Code). Install the agent, then reload the mirror.

### An agent says "Sign in first"

You're not signed in to that agent, or its sign-in ran out. Click **Sign in** (for Claude Code and Codex, **Connect** does this too): the agent's own sign-in page opens in your browser, and the row says **Finish signing in in your browser** until you've approved there. For Gemini CLI, a Terminal window opens instead: choose **Login with Google**. The row changes by itself once you're in. Paper Mirror never sees your password.

If the row goes back to **Sign in** without your browser opening, sign in from a terminal instead (`claude auth login` or `codex login`), then reopen the Agents menu. Codex signs in on port 1455, so a sign-in already open in another window stops this one.

### Autopilot stopped, or couldn't do a comment

Hover the Send button for the reason. If it says **Update Claude Code**, yours is older than 2.0.31: run `claude update`. If it says **Sign in to** your agent, see [above](#an-agent-says-sign-in-first). If it says **Codex can't use any of its models with your account**, Codex refused its own default model and each model it lists for your account: check your plan in Codex.

Otherwise, check that Paper Desktop is open on the file, and that your agent works in a terminal (you're signed in, and your plan's limit isn't used up). Then press Send again.

### An agent says "Set up", but not "Connected"

It reads its settings when it starts. Quit and reopen it. If it still doesn't connect, click **Disconnect**, then **Connect** again.

### Codex stops waiting after a minute

Some versions of Codex limit one tool call to about a minute, too short for a wait. **Connect** sets a longer limit for you. If you added the server by hand, add `tool_timeout_sec = 300` to Paper Mirror's entry in `~/.codex/config.toml`.

### Codex won't start after you connected it ("duplicate key")

Before 0.7.6, Connect could add a second Paper Mirror entry to `~/.codex/config.toml` when one was already there in another form, like `pmirror = { … }` on one line. Codex refuses a file with the same entry twice.

To fix it, open `~/.codex/config.toml` and delete one of the two Paper Mirror entries. Or put back the copy Connect kept: `~/.codex/config.toml.bak-pmirror`. Then click **Connect** again.

---

## Installing

**"Couldn't find a Node.js download"**: your processor or system isn't supported by the current Node.js release. Paper Mirror needs a 64-bit Mac (Apple silicon or Intel) or 64-bit Windows (x64 or ARM).

**"The Node.js download didn't match its checksum"**: the download was corrupted, or something between you and nodejs.org changed it. Run the line again. If it keeps happening, check your network (proxies or filters can cause this).

**`curl: (22) The requested URL returned error: 404`** or **401**: the site address is wrong, or you used a protected preview address. Use your project's production address.

**Mac: the Background Items notice doesn't name a developer**: the helper is a script, not a signed app, so macOS has no developer name to show. That's expected. You can review it under System Settings → General → Login Items.

**Mac: the helper doesn't start at login**: check **System Settings → General → Login Items** and make sure it's allowed to run in the background.

**Windows: "running scripts is disabled on this system"**: some managed PCs block PowerShell scripts with a group policy. The install line already asks to bypass the policy for itself, but an administrator policy can override that. Use **Just this time**, or ask your IT team.

**Windows: it used the Startup folder instead of a scheduled task**: that's expected on PCs that don't let standard users create logon tasks. It works the same way.

**Windows: a window flashes at sign-in**: the launcher starts hidden, but Windows may briefly show a PowerShell window. It closes by itself.

## npx: "could not determine executable to run"

npx cached an old or placeholder version. Run `npx pmirror@latest`. If it still fails, clear npx's cache and try again:

```bash
rm -rf ~/.npm/_npx
```

**Used `npx paper-mirror` before?** The package is now called `pmirror`. Use `npx pmirror`. An installed helper switches over by itself.

## `irm http://localhost:47831/install.ps1`: "Unable to connect"

Install scripts come from a Vercel mirror site, never from `localhost:47831` (the helper, which isn't running yet). Older versions showed this command on the localhost page by mistake. Install from npm instead, in PowerShell, Terminal or Command Prompt:

```bash
npx pmirror install
```

It needs [Node.js](https://nodejs.org) 20 or newer. With your own Vercel site, use the command your site shows instead.

## "Paper Mirror needs Node.js 20 or newer"

Your Node.js is older than Paper Mirror supports. Install the current LTS version from [nodejs.org](https://nodejs.org), open a new terminal, and run the command again. `node -v` shows which version you have. No Node.js wanted? A Vercel install downloads its own copy.

## The localhost page stops when I close the terminal

That's how `npx pmirror` works: it runs while its terminal is open. Run `npx pmirror install` instead. The helper then runs in the background and starts at login.

## Port 47831 is in use

"Paper Mirror is already running for a different setup" means a helper is running for a Vercel site while you started one from npm (or the other way round). Only one can run. Uninstall the one you don't want (`npx pmirror uninstall` removes either), then start again.

"Port 47831 is used by another app" means another program is using the port. That's very likely an older Paper Mirror (for example the earlier menu bar app) or a second copy. Quit it and try again.

- Mac: `lsof -i tcp:47831` shows which program has the port.
- Windows: `Get-NetTCPConnection -LocalPort 47831 | Select OwningProcess` gives the process id.

---

## Still stuck?

[Open a bug report](https://github.com/maybepratikk/paper-mirror/issues/new?template=bug_report.yml). It asks for what helps most:

- your operating system and browser
- how you run it (installed from npm, `npx pmirror` in a terminal, or a Vercel site)
- what `npx pmirror doctor` prints
- the Paper Mirror version, from http://127.0.0.1:47831/status
- the last 50 lines of `bridge.log` (it has no designs in it. If Autopilot failed, it has your agent's error message, so read it before you share it)
- what the mirror page says

---

[README](../README.md) · [Getting started](getting-started.md) · [How it works](how-it-works.md) · **Troubleshooting** · [Security](security.md) · [Privacy](privacy.md) · [Development](development.md)
