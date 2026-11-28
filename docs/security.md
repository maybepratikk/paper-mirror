# Security

Paper Mirror reads your designs and runs a small program on your computer, so it's fair to ask what could go wrong. This page lists what Paper Mirror protects against, how, and the risks that remain.

If you find a security problem, please report it privately to the repository owner (for example through GitHub's **Security → Report a vulnerability**) rather than in a public issue.

## What you're trusting

When you install Paper Mirror, you're trusting:

1. **The code in your fork.** Your site builds and serves exactly what's in your GitHub repository. Read it, or pin your fork to a version you've reviewed.
2. **Your Vercel account.** The helper downloads updates from your site. Anyone who can deploy to your Vercel project can change the code your helper runs. Protect the account with two-factor authentication.
3. **Your GitHub account,** for the same reason, if Vercel deploys automatically from it.
4. **nodejs.org,** where Node.js comes from (checked against nodejs.org's published checksums).
5. **Upstash,** if you turn on phone previews. It stores compressed frames for up to 30 minutes.
6. **Bunny Fonts,** for web fonts in the preview. It only serves font files and stylesheets, which the preview's content policy allows for fonts and styles and nothing else.
7. **Paper's shader package** (`@paper-design/shaders-react`, Apache-2.0), bundled into your site at build time and pinned to an exact version. Frames with shaders run it inside the sandboxed preview, allowed by its exact hash.

There's no central Paper Mirror server, no account system, and no third party between you and your own deployment.

## Protections

### The helper only listens to this computer

The helper binds to `127.0.0.1`, the loopback address. Other devices on your Wi-Fi, at a café or in an office, can't connect to it, and it doesn't trigger firewall prompts.

### The helper only answers your site

A web page you visit could try to talk to `127.0.0.1:47831`. The helper blocks that:

- **Origin check:** browsers attach an `Origin` header to cross-site requests, and pages can't fake it. The helper only accepts your site's origin (and its own `localhost:47831` page). Anything else gets `403`.
- **No-Origin requests from other sites:** some requests (like an `<img>` or `<script>` tag) carry no `Origin`. The helper checks the browser's `Sec-Fetch-Site` header and refuses those requests when they come from another site. Without this, a hostile page could keep a connection open and make the helper read Paper in the background, even though it couldn't see the result.
- **DNS rebinding:** an attacker's domain could be made to point at `127.0.0.1`. The helper rejects any request whose `Host` isn't `127.0.0.1:47831` or `localhost:47831`.
- **CORS:** the helper only sends `Access-Control-Allow-Origin` for your site, so no other page can read its responses.

The one exception is `GET /status`, which any page can call. It only says that a Paper Mirror helper exists and whether the calling site is allowed. That lets your setup page tell "not running" apart from "running for another site". It doesn't reveal your site's address, your designs, or anything about Paper.

### Paper is only read while you're looking

The helper reads Paper only while a mirror tab from your site holds an open connection. With no tab open, it makes no Paper calls, even though it's running. Paused means no calls too. See [How it works → When Paper is read](how-it-works.md#when-paper-is-read).

### Rendered frames can't run code

Paper's export is never executed. The helper parses it and rebuilds the page from an allow-list of static HTML and SVG ([details](how-it-works.md#from-jsx-to-a-safe-web-page)):

- no scripts, event handlers, iframes, embeds, forms that submit, or expressions
- images only from Paper's own storage or inline data
- a strict Content Security Policy on every frame
- shown in a sandboxed iframe without same-origin access, so even a malicious frame couldn't touch the mirror page, your cookies, or the helper

This matters for the phone relay too: whatever arrives through it is shown in the same sandbox.

### The mirror pages are locked down

The mirror and phone pages carry a Content Security Policy that only allows their own scripts and connections to your site and the helper. They can't be embedded in other sites (`X-Frame-Options: DENY`), they send no referrer, and the browser is told not to guess file types.

### Phone links

- Each phone link holds a random 256-bit secret, created in your browser.
- The secret is in the part of the URL after `#`. Browsers don't send that part to servers, so it doesn't show up in Vercel's request logs. The phone page sends it in a request header instead.
- Only the computer that first used a link (the one holding its separate 256-bit write key) can send frames to it. Someone with only the phone link can watch but can't change what it shows.
- Your Redis store holds a SHA-256 hash of the link, not the link itself.
- **New link** in the phone dialog turns off the old link.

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

### The checksum comes from the same place as Node.js

The Node.js checksum is fetched from nodejs.org over HTTPS, the same source as the download. It protects against corrupted or tampered downloads in transit, but not against nodejs.org itself being compromised.

### Plain HTTP on localhost

The helper serves `http://` on `127.0.0.1`. Traffic never leaves your computer, so this is normal for local tools, but other programs running under your user account could also connect to the helper. They could equally talk to Paper directly, so the helper doesn't widen what local programs can already do.

### Phone links are bearer secrets

Anyone who gets your phone link (a screenshot of the QR code, a shared bookmark) can see your current frame while your mirror tab is open. Use **New link** if a link might have leaked.

### Browser permission prompts

Chrome and Edge ask before letting a website reach devices on your local network. Allowing it for your mirror site is needed for desktop previews. Only allow it for sites you trust.

## Hardening checklist

- [ ] Turn on two-factor authentication for GitHub and Vercel.
- [ ] Keep your fork private if you change it in ways you don't want public.
- [ ] Review changes before syncing your fork with upstream.
- [ ] Use **New link** if a phone link might have been shared.
- [ ] Uninstall the helper on every computer before deleting your Vercel project or domain.
- [ ] On shared computers, use **Just this time** instead of **Install once**.
