const DB_NAME = 'glassdesk_assets';
const DB_VERSION = 2;
const WALLPAPER_STORE = 'wallpapers';
const LOGO_STORE = 'logos';

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not available in this browser context.'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(WALLPAPER_STORE)) {
        db.createObjectStore(WALLPAPER_STORE, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(LOGO_STORE)) {
        db.createObjectStore(LOGO_STORE, { keyPath: 'host' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Failed to open IndexedDB.'));
  });
}

export async function putWallpaperRecord(record) {
  const db = await openDatabase();
  await new Promise((resolve, reject) => {
    const tx = db.transaction(WALLPAPER_STORE, 'readwrite');
    tx.objectStore(WALLPAPER_STORE).put(record);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error || new Error('Failed to save wallpaper blob.'));
    };
  });
}

export async function getWallpaperRecord(id) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(WALLPAPER_STORE, 'readonly');
    const request = tx.objectStore(WALLPAPER_STORE).get(id);
    request.onsuccess = () => {
      db.close();
      resolve(request.result);
    };
    request.onerror = () => {
      db.close();
      reject(request.error || new Error('Failed to read wallpaper blob.'));
    };
  });
}

export async function deleteWallpaperRecord(id) {
  const db = await openDatabase();
  await new Promise((resolve, reject) => {
    const tx = db.transaction(WALLPAPER_STORE, 'readwrite');
    tx.objectStore(WALLPAPER_STORE).delete(id);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error || new Error('Failed to delete wallpaper blob.'));
    };
  });
}

export async function putLogoRecord(record) {
  const db = await openDatabase();
  await new Promise((resolve, reject) => {
    const tx = db.transaction(LOGO_STORE, 'readwrite');
    tx.objectStore(LOGO_STORE).put(record);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error || new Error('Failed to cache logo blob.'));
    };
  });
}

export async function getLogoRecord(host) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(LOGO_STORE, 'readonly');
    const request = tx.objectStore(LOGO_STORE).get(host);
    request.onsuccess = () => {
      db.close();
      resolve(request.result);
    };
    request.onerror = () => {
      db.close();
      reject(request.error || new Error('Failed to read cached logo blob.'));
    };
  });
}

export async function clearAllWallpapers() {
  try {
    const db = await openDatabase();
    await new Promise((resolve, reject) => {
      const tx = db.transaction([WALLPAPER_STORE, LOGO_STORE], 'readwrite');
      tx.objectStore(WALLPAPER_STORE).clear();
      if (db.objectStoreNames.contains(LOGO_STORE)) {
        tx.objectStore(LOGO_STORE).clear();
      }
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error || new Error('Failed to clear stored assets.'));
      };
    });
  } catch {
    // Safe fallback if IndexedDB is blocked or unavailable.
  }
}
