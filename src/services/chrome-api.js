import { validateExternalUrl } from '../utils/url.js';

const STORAGE_FALLBACK_PREFIX = 'glassdesk_local_';

export function hasChromeStorage() {
  return (
    typeof chrome !== 'undefined' &&
    typeof chrome.storage !== 'undefined' &&
    typeof chrome.storage.local !== 'undefined'
  );
}

export function hasChromePermissions() {
  return (
    typeof chrome !== 'undefined' &&
    typeof chrome.permissions !== 'undefined' &&
    typeof chrome.permissions.getAll === 'function'
  );
}

export function getExtensionVersion() {
  if (
    typeof chrome !== 'undefined' &&
    typeof chrome.runtime !== 'undefined' &&
    typeof chrome.runtime.getManifest === 'function'
  ) {
    return chrome.runtime.getManifest().version;
  }
  return '0.1.0';
}

export async function storageLocalGet(key) {
  if (hasChromeStorage()) {
    const result = await chrome.storage.local.get(key);
    return result[key];
  }
  try {
    const raw = window.localStorage.getItem(`${STORAGE_FALLBACK_PREFIX}${key}`);
    return raw ? JSON.parse(raw) : undefined;
  } catch {
    return undefined;
  }
}

export async function storageLocalSet(key, value) {
  if (hasChromeStorage()) {
    await chrome.storage.local.set({ [key]: value });
    return;
  }
  window.localStorage.setItem(`${STORAGE_FALLBACK_PREFIX}${key}`, JSON.stringify(value));
}

export async function storageLocalRemove(key) {
  if (hasChromeStorage()) {
    await chrome.storage.local.remove(key);
    return;
  }
  window.localStorage.removeItem(`${STORAGE_FALLBACK_PREFIX}${key}`);
}

export async function storageLocalClear() {
  if (hasChromeStorage()) {
    await chrome.storage.local.clear();
    return;
  }
  const toRemove = [];
  for (let i = 0; i < window.localStorage.length; i++) {
    const key = window.localStorage.key(i);
    if (key && key.startsWith(STORAGE_FALLBACK_PREFIX)) {
      toRemove.push(key);
    }
  }
  for (const key of toRemove) {
    window.localStorage.removeItem(key);
  }
}

export async function getPermissionSummary() {
  if (!hasChromePermissions()) {
    return {
      storage: true,
      optionalGranted: [],
      runtimeAvailable: false,
    };
  }
  try {
    const all = await chrome.permissions.getAll();
    const granted = Array.isArray(all.permissions) ? all.permissions : [];
    return {
      storage: granted.includes('storage'),
      optionalGranted: granted.filter((p) => p !== 'storage'),
      runtimeAvailable: true,
    };
  } catch {
    return {
      storage: true,
      optionalGranted: [],
      runtimeAvailable: true,
    };
  }
}

export function openValidatedUrl(url, openInNewTab = true) {
  const checked = validateExternalUrl(url);
  if (!checked.valid || !checked.normalized) {
    return false;
  }
  if (openInNewTab) {
    window.open(checked.normalized, '_blank', 'noopener,noreferrer');
  } else {
    window.location.assign(checked.normalized);
  }
  return true;
}
