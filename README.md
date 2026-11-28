# Paper Mirror

See the frame you're designing in [Paper](https://paper.design) as a live web page, in any browser on your computer or your phone. Free, open source, and self-hosted on your own Vercel account. No accounts, no sign-in, and no app to download.

## How it works

Paper only shares designs with programs running on your own computer, and it refuses requests from web pages. So Paper Mirror has two parts:

- **Your mirror site**, hosted on Vercel. This is the page you open, on desktop or phone.
- **A small helper** that runs in a terminal window on your computer. It's the only part that talks to Paper. It reads your selected frame, turns it into safe HTML, and hands it to your open mirror tab.

```
Paper Desktop ──▶ helper (your computer) ──▶ mirror tab (your browser)
                                                   │
                                                   └──▶ your Vercel site ──▶ phone
```

The helper only reads from Paper while a mirror tab is open. Close the tab and it stops right away.

## Set up your site (once, about 5 minutes)

1. Fork this repository on GitHub.
2. In Vercel, choose **Add New → Project** and import your fork. Keep the default settings and deploy.
3. Optional, for phone previews: in your Vercel project open **Storage**, create a free **Upstash Redis** database, connect it to the project, and redeploy. Desktop previews work without it.

Your site is now at something like `https://your-mirror.vercel.app`. Bookmark it.

## Install the helper (once per computer)

Open your mirror site. If the helper isn't running, the page shows what to paste. Choose **Install once** (recommended):

- **Mac:** open Terminal and paste `curl -fsSL https://your-mirror.vercel.app/install | sh`
- **Windows:** open PowerShell and paste `powershell -c "irm https://your-mirror.vercel.app/install.ps1 | iex"`

That's it. The helper now starts by itself whenever you log in, and you can close the terminal window. On macOS 13 and later you'll see a "Background Items Added" notice. That's the helper, and it's listed under **System Settings → General → Login Items**.

Prefer not to install anything? Choose **Just this time** on the setup page instead (`/start` instead of `/install`). The helper then runs only while that terminal window stays open.

## Every day

1. Open Paper and your design file.
2. Open your mirror site. It connects to the helper by itself.
3. Select a frame in Paper. The preview updates every 10 seconds while you work. Press **Space** to pause or resume.
4. For your phone, click the phone icon in the toolbar and scan the QR code. The phone link keeps working on later days, so you can bookmark it on the phone.

When you're done, close the tab. The helper keeps running quietly but stops reading from Paper as soon as no mirror tab is open.

### What installing does

- It downloads its own copy of Node.js from nodejs.org, checks it against nodejs.org's published SHA-256 checksum, and keeps it in `~/.paper-mirror` (Mac) or `%LOCALAPPDATA%\paper-mirror` (Windows), so system updates can't break it. No admin password is needed.
- **Mac:** it adds a LaunchAgent at `~/Library/LaunchAgents/app.papermirror.helper.plist`. Logs go to `~/.paper-mirror/bridge.log`.
- **Windows:** it adds a per-user scheduled task named "Paper Mirror" that runs at sign-in. If Windows doesn't allow that, it adds a shortcut to your Startup folder instead. Logs go to `%LOCALAPPDATA%\paper-mirror\bridge.log`.
- Every time it starts, it downloads `bridge.mjs` from your site, and it checks for a newer one every 6 hours (only restarting when no mirror tab is open). Redeploying your site updates every installed helper.
- The helper listens on `127.0.0.1:47831` only. Other devices on your network can't reach it, and it only answers your mirror site.

### Remove the helper

- **Mac:** `sh ~/.paper-mirror/uninstall.sh`
- **Windows (PowerShell):** `powershell -ExecutionPolicy Bypass -File "$env:LOCALAPPDATA\paper-mirror\uninstall.ps1"`

This stops the helper, removes the login item, and deletes its folder. The same lines are under **Remove the helper** on the setup page.

**Remove the helper before you delete your Vercel project.** An installed helper downloads its code from your site's address. If you delete the project, someone else could claim that address later.

### Browser notes

- **Chrome and Edge** may ask to let your site connect to devices on your local network. Choose **Allow**. That's how the page reaches the helper on your own computer.
- **Safari** blocks secure (https) sites from reaching the helper. Open `http://localhost:47831` in Safari instead. It's the same page, served by the helper.
- **Firefox** works like Chrome.

## Privacy

- Desktop previews never leave your computer: Paper → helper → browser tab.
- Phone previews go through **your own** Vercel site and Redis store. Each frame is gzipped and stored for at most 30 minutes after your tab last checked in. Nothing is kept once it expires.
- The phone link is the only key, so anyone with it can see the frame while your tab is open. Use **New link** in the phone dialog to replace it.
- Rendered frames only allow a fixed set of HTML tags, never scripts or event handlers, and are shown in a sandboxed frame.

## Limits

- Each refresh uses about three Paper MCP calls. Change the pace with `--interval` (2–300 seconds) if you run the helper yourself.
- Fonts show only if the viewing device has them installed. Images from Paper's file assets load normally.
- Phone previews poll every 2 seconds while the phone page is open and visible. Upstash's free plan covers typical daily use; check its current limits if you preview for many hours a day.
- Frames larger than about 700 KB after compression can't be sent to the phone.

## Develop

Requires Node.js 22 or newer.

```bash
npm install
npm test
npm run dev
```

`npm run dev` builds the site, serves it at `http://localhost:3000` the way Vercel would (with an in-memory store instead of Redis), and runs the helper for that site. To try the real start line instead, run `npm run dev -- --site-only` and paste `curl -fsSL http://localhost:3000/start | sh` into another terminal. (Using `/install` there registers a real login item for `localhost:3000`; remove it afterwards with the uninstall line.)

| Path | What it is |
| --- | --- |
| `bridge/` | The helper: Paper MCP client, frame renderer, refresh loop, and local server |
| `web/` | The mirror page, the setup page, and the phone page |
| `api/relay.js` | Vercel function that passes frames from your computer to your phone |
| `api/start.js` | Vercel function that serves the Mac and Windows start and install scripts |
| `bridge/install.mjs` | Registers the helper to start at login (LaunchAgent or scheduled task) |
| `scripts/build.mjs` | Builds `web/dist`, including the single-file `bridge.mjs` |
