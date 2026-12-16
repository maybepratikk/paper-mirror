# Changelog

What each version of Paper Mirror changes, newest first. Installed helpers update themselves; run `npx pmirror doctor` to see which version you have.

## 0.8.0 · 16 December 2026

- Connect your agent once, and Send runs it in the background, with no app open. Click **Connect** on Claude Code, and now Codex or Gemini CLI too, in the Agents menu, and that's it (for Codex, the one in the ChatGPT app counts too). It runs in an empty folder of its own, with Paper's and Paper Mirror's tools and as few of its own as it can be limited to. It uses your own plan with that agent, your Claude plan, your ChatGPT plan or your Google account, only when you send. One runs at a time: connecting another switches to it, and **Disconnect** turns it off. An agent you have open and waiting still gets the comments first. If Autopilot was on with Claude Code, it stays on.
- Not signed in? **Connect** on Claude Code or Codex opens its own sign-in in your browser, in the same click. The row says **Finish signing in in your browser** until you're done, then it's on. Gemini CLI can only sign in in a terminal, so its **Sign in** opens one. Paper Mirror never sees your password.
- Send says who gets your comments, like **Send 2 to Codex**, and so do its errors. The Agents menu has no Autopilot row of its own any more: the agent's own row says it's on, and what it's doing.
- Cursor still connects with one click, for when you have it open. It doesn't run in the background: its command line can't be limited to Paper.
- Prototypes: select the screens of a flow in Paper, open the frame menu and choose **Make a prototype**. Your agent links each screen's main button, back arrow and text fields, without changing your design, and you click through it in the mirror. A button goes to the next screen, a sheet or menu opens over the one under it, back goes back, and fields take typing. Until it's made, the frame menu's button says **Waiting for agent**, then **Iterating**, in place of the frame's name, and you can cancel while it waits.
- Fields and buttons work in every frame, with no agent and no Paper call. The mirror finds a frame's text fields and buttons by itself: type in the fields (also ones with "$" or "https://" before what you type, and boxes for a few lines), show a password with its eye, and see buttons react to your pointer. It would rather miss one than be wrong, so tags, chips and saved values stay as drawn.
- Autopilot works only on what you hand it: the comments you send while it's on. Comments already waiting for an agent wait on, with Cancel, and turning it on hands it nothing. Send with nobody to take the comments opens the Agents menu, and once you connect an agent there they go, with no second Send.
- Iterating and Cancel are per Paper file: Cancel in one file takes back only its comments, and stops Autopilot only if it was on them.
- A comment you change and send again while your agent works is done as you wrote it the second time, never the first.
- Frames with shaders load Paper's shader script (about 500 KB) once, and the browser keeps it, instead of carrying it in every preview. If its download is slow or fails, the frame shows without it, and it's tried again.
- On Windows, a save is no longer lost while another program has the file open: it's tried again for a moment, and one that still fails is written in the log and loses nothing.
- Paper Mirror's tests run on Windows too, and before each release the mirror is compared with Paper's own screenshots of real frames.

## 0.7.7 · 15 December 2026

- Responsive mode: see your frame at a phone's, a tablet's or a desktop's width. Click **Screen width** in the toolbar and choose Phone (390 px), Tablet (768 px), Desktop (1280 px) or Window. The preview takes that width, centred in the window, and the frame reflows the way it would on that screen. It asks Paper for nothing.
- Drag either edge of a narrowed preview to any width from 320 px. Both edges move together, it snaps to the three widths as you pass them, and the width shows at the top. Double-click an edge to fill the window again.
- The width stays when you reload, for that tab only: a new tab fills its window. `?width=375` in the address asks for one.
- A frame shown at its design width (F) fits again when you choose a width, so you see it reflow. A comment you're writing is kept, and comments open on their spot at any width.
- The browser tab shows the frame on screen, like "Overview · Paper Mirror", so several mirror tabs are easy to tell apart. The setup page's tab says "Set up Paper Mirror". A frame you rename in Paper is renamed in the tab and the frame menu too.
- When the helper is installed but stopped, the setup page leads with the one line that starts it again, instead of the install steps. It only says that when nothing answers at all.
- `npx pmirror doctor` also checks Autopilot and which Claude Code it runs, and the agents connected to Paper Mirror. It only reads: it never changes an agent's settings or turns Autopilot on or off, and it only asks a Claude Code it finds on your computer itself for its version, never a program the helper names. Ctrl-C stops it at any point.
- `npx pmirror doctor` says when Codex's `config.toml` isn't valid TOML. It called it JSON.

## 0.7.6 · 15 December 2026

- Frames show again with the latest Paper. In December 2026 Paper changed how it hands a frame over, and turned away the request Paper Mirror made, so the mirror said "Paper was updated and Paper Mirror can't read this frame yet". Paper Mirror now reads Paper's own list of what it accepts and asks in those words, so it works with both the new and the older Paper. If Paper updates itself while the mirror is open, the mirror asks again in Paper's new words instead of stopping.
- Connecting Codex no longer breaks its settings. Codex's `config.toml` can list Paper Mirror in several ways: as a `[mcp_servers.pmirror]` section, on one line (`pmirror = { … }`), or with dots (`pmirror.command = …`). Connect only knew the first. With any other, it added a second copy, and Codex then refused to start ("duplicate key"). Connect now finds Paper Mirror however it's written and leaves exactly one copy. Disconnect removes every form, and the Agents menu shows Codex as set up whichever way it's written. Nothing else in the file changes.
- A Codex `config.toml` that isn't valid TOML is left as it is. Connect stops with an error instead of writing to it.

## 0.7.5 · 8 December 2026

- See what your agent changed, and put it back with ⌘Z.
- Sent comments say Waiting for agent until an agent picks them up, then Iterating. They said Iterating straight away, even when no agent had them.
- Cancel: click the button while it says Waiting for agent, or while Autopilot works, and the comments come back as drafts. Autopilot stops.
- A comment you edit after an agent picked it up goes to an agent again when you send it. It was never handed over a second time.
- When an agent can't do a comment, it comes back to you as a draft, and its box says why until you change it or send it again. Autopilot used to put it back without a word.
- Show what changed: a comment the agent has done turns into a green glass pin. Click it to read what the agent changed, like "Title 32 → 40px". It goes once you've read it.
- Settings, under the new gear at the left end of the toolbar. Switch off Show what changed there to have done comments disappear at once, as before.
- Undo: press ⌘Z (Ctrl+Z on Windows) and the agent puts back its last change on the frame, or the one whose done pin you have open. It goes to the agent like a comment, with the agent's own note on what it changed.
- While you comment, the outline shows the layer's name from Paper. ↑ outlines the layer it sits in, like the card around a title, and ↓ goes back. Your click comments on the outlined layer, and the agent gets its name too. The names cost 1 Paper call when you start commenting on a frame.
- One comment can be about several layers: while you write, ⇧-click the others, like two buttons that should match. They stay outlined while the comment is open, and ⇧-clicking one again takes it off. The agent gets every one of them and changes them together.
- Open the pin of a comment about several layers and all of them are outlined again, as while you wrote it, also on a green done pin.
- When a pin opens into its comment box, the words grow with the box and come into focus, and the pin's number fades in its middle. The box's edge used to cut through them.
- A comment whose layer you delete in Paper keeps its pin, where you clicked on the frame, and its box says Layer removed. The pin used to disappear while the comment stayed, so Send still sent it. A green done pin stays too when the agent deleted the layer for you.
- The agent knows how you saw the frame: how wide your window was, whether the frame fit it or showed at its design width, and how big the layer was there. Paper only shows the design width, so a comment like "this wraps badly" on a narrow window now makes sense to it.
- Scrolled down, a comment near the top of the window opens on its spot: the frame scrolls back just enough for the box, also as it grows while you type. The box used to be pushed down over what you were commenting on.

**Updates**

- An update stays: the helper never goes back to an older version.
- For a few minutes after a release, npm still gives out the version before it. The login item could put that one back over the update, and the helper then waited an hour before it tried again. Both now only take a newer version.
- On Windows, the login item didn't use the version it downloaded at login. Helpers there only got new versions while they were running.
- `npx pmirror doctor` doesn't offer an older version any more.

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
