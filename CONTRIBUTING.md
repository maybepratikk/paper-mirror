# Contributing

Thanks for helping with Paper Mirror. It's a small personal project, so every report and fix makes a real difference.

## Ways to help

| | How |
|---|---|
| **Try it on your setup** | Run it on your computer and [send a setup report](https://github.com/maybepratikk/paper-mirror/issues/new?template=setup_report.yml), even if everything just worked. Reports about comments with Codex, Cursor, or any agent on Windows are especially useful. |
| **Report a bug** | [Open a bug report](https://github.com/maybepratikk/paper-mirror/issues/new?template=bug_report.yml). Check [Troubleshooting](docs/troubleshooting.md) first. |
| **Suggest a feature** | [Open a feature request](https://github.com/maybepratikk/paper-mirror/issues/new?template=feature_request.yml). Describe the problem first, then your idea. |
| **Fix the docs** | Spotted something wrong or unclear? A pull request is welcome, no issue needed. |
| **Fix a bug or add a feature** | For anything bigger than a small fix, open an issue first so we can agree on the approach before you spend time on it. |

**Security problems** go through [private reporting](https://github.com/maybepratikk/paper-mirror/security/advisories/new), never a public issue. See [SECURITY.md](SECURITY.md).

## Working on the code

You need Node.js 22.12 or newer (22 or 24 LTS). Paper Desktop is only needed to try changes end to end.

```bash
npm install
npm test
npm run dev    # the site at http://localhost:3000, plus a helper for it
```

[Development](docs/development.md) explains the repository layout, the build, the tests and how releases work.

## Pull requests

- Keep each pull request to one change.
- Add or update tests for what you change. The tests never talk to real Paper, so they run anywhere.
- Update the docs in the same pull request when behaviour changes: the [README](README.md), [`docs/`](docs/), and [`npm/README.md`](npm/README.md) for the npm page.
- Run `npm test` before you push. CI runs the same tests and the build.

## Writing docs

The docs are written for designers first, so:

- Use plain words and short sentences. Explain what someone sees and does, not how the code works (that belongs in [Development](docs/development.md)).
- Name things the way the interface does: the toolbar, the mirror, Saver and Live, the helper.
- Show commands in their own code block so they're easy to copy.
