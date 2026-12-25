# GlassDesk — macOS-inspired Browser Workspace

> **ডকুমেন্টের ধরন:** Product Requirements Document (PRD)  
> **ভার্সন:** 1.0  
> **স্ট্যাটাস:** Development-ready specification  
> **ভাষা:** বাংলা  
> **প্রজেক্ট কোডনেম:** GlassDesk (চূড়ান্ত ব্র্যান্ড নাম পরে নির্ধারণ করা যাবে)  
> **প্রাথমিক প্ল্যাটফর্ম:** Google Chrome এবং Chromium-based Microsoft Edge  
> **Extension Standard:** Manifest V3

---

## 1. প্রজেক্টের সারাংশ

GlassDesk একটি macOS-inspired Browser New Tab Extension। এটি Chrome বা Edge-এর সাধারণ New Tab Page-কে একটি সুন্দর, দ্রুত, customizable এবং productivity-focused desktop workspace-এ রূপান্তর করবে। UI-তে macOS-এর visual language—যেমন translucent glass surfaces, floating Dock, app launcher, widgets, wallpaper এবং System Settings-এর মতো settings window—থেকে অনুপ্রেরণা নেওয়া হবে। তবে এটি কোনো native macOS application নয় এবং browser-এর নিজস্ব toolbar, tab strip, address bar বা operating-system desktop পরিবর্তন করবে না।

Extension-এর মূল অভিজ্ঞতা হবে একটি single-page workspace। ব্যবহারকারী New Tab খুললে Desktop দেখবেন। Dock-এর Settings icon-এ click করলে Desktop-এর ওপর একটি draggable, resizable এবং maximizable simulated Settings Window খুলবে। একই window manager ভবিষ্যতে Notes, Calendar, Weather এবং অন্যান্য built-in tools-এর window পরিচালনা করতে পারবে।

**Core promise:** “A calm, customizable desktop for every new tab.”

### 1.1 Product vision

সাধারণ New Tab-এর পরিবর্তে ব্যবহারকারীকে এমন একটি workspace দেওয়া, যেখানে প্রয়োজনীয় website shortcuts, search, time/date, widgets, wallpaper এবং browser productivity tools একটি consistent interface-এ পাওয়া যায়।

### 1.2 Product principles

1. **Desktop-like, browser-native:** সব app/window New Tab-এর ভেতরেই চলবে; OS-level control-এর ভান করা যাবে না।
2. **Local-first:** MVP-তে account, backend বা বাধ্যতামূলক cloud service থাকবে না।
3. **Fast by default:** New Tab দ্রুত render হবে; optional widgets পরে load হবে।
4. **Customizable without clutter:** customization থাকবে, কিন্তু default layout পরিচ্ছন্ন ও ব্যবহারযোগ্য হবে।
5. **Privacy by design:** feature-এর প্রয়োজন ছাড়া browser permission চাওয়া যাবে না।
6. **Maintainable architecture:** মাঝারি আকারের, feature-oriented project structure থাকবে; অকারণে অতিরিক্ত ছোট ফাইল তৈরি করা যাবে না।

---

## 2. সমস্যা ও সমাধান

### 2.1 বর্তমান সমস্যা

- Browser-এর default New Tab অনেক ব্যবহারকারীর কাছে সীমিত বা কম customizable মনে হতে পারে।
- Bookmarks, frequently used websites, notes, tasks, clock এবং widgets আলাদা জায়গায় ছড়িয়ে থাকে।
- অনেক New Tab extension দেখতে সুন্দর হলেও browser integration, flexible layout, privacy ও performance একসঙ্গে দিতে পারে না।

### 2.2 প্রস্তাবিত সমাধান

GlassDesk একটি configurable browser workspace দেবে, যেখানে:

- search এবং quick links থাকবে;
- macOS-inspired floating Dock থাকবে;
- Launchpad-style app grid দিয়ে pinned website খুলবে;
- Clock/date এবং নির্বাচিত widgets থাকবে;
- Settings Window থেকে পুরো workspace নিয়ন্ত্রণ করা যাবে;
- browser-এর কিছু data user-এর স্পষ্ট অনুমতির পর দেখানো যাবে;
- settings ও layout local device-এ সংরক্ষিত থাকবে।

---

## 3. লক্ষ্য ব্যবহারকারী ও Use Cases

### 3.1 লক্ষ্য ব্যবহারকারী

- যারা minimal কিন্তু সুন্দর New Tab interface পছন্দ করেন;
- যারা frequently used websites ও bookmarks দ্রুত খুলতে চান;
- যারা browser-এর মধ্যে notes, clock, calendar, tasks বা weather রাখতে চান;
- যারা layout, wallpaper, dock ও theme নিজে customize করতে চান;
- যারা অপ্রয়োজনীয় account বা cloud dependency ছাড়াই local-first tool ব্যবহার করতে চান।

### 3.2 প্রধান Use Cases

1. ব্যবহারকারী নতুন tab খুলে search box-এ query লিখে নির্বাচিত search engine-এ search করেন।
2. ব্যবহারকারী Dock থেকে Settings খুলে Dark Theme এবং glass intensity পরিবর্তন করেন; পরিবর্তন সঙ্গে সঙ্গে Desktop-এ দেখা যায়।
3. ব্যবহারকারী Launchpad-এ একটি website shortcut যোগ করেন, folder-এ রাখেন এবং drag-and-drop করে সাজান।
4. ব্যবহারকারী Dock থেকে Settings Window minimize করে পরে Dock-এর minimized item থেকে restore করেন।
5. ব্যবহারকারী wallpaper upload করেন; wallpaper browser restart-এর পরও থাকে।
6. ব্যবহারকারী Bookmarks বা History integration চালু করতে চাইলে feature-এর প্রাসঙ্গিক সময়ে permission দেন।

---

## 4. Scope ও Platform সীমা

### 4.1 MVP Platform

- Google Chrome Desktop — Manifest V3
- Microsoft Edge Desktop — Chromium extension compatibility
- Desktop-first responsive UI; ছোট viewport-এ usable layout থাকতে হবে।

Firefox support পরবর্তী phase-এ বিবেচনা করা হবে। প্রথম release-এ Firefox compatibility দাবি করা যাবে না, যতক্ষণ না আলাদা browser build ও testing সম্পন্ন হয়।

### 4.2 Extension কী করতে পারবে

- `chrome_url_overrides.newtab` ব্যবহার করে Chrome-এর New Tab Page প্রতিস্থাপন করতে পারবে।
- New Tab document-এর মধ্যে নিজস্ব HTML/CSS/JavaScript দিয়ে Desktop, Dock, Widgets, Launchpad এবং simulated app windows বানাতে পারবে।
- user permission দিলে নির্দিষ্ট Chrome APIs—যেমন Bookmarks, History, Downloads বা Tabs—ব্যবহার করতে পারবে।
- extension storage ও IndexedDB-তে local data রাখতে পারবে।

### 4.3 Extension কী করতে পারবে না

- Chrome-এর native tab strip, address bar, toolbar, browser window frame বা operating system desktop-এর design পরিবর্তন করতে পারবে না।
- Settings Window-কে native OS window হিসেবে দেখাতে পারবে না। এটি New Tab-এর ভেতরে তৈরি simulated window হবে।
- অন্য website-এর page content নির্বিচারে embed বা modify করা যাবে না।
- Browser-এর default search provider পরিবর্তন করা MVP-র অংশ নয়।
- website shortcut-কে বাস্তব installed desktop application হিসেবে দেখানো যাবে না; এগুলো website launcher/shortcut।

**গুরুত্বপূর্ণ:** Chrome extension একটি built-in page override করতে পারে; এই প্রজেক্ট কেবল New Tab override করবে। একই extension-এ History বা Bookmarks override করার পরিকল্পনা MVP-তে নেই।

---

## 5. Product Requirements ও Feature Priority

Priority definition:

- **P0 — MVP Must-have:** প্রথম ব্যবহারযোগ্য release-এর জন্য অপরিহার্য।
- **P1 — Next Release:** MVP স্থিতিশীল হওয়ার পর যুক্ত হবে।
- **P2 — Later:** ভবিষ্যৎ উন্নয়ন; MVP-তে fake UI বা অসম্পূর্ণ control হিসেবে দেখানো যাবে না।

### 5.1 Desktop / New Tab Home — P0

**উদ্দেশ্য:** New Tab খুললে ব্যবহারকারী একটি সম্পূর্ণ workspace পাবেন।

প্রয়োজনীয় উপাদান:

- Dynamic greeting (সময় অনুযায়ী; user চাইলে বন্ধ করতে পারবেন)।
- Current time এবং date।
- Main search field।
- Quick Links / pinned website shortcuts।
- Desktop wallpaper / background.
- Floating Dock।
- Widget area; MVP-তে Clock এবং Notes/Tasks-এর lightweight widget থাকতে পারে।
- Settings ও Launchpad খোলার entry point।

Acceptance criteria:

- New Tab খুললে dashboard render হবে; external network response-এর জন্য অপেক্ষা করবে না।
- Settings ও layout restore করতে network দরকার হবে না।
- Empty state থাকলে ব্যবহারকারীকে shortcut যোগ করার clear action দেখাতে হবে।
- কোনো widget data না থাকলে সুন্দর empty state দেখাবে; broken বা fake value নয়।

### 5.2 Floating Dock — P0

**প্রয়োজনীয় আচরণ:**

- Default position: Bottom Center.
- Dock-এ Home/Desktop, Search/Launcher, Settings এবং user-pinned website shortcut থাকতে পারবে।
- Click করলে সংশ্লিষ্ট in-app window খুলবে অথবা website নতুন tab-এ খুলবে।
- Dock item-এ hover/focus feedback থাকবে।
- Optional magnification effect থাকবে; default-এ restrained হবে।
- Auto-hide, size ও position Settings থেকে নিয়ন্ত্রণযোগ্য হবে।
- Window minimize করলে minimized window indicator বা restore item Dock-এ দেখাতে হবে।

Settings controls:

- Position: Bottom / Left / Right
- Size: Small / Medium / Large অথবা numeric slider
- Magnification: On / Off
- Auto-hide: On / Off
- Show pinned shortcuts: On / Off
- Show minimized windows: On / Off

Acceptance criteria:

- Dock item keyboard দিয়ে focus ও activate করা যাবে।
- Dock viewport-এর বাইরে চলে যাবে না।
- Dock-এর settings reload-এর পরও থাকবে।

### 5.3 Launchpad / App Launcher — P0

**উদ্দেশ্য:** Website shortcuts এবং built-in tools grid আকারে দেখানো।

Features:

- Grid layout;
- Search/filter;
- Add / Edit / Remove shortcut;
- Shortcut title, URL এবং icon style নির্ধারণ;
- Drag-and-drop reordering;
- User-created folders — P1;
- Built-in app shortcuts (Settings, Notes ইত্যাদি) আলাদাভাবে চিহ্নিত।

URL validation:

- নতুন shortcut যোগের আগে URL parse করতে হবে।
- MVP-তে `http:` এবং `https:` URL গ্রহণ করতে হবে।
- `javascript:`, `data:`, `file:` এবং অনিরাপদ/অপ্রত্যাশিত scheme reject করতে হবে।
- URL display text থেকে আলাদা রাখতে হবে; trusted URL validation ছাড়া `window.open` করা যাবে না।

### 5.4 Search — P0

- Configurable search provider: Google, Bing, DuckDuckGo, Brave Search এবং Custom URL template।
- Default provider হবে Google, তবে user Settings থেকে পরিবর্তন করতে পারবেন।
- Search query URL-এ পাঠানোর সময় `encodeURIComponent` ব্যবহার করতে হবে।
- Search submit নতুন tab-এ হবে; current New Tab workspace অকারণে হারিয়ে যাবে না।
- Search suggestions MVP-তে default Off থাকবে; ভবিষ্যতে provider/API ও privacy impact যাচাই করে যোগ করা যাবে।
- Browser Omnibox বা default search provider পরিবর্তন করা যাবে না।

Acceptance criteria:

- Empty query submit করা যাবে না।
- Provider change সঙ্গে সঙ্গে কার্যকর হবে।
- Custom URL template validate করতে হবে এবং query placeholder কোথায় বসবে তা UI-তে স্পষ্ট করতে হবে।

### 5.5 Simulated Window Manager — P0

**এটি পণ্যের সবচেয়ে গুরুত্বপূর্ণ UX অংশগুলোর একটি।** Settings icon-এ click করলে browser popup নয়, New Tab workspace-এর ভেতরে window-style panel খুলবে।

Window frame-এর অংশ:

- Title bar;
- Top-left window controls: close, minimize, maximize/restore;
- Window title এবং optional icon;
- Content area;
- Subtle shadow, border এবং translucent surface;
- Draggable title bar;
- Resize handles (যে window-তে প্রয়োজন);
- Correct z-index/focus management।

Window behaviors:

1. **Open:** Dock item click করলে window visible হবে এবং front-এ আসবে।
2. **Focus:** window click করলে z-index বাড়বে।
3. **Drag:** title bar drag করে window সরানো যাবে; control buttons drag শুরু করবে না।
4. **Resize:** window edge/corner drag করে resize করা যাবে; minimum width/height থাকবে।
5. **Minimize:** window hide হবে এবং Dock-এ minimized item থাকবে।
6. **Restore:** minimized item click করলে আগের size/position-এ ফিরে আসবে।
7. **Maximize:** available workspace viewport-এর মধ্যে maximize হবে; browser UI-তে প্রবেশ করবে না।
8. **Close:** বর্তমান simulated window বন্ধ হবে; Settings data মুছে যাবে না।
9. **Responsive:** ছোট viewport-এ window প্রায় full-screen panel হবে; drag/resize প্রয়োজন না হলে বন্ধ থাকবে।

MVP-তে অবশ্যই implement করতে হবে:

- Settings Window;
- Launcher Window অথবা full-screen launcher panel;
- Window focus, close, minimize, maximize/restore, drag;
- Settings window-এর জন্য resize behavior।

P1-এ Notes, Calendar, Weather, Downloads window যোগ করা হবে।

### 5.6 Settings Application — P0

**Visual direction:** macOS System Settings-এর মতো left sidebar + right content panel; তবে নিজস্ব visual identity ব্যবহার করতে হবে।

Window structure:

- Floating window;
- rounded corners;
- top title bar ও traffic-light inspired controls;
- left navigation sidebar;
- top Settings search field;
- right-side content panel;
- responsive sidebar collapse;
- light/dark theme support।

Settings categories (MVP):

1. **General** — greeting, date/time format, default behavior।
2. **Appearance** — Light / Dark / System, accent color, font scale, glass intensity, reduced motion।
3. **Desktop & Dock** — Dock position, size, auto-hide, magnification, desktop spacing।
4. **Wallpaper** — built-in wallpaper, custom upload, fit mode, background overlay।
5. **Widgets** — widget visibility, size এবং layout preferences।
6. **Search** — search provider, custom search URL, open results in new tab।
7. **Shortcuts & Launcher** — shortcut management, grid columns, default icon treatment।
8. **Privacy & Permissions** — enabled integrations, granted permissions, clear local data controls।
9. **Backup & Restore** — settings/shortcut/layout JSON export এবং import।
10. **About** — version, changelog placeholder only when changelog exists, docs, licenses, privacy statement।

Browser Integration-এর জন্য আলাদা category কেবল তখনই দেখাতে হবে, যখন ওই integration-এর feature build করা হয়েছে। অসম্পূর্ণ feature-কে active toggle হিসেবে দেখানো যাবে না।

Settings UX requirements:

- Change করলে live preview/update হবে।
- Persistence success হলে subtle confirmation দিতে হবে; প্রতিটি toggle-এ modal দেখানো যাবে না।
- Settings search title, description ও keyword match করবে।
- Search result click করলে সংশ্লিষ্ট category/setting-এ navigate করবে।
- Reset-to-default action confirmation ছাড়া destructive operation করবে না।
- Unknown/corrupt stored setting হলে safe defaults ব্যবহার করতে হবে।
- Settings window close করলেও user preferences থাকবে।

### 5.7 Appearance & Design System — P0

Design language:

- macOS-inspired, কিন্তু Apple-এর logo, proprietary asset বা exact branded screen নকল করা যাবে না।
- Liquid Glass-inspired translucent panels; contrast/readability সর্বাগ্রে।
- pure black-এর বদলে deep charcoal/slate surfaces ব্যবহার করা যেতে পারে।
- restrained blur, layered shadows, fine borders এবং subtle gradients।
- emoji-কে primary UI icon হিসেবে ব্যবহার করা যাবে না; bundled SVG icon set ব্যবহার করতে হবে।
- system font stack বা project-এর ভেতরে bundled font ব্যবহার করতে হবে; runtime-এ remote font/CDN dependency নয়।

Theme system:

- Light;
- Dark;
- System (prefers-color-scheme অনুসরণ করবে)।

Design tokens CSS custom properties-এ থাকবে:

- colors;
- surface/background levels;
- border colors;
- typography scale;
- spacing scale;
- border radius;
- shadows;
- blur/glass values;
- animation durations/easing;
- focus ring।

Glass intensity 0–100 range-এ user পরিবর্তন করতে পারবেন। Glass কমালে fallback solid surface যথেষ্ট contrast বজায় রাখবে।

### 5.8 Widgets — P0/P1

MVP widgets:

- Clock & Date — P0;
- Quick Notes বা lightweight Tasks — P1, MVP-তে সময় থাকলে optional।

P1 widgets:

- Calendar;
- Weather;
- To-do list;
- Pomodoro / Focus Timer;
- World Clock;
- Recent Bookmarks/History (permission-based)।

প্রতিটি widget-এর shared contract থাকবে:

- unique id;
- widget type;
- visible state;
- size;
- position/order;
- settings payload;
- loading/error/empty states।

Widget data fetch/refresh page render block করতে পারবে না। Widget refresh interval সীমিত ও configurable হবে।

Weather privacy:

- Default location manual city selection হবে।
- Geolocation চাইলে আলাদা user action এবং পরিষ্কার disclosure ছাড়া ব্যবহার করা যাবে না।
- Weather provider-এর network access optional host permission দিয়ে পরিচালিত হবে, যদি API সেটি দাবি করে।
- Weather API unavailable হলে workspace ব্যবহারযোগ্য থাকবে।

### 5.9 Browser Integration — P1

এই integrationগুলো user-এর explicit permission-এর পর enable হবে। Extension install-এর সময় সব permission একসঙ্গে চাইবে না।

| Feature | API / Permission | আচরণ |
|---|---|---|
| Bookmarks | `chrome.bookmarks` / `bookmarks` | Bookmark list বা selected folders দেখানো |
| History | `chrome.history` / `history` | Recent history search/list |
| Downloads | `chrome.downloads` / `downloads` | Download status/list দেখানো |
| Recent Tabs | `chrome.tabs` এবং প্রয়োজন অনুযায়ী `tabs` permission | Open tabs-এর প্রয়োজনীয় তথ্য দেখানো |

Rules:

- Permission প্রয়োজন হওয়ার আগে request করা যাবে না।
- User feature চালু করলে আগে কেন permission দরকার তা বাংলা/সহজ ভাষায় বোঝাতে হবে।
- User permission deny করলে core Desktop কাজ করবে।
- Permission revoke হলে integration gracefulভাবে disabled/error state দেখাবে।
- Browser history/download data analytics বা advertising-এর জন্য ব্যবহার করা যাবে না।
- Search result বা browser item দেখাতে যতটুকু data দরকার, তার বেশি সংগ্রহ/সংরক্ষণ করা যাবে না।

### 5.10 Data & Backup — P0 basic / P1 advanced

MVP:

- Settings local persist;
- shortcuts/layout local persist;
- JSON export/import;
- import-এর আগে schema version এবং data validate;
- invalid import হলে original data অপরিবর্তিত থাকবে।

Future:

- wallpaper ও media asset সহ ZIP backup;
- optional encrypted backup;
- cross-device sync (আলাদা privacy/security review ছাড়া নয়)।

### 5.11 Privacy & Permissions — P0

- Default-এ কোনো account বা backend নেই।
- Default-এ কোনো browsing history collection বা analytics নয়।
- শুধুমাত্র প্রয়োজনীয় permission declare করতে হবে।
- `storage` P0 core permission হতে পারে।
- `bookmarks`, `history`, `downloads`, `tabs` feature চালু করার সময় optional permission হিসেবে request করতে হবে।
- broad `<all_urls>` host permission এড়িয়ে চলতে হবে।
- remote JavaScript, remotely hosted executable code, `eval()` বা string-based code execution ব্যবহার করা যাবে না।
- কোনো user data third-party-তে পাঠানো যাবে না, যদি না feature-এর জন্য প্রয়োজনীয়, স্পষ্টভাবে disclosed এবং user-consented হয়।
- Chrome Web Store publish করার আগে privacy disclosures, single-purpose policy এবং permission justification যাচাই করতে হবে।

---

## 6. User Experience Flows

### 6.1 প্রথম Install / First Run

1. User extension install করবেন।
2. First New Tab-এ short welcome/onboarding panel দেখাবে।
3. User theme (System/Light/Dark) নির্বাচন করতে পারবেন অথবা default গ্রহণ করবেন।
4. User optional sample shortcuts রাখতে বা বাদ দিতে পারবেন।
5. Permission প্রয়োজন নেই এমন feature আগে থেকেই কাজ করবে।
6. Browser integration চালু করতে গেলে সেই সময় permission explanation দেখানো হবে।
7. Onboarding skip করা যাবে।

### 6.2 Settings Flow

1. Dock-এর Settings icon click।
2. Settings Window open ও front-most হবে।
3. Sidebar থেকে category নির্বাচন।
4. Search দিয়ে setting খুঁজে পাওয়া যাবে।
5. Toggle/slider/select পরিবর্তনে preview এবং app state update হবে।
6. Data local storage-এ save হবে।
7. Window close করলে Desktop আগের মতো থাকবে; পরিবর্তন বহাল থাকবে।

### 6.3 Add Website Shortcut Flow

1. Launcher-এর Add button click।
2. Title, URL এবং icon style input।
3. URL validation।
4. Save করলে shortcut grid ও Dock pin option দেখা যাবে।
5. Website click করলে নতুন browser tab-এ open হবে।

### 6.4 Permission Flow

1. User Bookmarks integration enable করবেন।
2. Permission explanation ও Enable action দেখানো হবে।
3. `chrome.permissions.request()` user gesture-এর response-এ call হবে।
4. Success হলে API data load হবে।
5. Denied হলে core app স্বাভাবিক থাকবে এবং পুনরায় enable করার পথ থাকবে।

---

## 7. Technical Architecture

## 7.1 Current Stack (Zero-Build — No npm)

| Layer | Technology | কেন |
|---|---|---|
| Extension platform | Chrome Extension Manifest V3 | বর্তমান Chrome/Edge extension architecture |
| Markup & Style | Pure HTML5 + CSS3 (CSS Variables) | কোনো build step ছাড়াই সরাসরি লোডযোগ্য |
| Logic & UI | Vanilla JavaScript (ES Modules) | zero dependency; GitHub ZIP সরাসরি Load unpacked করা যাবে |
| Icons | Bundled inline SVG (`src/ui/icons.js`) | consistent vector icons; কোনো emoji বা CDN নয় |
| Local key-value storage | `chrome.storage.local` | settings, shortcuts, widgets ও notes |
| Larger local assets | IndexedDB | custom wallpaper binary/blob |
| Unit tests | Node.js built-in `node --test` | কোনো npm package ছাড়াই automated logic verification |

**Zero-Build policy:** এই প্রজেক্টে `npm`, `node_modules`, React, TypeScript বা Vite ব্যবহার করা হচ্ছে না, যাতে যে কেউ GitHub থেকে সরাসরি ZIP ডাউনলোড করে Developer Mode-এ **Load unpacked** করতে পারেন।

### 7.2 Extension entry points

- `manifest.json`-এ `manifest_version: 3` থাকবে।
- `chrome_url_overrides.newtab` New Tab HTML entry point নির্দেশ করবে।
- Background logic প্রয়োজন হলে MV3 service worker ব্যবহার করবে।
- MVP-তে content script দরকার নেই; কোনো page-এ code inject করা যাবে না।
- Extension UI-তে packaged local JS/CSS/assets ব্যবহার করতে হবে।

Illustrative manifest structure (final build output path অনুযায়ী adjust করতে হবে):

```json
{
  "manifest_version": 3,
  "name": "GlassDesk",
  "version": "0.1.0",
  "description": "A customizable desktop-inspired new tab workspace.",
  "permissions": ["storage"],
  "optional_permissions": ["bookmarks", "history", "downloads", "tabs"],
  "chrome_url_overrides": {
    "newtab": "newtab.html"
  },
  "background": {
    "service_worker": "background.js",
    "type": "module"
  }
}
```

এটি একটি reference example, final manifest নয়। Build tool-এর output, প্রয়োজনীয় permission এবং API support যাচাই করে final manifest তৈরি করতে হবে। Unused permission manifest-এ রাখা যাবে না।

### 7.3 Service Worker Rules

- Service worker-এর global variable-কে persistent storage হিসেবে ব্যবহার করা যাবে না।
- Service worker যেকোনো সময় suspend/terminate হতে পারে; restart-safe event handling লিখতে হবে।
- Long-running timer বা permanent background loop রাখা যাবে না।
- কাজের প্রয়োজন হলে `chrome.alarms` ব্যবহার করতে হবে; তবে MVP-তে background scheduling অপ্রয়োজনীয়।
- UI DOM বা window manager logic service worker-এ রাখা যাবে না।
- Extension page ও service worker-এর communication typed message contract দিয়ে হবে।

### 7.4 Storage Strategy

| Data | Storage |
|---|---|
| Theme, Dock settings, search preference | `chrome.storage.local` |
| Shortcut metadata / widget layout | `chrome.storage.local` |
| Last selected Settings category | `chrome.storage.local` অথবা session state |
| Custom wallpaper binary/blob | IndexedDB |
| Temporary UI state | React state / in-memory state |
| Sensitive temporary integration data | প্রয়োজন হলে `chrome.storage.session` |

`chrome.storage.local`-এর বর্তমান documented default quota 10 MB এবং `storage.sync`-এর quota তুলনামূলকভাবে অনেক ছোট (প্রায় 100 KB)। তাই বড় wallpaper বা media `storage.sync`/`storage.local`-এ জোর করে রাখা যাবে না; IndexedDB ব্যবহার করতে হবে। Quota ও implementation detail coding-এর সময় official docs-এ আবার যাচাই করতে হবে।

### 7.5 State Management

MVP-তে প্রয়োজনের তুলনায় ভারী state-management library যোগ করা যাবে না।

- React Context + feature-level reducer/store যথেষ্ট হলে সেটি ব্যবহার করো।
- Persistent preferences-এর জন্য `SettingsRepository` ব্যবহার করো।
- UI component সরাসরি `chrome.storage` call করবে না।
- Browser API calls service layer-এর মাধ্যমে হবে।
- Storage schema-তে `schemaVersion` রাখতে হবে; version পরিবর্তনে migration function থাকতে হবে।

### 7.6 Window Manager Architecture

একটি shared `WindowManager` থাকবে। প্রতিটি window একটি typed configuration দিয়ে register হবে:

- `id`
- `type`
- `title`
- `icon`
- `initialBounds`
- `minBounds`
- `resizable`
- `minimizable`
- `maximizable`
- `component`

Window state:

- `open`
- `minimized`
- `maximized`
- `focused`
- `bounds`
- `zIndex`

Rules:

- একাধিক window open থাকলে focus order deterministic হবে।
- Drag/resize operation pointer event-এর মাধ্যমে হবে এবং viewport boundary respect করবে।
- Maximize করা window restore করলে আগের bounds ফিরে আসবে।
- Reduced Motion On থাকলে animation কমানো বা বন্ধ করতে হবে।
- Window-এর ভিতরের controls drag event trigger করবে না।

---

## 8. Recommended Professional Project Structure

**গঠননীতি:** medium-sized, feature-oriented এবং developer-friendly। প্রতিটি ছোট button বা এক লাইনের utility-এর জন্য আলাদা file তৈরি করা যাবে না। আবার সব logic একটি বড় `App.tsx` বা `utils.ts`-এ জমা করাও যাবে না। Feature-এর UI, logic এবং data access যথাসম্ভব একই feature boundary-তে থাকবে; shared code আলাদা থাকবে।

প্রস্তাবিত ও বর্তমান structure (Zero-Build Extension Root):

```text
GlassDesk/
├── manifest.json               # MV3 manifest (storage only)
├── newtab.html                 # New Tab entry point
├── background.js               # MV3 service worker (restart-safe)
├── icons/                      # Bundled PNG icons (16, 32, 48, 128)
├── styles/
│   ├── reset.css
│   ├── tokens.css
│   ├── themes.css
│   ├── globals.css
│   ├── desktop.css
│   ├── dock.css
│   ├── windows.css
│   ├── launcher.css
│   └── settings.css
├── src/
│   ├── utils/
│   │   ├── url.js
│   │   ├── date-time.js
│   │   ├── validation.js
│   │   └── dom.js
│   ├── services/
│   │   ├── chrome-api.js
│   │   ├── indexeddb.js
│   │   ├── migrations.js
│   │   └── storage.js
│   ├── features/
│   │   ├── appearance.js
│   │   ├── search.js
│   │   ├── wallpapers.js
│   │   ├── backup.js
│   │   └── shortcuts.js
│   └── ui/
│       ├── icons.js
│       ├── window-manager.js
│       ├── dock.js
│       ├── widgets.js
│       ├── desktop.js
│       ├── launcher.js
│       ├── settings.js
│       └── app.js
├── tests/
│   └── core.test.mjs
├── docs/
│   ├── ARCHITECTURE.md
│   ├── PERMISSIONS.md
│   └── TESTING.md
├── AGENTS.md
├── PRD.md
└── README.md
```

### 8.1 Structure Rules

- Tree-তে দেখানো সব file প্রথম দিনেই তৈরি করার প্রয়োজন নেই; feature implement হওয়ার সময় তৈরি হবে।
- MVP-তে unused service file বা placeholder folder যোগ করা যাবে না।
- `components/`-এ reusable/presentational UI থাকবে।
- `features/`-এ feature-specific behavior, types, repository ও business rules থাকবে।
- `services/browser/`-এ Chrome API wrapper থাকবে; UI component সরাসরি browser API call করবে না।
- `services/storage/`-এ storage access ও migration থাকবে।
- `styles/`-এ design tokens ও global style থাকবে।
- `types/`-এ genuinely shared types থাকবে; feature-specific type feature folder-এ থাকবে।
- `utils/`-এ pure reusable helper থাকবে; business logic dump করার জায়গা নয়।
- কোনো directory-তে অকারণে ১টি ছোট ফাইল থাকলে সেটি parent file-এর সঙ্গে merge করা যেতে পারে।
- আবার বড় file 400–500 logical line ছাড়ালে দায়িত্ব অনুযায়ী split করার কথা বিবেচনা করতে হবে; এটি hard limit নয়।

---

## 9. Data Model (Initial Proposal)

### 9.1 Settings

```ts
interface AppSettings {
  schemaVersion: number;
  general: {
    greetingEnabled: boolean;
    timeFormat: "12h" | "24h";
    dateFormat: string;
  };
  appearance: {
    theme: "light" | "dark" | "system";
    accentColor: string;
    glassIntensity: number; // 0..100
    fontScale: number;
    reducedMotion: boolean;
  };
  dock: {
    position: "bottom" | "left" | "right";
    size: "small" | "medium" | "large";
    magnification: boolean;
    autoHide: boolean;
    showMinimizedWindows: boolean;
  };
  desktop: {
    wallpaperId: string;
    wallpaperFit: "cover" | "contain" | "fill";
    launcherColumns: number;
  };
  search: {
    providerId: string;
    openInNewTab: boolean;
  };
}
```

### 9.2 Shortcut

```ts
interface WebsiteShortcut {
  id: string;
  title: string;
  url: string;
  iconKind: "initial" | "bundled" | "custom";
  iconValue?: string;
  isPinnedToDock: boolean;
  order: number;
  createdAt: number;
  updatedAt: number;
}
```

### 9.3 Widget Layout

```ts
interface WidgetLayoutItem {
  id: string;
  type: string;
  visible: boolean;
  size: "small" | "medium" | "large";
  order: number;
  settings?: Record<string, unknown>;
}
```

Types বাস্তব implementation-এর প্রয়োজন অনুযায়ী refine করতে হবে। `any` দিয়ে type safety bypass করা যাবে না। Stored data পড়ার সময় runtime validation করতে হবে।

---

## 10. Performance Requirements

- New Tab-এর core shell local assets দিয়ে load হবে; network call-এর ওপর নির্ভর করবে না।
- Optional widget lazy-load হবে; initial render আটকে রাখতে পারবে না।
- wallpaper image appropriately optimized হবে; user upload-এ size/type limit এবং error handling থাকবে।
- অপ্রয়োজনীয় animation loop, continuous polling এবং background timer ব্যবহার করা যাবে না।
- Dock magnification pointer movement-এ efficient হবে; প্রতি mousemove-এ পুরো app rerender করা যাবে না।
- React component memoization কেবল measured need থাকলে ব্যবহার করতে হবে; অকারণে জটিলতা নয়।
- New Tab repeated open, browser restart এবং offline অবস্থায় core app usable থাকতে হবে।
- Performance regression manual এবং automated check-এ লক্ষ্য করতে হবে।

Target (engineering goal, guarantee নয়): সাধারণ desktop hardware-এ local New Tab shell দ্রুত interactive হবে; initial view-এর জন্য third-party request বাধ্যতামূলক হবে না।

---

## 11. Accessibility & Responsive Design

- Keyboard navigation support;
- visible focus states;
- semantic buttons, labels ও headings;
- sufficient text/background contrast;
- `prefers-reduced-motion` ও app-level Reduced Motion setting;
- screen reader-এর জন্য icon-only control-এ accessible label;
- color একমাত্র status cue হতে পারবে না;
- modal/dialog open হলে focus management ও Escape behavior;
- ছোট viewport-এ Settings sidebar collapse বা overlay হবে;
- touch device-এ hover-only control-এর বিকল্প থাকতে হবে;
- Dock ও window viewport bounds-এর মধ্যে থাকবে।

---

## 12. Security Requirements

1. Manifest V3 ব্যবহার করতে হবে।
2. Remote-hosted executable JavaScript বা WebAssembly download-and-execute pattern নয়।
3. `eval`, `new Function`, string-based `setTimeout` বা `dangerouslySetInnerHTML` ব্যবহার করা যাবে না, unless a narrowly reviewed and unavoidable reason exists; default stance is prohibited.
4. CSP default policy বজায় রাখতে হবে; `unsafe-eval` যোগ করার চেষ্টা করা যাবে না।
5. External link URL validate করতে হবে; `javascript:` scheme নিষিদ্ধ।
6. Extension message handler-এ sender এবং payload validate করতে হবে।
7. Optional permission user gesture-এ request করতে হবে।
8. Host permissions narrow ও feature-specific রাখতে হবে।
9. Secrets, API keys বা private tokens source code-এ রাখা যাবে না।
10. Backup import-এর schema, data types, size এবং URL validate করতে হবে।
11. Wallpaper upload file type ও file size validate করতে হবে; unsupported/corrupt image gracefulভাবে reject করতে হবে।
12. কোনো third-party analytics default-এ চালু থাকবে না।

---

## 13. Testing & Quality Assurance

### 13.1 Unit tests

- settings defaults ও migration;
- theme token mapping;
- URL validation ও search URL generation;
- shortcut CRUD ও ordering;
- backup import/export validation;
- window state transitions;
- permission state helpers।

### 13.2 Component tests

- Dock controls;
- Settings navigation/search;
- live setting update;
- window close/minimize/maximize/restore;
- shortcut form validation;
- empty/error/loading states।

### 13.3 Browser integration tests

Chrome-এ unpacked extension load করে যাচাই:

- New Tab override কাজ করে;
- extension console error নেই;
- Settings changes persist করে;
- browser restart-এর পরে saved layout ফিরে আসে;
- permissions deny/revoke হলেও core app কাজ করে;
- Chrome এবং Edge-এ primary flow পরীক্ষা করা হয়।

### 13.4 Manual regression checklist

- Light, Dark এবং System theme;
- wallpaper change ও reload;
- Dock position/size/auto-hide;
- shortcut add/edit/delete/open;
- Settings window drag/resize/minimize/maximize/close;
- Keyboard-only navigation;
- Reduced Motion;
- small viewport;
- offline mode;
- malformed import file;
- permission denied state।

---

## 14. Development Phases

### Phase 0 — Foundation

- project scaffold;
- TypeScript, React, Vite configuration;
- MV3 manifest ও New Tab override;
- build/load unpacked flow;
- base design tokens;
- storage repository;
- lint/typecheck/test setup।

**Exit criteria:** Chrome-এ একটি branded New Tab shell load হবে এবং build repeatable হবে।

### Phase 1 — MVP Workspace

- Desktop shell;
- Clock/date;
- Search;
- Quick Links;
- Dock;
- Launchpad;
- Window Manager;
- Settings Window;
- Appearance, Desktop & Dock, Wallpaper, Search, Privacy, Backup basics;
- local persistence;
- basic tests।

**Exit criteria:** ব্যবহারকারী New Tab থেকে প্রধান workspace চালাতে, customize করতে এবং browser restart-এর পর settings ফিরে পেতে পারবেন।

### Phase 2 — Productivity & Browser Integration

- Notes/Tasks;
- Calendar;
- Weather (manual location default);
- Bookmarks integration;
- History integration;
- Downloads integration;
- Recent Tabs;
- advanced widgets;
- folder support ও enhanced layout editor।

**Exit criteria:** প্রতিটি browser integration optional permission এবং deny-state সহ কাজ করবে।

### Phase 3 — Polish & Expansion

- multiple profiles;
- richer backup;
- improved launcher search;
- Edge QA hardening;
- Firefox compatibility research and separate compatibility work;
- optional sync feasibility/security review।

---

## 15. Definition of Done

কোনো feature complete বলা যাবে না, যতক্ষণ না:

- PRD-র সংশ্লিষ্ট acceptance criteria পূরণ হয়েছে;
- UI responsive এবং accessible;
- loading/empty/error/permission-denied state আছে;
- data persistence ও migration বিবেচনা করা হয়েছে;
- TypeScript typecheck, lint এবং relevant tests pass করেছে;
- browser console-এ feature-related error নেই;
- Manifest permission প্রয়োজন অনুযায়ী minimal;
- README/architecture docs feature অনুযায়ী update হয়েছে;
- নতুন feature-এর জন্য অপ্রয়োজনীয় dependency যোগ হয়নি;
- feature বাস্তবভাবে কাজ করে; শুধু static mock UI নয়।

---

## 16. AI Agent-এর জন্য Implementation নির্দেশনা

এই PRD একটি product specification; এটি implementation plan-এর বিকল্প নয়। Coding agent-কে প্রথমে repository inspect করতে হবে, `AGENTS.md` পড়তে হবে এবং PRD-এর Phase অনুযায়ী কাজ ভাগ করতে হবে।

Agent-এর প্রথম কাজ:

1. Project folder ও existing files inspect করা।
2. Root `AGENTS.md` এবং এই `PRD.md` সম্পূর্ণ পড়া।
3. Project empty হলে প্রস্তাবিত architecture অনুযায়ী scaffold করা; আগে থেকে code থাকলে অকারণে overwrite না করা।
4. Technical implementation plan এবং file creation plan তৈরি করা।
5. Manifest V3, New Tab override, storage ও permissions-এর current official docs যাচাই করা।
6. Phase 0 ও Phase 1-এর working implementation তৈরি করা; সব Phase একসঙ্গে অর্ধেক-অধরা করে ফেলা যাবে না।
7. Build, lint, typecheck ও tests চালিয়ে failure fix করা।
8. `README.md`-তে install/load/build instructions লেখা।

**Visual quality requirement:** UI যেন low-fidelity wireframe, generic admin dashboard বা emoji-based mockup না হয়। বাস্তব ব্যবহারযোগ্য polished desktop workspace বানাতে হবে। Settings Window-এ sidebar/content layout, traffic-light inspired controls, readable typography, coherent spacing, subtle translucency এবং functional controls থাকতে হবে।

---

## 17. Official References & Research Sources

Implementation শুরু করার সময় এই official documentation-গুলো পুনরায় যাচাই করতে হবে, কারণ browser APIs ও policy পরিবর্তিত হতে পারে।

1. [Chrome Extensions — Develop](https://developer.chrome.com/docs/extensions/develop)
2. [Chrome Extensions — User Interface Components / Override Pages](https://developer.chrome.com/docs/extensions/develop/ui)
3. [Manifest V3 Overview](https://developer.chrome.com/docs/extensions/develop/migrate/what-is-mv3)
4. [Declare Extension Permissions](https://developer.chrome.com/docs/extensions/develop/concepts/declare-permissions)
5. [Extension Service Worker Lifecycle](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle)
6. [Chrome Storage API](https://developer.chrome.com/docs/extensions/reference/api/storage)
7. [Chrome History API](https://developer.chrome.com/docs/extensions/reference/api/history)
8. [Chrome Bookmarks API](https://developer.chrome.com/docs/extensions/reference/api/bookmarks)
9. [Chrome Downloads API](https://developer.chrome.com/docs/extensions/reference/api/downloads)
10. [Manifest Content Security Policy](https://developer.chrome.com/docs/extensions/reference/manifest/content-security-policy)
11. [Chrome Web Store Program Policies](https://developer.chrome.com/docs/webstore/program-policies/policies)
12. [Chrome Web Store Quality Guidelines FAQ](https://developer.chrome.com/docs/webstore/program-policies/quality-guidelines-faq)
13. [Chrome Web Store Limited Use Policy](https://developer.chrome.com/docs/webstore/program-policies/limited-use)
14. [OpenAI Codex — AGENTS.md Instructions](https://learn.chatgpt.com/docs/agent-configuration/agents-md)

---

## 18. Final Product Acceptance Checklist

- [ ] Chrome-এ New Tab override ঠিকভাবে কাজ করে।
- [ ] Edge-এ primary flows যাচাই করা হয়েছে।
- [ ] Desktop, Dock, Launcher ও Settings Window functional।
- [ ] Settings Window draggable, resizable, minimizable, maximizable ও closable।
- [ ] Theme, glass intensity, wallpaper ও Dock preferences persist করে।
- [ ] Search provider পরিবর্তন করা যায়।
- [ ] Website shortcuts add/edit/delete/reorder করা যায়।
- [ ] Keyboard navigation ও reduced motion support আছে।
- [ ] Core workspace offline অবস্থায় ব্যবহারযোগ্য।
- [ ] Optional browser permissions কেবল feature enable করার সময় request হয়।
- [ ] Browser data কেবল সংশ্লিষ্ট user-facing feature-এ ব্যবহৃত হয়।
- [ ] Remote executable code, `eval` বা broad unnecessary host permission নেই।
- [ ] Tests, lint ও typecheck pass করে।
- [ ] README, permission documentation ও release build instructions সম্পূর্ণ।

**এই PRD-র লক্ষ্য:** একজন AI coding agent বা নতুন developer যেন product vision, feature behavior, limitations, architecture, project structure, privacy/security requirements এবং completion criteria বুঝে GlassDesk-কে maintainable ও professionalভাবে implement করতে পারেন।
