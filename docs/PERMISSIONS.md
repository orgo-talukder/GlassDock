# GlassDesk Permissions Documentation

GlassDesk follows a strict **least-privilege, local-first** permission model.

## Declared Permissions (MVP)

| Permission | API | Purpose | Requested Timing | Data Accessed | Fallback |
|---|---|---|---|---|---|
| `storage` | `chrome.storage.local` | Persist user settings, website shortcuts, widget layout, and quick notes locally | Install (core required permission) | Only GlassDesk's own settings/workspace keys | Falls back to `localStorage` in non-extension previews |
| `favicon` | MV3 `_favicon/` API | Display local cached website favicons for user-added shortcuts without external CDN requests | Install (core UI permission) | Cached favicon images for shortcut URLs only | Uses bundled local WebP brand logos or monogram fallback |
| `https://suggestqueries.google.com/*` (host permission) | `fetch()` | Provide live search autocomplete suggestions in the New Tab search bar (can be disabled in Settings → Search) | Only while user types in the search bar when suggestions are enabled | Typed search query text sent to Google Suggest endpoint | Local shortcut matches still work instantly when offline or disabled |

## Optional / Future Permissions (Not Declared Yet)

The following P1 browser integration permissions are **deliberately omitted** from `manifest.json` until those features are built:
- `bookmarks`
- `history`
- `downloads`
- `tabs`

When implemented in a future release, each permission must be requested only as an `optional_permissions` entry inside a user gesture after a clear explanation.

## Security Guarantees

- No `<all_urls>` or broad host permissions.
- Strict MV3 CSP: `script-src 'self'; object-src 'self'`.
- No remote code, CDN fonts, `eval()`, `new Function()`, or analytics/telemetry.
- External URLs strictly validated to `http:` and `https:` only.
