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
import { validateExternalUrl, validateSearchUrlTemplate } from '../utils/url.js';

export const CURRENT_SETTINGS_SCHEMA_VERSION = 3;
export const CURRENT_WORKSPACE_SCHEMA_VERSION = 8;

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
    clockStyle: 'glass',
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
    locked: false,
  },
  desktop: {
    wallpaperId: 'default-wallpaper',
    wallpaperFit: 'cover',
    overlayDim: 16,
    launcherColumns: 5,
    showQuickLinks: false,
    quickLinksCount: 8,
    showQuickLinkLabels: true,
    showWidgets: true,
  },
  search: {
    providerId: 'google',
    customUrlTemplate: '',
    openInNewTab: true,
    suggestionsEnabled: true,
    customEngines: [],
    customEngineCategories: [],
    engineOverrides: {},
  },
};

const THEME_MODES = ['light', 'dark', 'system'];
const DOCK_POSITIONS = ['bottom', 'left', 'right'];
const DOCK_SIZES = ['small', 'medium', 'large'];
const WALLPAPER_FITS = ['cover', 'contain', 'fill'];
const TIME_FORMATS = ['12h', '24h'];
const DATE_FORMATS = ['full', 'medium', 'short'];
const CLOCK_STYLES = ['glass', 'bold', 'minimal'];
const WIDGET_TYPES = ['clock', 'notes', 'calendar', 'pomodoro', 'focus', 'worldclock', 'quote'];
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
    { title: 'Google Drive', url: 'https://drive.google.com/', iconColor: '#1a73e8', isPinnedToDock: true },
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
    // AI Apps & Assistants
    { title: 'Claude', url: 'https://claude.ai/', iconColor: '#d97757', isPinnedToDock: false },
    { title: 'DeepSeek', url: 'https://chat.deepseek.com/', iconColor: '#4d6bfe', isPinnedToDock: false },
    { title: 'Grok', url: 'https://grok.com/', iconColor: '#111827', isPinnedToDock: false },
    { title: 'Copilot', url: 'https://copilot.microsoft.com/', iconColor: '#0078d4', isPinnedToDock: false },
    { title: 'Meta AI', url: 'https://www.meta.ai/', iconColor: '#0064e0', isPinnedToDock: false },
    { title: 'Qwen', url: 'https://chat.qwen.ai/', iconColor: '#6366f1', isPinnedToDock: false },
    { title: 'Mistral', url: 'https://chat.mistral.ai/', iconColor: '#f97316', isPinnedToDock: false },
    { title: 'Poe', url: 'https://poe.com/', iconColor: '#5b21b6', isPinnedToDock: false },
    { title: 'Kimi', url: 'https://kimi.moonshot.cn/', iconColor: '#0f172a', isPinnedToDock: false },
    { title: 'Character.AI', url: 'https://character.ai/', iconColor: '#111827', isPinnedToDock: false },
    { title: 'Perplexity', url: 'https://www.perplexity.ai/', iconColor: '#1fb8cd', isPinnedToDock: false },
    { title: 'You.com', url: 'https://you.com/', iconColor: '#4f46e5', isPinnedToDock: false },
    { title: 'Phind', url: 'https://www.phind.com/', iconColor: '#1e293b', isPinnedToDock: false },
    { title: 'Consensus', url: 'https://consensus.app/', iconColor: '#0ea5e9', isPinnedToDock: false },
    { title: 'Cursor', url: 'https://www.cursor.com/', iconColor: '#0f172a', isPinnedToDock: false },
    { title: 'v0', url: 'https://v0.dev/', iconColor: '#000000', isPinnedToDock: false },
    { title: 'Lovable', url: 'https://lovable.dev/', iconColor: '#ec4899', isPinnedToDock: false },
    { title: 'Bolt.new', url: 'https://bolt.new/', iconColor: '#1d4ed8', isPinnedToDock: false },
    { title: 'Replit', url: 'https://replit.com/', iconColor: '#f26207', isPinnedToDock: false },
    { title: 'Hugging Face', url: 'https://huggingface.co/', iconColor: '#ffd21e', isPinnedToDock: false },
    { title: 'Midjourney', url: 'https://www.midjourney.com/', iconColor: '#111827', isPinnedToDock: false },
    { title: 'Leonardo AI', url: 'https://leonardo.ai/', iconColor: '#7c3aed', isPinnedToDock: false },
    { title: 'Ideogram', url: 'https://ideogram.ai/', iconColor: '#0f172a', isPinnedToDock: false },
    { title: 'Adobe Firefly', url: 'https://firefly.adobe.com/', iconColor: '#ea580c', isPinnedToDock: false },
    { title: 'Playground', url: 'https://playground.com/', iconColor: '#ec4899', isPinnedToDock: false },
    { title: 'Sora', url: 'https://sora.com/', iconColor: '#111827', isPinnedToDock: false },
    { title: 'Runway', url: 'https://runwayml.com/', iconColor: '#000000', isPinnedToDock: false },
    { title: 'Kling AI', url: 'https://klingai.com/', iconColor: '#10b981', isPinnedToDock: false },
    { title: 'Pika', url: 'https://pika.art/', iconColor: '#18181b', isPinnedToDock: false },
    { title: 'ElevenLabs', url: 'https://elevenlabs.io/', iconColor: '#111827', isPinnedToDock: false },
    { title: 'Suno', url: 'https://suno.com/', iconColor: '#09090b', isPinnedToDock: false },
    { title: 'Udio', url: 'https://www.udio.com/', iconColor: '#ef4444', isPinnedToDock: false },
    { title: 'Gamma', url: 'https://gamma.app/', iconColor: '#6366f1', isPinnedToDock: false },
    { title: 'Grammarly', url: 'https://www.grammarly.com/', iconColor: '#15c39a', isPinnedToDock: false },
    { title: 'QuillBot', url: 'https://quillbot.com/', iconColor: '#16a34a', isPinnedToDock: false },
    { title: 'Otter.ai', url: 'https://otter.ai/', iconColor: '#2563eb', isPinnedToDock: false },
    { title: 'WhatsApp', url: 'https://web.whatsapp.com/', iconColor: '#25d366', isPinnedToDock: true },
    { title: 'Telegram', url: 'https://web.telegram.org/', iconColor: '#229ed9', isPinnedToDock: false },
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
    { id: 'widget-notes', type: 'notes', visible: false, size: 'large', order: 0, locked: false, x: null, y: null, settings: {} },
    { id: 'widget-clock', type: 'clock', visible: false, size: 'medium', order: 1, locked: false, x: null, y: null, settings: {} },
    { id: 'widget-calendar', type: 'calendar', visible: false, size: 'medium', order: 2, locked: false, x: null, y: null, settings: {} },
    { id: 'widget-pomodoro', type: 'pomodoro', visible: false, size: 'medium', order: 3, locked: false, x: null, y: null, settings: {} },
    { id: 'widget-focus', type: 'focus', visible: false, size: 'large', order: 4, locked: false, x: null, y: null, settings: { text: '', done: false } },
    { id: 'widget-worldclock', type: 'worldclock', visible: false, size: 'medium', order: 5, locked: false, x: null, y: null, settings: {} },
    { id: 'widget-quote', type: 'quote', visible: false, size: 'large', order: 6, locked: false, x: null, y: null, settings: {} },
  ];
}

export function createDefaultWorkspace(withSampleShortcuts = true) {
  return {
    schemaVersion: CURRENT_WORKSPACE_SCHEMA_VERSION,
    shortcuts: withSampleShortcuts ? createSampleShortcuts() : [],
    customCategories: [],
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

  const storedVersion = asNumber(raw.schemaVersion, 1, 0, 100);
  const showQuickLinks =
    storedVersion < 2
      ? false
      : asBoolean(desktop.showQuickLinks, DEFAULT_SETTINGS.desktop.showQuickLinks);
  const wallpaperId =
    storedVersion < 3
      ? DEFAULT_SETTINGS.desktop.wallpaperId
      : asString(desktop.wallpaperId, DEFAULT_SETTINGS.desktop.wallpaperId);

  const builtInEngineCatIds = ['web', 'ai', 'media', 'knowledge', 'custom'];
  const customEngineCategories = [];
  const seenEngineCatIds = new Set(builtInEngineCatIds);
  if (Array.isArray(search.customEngineCategories)) {
    for (const item of search.customEngineCategories) {
      if (!isRecord(item)) continue;
      const id = asString(item.id, '').trim().slice(0, 40);
      const label = asString(item.label, '').trim().slice(0, 32);
      if (!id || !label || seenEngineCatIds.has(id)) continue;
      seenEngineCatIds.add(id);
      customEngineCategories.push({ id, label });
    }
  }
  const validEngineCategories = [...builtInEngineCatIds, ...customEngineCategories.map((c) => c.id)];
  const customEngines = [];
  if (Array.isArray(search.customEngines)) {
    const seenIds = new Set();
    for (const item of search.customEngines) {
      if (!isRecord(item)) continue;
      const id = asString(item.id, '').trim().slice(0, 60);
      const name = asString(item.name, '').trim().slice(0, 40);
      const checkedTpl = validateSearchUrlTemplate(asString(item.template, '').trim());
      if (!id || !name || !checkedTpl.valid || !checkedTpl.normalized || seenIds.has(id)) continue;
      seenIds.add(id);
      customEngines.push({
        id,
        name,
        category: asEnum(item.category, validEngineCategories, 'custom'),
        template: checkedTpl.normalized,
      });
    }
  }

  const engineOverrides = {};
  if (isRecord(search.engineOverrides)) {
    for (const [engId, rawOverride] of Object.entries(search.engineOverrides)) {
      if (!engId || !isRecord(rawOverride)) continue;
      const ov = {};
      const name = asString(rawOverride.name, '').trim().slice(0, 40);
      if (name) ov.name = name;
      if (rawOverride.category && validEngineCategories.includes(rawOverride.category)) {
        ov.category = rawOverride.category;
      }
      if (typeof rawOverride.template === 'string' && rawOverride.template.trim()) {
        const checkedTpl = validateSearchUrlTemplate(rawOverride.template.trim());
        if (checkedTpl.valid && checkedTpl.normalized) {
          ov.template = checkedTpl.normalized;
        }
      }
      if (rawOverride.hidden === true) ov.hidden = true;
      if (Object.keys(ov).length > 0) {
        engineOverrides[engId] = ov;
      }
    }
  }

  return {
    schemaVersion: CURRENT_SETTINGS_SCHEMA_VERSION,
    onboardingCompleted: asBoolean(raw.onboardingCompleted, DEFAULT_SETTINGS.onboardingCompleted),
    general: {
      greetingEnabled: asBoolean(general.greetingEnabled, DEFAULT_SETTINGS.general.greetingEnabled),
      greetingName: asString(general.greetingName, DEFAULT_SETTINGS.general.greetingName).slice(0, 60),
      timeFormat: asEnum(general.timeFormat, TIME_FORMATS, DEFAULT_SETTINGS.general.timeFormat),
      dateFormat: asEnum(general.dateFormat, DATE_FORMATS, DEFAULT_SETTINGS.general.dateFormat),
      showSeconds: asBoolean(general.showSeconds, DEFAULT_SETTINGS.general.showSeconds),
      clockStyle: asEnum(general.clockStyle, CLOCK_STYLES, DEFAULT_SETTINGS.general.clockStyle),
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
      locked: asBoolean(dock.locked, DEFAULT_SETTINGS.dock.locked),
    },
    desktop: {
      wallpaperId,
      wallpaperFit: asEnum(desktop.wallpaperFit, WALLPAPER_FITS, DEFAULT_SETTINGS.desktop.wallpaperFit),
      overlayDim: Math.round(
        asNumber(desktop.overlayDim, DEFAULT_SETTINGS.desktop.overlayDim, 0, 70),
      ),
      launcherColumns: Math.round(
        asNumber(desktop.launcherColumns, DEFAULT_SETTINGS.desktop.launcherColumns, 3, 8),
      ),
      showQuickLinks,
      quickLinksCount: Math.round(
        asNumber(desktop.quickLinksCount, DEFAULT_SETTINGS.desktop.quickLinksCount, 4, 8),
      ),
      showQuickLinkLabels: asBoolean(
        desktop.showQuickLinkLabels,
        DEFAULT_SETTINGS.desktop.showQuickLinkLabels,
      ),
      showWidgets: asBoolean(desktop.showWidgets, DEFAULT_SETTINGS.desktop.showWidgets),
    },
    search: {
      providerId: asString(search.providerId, DEFAULT_SETTINGS.search.providerId),
      customUrlTemplate: asString(
        search.customUrlTemplate,
        DEFAULT_SETTINGS.search.customUrlTemplate,
      ).slice(0, 500),
      openInNewTab: asBoolean(search.openInNewTab, DEFAULT_SETTINGS.search.openInNewTab),
      suggestionsEnabled: asBoolean(
        search.suggestionsEnabled,
        DEFAULT_SETTINGS.search.suggestionsEnabled,
      ),
      customEngines,
      customEngineCategories,
      engineOverrides,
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
  const iconKind =
    raw.iconKind === 'favicon' ? 'favicon' : raw.iconKind === 'color' ? 'color' : 'initial';
  const rawCategory = asString(raw.category, '').trim().slice(0, 40);
  const shortcut = {
    id: asString(raw.id, '') || createId('sc'),
    title,
    url: checked.normalized,
    iconKind,
    iconColor: isValidHexColor(rawColor) ? rawColor : '#3b82f6',
    isPinnedToDock: asBoolean(raw.isPinnedToDock, false),
    order: asNumber(raw.order, fallbackOrder, 0, 10000),
    createdAt: asNumber(raw.createdAt, now, 0),
    updatedAt: asNumber(raw.updatedAt, now, 0),
  };
  if (rawCategory && rawCategory !== 'all') {
    shortcut.category = rawCategory;
  }
  return shortcut;
}

export function normalizeWidget(raw, fallbackOrder = 0) {
  if (!isRecord(raw)) return null;
  const id = asString(raw.id, '').trim();
  if (!id) return null;
  const x =
    typeof raw.x === 'number' && Number.isFinite(raw.x)
      ? Math.max(0, Math.min(raw.x, 8000))
      : null;
  const y =
    typeof raw.y === 'number' && Number.isFinite(raw.y)
      ? Math.max(0, Math.min(raw.y, 5000))
      : null;
  return {
    id,
    type: asEnum(raw.type, WIDGET_TYPES, 'clock'),
    visible: asBoolean(raw.visible, true),
    size: asEnum(raw.size, WIDGET_SIZES, 'medium'),
    order: asNumber(raw.order, fallbackOrder, 0, 100),
    locked: asBoolean(raw.locked, false),
    x,
    y,
    settings: isRecord(raw.settings) ? raw.settings : {},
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

  // One-time v4 upgrade: ensure Telegram is added to existing workspaces
  if (storedVersion < 4 && shortcuts.length > 0) {
    const hasTelegram = shortcuts.some((s) => s.url.toLowerCase().includes('telegram.org'));
    if (!hasTelegram) {
      const now = Date.now();
      shortcuts.push({
        id: createId('sc'),
        title: 'Telegram',
        url: 'https://web.telegram.org/',
        iconKind: 'color',
        iconColor: '#229ed9',
        isPinnedToDock: false,
        order: shortcuts.length,
        createdAt: now,
        updatedAt: now,
      });
    }
  }

  // One-time v5 upgrade: merge any missing popular AI apps without duplicating existing ones
  if (storedVersion < 5 && shortcuts.length > 0) {
    const normalizeHost = (rawUrl) => {
      try {
        return new URL(rawUrl).hostname.toLowerCase().replace(/^www\./, '');
      } catch {
        return rawUrl;
      }
    };
    const existingHosts = new Set(shortcuts.map((s) => normalizeHost(s.url)));
    for (const sample of createSampleShortcuts()) {
      const host = normalizeHost(sample.url);
      if (!existingHosts.has(host)) {
        shortcuts.push({ ...sample, order: shortcuts.length });
        existingHosts.add(host);
      }
    }
  }

  // One-time v6 upgrade: set curated daily-driver Dock pins (YouTube, Gmail, ChatGPT, WhatsApp, Drive)
  if (storedVersion < 6 && shortcuts.length > 0) {
    const defaultPinHosts = new Set([
      'youtube.com',
      'mail.google.com',
      'chatgpt.com',
      'web.whatsapp.com',
      'drive.google.com',
    ]);
    for (const s of shortcuts) {
      try {
        const host = new URL(s.url).hostname.toLowerCase().replace(/^www\./, '');
        if (defaultPinHosts.has(host)) {
          s.isPinnedToDock = true;
        }
      } catch {
        // Ignore invalid URLs
      }
    }
  }

  // One-time v7 upgrade: ensure all 7 offline widgets exist in existing workspaces
  if (storedVersion < 7) {
    const existingTypes = new Set(finalWidgets.map((w) => w.type));
    for (const def of createDefaultWidgets()) {
      if (!existingTypes.has(def.type)) {
        finalWidgets.push({ ...def, order: finalWidgets.length });
        existingTypes.add(def.type);
      }
    }
  }

  // One-time v8 upgrade: keep desktop ultra-clean by hiding default widgets (can be enabled anytime in Settings → Widgets)
  if (storedVersion < 8) {
    for (const w of finalWidgets) {
      w.visible = false;
    }
  }

  const customCategories = [];
  const seenCatIds = new Set(['all', 'ai', 'google', 'social', 'dev', 'productivity', 'media', 'other']);
  if (Array.isArray(raw.customCategories)) {
    for (const item of raw.customCategories) {
      if (!isRecord(item)) continue;
      const id = asString(item.id, '').trim().slice(0, 40);
      const label = asString(item.label, '').trim().slice(0, 32);
      if (!id || !label || seenCatIds.has(id)) continue;
      seenCatIds.add(id);
      customCategories.push({ id, label });
    }
  }

  return {
    schemaVersion: CURRENT_WORKSPACE_SCHEMA_VERSION,
    shortcuts: shortcuts.map((sc, idx) => ({ ...sc, order: idx })),
    customCategories,
    widgets: finalWidgets.map((w, idx) => ({ ...w, order: idx })),
    notes,
  };
}
