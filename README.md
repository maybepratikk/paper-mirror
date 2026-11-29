<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/lockup-white.png">
    <img alt="Paper Mirror" src="docs/images/lockup-navy.png" height="48">
  </picture>
</h1>

**See the frame you're designing in [Paper](https://paper.design) as a live web page in your browser.**

Select a frame in Paper, and Paper Mirror shows it in your browser as real HTML and CSS: real text, real layout, at real device sizes. It follows your edits, including Paper shaders and web fonts.

- **Free and open source.** Run it from npm, or host your own copy on Vercel's free plan.
- **No accounts.** No sign-up and no login. Your designs stay between Paper and your browser.
- **No app to download.** `npx pmirror`, or one line in Terminal or PowerShell, sets it up on Mac or Windows.
- **Only reads Paper while you're looking.** Close the tab and it stops.
- **Easy on Paper's free plan.** Saver mode spends about one Paper call per update you see. ([why it matters](docs/getting-started.md#saver-and-live))

---

## How it works, in one picture

```mermaid
flowchart LR
  P["Paper Desktop"] --> H["Helper on your computer"]
  H --> T["Mirror tab in your browser"]
  V["Your Vercel site"] -. "the page itself" .-> T
```

Paper only shares designs with programs running on your computer, and it blocks web pages from asking. So Paper Mirror has two parts:

1. **Your mirror site**, hosted on your own Vercel account. It's the page you open.
2. **A small helper** on your computer. It reads your selected frame from Paper, turns it into safe HTML, and hands it to the open mirror tab. It listens only to your computer and only answers your site.

→ The full explanation is in **[How it works](docs/how-it-works.md)**.

## Get started

### Quickest: from npm

If you have Node.js 22 or newer:

```bash
npx pmirror
```

Your browser opens `http://localhost:47831`. Select a frame in Paper and the preview appears. It runs until you close the terminal.

To have it start by itself when you log in, so you can pin `localhost:47831` and never open a terminal again:

```bash
npx pmirror install
```

Remove it with `npx pmirror uninstall`. Installed helpers update themselves from npm. (The package used to be called `paper-mirror`. Helpers installed under that name switch to `pmirror` by themselves.)

### Your own copy on Vercel

For your own URL, a setup page that helps when the helper isn't running, no Node.js needed, or to change the code:

1. **Fork** this repository and **import it into Vercel**. The default settings work. ([guide](docs/getting-started.md#part-1-put-your-mirror-site-on-vercel))
2. **Open your site.** It shows one line to paste:

   | | Install once (recommended) | Just this time |
   |---|---|---|
   | **Mac** (Terminal) | `curl -fsSL https://YOUR-SITE/install \| sh` | `curl -fsSL https://YOUR-SITE/start \| sh` |
   | **Windows** (PowerShell) | `powershell -c "irm https://YOUR-SITE/install.ps1 \| iex"` | `powershell -c "irm https://YOUR-SITE/start.ps1 \| iex"` |

3. **Select a frame in Paper.** The preview appears.

You don't need Node.js installed. If it's missing, the helper downloads its own checksum-verified copy into a folder in your home.

→ Step by step, with every choice explained: **[Getting started](docs/getting-started.md)**.

## Documentation

| Guide | What's in it |
|---|---|
| [Getting started](docs/getting-started.md) | Deploying, installing the helper, daily use, updating, removing |
| [How it works](docs/how-it-works.md) | The parts, how a frame travels, when Paper is read, rendering, install and updates |
| [Security](docs/security.md) | What you're trusting, every protection and how it works, remaining risks, a hardening checklist |
| [Privacy](docs/privacy.md) | Where your designs go, what's stored where and for how long, deleting everything |
| [Troubleshooting](docs/troubleshooting.md) | Fixes for each message you might see, install problems |
| [Development](docs/development.md) | Running locally, repository layout, build, tests, endpoint reference, release checklist |

## Safety and privacy at a glance

- **Your designs never leave your computer.** Paper → helper → your browser tab.
- **The helper listens on `127.0.0.1` only.** Other devices can't reach it. It rejects every website except yours, and it's protected against DNS-rebinding and cross-site tricks.
- **Paper is read only while a mirror tab is open.** No tab, no reads, even with the helper running.
- **Paper's export is never executed.** It's parsed and rebuilt from an allow-list of static HTML and SVG, then shown in a sandboxed frame with a strict content policy.
- **No telemetry, tracking, cookies, or third-party scripts.** The preview only contacts [Bunny Fonts](https://fonts.bunny.net) for web fonts (it doesn't log visitors) and Paper's own image hosts for images in your frame. [Everything it contacts](docs/privacy.md#services-it-contacts).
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
| Chrome, Edge | Your mirror site. Allow "local network access" when asked. | Tested |
| Firefox | Your mirror site | Tested |
| Safari (Mac) | `http://localhost:47831`, because Safari blocks secure sites from reaching local programs | Tested |

## Project status

Paper Mirror is new. Here is what has been tested:

| | Status |
|---|---|
| Desktop preview with real Paper | Tested |
| `npx pmirror` on macOS | Tested |
| `npx pmirror install` across a restart, and updates from npm | **Not yet tested** |
| "Just this time" on macOS, including the private Node.js download | Tested |
| Helper self-update and launcher restart on macOS | Tested |
| macOS login item across a real restart | Tested |
| Windows install, scheduled task and Startup fallback | **Not yet tested** |
| Deployed on Vercel | Tested |
| Safari and Firefox | Tested |

Bug reports and test results from other setups are very welcome.

## Develop

```bash
npm install
npm test
npm run dev    # site at http://localhost:3000 plus a helper for it
```

See [Development](docs/development.md).

## License

[MIT](LICENSE). The libraries bundled into your site keep their own licences, listed in `THIRD-PARTY-NOTICES.txt` on your site after it builds.

## Disclaimer

Paper Mirror is an independent, personal project. It is **not affiliated with, endorsed by, or supported by Paper** or its makers. "Paper" is used only to describe what this tool works with. For help with Paper itself, contact Paper directly.

Paper Mirror is also not related to [`@adrianmg/paper-mirror`](https://www.npmjs.com/package/@adrianmg/paper-mirror), a separate project for previewing Paper designs on phones. To avoid confusion, this project's npm package and command are called `pmirror`.
