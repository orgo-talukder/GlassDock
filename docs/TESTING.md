# GlassDesk Testing Guide

## Automated Verification (Zero npm)

Requires Node.js (runtime extension still requires no Node/npm).

### Unit Tests
```bash
node --test tests/core.test.mjs
```

Covers:
- External URL validation (`http:`/`https:` allowed, `javascript:`/`data:`/`file:` rejected)
- Domain label extraction & custom search URL template validation
- Search query encoding & empty query handling
- Greeting, 12h/24h time, and date formatting
- Settings & workspace schema migrations with corrupt/missing inputs
- Appearance theme resolution & glass intensity mapping
- Shortcut creation validation & immutable drag-and-drop reordering
- Backup JSON export & strict import validation
- Window Manager state transitions (open, focus, z-index, drag bounds, minimize, restore, maximize, close)

### Syntax Check
```powershell
Get-ChildItem -Path background.js, src -Recurse -Filter *.js | ForEach-Object { node --check $_.FullName }
```

## Manual Browser QA Checklist

- [ ] Load unpacked extension in Chrome (`chrome://extensions`) and Edge (`edge://extensions`).
- [ ] Verify New Tab opens GlassDesk with zero console errors.
- [ ] Complete or skip onboarding and verify it stays dismissed after reload.
- [ ] Switch Light, Dark, and System theme; adjust accent color, glass intensity, font scale, and reduced motion.
- [ ] Test Dock position (`bottom`, `left`, `right`), size, magnification, and auto-hide.
- [ ] Open Launchpad: search, add shortcut (try invalid `javascript:` URL too), edit, pin to Dock, drag-and-drop reorder, delete.
- [ ] Open Settings: search settings, drag title bar, resize edges/corner, minimize & restore from Dock, maximize & restore, close.
- [ ] Upload a custom PNG/JPEG/WebP wallpaper and confirm it persists after browser restart.
- [ ] Add/check/delete Quick Notes and confirm persistence.
- [ ] Export JSON backup, test invalid JSON import (verify live data untouched), then restore valid backup.
- [ ] Test Reset Settings and Clear All Data confirmation dialogs.
- [ ] Resize viewport below `720px` and confirm responsive layout.
- [ ] Test offline mode (disable network and open New Tab).
