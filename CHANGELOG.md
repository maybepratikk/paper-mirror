# Changelog

What each version of Paper Mirror changes, newest first. Installed helpers update themselves; run `npx pmirror doctor` to see which version you have.

## 0.7.4 · 4 December 2026

- Edits show without a flash, and frames fit narrow and tall windows.

**Live updates**

- Only the layers that changed are redrawn, also when you switch frames. The preview doesn't go blank any more, and scrolling and shaders carry on.
- Live shows colour and text edits to what you have selected within about 2 seconds. It could take 15.
- Saver shows colour and text edits too. On Paper Pro by itself, within about 5 seconds (that takes up to 45 Paper calls a minute while the mirror is on screen). On the free plan, rest your pointer on the mirror (1 call). In Safari, click it.
- After the mirror paused by itself, it goes on when you come back: go to its tab or window, move the pointer over it, scroll, or wake your screen. A pause of your own stays.
- When an agent marks a comment as done, the mirror shows the change right away.

**Fit**

- Narrow windows: words don't break and text doesn't overlap. Cards go under each other, tables keep their columns, long labels end in "…", and big headings get smaller.
- App layouts open with their main panel on a narrow screen, instead of a nearly empty one.
- Tall windows: panels, sidebars and drawers reach the bottom, what's in the middle stays in the middle, and footers stay at the bottom.
- More frames adapt: auto layout with fixed widths (a login card, an 800px heading), and frames with one or two layers placed by hand. Frames that are all placed by hand are drawn smaller in a narrow window, so you see all of them.
- F is remembered for each frame. Its tip says how wide the window is now, and the button is hidden when both look the same.

**In Paper**

- The robot next to your avatar stays still while the mirror is on, and goes within about 2 seconds when you pause the mirror, close it or can't see it.
- A mirror you can't see (behind another tab, minimized, on another desktop) makes no Paper calls at all.

**Fixed**

- Layers that need a picture from Paper were missing since Paper 0.5.19. They're back, and in the right place.
- Arrowheads, filters and other parts of vectors are drawn.
- The main area of an app layout was cut off at its edges, so the line around a panel could be missing on one side.
- A nav bar or another low frame sat in the middle of the window instead of at the top.
- A dark frame whose background is a design token had white around it.
- R could read the frame twice in Saver.
- `npx pmirror doctor` says when a Paper update changed something the mirror needs.

## 0.7.3 · 3 December 2026

- Autopilot can't read your files any more. It has Paper's tools and Paper Mirror's, and none of Claude Code's own.
- Autopilot tells you when your Claude Code is too old for it (before 2.0.31).

## 0.7.2 · 2 December 2026

- Fixed: the Fit button was missing for frames with a few layers at fixed positions, like a chart's labels. Every frame that can adapt has it now.
- Layers drawn at the exact size of the space they fill (a main panel, a row of cards, tables side by side) now stretch with the window, and charts with them. Sidebars keep their width.

## 0.7.1 · 2 December 2026

- Fixed: the Fit button was missing for app designs with a narrow icon rail. They were wrongly treated as fixed layouts.
- Layers set to fill in Paper are recognised however Paper exports them, so more frames adapt to the window.
- App layouts with columns also fill a taller window, instead of ending at their design height.

## 0.7.0 · 2 December 2026

- Comment on the preview, and your own agent makes the changes in Paper. Press C, click anything and write, then press Send to agent (Shift+S). Each comment carries the exact Paper layer it's on. Resolved comments disappear from the mirror.
- Autopilot: Send runs Claude Code in the background, with no chat or terminal open. It's off until you turn it on. It can't run commands, edit files or browse the web.
- The Agents menu (the plug in the toolbar) shows which agents are connected or waiting, and connects Claude Code, Codex or Cursor with one click.
- New: `npx pmirror mcp`, an MCP server for any other agent. Claude Code can also be woken when you send, through its channels preview.
- Comments open from the exact point you clicked, and flip near the window's edges. The box and its pin morph into each other like liquid.
- Comments and the design width button are in the toolbar now. The mode menu has only Saver, Live and Refresh.
- Faster: the setup page's moving grain no longer runs behind your design, where it made the toolbar's glass redraw about 20 times a second.
- Fixed: the R, F and other letter shortcuts work again after clicking a toolbar button.

## 0.6.5 · 1 December 2026

- Frames adapt to any window: on a wider screen they fill it, with text, images and buttons at their real size. Press F to see the frame at its exact design width instead.
- More frames adapt: frames built from full-width blocks, stretched backdrops and centered dialogs. Shapes inside icons no longer stop a frame from adapting.
- The F row in the options menu says what it does ("Show at 1440 px" or "Fit to window"), sits above Refresh, and is hidden for frames that can't adapt.
- Menus and tips use Vercel's UI SDK: they stay attached to the toolbar, flip when there's no room, and animate out.

## 0.6.4 · 1 December 2026

- Fit any frame to the window with F, or from the options menu.
- Screens inside a section (a frame inside a frame of at least 320 × 320) are treated as screens: they adapt to the window and fit with F. Smaller frames inside a frame (cards, buttons) still show at their real size.
- The update tip says what's new in the version it offers.
- Releases are published from GitHub Actions with npm provenance, so each version links to the commit it was built from.

## 0.6.3 · 1 December 2026

- The setup screen on `localhost:47831` showed a Vercel-style install command (`irm http://localhost:47831/install.ps1`) that could never work. It now shows `npx pmirror install`, and still shows your own site's command for Vercel installs.
- The setup screen's Node.js note says 20 or newer, the real minimum.

## 0.6.2 · 30 November 2026

- Updates keep your scroll position. Switching to another frame starts at the top.
- Node.js 20 is enough (it was 22). Older versions get a clear message instead of a confusing error.
- New: `npx pmirror doctor` checks Node.js, Paper Desktop, the helper, the login item and updates, and says what to fix. It costs no Paper calls.

## 0.6.1 · 30 November 2026

- Frames with auto layout adapt better when the window is narrower than the design: big side padding scales, wide blocks shrink, full-width bars follow the window, rows of cards wrap, and buttons keep their labels. At the design width nothing changes.

## 0.6.0 · 30 November 2026

- Any frame you select is shown, including frames inside frames (one screen in a section, a card, a button). Nested frames appear at their real size, centered. Selecting text or an icon keeps the current preview.

## 0.5.9 · 30 November 2026

- Nothing is kept when Paper answers after the last mirror tab closed.
- Clearer README and docs, illustrations, and issue forms for bug reports and setup reports.

## 0.5.8 · 30 November 2026

- Links to `localhost:47831` open the mirror page directly, the page uses Inter, and installing waits for the helper before opening the browser.

## 0.5.7 · 30 November 2026

- Update downloads show as a filling ring on the download icon. Tips are centered on their icon.

## 0.5.6 · 30 November 2026

- Menus line up with the button that opened them, with a 4px gap from the toolbar.

## 0.5.5 · 30 November 2026

- One hint at a time at the toolbar's left end: the download icon first, then ⓘ. Tips grow out of their icon.
- A helper run in a terminal (`npx pmirror`) updates itself too.

## 0.5.4 · 30 November 2026

- On Paper Pro, Saver follows your Paper selection while the mirror is on screen, so two-screen setups work without clicking back. On the free plan, a tip points to Live.

## 0.5.3 · 29 November 2026

- Designs are never stored: nothing on disk, and nothing in memory once the last tab closes. A new tab shows only what Paper shows now.
- Space keeps pausing and resuming after you click a toolbar button.

## 0.5.1 · 29 November 2026

- The mirror pauses itself after 5 minutes without activity, and any click or key resumes it. Closing Paper clears the preview.
- Updates install by themselves within about 2 minutes, or when you reload the mirror. The download icon appears only as a fallback.

## 0.4.9 · 29 November 2026

- The preview always shows whole artboards, so selecting a button no longer looks blank.

## 0.4.8 · 29 November 2026

- Fonts like Paper: fonts installed on your computer come from the helper, Google fonts from Bunny, and anything missing shows in Inter.

## 0.4.5 to 0.4.7 · 29 November 2026

- A download icon offers updates. Installed helpers check for them regularly.
- Focus rings are blue.

## 0.4.1 to 0.4.4 · 29 November 2026

- Several selected frames can be switched from a menu in the toolbar.
- An ⓘ explains when a frame won't adapt to the window. App layouts with a title bar adapt.

## 0.4.0 · 29 November 2026

- The npm package is now `pmirror` (it was `paper-mirror`). Installed helpers switch over by themselves.
- Connects to Paper through its documented `paper mcp` command.

## 0.3.x · 28 November 2026

- First release on npm (as `paper-mirror`), with `install` and `uninstall`, a favicon, and auto-updating installed helpers.
