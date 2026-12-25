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

/**
 * Creates a validated shortcut record.
 */
export function buildShortcut({ title, url, iconColor, isPinnedToDock }, order) {
  const cleanTitle = typeof title === 'string' ? title.trim().slice(0, 60) : '';
  if (!cleanTitle) {
    return { ok: false, error: 'Title is required.' };
  }
  const checked = validateExternalUrl(url);
  if (!checked.valid || !checked.normalized) {
    return { ok: false, error: checked.error || 'Enter a valid http:// or https:// URL.' };
  }
  const now = Date.now();
  return {
    ok: true,
    shortcut: {
      id: createId('sc'),
      title: cleanTitle,
      url: checked.normalized,
      iconKind: 'color',
      iconColor: isValidHexColor(iconColor) ? iconColor : '#2563eb',
      isPinnedToDock: Boolean(isPinnedToDock),
      order,
      createdAt: now,
      updatedAt: now,
    },
  };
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
