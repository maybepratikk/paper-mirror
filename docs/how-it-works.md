# How it works

This page explains what each part of Paper Mirror does, how a frame travels from Paper to your screen, and when Paper is read. You don't need any of this to use Paper Mirror, but it helps when deciding whether to trust it, or when something goes wrong.

## The short version

```mermaid
flowchart LR
  P["Paper Desktop<br/>(local MCP server)"] -- "reads selection<br/>and frame JSX" --> H["Helper<br/>127.0.0.1:47831"]
  H -- "rendered HTML<br/>(live stream)" --> T["Mirror tab<br/>in your browser"]
  V["Your Vercel site"] -- "the page, the helper,<br/>the install scripts" --> T
```

- **Paper Desktop** runs a local server (MCP) that programs on your computer can use to read your designs.
- **The helper** is the only part of Paper Mirror that talks to Paper. It reads your selected frame, turns it into safe HTML, and streams it to your browser.
- **Your mirror tab** shows the frame.
- **Your Vercel site** serves the mirror page, the helper and the install scripts. Your frames never go to it.

Installed from npm (`npx pmirror install`), there's no Vercel site: the helper serves the mirror page itself at `http://localhost:47831` and comes from the [`pmirror`](https://www.npmjs.com/package/pmirror) package. Everything else on this page is the same.

## Why a helper is needed

Paper's MCP server deliberately rejects requests that come from web pages. Any request carrying a browser `Origin` header gets `403 Browser requests not allowed`. That's a good protection: without it, any website you visit could read your design files.

It also means a website, including your mirror site, can't read from Paper directly, and Vercel's servers can't reach your computer at all. So something has to run on your computer. That's the helper: one JavaScript file (`bridge.mjs`, about 3 MB, which includes the mirror page and its font) run by Node.js.

The helper connects to Paper the way Paper documents for agents: through the `paper mcp` command that Paper Desktop installs (`~/.paper/bin/paper`). Older versions of Paper Desktop don't have it, so the helper then uses Paper's earlier local address, `http://127.0.0.1:29979/mcp`, which Paper still serves while a file is open.

## The parts

### Your mirror site (Vercel)

| Address | What it is |
|---|---|
| `/` | The mirror page: preview, toolbar, and the setup page when the helper isn't found |
| `/install`, `/install.ps1` | Install scripts for Mac and Windows (start at login) |
| `/start`, `/start.ps1` | "Just this time" scripts (run while the terminal is open) |
| `/bridge.mjs` | The helper itself, built from this repository |
| `/shader-runtime/<hash>.js` | Paper's shader package, for frames with shaders. The page downloads it and gives it to the preview. Its address changes with each version, so the browser keeps it. |

The scripts are generated per request so that they contain your site's own address. Nothing else about them changes.

### The helper (your computer)

The helper is a tiny local web server on **`127.0.0.1:47831`**. `127.0.0.1` means "this computer only": other devices on your network can't connect to it. It offers:

| Endpoint | Who can use it | Purpose |
|---|---|---|
| `GET /status` | Any page | Says "a Paper Mirror helper is running" and whether the asking site is allowed. Nothing else. |
| `GET /events` | Your site only | A live stream of status updates and rendered frames |
| `POST /control/…` | Your site only | Pause and Resume, Refresh, Saver or Live, which selected frame to show, and whether the tab is visible |
| `/comments`, `/autopilot`, `/agents` | Your site only | Saving and sending comments, connecting an agent (which turns Autopilot on with it) or opening its sign-in. Asked by a program on this computer (`pmirror doctor`), `/autopilot` also says which agent it runs, where that agent's command is, and whether it's signed in. |
| `/agent/…` | Programs on this computer | What `pmirror mcp` uses to hand your comments to your agent. Other websites are refused. |
| `GET /fonts/…` | The preview | The installed fonts the frame uses |
| `GET /shader-runtime/…` | Anyone (it's public) | Paper's shader package, for frames with shaders. The page downloads it, never the preview. |
| `GET /` and the page's files | Anyone (they're public) | The mirror page itself, for `npx pmirror` and for Safari. Opens however you get there, including from a link. |

[Security](security.md) explains how "your site only" is enforced.

## What happens when you open the mirror page

```mermaid
sequenceDiagram
  participant Tab as Mirror tab
  participant H as Helper
  participant P as Paper
  Tab->>H: GET /status
  alt helper not running
    Tab-->>Tab: show setup page, check again every 2 s
  else running for this site
    Tab->>H: open /events stream
    H->>P: connect (first time only)
    H->>P: get selection, then the frame's JSX
    H-->>Tab: frame
    loop while the tab is connected
      H->>P: get_basic_info (free: frame sizes, layer counts, tokens)
      Note over H: something changed and settled? (Saver)<br/>or every couple of seconds (Live)
      H->>P: get the frame's JSX, or only the selected layer's (Live)
      H-->>Tab: frame (only when it changed)
    end
  end
  Tab--xH: tab closed, stream ends
  H-->>H: stop reading Paper
```

1. The page asks the helper `GET /status`. If nothing answers, it shows the setup page and keeps checking every 2 seconds, so it connects by itself as soon as the helper starts.
2. Once found, the page opens a live connection (`/events`, a standard [server-sent events](https://developer.mozilla.org/docs/Web/API/Server-sent_events) stream).
3. **That open connection is what allows the helper to read Paper.** The first connection starts the refresh loop, and closing the last one stops it. The page also says when you can't see it, which stops it too.

## When Paper is read

Paper is read **only while you can see at least one mirror tab, and it isn't paused.** That's the whole rule.

- Opening a mirror tab starts reading immediately.
- Only one Paper request runs at a time, so a slow one never causes a pile-up.
- How often it reads depends on the mode (**Saver** or **Live**, below).
- **Pause** (or <kbd>Space</kbd>) stops reading. The preview stays on screen.
- **A mirror you can't see** isn't updated: another tab in front of it, its window minimized, fully covered or on another desktop, or (in Chrome and browsers built on it) the screen asleep. When you see it again it catches up, usually within a second.
- **Closing the tab** closes the connection, and the helper stops right away. If a refresh is halfway through, its remaining Paper calls are refused.
- If the browser crashes or the computer sleeps, the operating system closes the connection, with the same result.
- A paused session resumes automatically the next time you open the page, if you had closed every mirror tab.

An idle helper, with no mirror tab in sight, makes **no Paper calls at all**.

While the mirror is on, Paper shows a robot next to your avatar. That's Paper Mirror reading your frame, and it never changes your design. When you pause the mirror, close it or can't see it, it takes its marks off your file and ends its connection to Paper, and the robot goes. [More about the robot](troubleshooting.md#paper-shows-a-robot-next-to-your-avatar)

### What it reads, and what it costs

Paper counts MCP tool calls against a weekly allowance (about 100 on the free plan, 1 million on Pro). Not every tool is counted:

| Call | Counted? | Why the mirror uses it |
|---|---|---|
| `get_basic_info` | No | Frame sizes, layer counts and design tokens. Polled every 2.5 s (faster right after an edit) to notice changes. |
| `finish_working_on_nodes` | No | Takes Paper's "agent is working" dots off a frame you've left, and off the whole file when the mirror stops reading |
| `get_selection` | Yes | Which frame you have selected: when a tab opens, when you come back to the tab, on <kbd>R</kbd>, every second in Live, and every few seconds in Saver on Paper Pro |
| `get_jsx` | Yes | The frame itself, when there may be something new to show. In Live, and in Saver on Paper Pro, also the layer you have selected, on its own. |
| `get_tree_summary` | Yes | The names of the frame's layers, for the outline while you comment: once when you start commenting on a frame, and again at most every 30 seconds when you point at a layer it has no name for |
| `get_screenshot` | Yes | Only for layers the preview can't draw (at most 4 per frame, reused until they change), or a frame it can't rebuild |
| The list of Paper's tools | No | When it connects, to notice that a Paper update changed something the mirror uses. It says so in the log and in `npx pmirror doctor`. |

**Saver** (default) spends a counted call only when it's likely to show something new. Idle costs nothing. It reads the frame:

- **when a free check sees an edit,** once it settles. That's an edit that changes a frame's size, its number of layers or a design token. Nothing Paper gives for free changes with a colour or a text.
- **when you rest your pointer on the mirror** while another app is in front (0.4 seconds, so crossing it doesn't count). Browsers in the background still hear the pointer come and go, except Safari.
- **when an agent marks a comment as done.**
- **when you come back to the tab, or press <kbd>R</kbd>,** after reading the selection.

**Saver on Paper Pro** also reads what you have selected while a mirror tab is on screen, the same way Live does (below): every 3 seconds while you work in Paper, every 5 when nothing has happened for 30 seconds, and every 30 while the mirror is the window you're in. 8 seconds after you last selected or edited something, it reads the whole frame once, for a layer you edited and left between two checks. It also does that every 30 seconds, for anything it can't notice, like a new colour by someone else in the file. Pro is assumed once the mirror's own count passes 100 calls in 7 days without Paper refusing one, and dropped as soon as Paper reports the limit.

**Live** follows the selection every second, and reads what you have selected every 2 to 3 seconds:

- **A layer in the frame:** only that layer, which the helper puts into the frame it already has. An edit shows within about 2 seconds, however long nothing had changed. 5 seconds after the last edit, it reads the whole frame once, for anything the edit moved elsewhere.
- **The frame itself:** the whole frame.
- **More than three layers, or one that can't be read on its own:** the whole frame, every 2 to 5 seconds.

Edits to anything else (someone else in the file, or an agent) show within about 3 seconds when they change a frame's size, its number of layers or a design token, which the free check sees. Colours and text don't, so for those the whole frame is also read every 2 seconds, slowing to 30 while nothing changes. While an agent works on your comments, that stays at 4 seconds or less. Live slows down when Paper takes long to answer.

In both modes, the mirror pauses by itself after 5 minutes with no change in Paper, no frame switch, no other layer selected there (while it follows your selection) and nobody using the mirror (clicks, keys, scrolling, or the pointer moving over it while it's the window you're in, also inside the preview). Then it makes no Paper calls at all, free or counted, until you use it again or come back to it: its tab shows again, its window comes to the front, you rest the pointer on it, or you open another mirror tab. A pause of your own only ends when you end it. When Paper quits or has no file open, the preview goes back to "Select a frame in Paper" at the next free check. If Paper reports the weekly limit, the helper switches to Saver and stops spending calls until you refresh or about 30 minutes pass.

### Which frame is shown

The preview shows the frame you select, and follows the one you're working in:

- Select a top-level frame (artboard) → it's shown, and adapts to the window.
- Select a screen inside a section (a frame inside a frame that's at least 320 × 320, like a phone or desktop screen) → it's shown as a screen: it adapts to the window, and Show at its width works on it. Useful when one frame holds several screens.
- Select a smaller frame inside a frame (a card, a button) → it's shown on its own, at its real size and centered, without responsive changes.
- Select text, an icon or another layer that isn't a frame → the preview stays on what it shows. If nothing is shown yet, it shows that layer's top-level frame.
- Select several frames (Shift-click) → it shows one, and the toolbar gets a menu listing all of them. Switching to a frame already shown is free while nothing on the page has changed. Otherwise it reads that frame (1 counted call).
- Select nothing (click empty canvas) → back to "Select a frame in Paper".
- Switch to another file → it keeps the frame on screen and says Paper is showing another file, until you switch back or select a frame there.
- Close Paper, or close every mirror tab → the frame is gone. Nothing is stored: the next tab shows what Paper shows then, or "Select a frame in Paper".

## From JSX to a safe web page

Paper exports the frame as JSX, a React-style markup with inline styles. The helper doesn't run that code. It **parses** it and rebuilds the page from a fixed list of allowed parts:

1. The JSX is parsed into a syntax tree. Anything that isn't plain, static markup is rejected or dropped.
2. Only an allow-list of HTML and SVG tags is kept (layout, text, lists, images, buttons, and SVG shapes, gradients and filters). Anything else, including `<script>`, `<iframe>`, `<style>` and `<object>`, is removed, though the text inside is kept.
3. Event handlers (`onClick` and friends) and React escape hatches are removed. Only literal values survive, never expressions like `{someVariable}`.
4. Images are kept only if they come from Paper's own file storage (`app.paper.design/file-assets/`), Paper's shader images (`shaders.paper.design`, for shaders only), or are inline `data:image` images. Links are kept only for in-document SVG references (`#gradient`).
5. Your file's design tokens become CSS variables, so `var(--color-text)` works.
6. Paper shaders become placeholders with their settings as plain data. The page fills them with Paper's own open-source shader package (`@paper-design/shaders-react`), shipped with your site and the helper. The page downloads it once and the browser keeps it. The preview gets it from the page, so it loads nothing for it itself. Layers the preview can't draw are replaced by Paper's screenshot of them. If Paper can't give one, the layer keeps its place and shows what's inside it.
7. Fonts the frame uses are loaded the way Paper finds them: fonts installed on your computer come from the helper, and the rest from [Bunny Fonts](https://fonts.bunny.net) (the Google Fonts catalogue, without visitor logging).
8. The result is wrapped in a page with a strict [Content Security Policy](https://developer.mozilla.org/docs/Web/HTTP/CSP): no network requests except those images and fonts, and no scripts except one script of Paper Mirror's own (fitting the window, shortcuts, scroll position, comment pins and showing edits) and, for frames with shaders, the shader runtime. Each is allowed by its exact hash.
9. The page is shown in a **sandboxed iframe**, which can't reach the mirror page, your cookies, or the helper.

**When you edit the frame,** only the layers that are different change, in the preview that's already on screen. Nothing reloads or goes blank, shaders run on, and you stay where you scrolled, also inside the frame. New pictures and fonts are loaded first, for up to a second, so the change shows in one go. The same goes for another frame you select.

### Adapting to the window

Paper frames have a fixed width. The renderer looks at how each one is built, and decides whether it can adapt:

| The frame | What the mirror does |
|---|---|
| Auto layout at the top, with something in it that fills | Fills the window, wider or narrower than the design |
| Auto layout where nothing fills: a login card in the middle, a phone screen drawn at fixed sizes | Adapts to a narrower window. In a wider one it stays as wide as it is, centered. |
| No auto layout, but made of full-width or centered layers (a header, a body, a dialog) | Fills the window |
| A desktop app layout: one main area that fills, and 1 to 3 sidebars (120px to half the frame), with or without a title bar above | Fills the window. When the main area would get narrower than 360px (and always below 640), everything stacks, with the main content first. |
| Placed by hand: no auto layout, or three or more layers in the frame itself at positions of their own (a fixed layout) | At its design size, centered. In a narrower window, all of it is drawn smaller, so nothing is cut off. |
| A frame inside another frame that's under 320px wide or tall (a card, a button) | Always at its real size, centered |

In frames that adapt:

- **Wider than the design,** fills stretch. Text, images and layers with a fixed width keep their real size.
- **Layers drawn at exactly the size of the space around them** (a 1212px panel in 1212px, four 295px cards in 1180px) count as filling it, so they stretch and shrink too. Layers placed by hand inside them, like a chart's line and labels, keep their place in proportion, and the space next to a chart for its axis labels keeps its size. Next to something at least twice as wide, layers up to 280px (sidebars) keep their width.
- **Narrower than the design,** things give way the way a developer would build them ([below](#narrower-than-the-design)).
- **One or two layers placed by hand in the frame itself** (a glow, a chat button) keep their size, and their place in proportion. Within 48px of an edge, they stay that close to it.
- **Taller than the design,** screens are as high as the window ([below](#taller-than-the-design)).
- **At the design size,** nothing changes.

#### Narrower than the design

Side padding of 48px or more scales down, fixed-width layers of 160px or more can shrink, and full-width bars follow the window. What's in the middle of the frame keeps 16px at both sides, and a minimum width set on the frame is kept. For the rest, the preview looks at the frame at its design width first (what's on one line, what's a table, what fits where), then makes it work at this one:

- **Words never break,** except addresses, keys and the like (over 24 characters). Chinese, Japanese, Korean and Thai wrap as they normally do.
- **Short text stays on one line:** labels up to 160px wide, and whatever is in a row that's one line high. If there isn't room, it ends in "…". Other text wraps.
- **Cards, tabs and tags go under each other** when what's in them has no room side by side any more. Cards of the same size make an even grid (4, then 2 and 2, then 1 each). Lines between them go away at the end of a row.
- **Panels as high as the screen** (sidebars, a list next to its details, a form next to a picture) go under each other when the main one, the one that fills, would get narrower than 360px. The main one comes first and takes what's left of the screen. The others are as high as what's in them, and a picture keeps its proportions. An icon rail (under 120px wide) stays at the side.
- **Tables keep their columns:** three or more rows with the same columns.
- **Fixed heights grow** when what's in them needs more lines.
- **Headings from 32px** get smaller, down to 26px, when their longest word doesn't fit.
- **What still doesn't fit,** like a wide table on a phone, makes the whole frame draw smaller, so nothing is cut off and you never scroll sideways. So does a picture placed by hand that would end up on top of a text.

#### Taller than the design

A frame of 500px or higher counts as a screen, and is at least as high as the window. The extra height goes where a developer would put it. Text, rows and cards keep their size and place:

- **What reaches the bottom of the design reaches the bottom of the window:** sidebars, columns, and the main panel, also under tabs or a title bar. One that ends just above it (up to 48px) stays that far from it.
- **What's in the middle stays in the middle:** a login card, a dialog.
- **What's at the bottom stays there:** footers, a chat box, a toolbar over a canvas.
- **Layers placed by hand over the full height stretch:** a backdrop, a drawer. One or two that sit near the bottom keep their distance to it.

Charts and other drawings, and cards among others, stay as they are. So do frames lower than 500px (a nav bar, a banner), pages that are only as high as what's in them (an app layout like that does fill the window), frames placed by hand, and frames inside another frame that show at their real size. A phone screen that stays narrow in a wide window keeps its height there too, and fills a phone.

This also works with <kbd>F</kbd> on, which is only about the width. In a window that's lower than the design, you scroll.

**Show at 1440 px** (the arrows in the toolbar, or <kbd>F</kbd>; the tip has the frame's own width, and the window's next to it) shows the frame at its exact design width, unscaled: centered in wider windows, scrolling sideways in narrower ones. Each frame has its own setting, which your browser remembers for the last 200 frames you turned it on for. Other frames fit the window. The button is hidden when there's nothing to switch: for a small frame inside a frame, and for a frame that doesn't get wider than its design, in a window that has room for it.

**The ⓘ** at the toolbar's left end appears when the frame has a fixed layout (everything in it is placed by hand), when three or more layers in it sit at fixed positions (the rest of the frame still adapts), or when the frame is wider than the window. Its tip says what to change in Paper.

This is a best guess from the layout, not a full responsive design. Check important screens on a real device.

## Comments and agents

```mermaid
flowchart LR
  T["Mirror tab"] -- "comments" --> H["Helper"]
  H -- "pmirror mcp" --> A["Your agent, or Autopilot"]
  A -- "Paper's MCP" --> P["Paper Desktop"]
  P -- "the new design" --> H
  H --> T
```

1. **You comment.** The preview knows which Paper layer you clicked, because the rendered elements keep Paper's layer ids. The outline shows the layer's name in Paper, and <kbd>↑</kbd> moves it to the layer around it. <kbd>⇧</kbd>-click adds more layers to the comment you're writing. The comment is saved by the helper, which tells every open mirror tab.
2. **You send.** The file's drafts become *sent*, and the helper hands them over.
3. **An agent picks them up** through `pmirror mcp`, a small [MCP](https://modelcontextprotocol.io) server that the agent starts itself. It has four tools: `wait_for_comments`, `list_comments`, `resolve_comments`, which takes a short note on what the agent changed for each comment, or why it couldn't do one, and `link_screens`, for prototypes (below). It's a thin bridge: the helper keeps the comments, and this asks it on `127.0.0.1`. Until an agent has them, the Send button says **Waiting for agent**, then **Iterating**. An agent that's already waiting, or Autopilot, takes them at once. Until then, Cancel makes them drafts again.
4. **The agent edits the design** with Paper's own MCP server. Paper Mirror never changes your design itself.
5. **The agent resolves them**, only those it picked up and still has: one you took back, or changed and sent again, is no agent's until one picks it up. Their pins turn green (a pin whose layer is gone, deleted by the agent or by you, stays where you clicked on the frame), and the preview updates like after any other edit. Click one to read the agent's note; when you close it, the helper deletes the comment. With **Show what changed** off (the gear), the helper deletes them as soon as they're resolved.
   A comment the agent couldn't do goes back to you as a draft, with its reason shown in the box until you change it or send it again. When Autopilot leaves one without a reason, the reason is the agent's last message, shortened.
6. **Undo.** <kbd>⌘</kbd> <kbd>Z</kbd> (<kbd>Ctrl</kbd> <kbd>Z</kbd>) sends a done comment back to the agent by itself, as *Undo:* and the agent's note, and the agent puts back what was there before. The mirror still doesn't change the design, and keeps nothing of it: the note is all the agent has to go on.

**Prototypes** go the same way. **Make a prototype** in the frame menu sends one request by itself, with the ids and names of the frames selected in Paper. Until it's done, the frame menu's button says how it's going in place of the frame's name (Waiting for agent, then Iterating), all of the words, flowing to their width and back to the name's; it doesn't open meanwhile, and Cancel takes the request back from it while no agent has it. The Send button is for comments only. The helper also reads those frames' outlines from Paper (`get_tree_summary`, ten frames a call), makes each one short (a layer a line: name, id, size and text, without shapes or the parts of icons) and keeps them in memory for the agent, so it needn't take screenshots or read the frames itself. The agent calls `link_screens` once, with which layer opens which frame (or goes back, or opens over it), and which layers are text fields. Autopilot runs a request like that, on its own, on Sonnet. That resolves the request. The helper keeps the links per Paper file, ids only, and tells every open mirror tab. Out of comment mode, the preview gives those layers a pointer, and a click on one switches to its frame the way the frame menu does. The next frame loads in a preview of its own, out of sight, and takes the place of the last one at once when it's drawn. A sheet, modal or menu loads see-through over the frame it opened from, which stays as it was under a dim. A click anywhere else flashes the links for a second. The preview's own script does the rest, with no agent: links lighten or darken under the pointer, press in and take Tab, Enter and Space; fields take typing, a caret drawn in one (a bar 1 or 2 px wide) blinks, and Enter in a field presses the next link after it; the eye in a password field (the last icon in it) shows the text; and a spinner (a circle with one arc, or a dashed circle) spins. The page keeps what you type, in memory only, to put back when you return to a screen. Back goes to the frame you came from, which the page remembers while it's open.

<a id="fields-and-buttons"></a>**Fields and buttons, in every frame.** Without a prototype, the preview finds a frame's text fields and buttons itself (`frame-detect.mjs`), as the frame opens and after each edit, with no agent and no Paper call. Paper's export has no names or roles, only boxes, text and styles, so it reads the frame as a designer would: a layer must look like a button or a field (its height, fill or ring, and its text), must not be a tag, chip, badge, select or alert, and needs a second sign that agrees, like a verb on a button ("Sign in") or a label or caret by a field. It would rather miss one than be wrong: one it misses stays as drawn. What it finds works like a prototype's fields and links, but a button it finds leads nowhere. A prototype's own links and fields come first.

**Knowing who's connected.** Each `pmirror mcp` tells the helper which agent started it, then keeps a request open. When that request closes, the agent drops off the list about 15 seconds later, and the comments it picked up and hadn't resolved wait for an agent again: the next one gets them. When the helper starts, agents get the same 15 seconds to come back, so one still at work keeps its comments. The Agents menu also looks for Claude Code, Codex, Gemini CLI and Cursor on your computer, and whether Paper Mirror is in their settings. **Connect** writes that entry: a name, and the command that starts `pmirror mcp`. For Claude Code, Codex and Gemini CLI it also makes that agent the one Autopilot runs. Opening the menu asks each of them whether you're signed in (`claude auth status`, `codex login status`; for Gemini CLI, its settings), and **Sign in** runs its own sign-in in the background, which opens its page in your browser, and asks again when that ends. Gemini CLI can only sign in in a terminal: its sign-in opens in a Terminal window, and it's asked again every few seconds for five minutes.

**Autopilot** skips all that. On Send, the helper runs the agent you connected (`claude -p`, `codex exec` or `gemini -p`) in a new, empty folder in your computer's temporary folder, deleted after the run, with a fixed prompt, as few of the agent's own tools as it can be limited to, and only two MCP servers: Paper's and Paper Mirror's. It runs only when that agent is signed in: otherwise the comments wait, and the Agents menu says **Sign in**. A run that fails to sign in gives the comments back as drafts, saying so. Codex runs its own default model; if your account can't use it, the run goes again at once with each model Codex lists for your account, before it starts on anything. It steps aside if an agent is already waiting. Cancel in a file takes back what it hadn't resolved of that file, as drafts. It stops the run only if the run's Claude Code was on them (it had listed some), or had nothing else to do: comments only waiting for its next run just come back. A run it stops that also had another file's comments is followed by a new one with those. [What it can and can't do](security.md#what-autopilot-can-and-cant-do).

Autopilot works only on what it's handed:

- the comments of the Send (or <kbd>⌘</kbd> <kbd>Z</kbd>, or prototype request) you just made, while it's on and no agent of yours is waiting;
- comments it takes over from a taker that's gone: an agent you quit, or its own run when the helper restarted.

They're its own at once, even while a run is going: that run may do them, or the next one does. Nothing else: comments that were already waiting for an agent wait on (**Waiting for agent**, with Cancel), and turning Autopilot on hands it nothing. Its agent can't pick anything up itself: it has no `wait_for_comments`, it's told to do the comments it's given and stop, and `list_comments` gives it only what this start of the helper handed Autopilot. A run left over from before the helper restarted gets nothing, and stops within a second or so. What it finishes in that second counts, unless the comment was taken back or sent again meanwhile. A comment you edit and send again while a run works on it is the next run's: the run that read your old words can't resolve it or give it back. Its comments stay its own for the 15 seconds agents get to come back, and only then go to the next run, so two runs never edit the same comment. Cancel takes them back meanwhile. A run that fails gives back only its own, and Cancel only that file's. Turning Autopilot off during a run gives back quietly what it didn't get to.

If you press Send when nothing can take the comments, the Agents menu opens. Connect an agent there and they go, with no second Send. The mirror remembers that Send while the menu is open.

## How the helper is installed and kept up to date

### From npm

The npm package is the same single file, `bridge.mjs`, with no dependencies.

- `npx pmirror install` copies `bridge.mjs` into the helper's folder and registers the same login item as below. It uses the Node.js that ran the command. It opens the page once the new helper answers, since the login item first gets the newest version from npm.
- `npx pmirror` runs it in the terminal instead, with no site, until the terminal closes. It answers only its own page at `localhost:47831` and opens that page in your browser.
- `npx pmirror uninstall` runs the folder's uninstaller.
- `npx pmirror doctor` checks Node.js, Paper Desktop (with free calls, including whether it still accepts everything the mirror asks for), the helper on its port, Autopilot and the agent it runs (whether the helper finds it and it's signed in, and for Claude Code, `claude --version`, only ever for a Claude Code it finds on this computer itself, never just because the helper names a program), the agents set up for Paper Mirror (reading their settings) and connected now, the login item and the newest version, and explains each problem. It changes nothing.
- An older Node.js than 20 gets a clear message and exits, before anything else runs.

### The one-line scripts

Both the Mac (`sh`) and Windows (PowerShell) scripts do the same thing:

1. **Find Node.js.** "Just this time" uses Node.js 20 or newer if it's installed. "Install once" always uses its own copy, so a system update can't break your login item.
2. **If needed, download Node.js** from `nodejs.org` (the current Node 24 LTS for your processor), and check it against the SHA-256 checksum that nodejs.org publishes. A mismatch stops the install.
3. **Download `bridge.mjs`** from your site.
4. **Start the helper** ("Just this time") or **register it to start at login** ("Install once").

The Mac script wraps everything in a function that runs only on its last line, so a script cut off mid-download never runs half-way.

### Files it creates

| | Mac | Windows |
|---|---|---|
| Folder | `~/.paper-mirror/` | `%LOCALAPPDATA%\paper-mirror\` |
| Node.js (Vercel installs only) | `node-v24.x.y-darwin-<arch>/` | `node-v24.x.y-win-<arch>\` |
| Helper | `bridge.mjs` | `bridge.mjs` |
| Launcher | `Paper Mirror Helper` | `launcher.ps1` |
| Uninstaller | `uninstall.sh` | `uninstall.ps1` |
| Log | `bridge.log` (cleared when over 1 MB) | `bridge.log` (cleared when over 1 MB) |
| Settings, Paper call counts, open comments, prototype links | `settings.json`, `usage.json`, `comments-….json`, `links-….json` | The same |
| Login item | `~/Library/LaunchAgents/app.papermirror.helper.plist` | Scheduled task "Paper Mirror", or a "Paper Mirror" shortcut in your Startup folder |

Each save writes the new file next to the old one (`….part`) and renames it into place, so a file is always the old one or the new one, whole. On Windows, another program that has the file open (antivirus, the search indexer, a backup tool) can stop the rename for a moment: the helper tries again for up to 1.5 s. Only the first try of a file waits: while that file is known to be held, or for 30 s after waiting for any file didn't help, a save tries once and goes on, so the helper never stops for long. A save that still fails is written in `bridge.log` and the file keeps what was saved before. The change isn't lost: it's read from memory, and its new file waits beside the old one (`….waiting`). The next new file is written beside that one, so a crash or a full disk while it's written loses only its own change. What waits is put in place every few seconds, after any other save, when the helper stops, or at the next start, whichever works first. A change made while the helper stops is made on what waits, not on the old file. Deleting a file's last comments while something waits beside it empties the file first, and only then removes what waits, so neither a quit nor a crash brings back an older list. At the start, a waiting file that's older than its file, or isn't whole, is dropped, and `bridge.log` says so; so is anything an older version left beside a file. A file stamped later than the clock (it was saved while the clock was ahead, and it was put back since) doesn't make what waits look older. A waiting file that can't be read at the start (another program has it open) stays, and is read again every few seconds. While the antivirus has the new file itself open, or what waits beside it too, the change is only in memory until a save works, and if the helper stops first, `bridge.log` says that change is lost. The helper stopping makes its last save before it gives up the port, so the next helper can't open the folder while it's still saving. Only the helper that has the port saves or picks up anything: one that waits for another to close (at login, or a second terminal) leaves the folder alone. A prototype request leaves the comments file only once its links are saved, so a restart in between still has it. The same goes for putting a new helper in place when it updates: if that fails, it keeps running the one it has, offers the update again, and goes on checking for newer ones.

### Starting at login

- **Mac:** a per-user LaunchAgent starts the launcher when you log in. If the helper crashes, macOS restarts it after 30 seconds. A normal stop (logging out, or uninstalling) isn't restarted.
- **Windows:** a per-user scheduled task runs the launcher, hidden, when you sign in. It doesn't need admin rights. If Windows refuses to create the task (some managed PCs do), the installer adds a shortcut to your Startup folder instead. If the helper crashes, the launcher restarts it after 30 seconds.

### Updates

**npm installs:** the launcher runs `npm pack pmirror@latest --prefer-online` at each start, which asks npm for the newest release, downloads the package and checks it against the registry's integrity hash, then takes `bridge.mjs` out of it. It keeps the current helper if you're offline, or if the one from npm isn't newer. While running, the helper asks the npm registry for the latest version and restarts to update the same way as below.

The helper never goes back to an older version. For a few minutes after a release, npm still gives out the one before it, and its servers don't all change at the same moment. So the helper only updates to a higher version number, and downloads the exact package that answer named. Before the launcher replaces a helper, it asks that helper whether the new one is newer (`bridge.mjs keep <package>`). A helper that's too broken to answer is replaced.

**Vercel installs:** the launcher downloads the latest `bridge.mjs` from your site every time it starts, and keeps the old copy if you're offline. It only accepts a file that starts with the expected first line, so an error page can't replace it.

While running, the helper checks for a new version 30 seconds after it starts, then every 2 minutes. When there is one, it downloads the new version itself (from your site, or from npm checked against the registry's hash), then exits with a special code (75) and the launcher starts it again:

- **No mirror tab on screen** (none open, or only tabs in the background, like a pinned tab): right away.
- **A mirror tab is opened or reloaded:** right away. The page shows "Connecting…" for a few seconds and then the new version, with nothing to click.
- **Someone keeps watching a mirror tab:** it waits, so the preview isn't interrupted. If it still hasn't updated an hour later, the toolbar shows a download icon in place of the ⓘ, with what's new in its tip; clicking it updates. The icon turns into a ring that fills as the new version downloads, and the preview stays on screen meanwhile.
- **An update didn't take** (for example the download failed, so it's still the old version after restarting): it doesn't retry by itself for an hour, and the toolbar shows the download icon straight away.

Open tabs reconnect by themselves within a few seconds. A helper run in a terminal (`npx pmirror`, or the "just this time" command of a Vercel install) has no launcher, so it updates itself: it starts the new version in the same terminal (from npm, or downloaded from your site) and stays as its parent, so Ctrl+C and closing the window still stop it.

### Running both modes at once

Only one helper can use port 47831.

- If you run "Just this time" while an installed helper is running, it says the helper is already running and exits.
- If the installed helper starts while a "Just this time" helper is running, it waits quietly and takes over once that one is closed.

## Limits

- **Fonts:** fonts installed on the computer running the helper (including custom and paid fonts) and fonts from the Google Fonts catalogue are loaded, like in Paper. Bunny only has weights in hundreds, so an in-between weight such as 450 of a Google font shows as the nearest one. Font collections (`.ttc`) can't be loaded by browsers; system fonts in them still show by name on the same computer. A font that is neither installed nor in the catalogue shows in Inter instead.
- **Refresh rate:** see [What it reads, and what it costs](#what-it-reads-and-what-it-costs). In Saver on the free plan, colour and text-only edits show when you rest your pointer on the mirror, come back to it or press <kbd>R</kbd>. A frame inside another frame that you rename in Paper keeps its old name in the tab and the frame menu until you come back to the mirror or press <kbd>R</kbd>: Paper's free check only names frames that aren't inside another, and asking would cost a counted call.
- **Screenshots:** layers shown as screenshots are images (not selectable text), and Paper can only capture frames on the page that's open in Paper.
- **Frame size:** Paper exports over 4 MB are refused.
- **One site per helper:** a helper only answers the site it was installed for (or, from npm, only its own `localhost` page). Several people can each install a helper for the same site on their own computers.
- **Interactivity:** the preview is static. Buttons and inputs render as they look in Paper, but nothing happens when you click them (in comment mode, a click places a comment).
- **Paper Desktop only:** Paper in a browser tab isn't supported.

---

[README](../README.md) · [Getting started](getting-started.md) · **How it works** · [Troubleshooting](troubleshooting.md) · [Security](security.md) · [Privacy](privacy.md) · [Development](development.md)
