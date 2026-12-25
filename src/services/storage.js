import {
  storageLocalClear,
  storageLocalGet,
  storageLocalSet,
} from './chrome-api.js';
import { clearAllWallpapers } from './indexeddb.js';
import {
  createDefaultWorkspace,
  DEFAULT_SETTINGS,
  migrateSettings,
  migrateWorkspace,
} from './migrations.js';
import { deepClone } from '../utils/validation.js';

const SETTINGS_KEY = 'glassdesk_settings';
const WORKSPACE_KEY = 'glassdesk_workspace';

export async function loadSettings() {
  const raw = await storageLocalGet(SETTINGS_KEY);
  if (raw === undefined) {
    return deepClone(DEFAULT_SETTINGS);
  }
  const migrated = migrateSettings(raw);
  if (!raw || typeof raw !== 'object' || (raw.schemaVersion ?? 1) < migrated.schemaVersion) {
    await storageLocalSet(SETTINGS_KEY, migrated);
  }
  return migrated;
}

export async function saveSettings(settings) {
  const normalized = migrateSettings(settings);
  await storageLocalSet(SETTINGS_KEY, normalized);
  return normalized;
}

export async function resetSettings() {
  const fresh = deepClone(DEFAULT_SETTINGS);
  fresh.onboardingCompleted = true;
  await storageLocalSet(SETTINGS_KEY, fresh);
  return fresh;
}

export async function loadWorkspace() {
  const raw = await storageLocalGet(WORKSPACE_KEY);
  if (raw === undefined) {
    const initial = createDefaultWorkspace(true);
    await storageLocalSet(WORKSPACE_KEY, initial);
    return initial;
  }
  const migrated = migrateWorkspace(raw);
  if (!raw || typeof raw !== 'object' || (raw.schemaVersion ?? 1) < migrated.schemaVersion) {
    await storageLocalSet(WORKSPACE_KEY, migrated);
  }
  return migrated;
}

export async function saveWorkspace(workspace) {
  const normalized = migrateWorkspace(workspace);
  await storageLocalSet(WORKSPACE_KEY, normalized);
  return normalized;
}

export async function clearAllLocalData() {
  await storageLocalClear();
  await clearAllWallpapers();
  const settings = deepClone(DEFAULT_SETTINGS);
  settings.onboardingCompleted = true;
  const workspace = createDefaultWorkspace(true);
  await storageLocalSet(SETTINGS_KEY, settings);
  await storageLocalSet(WORKSPACE_KEY, workspace);
  return { settings, workspace };
}
