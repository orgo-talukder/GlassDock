# AGENTS.md — GlassDesk Project Instructions

> **প্রথমে পড়তে হবে:** এই ফাইল এবং repository root-এর `PRD.md`।  
> **Scope:** এই ফাইল repository root থেকে নিচের সব project file-এর জন্য প্রযোজ্য।

## 1. এই ফাইল কেন এবং কেন নাম `AGENTS.md`

`AGENTS.md` হলো coding agent-কে repository-র স্থায়ী নিয়ম জানাতে ব্যবহৃত instruction file। এতে project architecture, coding conventions, নিরাপত্তা, build/test workflow এবং Definition of Done লেখা থাকে। ফলে প্রতিটি prompt-এ একই project rules পুনরায় বলতে হয় না।

ফাইলটির নাম ইচ্ছাকৃতভাবে `AGENTS.md` রাখা হয়েছে। OpenAI Codex repository-তে এই নামের instruction file স্বয়ংক্রিয়ভাবে খোঁজে ও পড়ে। শুধু `agent.md` বা `AGENT.md` নাম দিলে default discovery-তে সেটি নাও পড়তে পারে—যদি না agent-এর configuration-এ সেই বিকল্প নাম যোগ করা থাকে। অন্য কোনো tool-এর নিজস্ব instruction filename প্রয়োজন হলে ছোট pointer file রাখা যেতে পারে; একই সম্পূর্ণ নির্দেশনা একাধিক ফাইলে copy করে conflicting version তৈরি করবে না।

এটি development নির্দেশনা—extension-এর runtime code বা executable configuration নয়।

## 2. Source of Truth ও Priority

কাজের সময় এই অগ্রাধিকার মানবে:

1. বর্তমান user/developer নির্দেশনা ও safety/security requirements;
2. প্রযোজ্য `AGENTS.md` instruction files;
3. `PRD.md` — product scope, features, behavior ও acceptance criteria;
4. `docs/` — architecture, permissions ও testing details;
5. existing implementation ও tests — বর্তমান codebase বোঝার জন্য।

Conflict হলে নীরবে product behavior বদলাবে না। সম্ভাব্য প্রভাব বুঝে নিরাপদ ও কম breaking সমাধান বেছে নাও; সিদ্ধান্তটি গুরুত্বপূর্ণ হলে user-কে জানাও।

## 3. প্রতিটি কাজ শুরুর আগে

1. `AGENTS.md` ও `PRD.md` পড়ো।
2. Repository tree, `package.json`, `manifest.json`, build config এবং সংশ্লিষ্ট feature code inspect করো।
3. Existing code অকারণে overwrite, delete বা rewrite করো না।
4. কাজটিকে ছোট, যাচাইযোগ্য ধাপে ভাগ করো এবং সম্ভাব্য file changes নির্ধারণ করো।
5. Chrome API, Manifest V3 বা Store policy সম্পর্কে অনিশ্চয়তা থাকলে current official documentation যাচাই করো।
6. P0/MVP scope আগে সম্পন্ন করো; P1/P2 feature-এর জন্য core stability কমিও না।

Repository empty হলে PRD-এর structure অনুসরণ করে scaffold করো। Repository populated হলে আগে existing architecture বোঝো; জোর করে সবকিছু নতুন structure-এ সরিও না।

## 4. Product ও Browser Platform Rules

- Product হলো **macOS-inspired Browser New Tab Workspace**, native macOS application নয়।
- প্রথম platform Chrome এবং Chromium-based Edge; extension standard Manifest V3।
- New Tab পরিবর্তনে `chrome_url_overrides.newtab` ব্যবহার করো।
- Settings, Launcher, Notes ইত্যাদি window হলো New Tab document-এর ভিতরে simulated app windows।
- Browser-এর native tab strip, address bar, toolbar, browser window frame বা OS desktop পরিবর্তনের দাবি/implementation করো না।
- MVP-তে New Tab ছাড়া History/Bookmarks override করো না।
- Browser-এর default search provider বা Omnibox settings পরিবর্তন করো না। Search field user-selected provider-এ query পাঠাবে।
- Website shortcut-কে installed native application হিসেবে দেখাবে না।

## 5. Architecture ও Project Structure

ব্যবহৃত stack (Zero-Build — কোনো `npm` বা bundler নয়):

- **Pure HTML, CSS, এবং Vanilla JavaScript (ES Modules)** — যাতে GitHub ZIP সরাসরি download করেই Chrome/Edge Developer Mode-এ **Load unpacked** করা যায়।
- **Manifest V3** + strict CSP (`script-src 'self'; object-src 'self'`)।
- **CSS variables / design tokens** (`styles/`) এবং bundled inline SVG icons (`src/ui/icons.js` — emoji নয়, কোনো CDN নয়)।
- **`chrome.storage.local`** (settings ও workspace metadata) এবং **IndexedDB** (custom wallpaper blob)।
- **Node.js built-in test runner (`node --test`)** ও `node --check` syntax check (optional developer verification; runtime-এ কোনো Node/npm লাগে না)।

Separation of concerns:

- UI module সরাসরি `chrome.storage` বা low-level Browser API call করবে না।
- Browser API wrapper `src/services/chrome-api.js`-এ থাকবে।
- Storage access ও schema migration `src/services/storage.js`, `src/services/migrations.js` ও `src/services/indexeddb.js`-এ থাকবে।
- Feature-specific behavior `src/features/`-এ থাকবে।
- UI rendering ও Window Manager `src/ui/`-এ থাকবে।
- Design tokens ও global styles `styles/`-এ থাকবে।
- Window state, z-index, drag, resize ও minimize/restore `src/ui/window-manager.js` পরিচালনা করবে।
- Persistent state এবং temporary UI state আলাদা রাখবে।

**Structure মাঝারি রাখবে:**

- সব logic একটি বড় `App.tsx`/`utils.ts`-এ জমা করবে না;
- প্রতিটি ছোট button/function-এর জন্য আলাদা file তৈরি করবে না;
- অকারণে abstraction, nested folder বা placeholder file তৈরি করবে না;
- feature boundaries ও data ownership পরিষ্কার রাখবে;
- PRD-এর project tree হলো direction, সব file একসঙ্গে তৈরি করার checklist নয়। বাস্তব feature implement হলেই প্রয়োজনীয় file তৈরি করবে।

## 6. UI/UX Quality Rules

- UI professional, polished, responsive এবং desktop-first হবে।
- Visual direction: contemporary macOS-inspired glass surfaces, floating Dock, refined window chrome, subtle shadows ও consistent spacing।
- Apple logo, proprietary assets, trademarked artwork বা exact branded screen copy করবে না; নিজস্ব branding ও licensed/bundled SVG icons ব্যবহার করবে।
- Emoji-কে primary navigation/functional icon হিসেবে ব্যবহার করবে না।
- Glass blur/transparency text contrast বা readability নষ্ট করতে পারবে না।
- Light, Dark ও System theme বাস্তবে কাজ করবে।
- সব visible control-এর functional behavior থাকতে হবে; fake toggle বা inert button নয়।
- Loading, empty, error, disabled এবং permission-denied state প্রাসঙ্গিক জায়গায় যোগ করো।
- Keyboard, touch, visible focus এবং reduced-motion behavior support করো।
- Settings Window-এর close/minimize/maximize/restore/drag/resize behavior বাস্তবে কাজ করতে হবে।
- Desktop ও ছোট viewport—দুই অবস্থায় UI যাচাই করো।

## 7. Permissions, Privacy ও Security

- Manifest V3 বাধ্যতামূলক।
- Manifest-এ কেবল implement করা feature-এর জন্য প্রয়োজনীয় permission রাখো।
- `bookmarks`, `history`, `downloads`, `tabs` permission অকারণে install-এর সময় চাইবে না। সংশ্লিষ্ট feature চালু করার user action-এর সময় optional permission request করবে এবং আগে সহজ ভাষায় কারণ জানাবে।
- `<all_urls>` বা broad host permission ব্যবহার করবে না, যদি না সুনির্দিষ্ট feature-এর জন্য অপরিহার্য, documented এবং policy-compliant হয়।
- Permission যোগ/পরিবর্তন করলে `docs/PERMISSIONS.md` update করবে: permission, API, purpose, requested timing, data accessed ও fallback behavior।
- User permission deny/revoke করলেও core workspace চলবে।
- Browsing activity advertising, profiling বা unrelated analytics-এর জন্য ব্যবহার করবে না।
- Default implementation local-first; account, backend বা telemetry নিজে থেকে যোগ করবে না।
- Weather বা অন্য external service যুক্ত করলে data flow, provider, host permission ও privacy impact document করবে।

কঠোরভাবে এড়িয়ে চলবে:

- remotely hosted executable JavaScript বা runtime-এ remote code download করে execute করা;
- `eval()`, `new Function()` বা string-based code execution;
- CSP দুর্বল করতে `unsafe-eval` যোগ করা;
- untrusted data-কে raw HTML হিসেবে inject করা;
- validation ছাড়া arbitrary URL open করা;
- secrets/API keys source control-এ রাখা;
- unvalidated backup import;
- user consent ছাড়া geolocation বা browsing data access।

অবশ্যই করবে:

- external URL parse করে protocol validate (`http:`/`https:` only for website shortcuts);
- message sender ও payload validate;
- imported/stored data runtime schema validation;
- uploaded image type ও size validate;
- API failures gracefulভাবে handle;
- extension pages-এ packaged local JS/CSS/assets ব্যবহার।

## 8. Manifest V3 Service Worker Rules

- Service worker-কে long-lived process হিসেবে ধরবে না; Chrome এটি suspend/terminate করতে পারে।
- গুরুত্বপূর্ণ state global variable-এ রাখবে না; প্রয়োজনীয় state storage থেকে পুনরুদ্ধার করবে।
- Service worker-এ DOM/UI logic রাখবে না; permanent polling বা keep-alive workaround ব্যবহার করবে না।
- Event listener top-level scope-এ register করবে।
- UI ও service worker communication typed message contract ব্যবহার করবে।
- Service worker restart-এর পরও event handling ঠিক থাকে—এমন test/verification করবে।

## 9. Code, State ও Storage Conventions

- TypeScript strict mode বজায় রাখবে; অকারণে `any` নয়।
- meaningful names, small cohesive functions এবং predictable error handling ব্যবহার করবে।
- React component PascalCase; utility/function camelCase; constants-এর জন্য প্রয়োজন অনুযায়ী UPPER_SNAKE_CASE।
- UI component থেকে storage/browser API সরাসরি call করবে না; repository/service layer ব্যবহার করবে।
- settings-এর default values এক জায়গায় centralize করবে।
- persisted settings-এ `schemaVersion` রাখবে এবং schema change-এ migration/test যোগ করবে।
- malformed/missing data safe defaults দিয়ে normalize করবে।
- compact settings/metadata `chrome.storage.local`-এ; বড় wallpaper/blob IndexedDB-তে রাখবে। `storage.sync`-কে বড় data store হিসেবে ব্যবহার করবে না।
- Import validate না হওয়া পর্যন্ত existing data overwrite করবে না।
- destructive reset/delete action-এ confirmation ও clear scope থাকবে।
- obsolete code, unused dependency ও commented-out implementation রেখে দেবে না।

## 10. Development & Verification Workflow

এই প্রজেক্ট **Zero-Build** (কোনো `npm` script বা bundler নেই)। Meaningful change-এর পর নিচের checks চালাও (Node.js থাকলে):

```bash
node --test tests/core.test.mjs
# সব JS ফাইল syntax check:
node --check background.js
```

কোনো check চালানো সম্ভব না হলে কারণ জানাও; চালানো হয়নি এমন test pass হয়েছে বলে দাবি করবে না।

Browser verification:

- Chrome-এ unpacked extension load;
- New Tab override;
- settings persistence;
- window controls;
- permission granted/denied/revoked states;
- offline core workspace;
- Edge primary flow (প্রযোজ্য হলে)।

## 11. Documentation Rules

- `README.md`: install, development, build, load unpacked ও package instructions;
- `docs/ARCHITECTURE.md`: module boundaries ও data flow;
- `docs/PERMISSIONS.md`: permission justification ও request flow;
- `docs/TESTING.md`: automated commands ও manual QA;
- `PRD.md`: product requirement পরিবর্তিত হলেই update; implementation detail dump করার জায়গা নয়।

Code behavior ও documentation-এর মধ্যে mismatch রাখা যাবে না।

## 12. Definition of Done

কাজ complete বলার আগে নিশ্চিত করো:

- [ ] সংশ্লিষ্ট PRD acceptance criteria পূরণ হয়েছে;
- [ ] সব visible control বাস্তবে কাজ করে;
- [ ] প্রাসঙ্গিক loading/empty/error/permission state আছে;
- [ ] storage/migration behavior ঠিক আছে;
- [ ] privacy/security rules মানা হয়েছে;
- [ ] typecheck ও lint pass করেছে;
- [ ] relevant tests pass করেছে;
- [ ] production build pass করেছে;
- [ ] সংশ্লিষ্ট browser behavior যাচাই হয়েছে, অথবা unverified limitation স্পষ্ট বলা হয়েছে;
- [ ] প্রয়োজনীয় documentation update হয়েছে।

## 13. Final Report Format

বড় task শেষ হলে সংক্ষেপে জানাবে:

1. কী implement হয়েছে;
2. কোন files create/modify হয়েছে;
3. কোন commands চালানো হয়েছে এবং ফলাফল;
4. কোন browser/manual test বাকি আছে;
5. known limitation ও পরবর্তী কাজ।

Mock, partial বা unverified feature-কে completed বলে উপস্থাপন করবে না।

## Official References

- [OpenAI Codex — Custom instructions with AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md)
- [OpenAI Codex — Customization and project guidance](https://learn.chatgpt.com/docs/customization/overview)
- [Chrome Extensions — Manifest V3](https://developer.chrome.com/docs/extensions/develop/migrate/what-is-mv3)
- [Chrome Extensions — Declare permissions](https://developer.chrome.com/docs/extensions/develop/concepts/declare-permissions)
- [Chrome Extensions — Service worker lifecycle](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle)
- [Chrome Extensions — Storage API](https://developer.chrome.com/docs/extensions/reference/api/storage)
- [Chrome Extensions — Content Security Policy](https://developer.chrome.com/docs/extensions/reference/manifest/content-security-policy)
- [Chrome Web Store — Program policies](https://developer.chrome.com/docs/webstore/program-policies/policies)
