# GlassDesk Architecture

## Overview

GlassDesk is a **zero-build Manifest V3 extension** written in pure HTML, CSS, and vanilla JavaScript (ES Modules).

## Layer Boundaries

1. **Entry points (root)**
   - `manifest.json`: MV3 configuration, `chrome_url_overrides.newtab`, strict CSP (`script-src 'self'; object-src 'self'`), minimal permission (`storage`).
   - `newtab.html`: Loads stylesheets (`styles/*.css`) and ES module bootstrap (`src/ui/app.js`).
   - `background.js`: Restart-safe MV3 service worker with top-level listeners and strict sender/payload validation.

2. **Core Utilities (`src/utils/`)**
   - `url.js`: External URL (`http:`/`https:` only) and custom search template (`{query}`) validation.
   - `date-time.js`: Time-aware greeting, 12h/24h clock, and date formatting.
   - `validation.js`: Runtime type normalization, hex validation, ID creation, and cloning helpers.
   - `dom.js`: Safe DOM element builder (`el`) using `createElement` / `textContent` (no `innerHTML` for untrusted data).

3. **Services & Persistence (`src/services/`)**
   - `chrome-api.js`: Wraps `chrome.storage.local` (with `localStorage` fallback for non-extension previews), `chrome.permissions.getAll()`, and validated URL opening.
   - `indexeddb.js`: Stores large custom wallpaper blobs (`glassdesk_assets` DB).
   - `migrations.js`: Centralized `DEFAULT_SETTINGS`, sample workspace, `schemaVersion`, and strict runtime normalization/migration.
   - `storage.js`: Repository functions (`loadSettings`, `saveSettings`, `resetSettings`, `loadWorkspace`, `saveWorkspace`, `clearAllLocalData`).

4. **Features (`src/features/`)**
   - `appearance.js`: Theme resolution (`system`/`light`/`dark`), glass intensity token mapping, and CSS custom property application.
   - `search.js`: Search provider registry (`google`, `bing`, `duckduckgo`, `brave`, `custom`) and encoded query URL generation.
   - `wallpapers.js`: Built-in gradient wallpapers + validated IndexedDB custom wallpaper upload/apply/remove.
   - `backup.js`: JSON backup export and strict pre-import validation.
   - `shortcuts.js`: Shortcut factory validation and immutable drag-and-drop reordering.

5. **UI & Window Manager (`src/ui/`)**
   - `icons.js`: Bundled SVG icons created with `document.createElementNS`.
   - `window-manager.js`: Pure `windowReducer` for deterministic open/focus/drag/resize/minimize/restore/maximize/close state transitions, plus `renderWindowFrame`.
   - `dock.js`: Floating Dock with position, size, magnification, auto-hide, pinned shortcuts, and minimized window restore area.
   - `widgets.js`: Clock & Date and Quick Notes/Tasks widgets.
   - `desktop.js`: Top bar, hero clock/greeting, search form, quick links, widgets, and first-run onboarding dialog.
   - `launcher.js`: Launchpad window with filter, shortcut editor modal, pin/edit/delete, and drag-and-drop reorder.
   - `settings.js`: 10-category Settings window with search, live updates, confirmation dialogs, privacy summary, and backup UI.
   - `app.js`: Single state orchestrator wiring storage, visuals, clock ticker, and selective rendering.
