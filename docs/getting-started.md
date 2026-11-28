# Getting started

This guide takes you from nothing to a live preview of your Paper frame in your browser and on your phone. It takes about 10 minutes, once. After that, you just open a bookmark.

**You need**

- [Paper Desktop](https://paper.design) on a Mac or Windows computer
- A free [GitHub](https://github.com) account and a free [Vercel](https://vercel.com) account
- Chrome, Edge, Firefox, or Safari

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

### 3. Optional: turn on phone previews

Desktop previews work without this step. Phone previews need a small storage space so your computer can hand frames to your phone.

1. In your Vercel project, open the **Storage** tab.
2. Choose **Create Database → Upstash Redis** (pick the free plan).
3. Connect it to your Paper Mirror project. Vercel adds the connection settings for you.
4. Open the **Deployments** tab and **Redeploy** the latest deployment so it picks up the new settings.

You can add this at any time later. Until you do, the phone button explains that phone preview isn't set up yet.

---

## Part 2: Set up the helper on your computer

Paper only shares designs with programs running on your own computer, and it blocks web pages from asking directly. So Paper Mirror uses a small **helper** that runs on your computer, reads your selected frame from Paper, and passes it to your browser. [How it works](how-it-works.md) explains this in detail.

You set up the helper once per computer.

### 1. Open your mirror site

Open your bookmarked address. Because the helper isn't running yet, you'll see **Set up Paper Mirror on this computer**.

### 2. Choose how to run it

The page picks Mac or Windows for you. Then choose one:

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
- **Safari** doesn't allow secure websites to reach programs on your computer. In Safari, open **http://localhost:47831** instead. It's the same page, served by the helper.

---

## Part 3: Use it

### Desktop preview

1. Open Paper and your design file.
2. Open your mirror site.
3. Select a frame (or artboard) in Paper.

The preview shows the frame as a real web page, with real text and layout, and updates about every 10 seconds while you work. Click any text or layer inside the frame and the preview stays on that frame. Select a different frame and it switches.

The floating toolbar in the corner:

- **The dot:** hover it to see the status (for example "Live · Every 10s").
- **Phone icon:** opens the phone preview (below).
- **Pause / Resume:** stops updates and keeps the current preview on screen. You can also press <kbd>Space</kbd>.
- Drag the toolbar anywhere. It remembers its position. With the toolbar focused, the arrow keys move it and <kbd>Home</kbd> resets it.

**Close the tab when you're done.** The helper stops reading from Paper as soon as no mirror tab is open.

### Phone preview

1. Click the **phone icon** in the toolbar.
2. Scan the QR code with your phone's camera.
3. Your phone shows the same frame and follows your changes.

Good to know:

- Your phone doesn't need to be on the same Wi-Fi. It works on mobile data too.
- **Keep the mirror tab open on your computer.** That tab is what sends frames to your phone. It can sit in the background, but don't close it.
- If you close the computer's tab, the phone says **"Your computer stopped sharing"**, usually right away and at most within about a minute.
- The phone link keeps working on later days. Bookmark it or add it to your home screen.
- **New link** makes a fresh link and turns off the old one. **Stop phone preview** stops sending to your phone.
- Anyone with your phone link can see your frame while your mirror tab is open. Treat it like a password.

### Every day after that

1. Open Paper.
2. Open your bookmark.

With **Install once**, there's nothing else to do.

---

## Updating

When you update your fork (for example by syncing it on GitHub), Vercel redeploys your site. Installed helpers update themselves:

- each time they start (at login), and
- every 6 hours, but only while no mirror tab is open, so a preview is never interrupted.

To update an installed helper right away on a Mac:

```bash
launchctl kickstart -k gui/$(id -u)/app.papermirror.helper
```

On Windows, sign out and back in, or restart.

---

## Removing the helper

The setup page has these lines under **Remove the helper**. Each one stops the helper, removes the login item, and deletes the helper's folder, including its copy of Node.js.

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

Next: [How it works](how-it-works.md) · [Security](security.md) · [Privacy](privacy.md) · [Troubleshooting](troubleshooting.md)
