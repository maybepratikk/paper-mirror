# Security

Paper Mirror reads your designs and runs a small program on your computer, so it's fair to ask what could go wrong. This page lists what Paper Mirror protects against, how, and the risks that remain.

If you find a security problem, please report it privately as described in [SECURITY.md](../SECURITY.md), not in a public issue.

## What you're trusting

When you install Paper Mirror, you're trusting:

1. **The code in your fork.** Your site builds and serves exactly what's in your GitHub repository. Read it, or pin your fork to a version you've reviewed.
2. **Your Vercel account.** The helper downloads updates from your site. Anyone who can deploy to your Vercel project can change the code your helper runs. Protect the account with two-factor authentication.
3. **Your GitHub account,** for the same reason, if Vercel deploys automatically from it.
4. **nodejs.org,** where Node.js comes from (checked against nodejs.org's published checksums).
5. **Bunny Fonts,** for web fonts in the preview. It only serves font files and stylesheets, which the preview's content policy allows for fonts and styles and nothing else.
6. **Paper's shader package** (`@paper-design/shaders-react`, Apache-2.0), bundled into your site at build time and pinned to an exact version. Frames with shaders run it inside the sandboxed preview, allowed by its exact hash.
7. **The npm packages in `package-lock.json`** (React, Babel's parser, esbuild and the rest), fetched from npm at build time and pinned with integrity hashes. Babel's parser reads Paper's export inside the helper.

**Installed from npm instead,** you trust the `pmirror` package on npm and whoever can publish it (the maintainer's npm and GitHub accounts), in place of 1 to 3 above. Releases are published from this repository by GitHub Actions with [provenance](https://docs.npmjs.com/generating-provenance-statements), so npm shows which commit each one was built from. Node.js is your own install. Installed helpers update from npm, so a new release reaches them within minutes while they're running, or when you open the mirror. Check the [package page](https://www.npmjs.com/package/pmirror) and its source on GitHub before installing.

There's no central Paper Mirror server, no account system, and no third party between you and your own deployment.

## Protections

### Installed fonts can't be probed

The helper serves installed fonts a preview uses at `/fonts/<key>/<id>`. The key is random and new at every start, and an id only exists for a face a preview asked for, so a website can't use the helper to list your fonts. It only answers GET requests from the preview frame or your site.

### The helper only listens to this computer

The helper binds to `127.0.0.1`, the loopback address. Other devices on your Wi-Fi, at a café or in an office, can't connect to it, and it doesn't trigger firewall prompts.

### The helper only answers your site

A web page you visit could try to talk to `127.0.0.1:47831`. The helper blocks that:

- **Origin check:** browsers attach an `Origin` header to cross-site requests, and pages can't fake it. The live connection that streams your frame, and the controls (pause, refresh, mode), only accept your site's origin (and the helper's own `localhost:47831` page). Run from npm, the helper has no site and accepts only its own page. Anything else gets `403`.
- **No-Origin requests from other sites:** some requests (like an `<img>` tag) carry no `Origin`. The helper checks the browser's `Sec-Fetch-Site` header and refuses those requests to the live connection and the controls when they come from another site. Without this, a hostile page could keep a connection open and make the helper read Paper in the background, even though it couldn't see the result.
- **Its own page opens from anywhere:** the files of the `localhost:47831` page are public (the same ones on npm and your site), so the helper serves them however you get there: typed, from the terminal, or from a link in a chat, a README or the setup page. A site that links to it can't show it inside its own page or reach into the tab it opens.
- **DNS rebinding:** an attacker's domain could be made to point at `127.0.0.1`. The helper rejects any request whose `Host` isn't `127.0.0.1:47831` or `localhost:47831`.
- **CORS:** the helper only sends `Access-Control-Allow-Origin` for your site, so no other page can read its responses.

The one exception is `GET /status`, which any page can call. It only says that a Paper Mirror helper exists and whether the calling site is allowed. That lets your setup page tell "not running" apart from "running for another site". It doesn't reveal your site's address, your designs, or anything about Paper. It does include the helper's version, so a website can tell that a visitor has Paper Mirror running.

### Paper is only read while you're looking

The helper reads Paper only while a mirror tab from your site holds an open connection. With no tab open, it makes no Paper calls, even though it's running. Paused means no calls too. See [How it works → When Paper is read](how-it-works.md#when-paper-is-read).

### Rendered frames can't run code

Paper's export is never executed. The helper parses it and rebuilds the page from an allow-list of static HTML and SVG ([details](how-it-works.md#from-jsx-to-a-safe-web-page)):

- no scripts from the design, event handlers, iframes, embeds, forms that submit, or expressions. The only scripts a frame may run are one small script of Paper Mirror's own (shortcuts, scroll position, comment pins, a prototype's links and fields with `?prototype`, and showing edits) and, for frames with shaders, Paper's shader package. Each is allowed by its exact hash
- shader settings are plain data (numbers, colours, text), never code
- images only from Paper's own storage, Paper's screenshots, or inline data
- a strict Content Security Policy on every frame
- shown in a sandboxed iframe without same-origin access, so even a malicious frame couldn't touch the mirror page, your cookies, or the helper

### The mirror pages are locked down

The mirror page carries a Content Security Policy that only allows its own scripts, connections to your site and the helper, and fonts from Bunny Fonts and the helper. They can't be embedded in other sites (`X-Frame-Options: DENY`), they send no referrer, and the browser is told not to guess file types.

### Comments, agents and Autopilot

- **Only your mirror page can write comments,** connect an agent or turn on Autopilot. These requests go through the same origin checks as the live connection.
- **Connect changes one entry in one file,** only when you click it: `~/.claude.json`, `~/.codex/config.toml` or `~/.cursor/mcp.json`. The old file is kept next to it, ending in `.bak-pmirror`. **Disconnect** removes the entry. A file that isn't valid JSON (or TOML, for Codex) is left as it is.
- **Autopilot is off until you turn it on,** and only runs when you send comments or ask for a prototype (only with `?prototype` in the mirror's address, until it launches). Its limits are [below](#what-autopilot-can-and-cant-do).
- **`pmirror mcp` can't read your designs.** It only lists, waits for and resolves comments, and saves the links of a prototype (with `?prototype`). What it hands the agent is what the helper gave it: each comment with its layer, and for a prototype, the outline of the frames you selected.

### What Autopilot can and can't do

Autopilot runs your own Claude Code in the background (`claude -p`), without asking you anything. It gets Paper's tools and Paper Mirror's, and none of Claude Code's own.

**It can**

- read and change the Paper file that's open, with all of Paper's tools, without asking first. Those tools can also save exports to your Downloads folder, and place an image from your computer in a design.
- list and resolve the comments you've sent, and link the frames of a prototype you asked for (with `?prototype`)

**It can't**

- run commands
- open, search, create or edit files on your computer, other than through Paper as above
- fetch or search the web
- use your other MCP servers
- run for more than 15 minutes (you can stop it sooner with Cancel)

Hooks you've set up in Claude Code still run, as in any of its sessions. Claude Code also keeps its own record of each run ([Privacy](privacy.md#on-your-computer)).

**Up to version 0.7.2,** Autopilot could also read files in your computer's temporary folder, and others if your Claude Code settings allowed it.

### The install scripts

- They contain only your site's address, which is checked to be a plain host name before it's written into a script. A crafted address can't inject commands.
- The Node.js download is checked against nodejs.org's SHA-256 checksum. A failed check stops the install and deletes the file.
- Nothing is installed system-wide. No admin password or `sudo` is needed or asked for.
- On Windows, the helper runs with your normal user rights (`RunLevel Limited`).
- You can read exactly what runs by opening the script's address in your browser before pasting.

## Risks that remain

These are inherent in the design. Knowing them helps you decide whether Paper Mirror fits your situation.

### Pasting a command into a terminal

`curl … | sh` and `irm … | iex` run a script from the internet. That's only as trustworthy as the site serving it. Here, it's your own deployment. Don't paste a Paper Mirror install line from a site you don't control or trust.

### Installed helpers update themselves from your site

This keeps everyone current, but it means **whoever controls your site's address controls the code your helper runs** at the next login or update check. That's why your Vercel and GitHub accounts matter.

#### If you stop using Paper Mirror

**Uninstall the helper on every computer before you delete the Vercel project.** Once a `*.vercel.app` name is free, someone else could claim it and serve their own `bridge.mjs` to helpers that are still installed. The same goes for a custom domain you let expire.

### npm installs update from npm

Helpers installed with `npx pmirror install` take each new release of the `pmirror` package, and never go back to an older one. Whoever can publish that package controls the code those helpers run. To stay on a version you've reviewed, use the Vercel route with your own fork instead.

### The checksum comes from the same place as Node.js

The Node.js checksum is fetched from nodejs.org over HTTPS, the same source as the download. It protects against corrupted or tampered downloads in transit, but not against nodejs.org itself being compromised.

### Plain HTTP on localhost

The helper serves `http://` on `127.0.0.1`. Traffic never leaves your computer, so this is normal for local tools, but other programs running under your user account could also connect to the helper. They could equally talk to Paper directly, so the helper doesn't widen what local programs can already do.

### An agent acts on your design

An agent working on your comments can change or delete things in the open Paper file, and Autopilot does it without asking first. Keep a copy of anything you can't afford to lose. Text in a design also reaches the agent, so a file from someone you don't trust could contain instructions aimed at it. [Autopilot's limits](#what-autopilot-can-and-cant-do) narrow what those could do, but don't rule everything out: leave it off when you work on files you don't trust. An agent you run yourself has whatever access you've given it.

If you host your own copy, your site is allowed to do what the mirror page does, including turning Autopilot on. That's one more reason to protect the accounts behind it.

### Browser permission prompts

Chrome and Edge ask before letting a website reach devices on your local network. Allowing it for your mirror site is needed for desktop previews. Only allow it for sites you trust.

## Hardening checklist

- [ ] Turn on two-factor authentication for GitHub and Vercel (and npm, if you publish your own package).
- [ ] Keep your fork private if you change it in ways you don't want public.
- [ ] Review changes before syncing your fork with upstream.
- [ ] Uninstall the helper on every computer before deleting your Vercel project or domain.
- [ ] On shared computers, use **Just this time** instead of **Install once**.
- [ ] Turn Autopilot off when you open a Paper file from someone you don't trust.

---

[README](../README.md) · [Getting started](getting-started.md) · [How it works](how-it-works.md) · [Troubleshooting](troubleshooting.md) · **Security** · [Privacy](privacy.md) · [Development](development.md)
