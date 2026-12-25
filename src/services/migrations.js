import {
  asBoolean,
  asEnum,
  asNumber,
  asString,
  createId,
  deepClone,
  isRecord,
  isValidHexColor,
} from '../utils/validation.js';
import { validateExternalUrl } from '../utils/url.js';

export const CURRENT_SETTINGS_SCHEMA_VERSION = 1;
export const CURRENT_WORKSPACE_SCHEMA_VERSION = 3;

export const DEFAULT_ACCENT_COLORS = [
  { id: 'blue', label: 'Ocean Blue', value: '#3b82f6' },
  { id: 'indigo', label: 'Indigo', value: '#6366f1' },
  { id: 'teal', label: 'Teal', value: '#14b8a6' },
  { id: 'emerald', label: 'Emerald', value: '#10b981' },
  { id: 'amber', label: 'Amber', value: '#f59e0b' },
  { id: 'rose', label: 'Rose', value: '#f43f5e' },
];

export const DEFAULT_SETTINGS = {
  schemaVersion: CURRENT_SETTINGS_SCHEMA_VERSION,
  onboardingCompleted: false,
  general: {
    greetingEnabled: true,
    greetingName: '',
    timeFormat: '12h',
    dateFormat: 'full',
    showSeconds: false,
  },
  appearance: {
    theme: 'system',
    accentColor: '#3b82f6',
    glassIntensity: 68,
    fontScale: 1,
    reducedMotion: false,
  },
  dock: {
    position: 'bottom',
    size: 'medium',
    magnification: true,
    autoHide: false,
    showPinnedShortcuts: true,
    showMinimizedWindows: true,
  },
  desktop: {
    wallpaperId: 'aurora-dusk',
    wallpaperFit: 'cover',
    overlayDim: 16,
    launcherColumns: 5,
    showQuickLinks: true,
    showWidgets: true,
  },
  search: {
    providerId: 'google',
    customUrlTemplate: '',
    openInNewTab: true,
  },
};

const THEME_MODES = ['light', 'dark', 'system'];
const DOCK_POSITIONS = ['bottom', 'left', 'right'];
const DOCK_SIZES = ['small', 'medium', 'large'];
const WALLPAPER_FITS = ['cover', 'contain', 'fill'];
const TIME_FORMATS = ['12h', '24h'];
const DATE_FORMATS = ['full', 'medium', 'short'];
const WIDGET_TYPES = ['clock', 'notes'];
const WIDGET_SIZES = ['small', 'medium', 'large'];

export function createSampleShortcuts() {
  const now = Date.now();
  const entries = [
    // Google Suite
    { title: 'Google', url: 'https://www.google.com/', iconColor: '#4285f4', isPinnedToDock: false },
    { title: 'YouTube', url: 'https://www.youtube.com/', iconColor: '#ff0033', isPinnedToDock: true },
    { title: 'YouTube Music', url: 'https://music.youtube.com/', iconColor: '#ff0033', isPinnedToDock: false },
    { title: 'Gmail', url: 'https://mail.google.com/', iconColor: '#ea4335', isPinnedToDock: true },
    { title: 'Gemini', url: 'https://gemini.google.com/', iconColor: '#4f46e5', isPinnedToDock: false },
    { title: 'Google Drive', url: 'https://drive.google.com/', iconColor: '#1a73e8', isPinnedToDock: false },
    { title: 'Google Maps', url: 'https://maps.google.com/', iconColor: '#34a853', isPinnedToDock: false },
    { title: 'Google Photos', url: 'https://photos.google.com/', iconColor: '#4285f4', isPinnedToDock: false },
    { title: 'Calendar', url: 'https://calendar.google.com/', iconColor: '#1a73e8', isPinnedToDock: false },
    { title: 'Google Docs', url: 'https://docs.google.com/', iconColor: '#4285f4', isPinnedToDock: false },
    { title: 'Sheets', url: 'https://docs.google.com/spreadsheets/', iconColor: '#0f9d58', isPinnedToDock: false },
    { title: 'Slides', url: 'https://docs.google.com/presentation/', iconColor: '#f4b400', isPinnedToDock: false },
    { title: 'Google Meet', url: 'https://meet.google.com/', iconColor: '#00ac47', isPinnedToDock: false },
    { title: 'Translate', url: 'https://translate.google.com/', iconColor: '#4285f4', isPinnedToDock: false },
    { title: 'Google Keep', url: 'https://keep.google.com/', iconColor: '#fbbc04', isPinnedToDock: false },
    { title: 'Contacts', url: 'https://contacts.google.com/', iconColor: '#1a73e8', isPinnedToDock: false },
    { title: 'Google News', url: 'https://news.google.com/', iconColor: '#4285f4', isPinnedToDock: false },
    { title: 'Google Play', url: 'https://play.google.com/', iconColor: '#34a853', isPinnedToDock: false },
    { title: 'Classroom', url: 'https://classroom.google.com/', iconColor: '#0f9d58', isPinnedToDock: false },
    { title: 'Google Earth', url: 'https://earth.google.com/', iconColor: '#1a73e8', isPinnedToDock: false },
    { title: 'NotebookLM', url: 'https://notebooklm.google.com/', iconColor: '#1f2937', isPinnedToDock: false },
    { title: 'AI Studio', url: 'https://aistudio.google.com/', iconColor: '#1d4ed8', isPinnedToDock: false },
    { title: 'Scholar', url: 'https://scholar.google.com/', iconColor: '#4285f4', isPinnedToDock: false },
    { title: 'Google Forms', url: 'https://docs.google.com/forms/', iconColor: '#7248b9', isPinnedToDock: false },
    { title: 'Google Chat', url: 'https://chat.google.com/', iconColor: '#00ac47', isPinnedToDock: false },
    { title: 'Google Sites', url: 'https://sites.google.com/', iconColor: '#4285f4', isPinnedToDock: false },
    { title: 'Messages', url: 'https://messages.google.com/web/', iconColor: '#1a73e8', isPinnedToDock: false },
    { title: 'Flights', url: 'https://www.google.com/flights', iconColor: '#0ea5e9', isPinnedToDock: false },
    { title: 'Travel', url: 'https://www.google.com/travel', iconColor: '#0284c7', isPinnedToDock: false },
    { title: 'Finance', url: 'https://www.google.com/finance', iconColor: '#0f9d58', isPinnedToDock: false },
    { title: 'Google Books', url: 'https://books.google.com/', iconColor: '#4285f4', isPinnedToDock: false },
    { title: 'Google One', url: 'https://one.google.com/', iconColor: '#4285f4', isPinnedToDock: false },
    { title: 'Passwords', url: 'https://passwords.google.com/', iconColor: '#1a73e8', isPinnedToDock: false },
    { title: 'Account', url: 'https://myaccount.google.com/', iconColor: '#1a73e8', isPinnedToDock: false },
    { title: 'Google Fonts', url: 'https://fonts.google.com/', iconColor: '#ea4335', isPinnedToDock: false },
    { title: 'Blogger', url: 'https://www.blogger.com/', iconColor: '#ea580c', isPinnedToDock: false },
    { title: 'Colab', url: 'https://colab.research.google.com/', iconColor: '#f9ab00', isPinnedToDock: false },
    { title: 'Firebase', url: 'https://console.firebase.google.com/', iconColor: '#ffa000', isPinnedToDock: false },
    { title: 'Analytics', url: 'https://analytics.google.com/', iconColor: '#e37400', isPinnedToDock: false },
    { title: 'Google Cloud', url: 'https://console.cloud.google.com/', iconColor: '#4285f4', isPinnedToDock: false },
    // Everyday Popular Apps
    { title: 'ChatGPT', url: 'https://chatgpt.com/', iconColor: '#10a37f', isPinnedToDock: true },
    { title: 'WhatsApp', url: 'https://web.whatsapp.com/', iconColor: '#25d366', isPinnedToDock: false },
    { title: 'Facebook', url: 'https://www.facebook.com/', iconColor: '#1877f2', isPinnedToDock: false },
    { title: 'Instagram', url: 'https://www.instagram.com/', iconColor: '#dd2a7b', isPinnedToDock: false },
    { title: 'X', url: 'https://x.com/', iconColor: '#18181b', isPinnedToDock: false },
    { title: 'Wikipedia', url: 'https://www.wikipedia.org/', iconColor: '#0f172a', isPinnedToDock: false },
    { title: 'Canva', url: 'https://www.canva.com/', iconColor: '#7d2ae8', isPinnedToDock: false },
    { title: 'Figma', url: 'https://www.figma.com/', iconColor: '#1e1e1e', isPinnedToDock: false },
    { title: 'Notion', url: 'https://www.notion.so/', iconColor: '#0f172a', isPinnedToDock: false },
    { title: 'Reddit', url: 'https://www.reddit.com/', iconColor: '#ff4500', isPinnedToDock: false },
    { title: 'Spotify', url: 'https://open.spotify.com/', iconColor: '#1db954', isPinnedToDock: false },
    { title: 'Discord', url: 'https://discord.com/app', iconColor: '#5865f2', isPinnedToDock: false },
    { title: 'GitHub', url: 'https://github.com/', iconColor: '#24292f', isPinnedToDock: false },
    { title: 'Amazon', url: 'https://www.amazon.com/', iconColor: '#232f3e', isPinnedToDock: false },
  ];
  return entries.map((item, idx) => ({
    id: createId('sc'),
    title: item.title,
    url: item.url,
    iconKind: 'color',
    iconColor: item.iconColor,
    isPinnedToDock: item.isPinnedToDock,
    order: idx,
    createdAt: now,
    updatedAt: now,
  }));
}

export function createDefaultWidgets() {
  return [
    { id: 'widget-clock', type: 'clock', visible: false, size: 'medium', order: 0 },
    { id: 'widget-notes', type: 'notes', visible: true, size: 'large', order: 1 },
  ];
}

export function createDefaultWorkspace(withSampleShortcuts = true) {
  return {
    schemaVersion: CURRENT_WORKSPACE_SCHEMA_VERSION,
    shortcuts: withSampleShortcuts ? createSampleShortcuts() : [],
    widgets: createDefaultWidgets(),
    notes: [],
  };
}

export function migrateSettings(raw) {
  if (!isRecord(raw)) {
    return deepClone(DEFAULT_SETTINGS);
  }

  const general = isRecord(raw.general) ? raw.general : {};
  const appearance = isRecord(raw.appearance) ? raw.appearance : {};
  const dock = isRecord(raw.dock) ? raw.dock : {};
  const desktop = isRecord(raw.desktop) ? raw.desktop : {};
  const search = isRecord(raw.search) ? raw.search : {};

  const rawAccent = asString(appearance.accentColor, DEFAULT_SETTINGS.appearance.accentColor);
  const accentColor = isValidHexColor(rawAccent)
    ? rawAccent
    : DEFAULT_SETTINGS.appearance.accentColor;

  return {
    schemaVersion: CURRENT_SETTINGS_SCHEMA_VERSION,
    onboardingCompleted: asBoolean(raw.onboardingCompleted, DEFAULT_SETTINGS.onboardingCompleted),
    general: {
      greetingEnabled: asBoolean(general.greetingEnabled, DEFAULT_SETTINGS.general.greetingEnabled),
      greetingName: asString(general.greetingName, DEFAULT_SETTINGS.general.greetingName).slice(0, 60),
      timeFormat: asEnum(general.timeFormat, TIME_FORMATS, DEFAULT_SETTINGS.general.timeFormat),
      dateFormat: asEnum(general.dateFormat, DATE_FORMATS, DEFAULT_SETTINGS.general.dateFormat),
      showSeconds: asBoolean(general.showSeconds, DEFAULT_SETTINGS.general.showSeconds),
    },
    appearance: {
      theme: asEnum(appearance.theme, THEME_MODES, DEFAULT_SETTINGS.appearance.theme),
      accentColor,
      glassIntensity: Math.round(
        asNumber(appearance.glassIntensity, DEFAULT_SETTINGS.appearance.glassIntensity, 0, 100),
      ),
      fontScale: asNumber(appearance.fontScale, DEFAULT_SETTINGS.appearance.fontScale, 0.85, 1.2),
      reducedMotion: asBoolean(appearance.reducedMotion, DEFAULT_SETTINGS.appearance.reducedMotion),
    },
    dock: {
      position: asEnum(dock.position, DOCK_POSITIONS, DEFAULT_SETTINGS.dock.position),
      size: asEnum(dock.size, DOCK_SIZES, DEFAULT_SETTINGS.dock.size),
      magnification: asBoolean(dock.magnification, DEFAULT_SETTINGS.dock.magnification),
      autoHide: asBoolean(dock.autoHide, DEFAULT_SETTINGS.dock.autoHide),
      showPinnedShortcuts: asBoolean(
        dock.showPinnedShortcuts,
        DEFAULT_SETTINGS.dock.showPinnedShortcuts,
      ),
      showMinimizedWindows: asBoolean(
        dock.showMinimizedWindows,
        DEFAULT_SETTINGS.dock.showMinimizedWindows,
      ),
    },
    desktop: {
      wallpaperId: asString(desktop.wallpaperId, DEFAULT_SETTINGS.desktop.wallpaperId),
      wallpaperFit: asEnum(desktop.wallpaperFit, WALLPAPER_FITS, DEFAULT_SETTINGS.desktop.wallpaperFit),
      overlayDim: Math.round(
        asNumber(desktop.overlayDim, DEFAULT_SETTINGS.desktop.overlayDim, 0, 70),
      ),
      launcherColumns: Math.round(
        asNumber(desktop.launcherColumns, DEFAULT_SETTINGS.desktop.launcherColumns, 3, 8),
      ),
      showQuickLinks: asBoolean(desktop.showQuickLinks, DEFAULT_SETTINGS.desktop.showQuickLinks),
      showWidgets: asBoolean(desktop.showWidgets, DEFAULT_SETTINGS.desktop.showWidgets),
    },
    search: {
      providerId: asString(search.providerId, DEFAULT_SETTINGS.search.providerId),
      customUrlTemplate: asString(
        search.customUrlTemplate,
        DEFAULT_SETTINGS.search.customUrlTemplate,
      ).slice(0, 500),
      openInNewTab: asBoolean(search.openInNewTab, DEFAULT_SETTINGS.search.openInNewTab),
    },
  };
}

export function normalizeShortcut(raw, fallbackOrder = 0) {
  if (!isRecord(raw)) return null;
  const title = asString(raw.title, '').trim().slice(0, 60);
  const checked = validateExternalUrl(asString(raw.url, '').trim());
  if (!title || !checked.valid || !checked.normalized) return null;

  const now = Date.now();
  const rawColor = asString(raw.iconColor, '');
  return {
    id: asString(raw.id, '') || createId('sc'),
    title,
    url: checked.normalized,
    iconKind: raw.iconKind === 'color' ? 'color' : 'initial',
    iconColor: isValidHexColor(rawColor) ? rawColor : '#3b82f6',
    isPinnedToDock: asBoolean(raw.isPinnedToDock, false),
    order: asNumber(raw.order, fallbackOrder, 0, 10000),
    createdAt: asNumber(raw.createdAt, now, 0),
    updatedAt: asNumber(raw.updatedAt, now, 0),
  };
}

export function normalizeWidget(raw, fallbackOrder = 0) {
  if (!isRecord(raw)) return null;
  const id = asString(raw.id, '').trim();
  if (!id) return null;
  return {
    id,
    type: asEnum(raw.type, WIDGET_TYPES, 'clock'),
    visible: asBoolean(raw.visible, true),
    size: asEnum(raw.size, WIDGET_SIZES, 'medium'),
    order: asNumber(raw.order, fallbackOrder, 0, 100),
  };
}

export function normalizeNote(raw) {
  if (!isRecord(raw)) return null;
  const text = asString(raw.text, '').trim().slice(0, 280);
  if (!text) return null;
  return {
    id: asString(raw.id, '') || createId('note'),
    text,
    done: asBoolean(raw.done, false),
    createdAt: asNumber(raw.createdAt, Date.now(), 0),
  };
}

export function migrateWorkspace(raw) {
  if (!isRecord(raw)) {
    return createDefaultWorkspace(true);
  }

  const shortcuts = [];
  if (Array.isArray(raw.shortcuts)) {
    raw.shortcuts.forEach((item, index) => {
      const normalized = normalizeShortcut(item, index);
      if (normalized) shortcuts.push(normalized);
    });
  }
  shortcuts.sort((a, b) => a.order - b.order);

  const widgets = [];
  if (Array.isArray(raw.widgets)) {
    raw.widgets.forEach((item, index) => {
      const normalized = normalizeWidget(item, index);
      if (normalized) widgets.push(normalized);
    });
  }
  const finalWidgets =
    widgets.length > 0 ? widgets.sort((a, b) => a.order - b.order) : createDefaultWidgets();

  const notes = [];
  if (Array.isArray(raw.notes)) {
    raw.notes.forEach((item) => {
      const normalized = normalizeNote(item);
      if (normalized) notes.push(normalized);
    });
  }

  // One-time upgrade for v1 workspaces so users immediately receive the Google Suite apps
  const storedVersion = asNumber(raw.schemaVersion, 1, 0, 100);
  if (storedVersion < 2 && shortcuts.length > 0) {
    const normalizeKey = (rawUrl) => {
      try {
        const u = new URL(rawUrl);
        const host = u.hostname.toLowerCase().replace(/^www\./, '');
        const path = u.pathname.replace(/\/+$/, '').toLowerCase();
        return path && path !== '/' ? `${host}${path}` : host;
      } catch {
        return rawUrl;
      }
    };
    const existingKeys = new Set(shortcuts.map((s) => normalizeKey(s.url)));
    for (const sample of createSampleShortcuts()) {
      const key = normalizeKey(sample.url);
      if (!existingKeys.has(key)) {
        shortcuts.push({ ...sample, order: shortcuts.length });
        existingKeys.add(key);
      }
    }
  }

  // One-time v3 cleanup: remove deprecated MDN Docs sample shortcut from existing workspaces
  if (storedVersion < 3 && shortcuts.length > 0) {
    for (let i = shortcuts.length - 1; i >= 0; i--) {
      const s = shortcuts[i];
      if (s.url.toLowerCase().includes('developer.mozilla.org')) {
        shortcuts.splice(i, 1);
      }
    }
  }

  return {
    schemaVersion: CURRENT_WORKSPACE_SCHEMA_VERSION,
    shortcuts: shortcuts.map((sc, idx) => ({ ...sc, order: idx })),
    widgets: finalWidgets,
    notes,
  };
}
