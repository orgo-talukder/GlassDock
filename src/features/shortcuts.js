import { createId, isValidHexColor } from '../utils/validation.js';
import { validateExternalUrl } from '../utils/url.js';

export const SHORTCUT_COLORS = [
  '#334155',
  '#2563eb',
  '#7c3aed',
  '#0f766e',
  '#059669',
  '#d97706',
  '#dc2626',
  '#db2777',
];

export const SHORTCUT_CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'ai', label: 'AI Tools' },
  { id: 'google', label: 'Google' },
  { id: 'social', label: 'Social & Chat' },
  { id: 'dev', label: 'Design & Dev' },
  { id: 'productivity', label: 'Productivity' },
  { id: 'media', label: 'Media & Shopping' },
  { id: 'other', label: 'Other' },
];

const AI_HOSTS = [
  'chatgpt.com',
  'openai.com',
  'claude.ai',
  'deepseek.com',
  'grok.com',
  'copilot.microsoft.com',
  'meta.ai',
  'qwen.ai',
  'mistral.ai',
  'poe.com',
  'moonshot.cn',
  'character.ai',
  'perplexity.ai',
  'you.com',
  'phind.com',
  'consensus.app',
  'cursor.com',
  'v0.dev',
  'lovable.dev',
  'bolt.new',
  'replit.com',
  'huggingface.co',
  'midjourney.com',
  'leonardo.ai',
  'ideogram.ai',
  'firefly.adobe.com',
  'playground.com',
  'sora.com',
  'runwayml.com',
  'klingai.com',
  'pika.art',
  'elevenlabs.io',
  'suno.com',
  'udio.com',
  'gamma.app',
  'grammarly.com',
  'quillbot.com',
  'otter.ai',
  'gemini.google.com',
  'notebooklm.google.com',
  'aistudio.google.com',
];

const SOCIAL_HOSTS = [
  'whatsapp.com',
  'telegram.org',
  'facebook.com',
  'instagram.com',
  'x.com',
  'twitter.com',
  'reddit.com',
  'discord.com',
];

const DEV_HOSTS = ['github.com', 'figma.com', 'canva.com'];
const PRODUCTIVITY_HOSTS = ['notion.so', 'wikipedia.org'];
const MEDIA_HOSTS = ['spotify.com', 'amazon.com'];

function hostMatches(host, list) {
  return list.some((entry) => host === entry || host.endsWith(`.${entry}`));
}

/**
 * Builds the full ordered list of categories (built-ins + user-created custom categories before "Other").
 */
export function getAllShortcutCategories(customCategories = []) {
  const custom = Array.isArray(customCategories) ? customCategories : [];
  const base = SHORTCUT_CATEGORIES.filter((c) => c.id !== 'other');
  const other = SHORTCUT_CATEGORIES.find((c) => c.id === 'other') || { id: 'other', label: 'Other' };
  const seen = new Set(base.map((c) => c.id));
  seen.add('other');
  const mergedCustom = [];
  for (const cat of custom) {
    if (!cat || typeof cat.id !== 'string' || typeof cat.label !== 'string') continue;
    const id = cat.id.trim();
    const label = cat.label.trim().slice(0, 32);
    if (!id || !label || seen.has(id)) continue;
    seen.add(id);
    mergedCustom.push({ id, label, custom: true });
  }
  return [...base, ...mergedCustom, other];
}

/**
 * Creates a safe category slug ID from a user-provided label.
 */
export function createCategoryId(label) {
  const slug = String(label || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 24);
  if (!slug) return createId('cat');
  return `cat-${slug}`;
}

/**
 * Classifies a shortcut into a Launchpad category.
 * Explicit user-selected shortcut.category takes priority over URL inference.
 */
export function inferShortcutCategory(shortcut, customCategories = []) {
  if (!shortcut || typeof shortcut.url !== 'string') return 'other';
  if (typeof shortcut.category === 'string' && shortcut.category.trim()) {
    const chosen = shortcut.category.trim();
    const validIds = new Set(getAllShortcutCategories(customCategories).map((c) => c.id));
    if (validIds.has(chosen) && chosen !== 'all') {
      return chosen;
    }
  }
  let host = '';
  try {
    host = new URL(shortcut.url).hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return 'other';
  }

  if (hostMatches(host, AI_HOSTS)) return 'ai';
  if (
    host === 'google.com' ||
    host.endsWith('.google.com') ||
    host === 'youtube.com' ||
    host.endsWith('.youtube.com') ||
    host === 'youtu.be' ||
    host === 'blogger.com' ||
    host.endsWith('.blogger.com')
  ) {
    return 'google';
  }
  if (hostMatches(host, SOCIAL_HOSTS)) return 'social';
  if (hostMatches(host, DEV_HOSTS)) return 'dev';
  if (hostMatches(host, PRODUCTIVITY_HOSTS)) return 'productivity';
  if (hostMatches(host, MEDIA_HOSTS)) return 'media';
  return 'other';
}

/**
 * Creates a validated shortcut record.
 */
export function buildShortcut(
  { title, url, iconColor, isPinnedToDock, category, iconKind = 'color' },
  order,
) {
  const cleanTitle = typeof title === 'string' ? title.trim().slice(0, 60) : '';
  if (!cleanTitle) {
    return { ok: false, error: 'Title is required.' };
  }
  const checked = validateExternalUrl(url);
  if (!checked.valid || !checked.normalized) {
    return { ok: false, error: checked.error || 'Enter a valid http:// or https:// URL.' };
  }
  const now = Date.now();
  const cleanCategory =
    typeof category === 'string' && category.trim() && category.trim() !== 'all'
      ? category.trim().slice(0, 40)
      : undefined;
  const resolvedKind =
    iconKind === 'favicon' ? 'favicon' : iconKind === 'initial' ? 'initial' : 'color';

  const shortcut = {
    id: createId('sc'),
    title: cleanTitle,
    url: checked.normalized,
    iconKind: resolvedKind,
    iconColor: isValidHexColor(iconColor) ? iconColor : '#2563eb',
    isPinnedToDock: Boolean(isPinnedToDock),
    order,
    createdAt: now,
    updatedAt: now,
  };
  if (cleanCategory) {
    shortcut.category = cleanCategory;
  }
  return { ok: true, shortcut };
}

/**
 * Reorders shortcuts array immutably by moving sourceId to targetId's index.
 */
export function reorderShortcuts(shortcuts, sourceId, targetId) {
  if (sourceId === targetId) return shortcuts;
  const list = [...shortcuts];
  const fromIdx = list.findIndex((s) => s.id === sourceId);
  const toIdx = list.findIndex((s) => s.id === targetId);
  if (fromIdx === -1 || toIdx === -1) return shortcuts;

  const [moved] = list.splice(fromIdx, 1);
  list.splice(toIdx, 0, moved);
  return list.map((item, idx) => ({ ...item, order: idx }));
}
