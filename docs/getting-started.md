# Getting started

This guide takes you from nothing to a live preview of your Paper frame in your browser. There are two ways to set it up. Both use the same helper, and after setup you just open a bookmark.

**On this page:** [From npm](#the-quick-way-from-npm) · [Your own copy on Vercel](#your-own-copy-on-vercel) · [Using it](#part-3-use-it) · [Comments for your agent](#comments-for-your-agent) · [Saver and Live](#saver-and-live) · [Updating](#updating) · [Removing the helper](#removing-the-helper)

| | From npm | Your own copy on Vercel |
|---|---|---|
| Setup | `npx pmirror install`, about a minute | Fork, deploy, then one line, about 10 minutes |
| Needs | Node.js 20 or newer | A GitHub and a Vercel account |
| Your mirror page | `http://localhost:47831` | Your own `https://…vercel.app` address |
| Updates come from | npm | Your site |
| When the helper isn't running | The browser shows "can't connect" | Your site shows a setup page with the line to run |

---

## The quick way: from npm

You need [Paper Desktop](https://paper.design), [Node.js](https://nodejs.org) 20 or newer, and any browser.

**1. Install the helper.** In Terminal (Mac) or PowerShell (Windows):

```bash
npx pmirror install
```

**2. Bookmark the mirror.** Your browser opens `http://localhost:47831`. Open a file in Paper and select a frame. Then pin or bookmark the address: it's all you need from now on.

That's it. The helper now starts by itself whenever you log in, so you can close the terminal and won't need it again. macOS may show a "Background Items Added" notice: that's the helper.

It also keeps itself up to date: it updates from npm when it starts, and within about 2 minutes of a new release (straight away when you open or reload the mirror tab). Saver and Live, Pause and Refresh work exactly as described in [Part 3](#part-3-use-it).

**Remove it:**

```bash
npx pmirror uninstall
```

<details>
<summary>Just want to try it first?</summary>

`npx pmirror` runs the helper without installing anything. It opens the same page, and stops when you close the terminal window. Run `npx pmirror install` whenever you want to keep it.

</details>

The rest of this guide sets up your own copy on Vercel.

---

## Your own copy on Vercel

**You need**

- [Paper Desktop](https://paper.design) on a Mac or Windows computer
- A free [GitHub](https://github.com) account and a free [Vercel](https://vercel.com) account
- Chrome, Edge or Firefox. Safari works too, at `localhost:47831` instead of your own address ([why](#4-allow-the-connection)).

You don't need Node.js, a terminal background, or an Apple or Microsoft developer account.

---

## Part 1: Put your mirror site on Vercel

Your mirror site is the web page you open to see your frame. Each person or team hosts their own copy, so your designs never pass through anyone else's servers.

### 1. Copy the project to your GitHub

Open the Paper Mirror repository on GitHub and click **Fork**. This makes your own copy, which you control.

### 2. Deploy it

1. Sign in to Vercel and choose **Add New → Project**.
2. Pick your fork from the list and click **Import**.
3. Don't change any settings. The project's `vercel.json` already tells Vercel how to build it.
4. Click **Deploy** and wait about a minute.

When it finishes, Vercel shows your site's address, for example `https://paper-mirror-jane.vercel.app`. **Bookmark it.** This is the address you'll use every day.

> Use the **production** address (the short one shown on the project's main page). Preview addresses, the long ones made for each branch, are behind Vercel's login by default, so the helper can't download from them.

---

## Part 2: Set up the helper on your computer

Paper only shares designs with programs running on your own computer, and it blocks web pages from asking directly. So Paper Mirror uses a small **helper** that runs on your computer, reads your selected frame from Paper, and passes it to your browser. [How it works](how-it-works.md) explains this in detail.

You set up the helper once per computer.

### 1. Open your mirror site

Open your bookmarked address. Because the helper isn't running yet, you'll see **Set up Paper Mirror on this computer**.

### 2. Choose how to run it

The page picks Mac or Windows for you. Choose **Install once**: you set it up one time and the helper is there whenever you open your bookmark. **Just this time** is for a quick try or a shared computer.

| | Install once (recommended) | Just this time |
|---|---|---|
| What it does | Adds the helper to your login items so it starts by itself | Runs the helper only while a terminal window stays open |
| After a restart | Starts by itself | You paste the line again |
| Leaves behind | A folder in your home and a login item. One line removes both. | A folder in your home with a private copy of Node.js |

### 3. Paste one line

**On a Mac**

1. Press <kbd>⌘</kbd> <kbd>Space</kbd>, type **Terminal**, and press <kbd>Return</kbd>.
2. On the setup page, click **Copy**, then paste into Terminal and press <kbd>Return</kbd>. The line looks like this:

   ```bash
   curl -fsSL https://paper-mirror-jane.vercel.app/install | sh
   ```

3. The first time, it downloads Node.js (about 50 MB). When it says **Paper Mirror is installed**, you can close Terminal.
4. macOS 13 and later shows a **Background Items Added** notice. That's the helper. You can see it under **System Settings → General → Login Items**.

**On Windows**

1. Press the <kbd>Windows</kbd> key, type **PowerShell**, and press <kbd>Enter</kbd>.
2. On the setup page, click **Copy**, then paste into PowerShell and press <kbd>Enter</kbd>. The line looks like this:

   ```powershell
   powershell -c "irm https://paper-mirror-jane.vercel.app/install.ps1 | iex"
   ```

3. The first time, it downloads Node.js (about 30 MB). When it says **Paper Mirror is installed**, you can close PowerShell.

> Curious what that line runs before you paste it? Open the same address in your browser (for example `https://paper-mirror-jane.vercel.app/install`) to read the script. It's short and commented.

### 4. Allow the connection

Go back to your mirror site. Within a couple of seconds it finds the helper and switches to the preview.

- **Chrome and Edge** may ask to let the site "look for and connect to devices on your local network". Choose **Allow**. This lets the page reach the helper on your own computer. The helper doesn't accept connections from other devices.
- **Safari** doesn't allow secure websites to reach programs on your computer (checked in Safari 18.5), so your own address keeps showing the setup page. In Safari, open **http://localhost:47831** instead. It's the same page, served by the helper.

---

## Part 3: Use it

### Desktop preview

1. Open Paper and your design file.
2. Open your mirror site.
3. Select a frame (or artboard) in Paper.

The preview shows the frame as a real web page, with real text, layout and fonts. Paper shaders animate as they do in Paper. It fills your browser window, also when that's wider, narrower or taller than the design ([how](how-it-works.md#adapting-to-the-window)). Select one screen inside a bigger frame (at least 320 × 320) and the preview shows just that screen, adapting to the window like any other. Smaller frames inside a frame (a card, a button) show at their real size. Its text fields take typing and its buttons react to your pointer, as on a web page: the mirror finds them by itself ([how](how-it-works.md#fields-and-buttons)). To have buttons lead somewhere, [make a prototype](#prototypes). Click text or an icon and the preview stays where it is. Select a different frame, then come back to the mirror tab, and it switches. Come back with nothing selected in Paper and the mirror shows "Select a frame in Paper". (In Live, both happen by themselves.)

The floating toolbar in the corner:

- **Gear:** settings. **Show what changed** (on unless you switch it off) keeps a done comment as a green pin until you've read what the agent did ([below](#comments-for-your-agent)).
- **Plug:** your agents. Shows who's connected, and connects one, which Send then runs in the background: Autopilot ([below](#comments-for-your-agent)). The green dot means an agent is connected or Autopilot is on.
- **Speech bubble** (or <kbd>C</kbd>): turns commenting on and off.
- **Screen width**: see the frame on a smaller screen. Choose **Phone** (390 px), **Tablet** (768 px) or **Desktop** (1280 px), and the preview takes that width, centred, with the frame reflowing the way it would on that screen. Drag either edge to any width from 320 px: both edges move together and it snaps to the three widths. Double-click an edge, or choose **Window**, to fill the window again. The tab keeps its width when you reload; `?width=375` in the address asks for one. It costs no Paper calls.
- **Arrows** (or <kbd>F</kbd>): **Show at 1440 px** (with your frame's own width) shows the frame at its exact design width, centered on wider screens and scrolling sideways on narrower ones; **Fit to window** fits it to the window again. Its tip also says how wide the window is now. The button is hidden when both look the same. The mirror remembers it for each frame.
- **Leaf or bolt:** the current mode. Click it to choose **Saver** (leaf) or **Live** (bolt), below, or **Refresh now** (or press <kbd>R</kbd>).
- **Send to agent:** appears when you have comments to send, and says who gets them.
- **Frame menu:** appears when you select several frames in Paper (Shift-click). It shows the frame on screen; open it to switch to another of the selected frames, or to **Make a prototype** of them ([below](#prototypes)).
- **Pause / Resume:** stops reading Paper and keeps the current preview on screen. You can also press <kbd>Space</kbd>.
- **At the left end, one hint at a time** (the download icon first, then the ⓘ). Each tip opens from its icon.
  - **Download icon:** appears when an update is waiting and couldn't be applied by itself (you've kept the mirror open for over an hour, or an automatic update failed). Its tip says what's new. Click it to update: it turns into a ring that fills as the new version downloads, and the preview stays on screen while the helper restarts. This works the same whether the helper is installed or running in a terminal.
  - **ⓘ:** appears when the frame has a fixed layout (placed by hand, so it can only be drawn smaller), when three or more layers in it sit at fixed positions (the rest still adapts), or when it's wider than the window. Hover it for a short tip on making it adapt. It's also where the two-screens tip shows ([below](#saver-and-live)).

Drag the toolbar anywhere. It remembers its position.

| Key | What it does |
|---|---|
| <kbd>Space</kbd> | Pause or resume |
| <kbd>R</kbd> | Refresh now |
| <kbd>F</kbd> | Show the frame at its design width, or fit it back to the window |
| <kbd>C</kbd> | Comment on a layer |
| <kbd>↑</kbd> <kbd>↓</kbd> | While commenting: outline the layer around the one you point at, or go back |
| <kbd>⇧</kbd>-click | While writing a comment: make it about that layer too, or take it off |
| <kbd>V</kbd> or <kbd>Esc</kbd> | Stop commenting |
| <kbd>⇧</kbd> <kbd>S</kbd> | Send your draft comments to your agent |
| <kbd>⌘</kbd> <kbd>Z</kbd> (<kbd>Ctrl</kbd> <kbd>Z</kbd> on Windows) | Undo the agent's last change on this frame |
| Arrow keys | Move the toolbar when it has focus (hold <kbd>Shift</kbd> for bigger steps) |
| <kbd>Home</kbd> | Put the toolbar back in its corner (when it has focus) |

### Comments for your agent

Comment on the preview, and your own AI agent makes the changes in Paper.

#### Writing comments

- Press <kbd>C</kbd> or click the speech bubble. Layers are outlined as you move over them, with their name from Paper.
- <kbd>↑</kbd> outlines the layer it sits in, like the card around a title, and <kbd>↓</kbd> goes back. Your click comments on the outlined layer. For the whole frame, click empty space in it, or press <kbd>↑</kbd> until the frame is outlined.
- Click where you mean, and write. The box's pointed corner marks the spot. Near the top of the window, the frame scrolls back a little to make room for it.
- While you write, <kbd>⇧</kbd>-click other layers to make one comment about all of them, like two buttons that should match. They stay outlined while the comment is open. <kbd>⇧</kbd>-click one again to take it off.
- <kbd>↵</kbd> posts the comment, and its numbered pin comes out of the box. <kbd>⇧</kbd> <kbd>↵</kbd> adds a line.
- Your next click only closes the comment you're looking at. Click a pin to read, edit or delete it.
- Delete a layer in Paper and its comments keep their pins, where you clicked on the frame. Their box says **Layer removed**.
- A comment your agent couldn't do comes back as a draft, and its box says why, until you change it or send it again.
- <kbd>V</kbd> or <kbd>Esc</kbd> leaves comment mode.

Press **Send to agent** (or <kbd>⇧</kbd> <kbd>S</kbd>) to send every draft in the file at once. The button shows **Waiting for agent** until an agent picks them up, then **Iterating** until it's done. Changed your mind? Click it while it says **Waiting for agent** (it reads **Cancel** under the pointer), and the comments come back as drafts. Each comment it resolves turns into a green pin with a check. Click it to see your words and the agent's line on what it changed, like *Title 32 → 40px*. Once you close it, it's gone. Don't like it? Press <kbd>⌘</kbd> <kbd>Z</kbd> (<kbd>Ctrl</kbd> <kbd>Z</kbd> on Windows): the newest green pin on the frame, or the one you have open, goes back to the agent, which puts back what it changed. To have done comments disappear straight away, open the gear and switch off **Show what changed** (there's then nothing to undo). Editing a comment you've already sent makes it a draft again.

The agent gets, for each comment: your words, the Paper file and frame, the exact layer (its id and name in Paper, its HTML and its text), and where on it you clicked. A comment about several layers has the same for each of them. It also gets how you saw the frame: your window's width, whether the frame fit the window or showed at its design width (F), the width it was laid out at, and the layer's size there.

The names cost 1 Paper call when you start commenting on a frame, and one more at most every 30 seconds when you point at a layer that's new since.

#### Who takes the comments

Click the plug. It lists the agents on your computer, and the Send button says where your comments will go:

| The button says | It means |
|---|---|
| **Connect an agent** | Nobody can take them yet. Clicking opens the Agents menu. |
| **Send 2 to Codex** (or the agent you connected) | Autopilot runs that agent in the background |
| **Send 2 to agent** | An agent is waiting for comments, or one is connected that doesn't run in the background (Cursor) |

An agent that's waiting always goes first, so Autopilot never works on the same comments. A connected agent that isn't waiting gets them when you next ask it to.

#### Autopilot

In the Agents menu, click **Connect** next to [Claude Code](https://claude.com/claude-code), [Codex](https://github.com/openai/codex) or [Gemini CLI](https://github.com/google-gemini/gemini-cli). They're listed when their command is installed (`claude`, `codex` or `gemini`; for Codex, the ChatGPT app's own counts too). After that, **Send** runs it in the background, and you don't need a chat or a terminal open. Paper Desktop does need to be open.

One agent runs at a time: connecting another switches to it, and **Disconnect** turns it off. You need to be signed in to it. If you aren't, **Connect** on Claude Code or Codex opens its own sign-in in your browser too, in the same click. The row says **Finish signing in in your browser** until you're done, then it's on. If its sign-in runs out later, its row says **Sign in to Codex first** (or that agent): click **Sign in**. Gemini CLI can only sign in in a terminal, so its row says **Sign in to Gemini CLI first**, and **Sign in** opens a Terminal window. Paper Mirror never sees your password. Claude Code needs 2.0.31 or newer.

- It runs only when you send, and uses your own plan with that agent: your Claude plan, your ChatGPT plan, or your Google account.
- It can use Paper's tools and Paper Mirror's, and it changes your design without asking first. It gets as few of the agent's own tools as that agent can be limited to: no commands, files or web. [Exactly what each can and can't do](security.md#what-autopilot-can-and-cant-do).
- The Agents menu shows what it's doing.
- A comment you edit and send again while it works is done by its next run, with your new words.
- Comments it couldn't do come back as drafts, and the reason is in the Send button's tooltip. It stays there while Autopilot goes on with comments you sent meanwhile, until you send again or cancel. A run stops after 15 minutes.
- To stop it sooner, click the Send button while it says **Iterating** (it reads **Cancel**). What it had already changed in Paper stays, and this file's comments it hadn't resolved come back as drafts. If it also has another file's, it goes on with those.

#### Your own agent

1. In the Agents menu, click **Connect** next to Claude Code, Codex, Gemini CLI or Cursor. This adds Paper Mirror to that agent's settings file, and keeps a copy of the old file next to it (ending in `.bak-pmirror`). For all but Cursor, it also turns on Autopilot with that agent; an agent that's waiting still gets the comments first.
2. Restart the agent if it was open. It shows as **Connected**.
3. Make sure it also has [Paper's MCP server](https://paper.design/docs/mcp), so it can edit the design.
4. Ask it: *"Wait for my Paper Mirror comments, make the changes, then keep waiting."*

**Disconnect** takes Paper Mirror out of the agent's settings again. An agent that's open keeps it until you restart it.

After Paper Mirror updates, restart agents that were open, so they use the new version too.

For any other agent that supports MCP, add a server with the command `npx pmirror mcp`. In a terminal, Claude Code can also be connected with `claude mcp add pmirror -- npx pmirror mcp`.

**Wake Claude Code instead of keeping it waiting.** A waiting agent uses a little of your limit each time it asks again. Started from a terminal like this, Claude Code sits idle until you press Send:

```bash
claude --dangerously-load-development-channels server:pmirror
```

This uses Claude Code's channels, a research preview, so the flag may change. Autopilot needs none of it.

#### Where comments are kept

On your computer, per Paper file, until you've read what the agent did (or, with **Show what changed** off, until it's done), or you delete them. They survive reloads, and every open mirror tab shows the same ones. See [Privacy](privacy.md#what-an-agent-sees) for what an agent sees.

### Prototypes

Click through a flow of your screens in the mirror, as you would in the app.

1. Select the screens in Paper (Shift-click), and a smaller frame too if one opens over them, like a sheet, a modal or a menu.
2. Open the frame menu and choose **Make a prototype**. It goes to your agent like comments do: Autopilot, or the agent you have open and waiting. With neither, the Agents menu opens.
3. Until it's made, the frame menu's button says **Waiting for agent**, then **Iterating**, in place of the frame's name. Click it while it waits to take the request back. Then the name comes back.

Your agent reads an outline of each screen and decides what its main button, back arrow and text fields do: one way on per screen, in the order a person would go through them. It doesn't change your design. Then, out of comment mode:

- A linked button goes to its screen. A sheet, modal or menu opens over the screen under it; click outside it to close it. Back goes to the screen you came from.
- Fields take typing, with a caret, and <kbd>↵</kbd> in one presses the next button. The eye in a password field shows it. What you type is kept in the tab, to put back when you come back to a screen, and goes nowhere else.
- A click anywhere else shows where the links are for a second.

The links are kept on your computer, per Paper file (ids only), until you make that prototype again.

### Saver and Live

Paper counts MCP calls against a weekly allowance: **100 a week on the free plan** and 1 million on Pro ([Paper's pricing](https://paper.design/pricing)). Other tools you connect to Paper, like AI agents, share the same allowance. So the mirror has two modes:

| | Saver (default) | Live |
|---|---|---|
| **Switching frames** | When you come back to the mirror tab, or press <kbd>R</kbd>. On Paper Pro: within a few seconds while the mirror is on screen | Within about a second |
| **Edits that change size or layers** | A second or two after you stop editing, while the mirror is on screen | Within about 3 seconds |
| **Colour or text-only edits** | When you rest your pointer on the mirror, come back to it, or press <kbd>R</kbd>. On Paper Pro, while the mirror is on screen: within about 5 seconds for what you have selected, and 30 for anything else | Within about 2 seconds for what you have selected in Paper. Up to 30 seconds for anything else, like an edit by someone else in the file (about 4 while an agent works on your comments). |
| **Paper calls** | 1 for an edit, or for resting your pointer on the mirror. Up to 2 when you open the mirror, come back to it or press <kbd>R</kbd> (your selection, then the frame). None while idle. On Paper Pro: up to 45 a minute while the mirror is on screen. | Many: a little more than one a second while the tab is visible. Pauses after 5 minutes without activity (below). |
| **Best for** | Paper's free plan | Paper Pro |

**Two screens on Paper Pro.** Once the mirror has made more Paper calls in a week than the free plan allows (100) without Paper refusing one, it knows you're on Paper Pro. From then on Saver also follows what you select in Paper while the mirror is visible, for example on a second monitor, and shows your edits to it, colours and text included. That takes up to 3 seconds while you work, and 5 when nothing has happened for a while. On the free plan, Saver keeps waiting until you come back to the mirror (when the mirror sits unfocused on another screen, the ⓘ explains that Live follows Paper by itself, until you've read it once).

**Two screens on the free plan.** You don't have to click the mirror to see a new colour or text: rest your pointer on it, and it reads the frame once (1 Paper call). Just crossing it costs nothing. Safari doesn't tell the mirror where your pointer is while Paper is in front, so click the mirror there.

**When an agent changes something,** the mirror shows it as soon as the agent marks the comment as done, in both modes (1 Paper call in Saver).

**The mirror pauses when you do.** After 5 minutes with no change in Paper, no frame switch and nobody using the mirror, it pauses by itself (in Saver and Live): the toolbar shows the play button, and the mirror doesn't read Paper at all. In Live, and in Saver on Paper Pro, selecting another layer in Paper also keeps it going. So a tab left open over lunch costs nothing and doesn't use up your week.

**And goes on when you come back.** Go back to its tab or window, wake your screen, move the pointer over it, scroll, click or press a key, and it shows what's in Paper now. That costs no more Paper calls than coming back always does. If Paper is in front and the mirror is beside it, rest your pointer on the mirror for a moment (in Safari, click it): it can't tell that you're working in Paper again without reading it. A pause of your own, with the button or <kbd>Space</kbd>, stays until you end it.

**Closing Paper clears the preview.** When Paper quits or has no file open, the mirror goes back to "Select a frame in Paper" within a few seconds, and shows your selection again when Paper is back.

Saver notices edits with a Paper call that isn't counted, and only spends a counted call when there's something new to show. If Paper says the weekly limit is used up, the mirror keeps the last frame, shows Paper's message with the reset date, and stops spending calls.

Paper shows a brief shimmer on anything an agent reads. To turn it off, enable **Reduce agent animations** in Paper's menus (next to Layout guides and Multiplayer cursors).

**Out of sight, nothing is read.** With another tab in front of the mirror, its window minimized or on another desktop, or the tab closed, the helper leaves Paper within a second or two, and the robot next to your avatar goes. When you look at the mirror again, it catches up by itself.

### Every day after that

1. Open Paper.
2. Open your bookmark.

With **Install once**, there's nothing else to do.

---

## Updating

Installed helpers update themselves. npm installs get new versions from npm, as soon as they're released. Vercel installs get them from your site, after you update your fork (for example by syncing it on GitHub) and Vercel redeploys it. They check:

- each time they start (at login), and
- every 2 minutes. A new version goes in straight away when no mirror tab is on screen (a tab in the background is fine), or when you open or reload the mirror tab. A preview you're looking at is never interrupted; if it hasn't updated after an hour, the download icon appears.

To update an installed helper right away on a Mac:

```bash
launchctl kickstart -k gui/$(id -u)/app.papermirror.helper
```

On Windows, sign out and back in, or restart.

[What each version changes](../CHANGELOG.md).

---

## Removing the helper

**Connected an agent?** Click **Disconnect** next to it in the Agents menu first. Uninstalling doesn't change your agents' settings.

Installed from npm? Run `npx pmirror uninstall`. It runs the same uninstaller as the lines below.

The setup page has these lines under **Remove the helper**. Each one stops the helper, removes the login item, and deletes the helper's folder: its copy of Node.js, its log, and any comments that aren't resolved yet.

**Mac**

```bash
sh ~/.paper-mirror/uninstall.sh
```

**Windows (PowerShell)**

```powershell
powershell -ExecutionPolicy Bypass -File "$env:LOCALAPPDATA\paper-mirror\uninstall.ps1"
```

> **Remove the helper before you delete your Vercel project.** An installed helper downloads updates from your site's address. If you delete the project, someone else could register the same address later. [Security](security.md#if-you-stop-using-paper-mirror) explains why.

---

Something not working? [Troubleshooting](troubleshooting.md) has a fix for each message the mirror shows.

[README](../README.md) · **Getting started** · [How it works](how-it-works.md) · [Troubleshooting](troubleshooting.md) · [Security](security.md) · [Privacy](privacy.md) · [Development](development.md)
