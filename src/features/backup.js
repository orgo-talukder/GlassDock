import {
  CURRENT_SETTINGS_SCHEMA_VERSION,
  CURRENT_WORKSPACE_SCHEMA_VERSION,
  migrateSettings,
  migrateWorkspace,
} from '../services/migrations.js';
import { isRecord } from '../utils/validation.js';

export const MAX_BACKUP_BYTES = 2 * 1024 * 1024; // 2 MB JSON safety cap

/**
 * Builds a serializable backup payload.
 */
export function createBackupPayload(settings, workspace) {
  return {
    app: 'GlassDesk',
    backupVersion: 1,
    exportedAt: new Date().toISOString(),
    settingsSchemaVersion: CURRENT_SETTINGS_SCHEMA_VERSION,
    workspaceSchemaVersion: CURRENT_WORKSPACE_SCHEMA_VERSION,
    settings,
    workspace,
  };
}

export function triggerBackupDownload(settings, workspace) {
  const payload = createBackupPayload(settings, workspace);
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const dateStamp = new Date().toISOString().slice(0, 10);
  const link = document.createElement('a');
  link.href = url;
  link.download = `glassdesk-backup-${dateStamp}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Strictly validates an imported backup JSON string before touching live data.
 * @param {string} rawText
 * @returns {{ ok: boolean, settings?: any, workspace?: any, error?: string }}
 */
export function validateAndParseBackup(rawText) {
  if (typeof rawText !== 'string' || !rawText.trim()) {
    return { ok: false, error: 'Backup file is empty.' };
  }
  if (rawText.length > MAX_BACKUP_BYTES) {
    return { ok: false, error: 'Backup file is too large (max 2 MB).' };
  }

  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, error: 'Backup file is not valid JSON.' };
  }

  if (!isRecord(parsed)) {
    return { ok: false, error: 'Backup format must be a JSON object.' };
  }

  if (parsed.app !== 'GlassDesk') {
    return { ok: false, error: 'This file does not look like a GlassDesk backup.' };
  }

  if (!isRecord(parsed.settings) || !isRecord(parsed.workspace)) {
    return { ok: false, error: 'Backup is missing required settings or workspace sections.' };
  }

  const settings = migrateSettings(parsed.settings);
  const workspace = migrateWorkspace(parsed.workspace);
  return { ok: true, settings, workspace };
}
