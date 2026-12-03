# Security policy

## Reporting a problem

Please report security problems privately, not in a public issue: **[report a vulnerability](https://github.com/maybepratikk/paper-mirror/security/advisories/new)** (or open the repository's **Security** tab and choose **Report a vulnerability**). Only the maintainer sees the report.

Helpful details:

- what an attacker could do, and what they need first (a web page you visit, a shared Paper file, access to your computer, …)
- steps to reproduce, or a small proof of concept
- your operating system, browser, and Paper Desktop version

Paper Mirror is a personal project maintained in spare time. Reports are read and answered on a best-effort basis, and fixes ship to `main`. Please give a reasonable amount of time for a fix before sharing details publicly.

## What's in scope

- the helper (`bridge/`), including the install and update scripts, comments, `pmirror mcp` and Autopilot
- the site's pages and functions (`web/`, `api/`)
- how frames from Paper are rebuilt and shown (`bridge/render.mjs`, the preview frame)

Problems in Paper Desktop itself, Vercel, or Upstash belong with those projects.

## Supported versions

Only the latest `main`, and the latest [`pmirror`](https://www.npmjs.com/package/pmirror) release on npm, are supported. Installed helpers update themselves: from npm, or from your site, so redeploying your fork brings them up to date.

## How Paper Mirror is protected

[docs/security.md](docs/security.md) explains what the helper and the preview defend against, and what you're trusting when you install it.
