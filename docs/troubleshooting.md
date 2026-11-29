# Troubleshooting

Find what you're seeing below. Most problems come down to one of three things: the helper isn't running, the browser is blocking the connection, or Paper isn't ready.

**First, check whether the helper is running.** Open http://127.0.0.1:47831/status in your browser. If it's running, you'll see something like `{"app":"paper-mirror","version":"0.3.0","allowed":true,…}`. If the page doesn't load, the helper isn't running.

**Read the helper's log:**

- Mac: `tail -n 50 ~/.paper-mirror/bridge.log`
- Windows (PowerShell): `Get-Content "$env:LOCALAPPDATA\paper-mirror\bridge.log" -Tail 50`

(The log only exists for installed helpers. With "Just this time", the messages appear in the terminal window.)

---

## The mirror site keeps showing the setup page

**The helper isn't running.**
- Installed it? Log out and back in, or on a Mac run `launchctl kickstart -k gui/$(id -u)/app.papermirror.helper`.
- Using "Just this time"? The terminal window must stay open. Run the line again.

**Chrome or Edge blocked the connection.** If you dismissed or denied the "connect to devices on your local network" prompt, the page can't reach the helper. Click the icon at the left of the address bar, open **Site settings**, allow local network access (its exact name depends on your Chrome version), and reload.

**You're using Safari.** Safari doesn't let secure websites reach programs on your computer. Open http://localhost:47831 instead.

**A browser extension is blocking it.** Privacy or ad-blocking extensions sometimes block requests to `127.0.0.1`. Try a private window with extensions off.

## "Paper Mirror is running for a different site"

A helper is running, but it was installed or started for another mirror site address. That happens if you redeployed under a new name or have two copies. Remove the old helper with the line under **Remove the helper** on the setup page (or close its terminal window), then install again from the site you want.

## "The Paper Mirror helper stopped"

The helper was running and then went away: its terminal window was closed, it crashed, or it was uninstalled. Install it once so it restarts by itself, or run the line again. If it keeps stopping, check the log.

## The preview says "Select a frame in Paper"

**Nothing usable is selected.** Click a frame or artboard in Paper's canvas or layers panel. Selecting a layer inside a frame works too. Selecting several things at once doesn't.

**Or the helper can't reach Paper.** The mirror also shows this page while Paper is closed, so it never shows a frame from a file that isn't open. When Paper is back, it shows your selection by itself. If it doesn't:
- Make sure **Paper Desktop** (not the web app) is open with a design file. Keep Paper Desktop up to date: it installs the `paper` command the helper connects through.
- Paper's local MCP server needs to be available. If you've turned it off, turn it back on (see Paper's documentation).
- Quit and reopen Paper. The helper reconnects by itself.

## The preview says "Paper couldn't render this frame. Retrying…"

Paper answered, but the export failed or wasn't static markup.
- Wait for the next refresh. It's often temporary while Paper is busy.
- Very large frames (over 4 MB of export) are refused. Try a smaller frame.
- If one particular frame always fails, please open an issue with what's in it (no need to share the design itself).

## The preview doesn't update

- Is it **paused**? The toolbar says **Resume** when it is. Press <kbd>Space</kbd>.
- In **Saver** mode, colour and text-only edits show when you come back to the mirror tab or press <kbd>R</kbd>. Switch to **Live** (click **Paper Mirror ●**) if you want them to follow on their own.
- If the toolbar says Paper's **weekly MCP limit** is used up, the mirror keeps the last frame until the limit resets (Paper's message gives the date). Paper Pro raises the limit.
- Are you editing a **different frame** from the one shown? The preview stays on the frame you were working in until you select another top-level frame.

## The preview looks different from Paper

- **Fonts:** fonts from the Google Fonts catalogue load automatically. Custom or paid fonts only show if they're installed on the device showing the preview.
- **Images:** only images stored in Paper (or inline images) are shown.
- **Effects:** a few CSS effects Paper supports may look different, or be dropped, in a browser. Check on the device you care about.
- **Layout on narrow screens:** see [Responsive previews](how-it-works.md#responsive-previews). Desktop layouts are stacked on narrow screens by a best-effort rule.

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

- **npx cached an old or placeholder version.** Run `npx pmirror@latest`. If it still fails, clear npx's cache with `rm -rf ~/.npm/_npx` and try again.

**Used `npx paper-mirror` before?** The package is now called `pmirror`. Use `npx pmirror`. An installed helper switches over by itself.

## The localhost page stops when I close the terminal

That's "just this time". Run `npx pmirror install` to keep the helper running and start it at login.

## Port 47831 is in use

"Paper Mirror is already running for a different setup" means a helper is running for a Vercel site while you started one from npm (or the other way round). Only one can run. Uninstall the one you don't want (`npx pmirror uninstall` removes either), then start again.

"Port 47831 is used by another app" means another program is using the port. That's very likely an older Paper Mirror (for example the earlier menu bar app) or a second copy. Quit it and try again.

- Mac: `lsof -i tcp:47831` shows which program has the port.
- Windows: `Get-NetTCPConnection -LocalPort 47831 | Select OwningProcess` gives the process id.

## Still stuck?

Open an issue and include:
- your operating system and browser
- "Install once" or "Just this time"
- the last 50 lines of `bridge.log` (no design content is in it)
- what the mirror page says
