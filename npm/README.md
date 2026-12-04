<img alt="" src="https://raw.githubusercontent.com/maybepratikk/paper-mirror/main/web/icons/icon-192.png" width="64" height="64">

# Paper Mirror

**See the frame you're designing in [Paper](https://paper.design) as a live web page in your browser.**

Select a frame in Paper Desktop, and Paper Mirror shows it in your browser as real HTML and CSS: real text, real layout, at your window's size. It follows your edits, including Paper shaders and fonts. Comment on it, and your own AI agent makes the changes in Paper.

[Website](https://www.p-mirror.com) · [Full guide](https://github.com/maybepratikk/paper-mirror#readme) · [Changelog](https://github.com/maybepratikk/paper-mirror/blob/main/CHANGELOG.md)

You need [Paper Desktop](https://paper.design) and Node.js 20 or newer, on macOS or Windows. Paper in a browser tab doesn't work yet.

## Use it

Install it once:

```bash
npx pmirror install
```

Your browser opens `http://localhost:47831`. Select a frame in Paper and it appears. Bookmark that address: the helper starts by itself whenever you log in and updates itself, so you won't need the terminal again.

Just want to try it first? `npx pmirror` runs it until you close the terminal.

Remove it:

```bash
npx pmirror uninstall
```

Something not working? `npx pmirror doctor` checks everything and says what to fix.

## Comment, and your agent changes the design

Press <kbd>C</kbd>, click anything in the preview and write. **Send to agent** hands your comments to your own agent, with the exact Paper layer each one is on. It makes the changes in Paper, and the mirror shows the result.

- **Autopilot** runs your own Claude Code in the background when you send, with no chat or terminal open. It's off until you turn it on.
- **Claude Code, Codex and Cursor** connect with one click from the plug in the toolbar. For any other agent, add the MCP server `npx pmirror mcp`.

Tested with Claude Code on a Mac. Codex, Cursor and agents on Windows can connect, but we haven't run them start to finish yet.

[How it works](https://github.com/maybepratikk/paper-mirror/blob/main/docs/getting-started.md#comments-for-your-agent)

No Node.js? Or want your own hosted copy on Vercel? See the [full guide](https://github.com/maybepratikk/paper-mirror#readme).

## Safety

- The helper listens on `127.0.0.1` only. Run from npm, it answers only its own page at `localhost:47831`.
- Paper is read only while you can see a mirror tab. Close it or go to another tab and it stops.
- Paper's export is never executed: it's rebuilt from an allow-list of static HTML and SVG and shown in a sandboxed frame.
- Autopilot can change the open Paper file without asking first. It has no commands, files or web of its own.
- The preview keeps your designs on your computer. When you send comments, your agent sends what it reads to its own provider.
- No accounts, telemetry, tracking or cookies.

Details: [Security](https://github.com/maybepratikk/paper-mirror/blob/main/docs/security.md) · [Privacy](https://github.com/maybepratikk/paper-mirror/blob/main/docs/privacy.md)

## Help

- Something not working? [Troubleshooting](https://github.com/maybepratikk/paper-mirror/blob/main/docs/troubleshooting.md) has a fix for each message the mirror shows.
- Found a bug? [Open a bug report](https://github.com/maybepratikk/paper-mirror/issues/new?template=bug_report.yml).
- Have an idea? [Suggest a feature](https://github.com/maybepratikk/paper-mirror/issues/new?template=feature_request.yml).

## Disclaimer

Paper Mirror is an independent, personal project. It is **not affiliated with, endorsed by, or supported by Paper** or its makers. It's also not related to `@adrianmg/paper-mirror`, a separate project.

MIT licensed. Bundled libraries keep their own licences, listed in `THIRD-PARTY-NOTICES.txt`.
