# Paper Mirror

**See the frame you're designing in [Paper](https://paper.design) as a live web page, on your computer and your phone.**

Select a frame in Paper, and Paper Mirror shows it in your browser as real HTML and CSS: real text, real layout, at real device sizes. It follows your edits, including Paper shaders and web fonts. Scan a QR code and the same frame shows on your phone.

- **Free and open source.** You host your own copy on Vercel's free plan.
- **No accounts.** No sign-up and no login. Nothing is shared with anyone but you.
- **No app to download.** One line in Terminal or PowerShell sets it up on Mac or Windows.
- **Only reads Paper while you're looking.** Close the tab and it stops.
- **Easy on Paper's free plan.** Saver mode spends about one Paper call per update you see. ([why it matters](docs/getting-started.md#saver-and-live))

---

## How it works, in one picture

```mermaid
flowchart LR
  P["Paper Desktop"] --> H["Helper on your computer"]
  H --> T["Mirror tab in your browser"]
  T -. "phone preview (optional)" .-> V["Your Vercel site"]
  V -.-> M["Your phone"]
```

Paper only shares designs with programs running on your computer, and it blocks web pages from asking. So Paper Mirror has two parts:

1. **Your mirror site**, hosted on your own Vercel account. It's the page you open.
2. **A small helper** on your computer. It reads your selected frame from Paper, turns it into safe HTML, and hands it to the open mirror tab. It listens only to your computer and only answers your site.

For phone previews, the mirror tab forwards each frame through your own Vercel site to your phone.

→ The full explanation is in **[How it works](docs/how-it-works.md)**.

## Get started

1. **Fork** this repository and **import it into Vercel**. The default settings work. ([guide](docs/getting-started.md#part-1-put-your-mirror-site-on-vercel))
2. *(Optional, for phones)* Add a free **Upstash Redis** store in your Vercel project's Storage tab and redeploy. ([guide](docs/getting-started.md#3-optional-turn-on-phone-previews))
3. **Open your site.** It shows one line to paste:

   | | Install once (recommended) | Just this time |
   |---|---|---|
   | **Mac** (Terminal) | `curl -fsSL https://YOUR-SITE/install \| sh` | `curl -fsSL https://YOUR-SITE/start \| sh` |
   | **Windows** (PowerShell) | `powershell -c "irm https://YOUR-SITE/install.ps1 \| iex"` | `powershell -c "irm https://YOUR-SITE/start.ps1 \| iex"` |

4. **Select a frame in Paper.** The preview appears. Click the phone icon to scan it onto your phone.

You don't need Node.js installed. If it's missing, the helper downloads its own checksum-verified copy into a folder in your home.

→ Step by step, with every choice explained: **[Getting started](docs/getting-started.md)**.

## Documentation

| Guide | What's in it |
|---|---|
| [Getting started](docs/getting-started.md) | Deploying, installing the helper, daily use, phone preview, updating, removing |
| [How it works](docs/how-it-works.md) | The parts, how a frame travels, when Paper is read, rendering, the phone relay, install and updates |
| [Security](docs/security.md) | What you're trusting, every protection and how it works, remaining risks, a hardening checklist |
| [Privacy](docs/privacy.md) | Where your designs go, what's stored where and for how long, deleting everything |
| [Troubleshooting](docs/troubleshooting.md) | Fixes for each message you might see, install problems, phone issues |
| [Development](docs/development.md) | Running locally, repository layout, build, tests, endpoint reference, release checklist |

## Safety and privacy at a glance

- **Desktop previews never leave your computer.** Paper → helper → your browser tab.
- **Phone previews only go through your own accounts** (your Vercel site and your Redis store). Frames are compressed, kept for at most 30 minutes after your tab last checked in, and only the latest frame is kept.
- **The helper listens on `127.0.0.1` only.** Other devices can't reach it. It rejects every website except yours, and it's protected against DNS-rebinding and cross-site tricks.
- **Paper is read only while a mirror tab is open.** No tab, no reads, even with the helper running.
- **Paper's export is never executed.** It's parsed and rebuilt from an allow-list of static HTML and SVG, then shown in a sandboxed frame with a strict content policy.
- **No telemetry, tracking, cookies, or third-party scripts.** The only outside request is for web fonts, from [Bunny Fonts](https://fonts.bunny.net), which doesn't log visitors.
- **Installed helpers update from your site.** Protect your Vercel and GitHub accounts, and **uninstall the helper before deleting your Vercel project.**

Details: [Security](docs/security.md) · [Privacy](docs/privacy.md)

## Remove the helper

| | |
|---|---|
| **Mac** | `sh ~/.paper-mirror/uninstall.sh` |
| **Windows** (PowerShell) | `powershell -ExecutionPolicy Bypass -File "$env:LOCALAPPDATA\paper-mirror\uninstall.ps1"` |

This stops the helper, removes the login item, and deletes its folder.

## Browser support

| Browser | How | Status |
|---|---|---|
| Chrome, Edge | Your mirror site. Allow "local network access" when asked. | Tested (Chromium) |
| Firefox | Your mirror site | Expected to work, not yet tested |
| Safari (Mac) | `http://localhost:47831`, because Safari blocks secure sites from reaching local programs | Expected to work, not yet tested |
| Phones | Phone preview. Needs iOS Safari 16.4+ or a recent Android Chrome. | Tested in device emulation only |

## Project status

Paper Mirror is new. Here's what has and hasn't been verified:

| | Status |
|---|---|
| Desktop preview with real Paper (Chromium-based browser) | Tested |
| Phone preview through the relay (in-memory store) | Tested |
| "Just this time" on macOS, including the private Node.js download | Tested |
| Helper self-update and launcher restart on macOS | Tested (without a real login item) |
| macOS login item across a real restart | Not yet tested |
| Windows install, scheduled task and Startup fallback | **Not yet tested** |
| Deployed on Vercel with Upstash Redis | Not yet tested |
| Safari, Firefox, and real phones | Not yet tested |

Bug reports and test results from other setups are very welcome.

## Develop

```bash
npm install
npm test
npm run dev    # site at http://localhost:3000 plus a helper for it
```

See [Development](docs/development.md).
