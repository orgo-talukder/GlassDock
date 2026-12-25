import test from 'node:test';
import assert from 'node:assert/strict';

import {
  extractDomainLabel,
  validateExternalUrl,
  validateSearchUrlTemplate,
} from '../src/utils/url.js';
import { formatDate, formatTime, getGreeting } from '../src/utils/date-time.js';
import {
  createDefaultWorkspace,
  DEFAULT_SETTINGS,
  migrateSettings,
  migrateWorkspace,
} from '../src/services/migrations.js';
import { mapGlassIntensityToTokens, resolveTheme } from '../src/features/appearance.js';
import { buildSearchUrl, getShortcutSuggestions } from '../src/features/search.js';
import {
  buildShortcut,
  createCategoryId,
  getAllShortcutCategories,
  inferShortcutCategory,
  reorderShortcuts,
} from '../src/features/shortcuts.js';
import { createBackupPayload, validateAndParseBackup } from '../src/features/backup.js';
import {
  createInitialWindowState,
  windowReducer,
} from '../src/ui/window-manager.js';
import { findBrandMark } from '../src/ui/brand-icons.js';

// --- URL validation ---
test('validateExternalUrl accepts http/https and rejects dangerous schemes', () => {
  assert.equal(validateExternalUrl('https://github.com').valid, true);
  assert.equal(validateExternalUrl('http://localhost').valid, true);
  assert.equal(validateExternalUrl('example.com').normalized, 'https://example.com/');

  assert.equal(validateExternalUrl('').valid, false);
  assert.equal(validateExternalUrl('javascript:alert(1)').valid, false);
  assert.equal(validateExternalUrl('data:text/html,<h1>x</h1>').valid, false);
  assert.equal(validateExternalUrl('file:///C:/secret.txt').valid, false);
  assert.equal(validateExternalUrl('not-a-domain').valid, false);
});

test('extractDomainLabel strips www prefix', () => {
  assert.equal(extractDomainLabel('https://www.youtube.com/watch?v=1'), 'youtube.com');
  assert.equal(extractDomainLabel('https://github.com/'), 'github.com');
});

test('validateSearchUrlTemplate requires {query} and safe scheme', () => {
  assert.equal(validateSearchUrlTemplate('https://example.com/search?q={query}').valid, true);
  assert.equal(validateSearchUrlTemplate('https://example.com/search').valid, false);
  assert.equal(validateSearchUrlTemplate('javascript:alert({query})').valid, false);
});

// --- Search URL builder ---
test('buildSearchUrl encodes queries and validates empty input', () => {
  assert.equal(buildSearchUrl('   ', 'google').ok, false);
  const g = buildSearchUrl('hello world & js', 'google');
  assert.equal(g.ok, true);
  assert.equal(g.url, 'https://www.google.com/search?q=hello%20world%20%26%20js');

  const custom = buildSearchUrl('glass desk', 'custom', 'https://kagi.com/search?q={query}');
  assert.equal(custom.ok, true);
  assert.equal(custom.url, 'https://kagi.com/search?q=glass%20desk');

  assert.equal(buildSearchUrl('abc', 'custom', '').ok, false);
});

test('getShortcutSuggestions matches titles and URLs with exact priority', () => {
  const list = [
    { id: '1', title: 'YouTube Music', url: 'https://music.youtube.com/' },
    { id: '2', title: 'YouTube', url: 'https://www.youtube.com/' },
    { id: '3', title: 'GitHub', url: 'https://github.com/' },
  ];
  const matches = getShortcutSuggestions('youtube', list, 4);
  assert.equal(matches.length, 2);
  assert.equal(matches[0].title, 'YouTube');
  assert.equal(matches[1].title, 'YouTube Music');
  assert.equal(getShortcutSuggestions('   ', list).length, 0);
});

// --- Date/Time ---
test('getGreeting returns time-aware message with optional name', () => {
  assert.equal(getGreeting(8), 'Good morning');
  assert.equal(getGreeting(14, 'Argo'), 'Good afternoon, Argo');
  assert.equal(getGreeting(19), 'Good evening');
  assert.equal(getGreeting(23), 'Good night');
});

test('formatTime and formatDate produce non-empty formatted strings', () => {
  const sample = new Date('2026-12-25T15:30:00Z');
  assert.ok(formatTime(sample, '12h', false).length > 0);
  assert.ok(formatTime(sample, '24h', true).length > 0);
  assert.ok(formatDate(sample, 'full').length > 0);
  assert.ok(formatDate(sample, 'medium').length > 0);
  assert.ok(formatDate(sample, 'short').length > 0);
});

// --- Settings & Workspace Migrations ---
test('migrateSettings normalizes corrupt/missing data with safe defaults', () => {
  const fromNull = migrateSettings(null);
  assert.deepEqual(fromNull, DEFAULT_SETTINGS);

  const fromMalformed = migrateSettings({
    appearance: {
      theme: 'neon-invalid',
      accentColor: 'not-hex',
      glassIntensity: 999,
      fontScale: 0.1,
    },
    dock: {
      position: 'top-invalid',
      size: 'huge',
    },
    desktop: {
      overlayDim: -20,
      launcherColumns: 99,
    },
  });
  assert.equal(fromMalformed.appearance.theme, 'system');
  assert.equal(fromMalformed.appearance.accentColor, DEFAULT_SETTINGS.appearance.accentColor);
  assert.equal(fromMalformed.appearance.glassIntensity, 100);
  assert.equal(fromMalformed.appearance.fontScale, 0.85);
  assert.equal(fromMalformed.dock.position, 'bottom');
  assert.equal(fromMalformed.dock.size, 'medium');
  assert.equal(fromMalformed.desktop.overlayDim, 0);
  assert.equal(fromMalformed.desktop.launcherColumns, 8);
});

test('migrateWorkspace drops unsafe shortcut URLs and preserves valid ones', () => {
  const result = migrateWorkspace({
    schemaVersion: 8,
    shortcuts: [
      { id: '1', title: 'Bad', url: 'javascript:alert(1)', order: 0 },
      { id: '2', title: 'Good', url: 'https://example.com', order: 5, isPinnedToDock: true },
    ],
    notes: [
      { id: 'n1', text: '   ', done: false },
      { id: 'n2', text: 'Buy milk', done: true },
    ],
  });
  assert.equal(result.shortcuts.length, 1);
  assert.equal(result.shortcuts[0].title, 'Good');
  assert.equal(result.shortcuts[0].order, 0);
  assert.equal(result.notes.length, 1);
  assert.equal(result.notes[0].text, 'Buy milk');
  assert.ok(result.widgets.length >= 2);
});

test('migrateWorkspace upgrades v1 workspaces by merging missing Google Suite apps and removing MDN Docs', () => {
  const result = migrateWorkspace({
    schemaVersion: 1,
    shortcuts: [
      { id: 'custom-1', title: 'My Site', url: 'https://example.com/', order: 0 },
      { id: 'old-mdn', title: 'MDN Docs', url: 'https://developer.mozilla.org/', order: 1 },
    ],
    notes: [],
  });
  assert.equal(result.schemaVersion, 8);
  assert.ok(result.shortcuts.length >= 75);
  assert.equal(result.shortcuts[0].title, 'My Site');
  assert.ok(!result.shortcuts.some((s) => s.url.includes('developer.mozilla.org')));
  assert.ok(result.shortcuts.some((s) => s.title === 'NotebookLM'));
  assert.ok(result.shortcuts.some((s) => s.title === 'Telegram'));
  assert.ok(result.shortcuts.some((s) => s.title === 'Perplexity'));
  assert.ok(result.shortcuts.some((s) => s.title === 'Claude'));
  assert.ok(result.shortcuts.some((s) => s.title === 'DeepSeek'));
  assert.ok(result.shortcuts.some((s) => s.title === 'WhatsApp' && s.isPinnedToDock));
  assert.ok(result.shortcuts.some((s) => s.title === 'Google Drive' && s.isPinnedToDock));
  assert.ok(result.shortcuts.some((s) => s.title === 'Google Flights' || s.title === 'Flights'));
  assert.ok(result.widgets.every((w) => w.visible === false));
  assert.ok(result.widgets.some((w) => w.type === 'calendar'));
  assert.ok(result.widgets.some((w) => w.type === 'pomodoro'));
  assert.ok(result.widgets.some((w) => w.type === 'focus'));
  assert.ok(result.widgets.some((w) => w.type === 'worldclock'));
  assert.ok(result.widgets.some((w) => w.type === 'quote'));
});

// --- Appearance ---
test('mapGlassIntensityToTokens maps 0..100 safely', () => {
  const solid = mapGlassIntensityToTokens(0);
  const full = mapGlassIntensityToTokens(100);
  assert.ok(solid.alpha > full.alpha);
  assert.equal(solid.blurPx, 0);
  assert.equal(full.blurPx, 28);
  assert.equal(resolveTheme('light'), 'light');
  assert.equal(resolveTheme('dark'), 'dark');
});

// --- Shortcuts ---
test('buildShortcut and reorderShortcuts work properly', () => {
  assert.equal(buildShortcut({ title: '', url: 'https://a.com' }, 0).ok, false);
  assert.equal(buildShortcut({ title: 'Bad', url: 'javascript:void(0)' }, 0).ok, false);

  const a = buildShortcut({ title: 'A', url: 'https://a.com', iconColor: '#2563eb' }, 0);
  const b = buildShortcut({ title: 'B', url: 'https://b.com', iconColor: '#7c3aed' }, 1);
  assert.equal(a.ok, true);
  assert.equal(b.ok, true);

  const reordered = reorderShortcuts([a.shortcut, b.shortcut], b.shortcut.id, a.shortcut.id);
  assert.equal(reordered[0].title, 'B');
  assert.equal(reordered[0].order, 0);
  assert.equal(reordered[1].title, 'A');
  assert.equal(reordered[1].order, 1);
});

test('inferShortcutCategory groups AI, Google, Social, Dev, and custom sites', () => {
  assert.equal(inferShortcutCategory({ url: 'https://claude.ai/' }), 'ai');
  assert.equal(inferShortcutCategory({ url: 'https://gemini.google.com/' }), 'ai');
  assert.equal(inferShortcutCategory({ url: 'https://notebooklm.google.com/' }), 'ai');
  assert.equal(inferShortcutCategory({ url: 'https://drive.google.com/' }), 'google');
  assert.equal(inferShortcutCategory({ url: 'https://www.youtube.com/' }), 'google');
  assert.equal(inferShortcutCategory({ url: 'https://web.telegram.org/' }), 'social');
  assert.equal(inferShortcutCategory({ url: 'https://github.com/' }), 'dev');
  assert.equal(inferShortcutCategory({ url: 'https://example.com/' }), 'other');

  const customCats = [{ id: createCategoryId('My Work'), label: 'My Work' }];
  assert.equal(customCats[0].id, 'cat-my-work');
  const merged = getAllShortcutCategories(customCats);
  assert.ok(merged.some((c) => c.id === 'cat-my-work' && c.label === 'My Work'));
  assert.equal(
    inferShortcutCategory({ url: 'https://example.com/', category: 'cat-my-work' }, customCats),
    'cat-my-work',
  );
  const builtCustom = buildShortcut(
    {
      title: 'Work Portal',
      url: 'https://example.com/',
      category: 'cat-my-work',
      iconKind: 'favicon',
    },
    0,
  );
  assert.equal(builtCustom.ok, true);
  assert.equal(builtCustom.shortcut.category, 'cat-my-work');
  assert.equal(builtCustom.shortcut.iconKind, 'favicon');
});

// --- Backup ---
test('backup export and strict validation import round-trip cleanly', () => {
  const settings = migrateSettings({ general: { greetingName: 'Glass' } });
  const workspace = createDefaultWorkspace(true);
  const payload = createBackupPayload(settings, workspace);
  const json = JSON.stringify(payload);

  const parsed = validateAndParseBackup(json);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.settings.general.greetingName, 'Glass');
  assert.equal(parsed.workspace.shortcuts.length, workspace.shortcuts.length);

  assert.equal(validateAndParseBackup('').ok, false);
  assert.equal(validateAndParseBackup('{invalid').ok, false);
  assert.equal(validateAndParseBackup(JSON.stringify({ app: 'OtherApp' })).ok, false);
});

// --- Window Manager ---
test('windowReducer handles open, focus, minimize, restore, maximize, and close', () => {
  const vp = { width: 1280, height: 800 };
  let state = createInitialWindowState();

  state = windowReducer(state, { type: 'OPEN', id: 'settings' }, vp);
  assert.equal(state.windows.settings.open, true);
  assert.equal(state.focusedId, 'settings');

  state = windowReducer(state, { type: 'OPEN', id: 'launcher' }, vp);
  assert.equal(state.focusedId, 'launcher');
  assert.ok(state.windows.launcher.zIndex > state.windows.settings.zIndex);

  const beforeMax = { ...state.windows.settings.bounds };
  state = windowReducer(state, { type: 'TOGGLE_MAXIMIZE', id: 'settings' }, vp);
  assert.equal(state.windows.settings.maximized, true);

  state = windowReducer(state, { type: 'TOGGLE_MAXIMIZE', id: 'settings' }, vp);
  assert.equal(state.windows.settings.maximized, false);
  assert.deepEqual(state.windows.settings.bounds, beforeMax);

  state = windowReducer(state, { type: 'MINIMIZE', id: 'settings' }, vp);
  assert.equal(state.windows.settings.minimized, true);

  state = windowReducer(state, { type: 'RESTORE', id: 'settings' }, vp);
  assert.equal(state.windows.settings.minimized, false);
  assert.equal(state.focusedId, 'settings');

  state = windowReducer(state, { type: 'CLOSE', id: 'settings' }, vp);
  assert.equal(state.windows.settings.open, false);
  assert.equal(state.focusedId, 'launcher');
});

// --- Brand Icons Specificity ---
test('findBrandMark prefers specific subdomain and path rules over generic google/youtube', () => {
  const google = findBrandMark('https://www.google.com/');
  const drive = findBrandMark('https://drive.google.com/');
  const maps = findBrandMark('https://maps.google.com/');
  const gemini = findBrandMark('https://gemini.google.com/');
  const photos = findBrandMark('https://photos.google.com/');
  const calendar = findBrandMark('https://calendar.google.com/');
  const docs = findBrandMark('https://docs.google.com/');
  const sheets = findBrandMark('https://docs.google.com/spreadsheets/');
  const slides = findBrandMark('https://docs.google.com/presentation/');
  const forms = findBrandMark('https://docs.google.com/forms/');
  const flights = findBrandMark('https://www.google.com/flights');
  const youtube = findBrandMark('https://www.youtube.com/');
  const ytMusic = findBrandMark('https://music.youtube.com/');

  assert.ok(google && drive && maps && gemini && photos && calendar);
  assert.ok(docs && sheets && slides && forms && flights && youtube && ytMusic);
  assert.notEqual(drive, google);
  assert.notEqual(maps, google);
  assert.notEqual(gemini, google);
  assert.notEqual(photos, google);
  assert.notEqual(calendar, google);
  assert.notEqual(docs, google);
  assert.notEqual(sheets, docs);
  assert.notEqual(slides, docs);
  assert.notEqual(forms, docs);
  assert.notEqual(flights, google);
  assert.notEqual(ytMusic, youtube);
});
