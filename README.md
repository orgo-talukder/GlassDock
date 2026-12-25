# GlassDesk

> **A calm, customizable macOS-inspired browser new tab workspace.**

GlassDesk is a **zero-build Manifest V3 browser extension** built with pure HTML, CSS, and vanilla JavaScript (ES Modules). **No `npm`, Node.js, or build step is required** to install or use it.

---

## Install (No npm Needed)

1. Download or clone this repository (GitHub: **Code → Download ZIP** and extract it).
2. Open Chrome (`chrome://extensions`) or Edge (`edge://extensions`).
3. Turn on **Developer mode**.
4. Click **Load unpacked** and select the extracted `GlassDesk` folder (the folder containing `manifest.json`).
5. Open a **New Tab**.

---

## Features (MVP)

- **Desktop Home:** Time-aware greeting, live clock & date, configurable search bar, quick links, and widget area.
- **Floating Dock:** Position (`bottom` / `left` / `right`), size (`small` / `medium` / `large`), hover magnification, auto-hide, pinned website shortcuts, and minimized window restore buttons.
- **Window Manager:** Simulated draggable, resizable, minimizable, maximizable, restorable, and closable windows with focus z-index management and responsive mobile layout.
- **Launchpad:** Search/filter, add/edit/delete website shortcuts (strict `http:`/`https:` validation), pin to Dock, and drag-and-drop reordering.
- **Widgets:** Clock & Date widget and Quick Notes/Tasks widget (local persistence).
- **Settings Window (10 Categories):** General, Appearance, Desktop & Dock, Wallpaper, Widgets, Search, Shortcuts, Privacy & Permissions, Backup & Restore, About — with live search, live preview, and confirmation dialogs for destructive actions.
- **Themes & Glass:** Light, Dark, and System theme support, accent color picker, glass intensity (`0–100`), font scale, and reduced motion.
- **Wallpapers:** 6 bundled gradient wallpapers + custom image upload (`PNG`/`JPEG`/`WebP`, max 6 MB) stored locally in IndexedDB.
- **Backup & Restore:** Export and strictly validated JSON import (malformed files never overwrite live data).
- **Privacy First:** Only `storage` permission declared in `manifest.json`. No accounts, telemetry, remote scripts, CDN fonts, or `eval()`.

---

## Development & Verification

Because GlassDesk uses zero build tools, editing any HTML/CSS/JS file takes effect after reloading the extension or New Tab.

If you have Node.js installed, you can run automated unit tests and syntax checks:

```bash
node --test tests/core.test.mjs
node --check background.js
```

See:
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)
- [`docs/PERMISSIONS.md`](docs/PERMISSIONS.md)
- [`docs/TESTING.md`](docs/TESTING.md)
- [`PRD.md`](PRD.md)
- [`AGENTS.md`](AGENTS.md)
