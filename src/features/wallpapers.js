import {
  deleteWallpaperRecord,
  getWallpaperRecord,
  putWallpaperRecord,
} from '../services/indexeddb.js';

export const CUSTOM_WALLPAPER_ID = 'custom-upload';
export const MAX_WALLPAPER_BYTES = 6 * 1024 * 1024; // 6 MB
export const ALLOWED_WALLPAPER_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
]);

export const BUILTIN_WALLPAPERS = [
  // Default Wallpaper (User Collection)
  {
    id: 'default-wallpaper',
    name: 'Default Wallpaper',
    css: 'url("./wallpapers/default-wallpaper.webp")',
  },
  // Added 4K WebP Collection
  {
    id: 'abstract-waves-1',
    name: 'Abstract Waves I',
    css: 'url("./wallpapers/abstract-waves-1.webp")',
  },
  {
    id: 'abstract-waves-2',
    name: 'Abstract Waves II',
    css: 'url("./wallpapers/abstract-waves-2.webp")',
  },
  {
    id: 'aurora-borealis',
    name: 'Aurora Borealis',
    css: 'url("./wallpapers/aurora-borealis.webp")',
  },
  {
    id: 'lofoten-mountains',
    name: 'Lofoten Mountains',
    css: 'url("./wallpapers/lofoten-mountains.webp")',
  },
  {
    id: 'iceberg-sailboat',
    name: 'Iceberg Sailboat',
    css: 'url("./wallpapers/iceberg-sailboat.webp")',
  },
  {
    id: 'wooden-cabin-cozy',
    name: 'Wooden Cabin Cozy',
    css: 'url("./wallpapers/wooden-cabin-cozy.webp")',
  },
  {
    id: 'christmas-eve-cabin',
    name: 'Christmas Eve Cabin',
    css: 'url("./wallpapers/christmas-eve-cabin.webp")',
  },
  {
    id: 'christmas-tree',
    name: 'Christmas Tree',
    css: 'url("./wallpapers/christmas-tree.webp")',
  },
  {
    id: 'snowman-sunset',
    name: 'Snowman Sunset',
    css: 'url("./wallpapers/snowman-sunset.webp")',
  },
  {
    id: '2027-new-year',
    name: '2027 New Year',
    css: 'url("./wallpapers/2027-new-year.webp")',
  },
  {
    id: 'circles-gradient',
    name: 'Circles Gradient',
    css: 'url("./wallpapers/circles-gradient.webp")',
  },
  {
    id: 'purple-background',
    name: 'Purple Background',
    css: 'url("./wallpapers/purple-background.webp")',
  },
  {
    id: 'sunset-colorful',
    name: 'Sunset Colorful',
    css: 'url("./wallpapers/sunset-colorful.webp")',
  },
  {
    id: 'solar-system-1',
    name: 'Solar System I',
    css: 'url("./wallpapers/solar-system-1.webp")',
  },
  {
    id: 'solar-system-2',
    name: 'Solar System II',
    css: 'url("./wallpapers/solar-system-2.webp")',
  },
  {
    id: 'windows-11-2027',
    name: 'Windows 11 2027',
    css: 'url("./wallpapers/windows-11-2027.webp")',
  },
  {
    id: 'windows-11-core',
    name: 'Windows 11 Core',
    css: 'url("./wallpapers/windows-11-core.webp")',
  },
  {
    id: 'windows-11-creator',
    name: 'Windows 11 Creator',
    css: 'url("./wallpapers/windows-11-creator.webp")',
  },
  {
    id: 'windows-11-dark',
    name: 'Windows 11 Dark',
    css: 'url("./wallpapers/windows-11-dark.webp")',
  },
  {
    id: 'windows-11-everyday',
    name: 'Windows 11 Everyday',
    css: 'url("./wallpapers/windows-11-everyday.webp")',
  },
  {
    id: 'windows-11-light',
    name: 'Windows 11 Light',
    css: 'url("./wallpapers/windows-11-light.webp")',
  },
  {
    id: 'windows-11-premium',
    name: 'Windows 11 Premium',
    css: 'url("./wallpapers/windows-11-premium.webp")',
  },
  {
    id: 'windows-11-blue-logo',
    name: 'Windows 11 Blue',
    css: 'url("./wallpapers/windows-11-blue-logo.webp")',
  },
  {
    id: 'windows-11-holidays-blue',
    name: 'Windows 11 Holidays',
    css: 'url("./wallpapers/windows-11-holidays-blue.webp")',
  },
  {
    id: 'windows-365-colorful',
    name: 'Windows 365 Colorful',
    css: 'url("./wallpapers/windows-365-colorful.webp")',
  },
  // Existing 4K (3840x2160) WebP Wallpapers
  {
    id: 'aurora-peaks',
    name: 'Aurora Peaks (4K)',
    css: 'url("./wallpapers/aurora-peaks.webp")',
  },
  {
    id: 'misty-mountain-dusk',
    name: 'Misty Mountains (4K)',
    css: 'url("./wallpapers/misty-mountain-dusk.webp")',
  },
  {
    id: 'alpine-twilight',
    name: 'Alpine Twilight (4K)',
    css: 'url("./wallpapers/alpine-twilight.webp")',
  },
  {
    id: 'golden-dunes',
    name: 'Golden Dunes (4K)',
    css: 'url("./wallpapers/golden-dunes.webp")',
  },
  {
    id: 'ocean-horizon',
    name: 'Ocean Horizon (4K)',
    css: 'url("./wallpapers/ocean-horizon.webp")',
  },
  {
    id: 'abstract-glass-waves',
    name: 'Glass Waves (4K)',
    css: 'url("./wallpapers/abstract-glass-waves.webp")',
  },
  {
    id: 'liquid-aurora',
    name: 'Liquid Aurora (4K)',
    css: 'url("./wallpapers/liquid-aurora.webp")',
  },
  {
    id: 'emerald-forest',
    name: 'Emerald Forest (4K)',
    css: 'url("./wallpapers/emerald-forest.webp")',
  },
  // Lightweight CSS Aurora Gradients
  {
    id: 'aurora-dusk',
    name: 'Aurora Dusk',
    css: 'radial-gradient(ellipse 80% 60% at 15% 18%, rgba(56, 189, 248, 0.58), transparent 55%), radial-gradient(ellipse 75% 65% at 86% 24%, rgba(139, 92, 246, 0.54), transparent 56%), radial-gradient(ellipse 70% 55% at 48% 92%, rgba(20, 184, 166, 0.44), transparent 58%), radial-gradient(ellipse 50% 45% at 72% 72%, rgba(236, 72, 153, 0.22), transparent 60%), linear-gradient(145deg, #071022 0%, #101e3d 44%, #0a1428 100%)',
  },
  {
    id: 'pacific-glass',
    name: 'Pacific Glass',
    css: 'radial-gradient(ellipse 75% 60% at 76% 18%, rgba(103, 232, 249, 0.54), transparent 52%), radial-gradient(ellipse 80% 65% at 18% 78%, rgba(59, 130, 246, 0.52), transparent 56%), radial-gradient(ellipse 55% 45% at 45% 45%, rgba(45, 212, 191, 0.25), transparent 60%), linear-gradient(150deg, #061426 0%, #0a2e52 50%, #0f3f3c 100%)',
  },
  {
    id: 'solstice-glow',
    name: 'Solstice Glow',
    css: 'radial-gradient(ellipse 70% 55% at 20% 22%, rgba(251, 146, 60, 0.56), transparent 52%), radial-gradient(ellipse 75% 60% at 82% 74%, rgba(244, 63, 94, 0.48), transparent 55%), radial-gradient(ellipse 60% 50% at 56% 16%, rgba(168, 85, 247, 0.42), transparent 50%), linear-gradient(140deg, #160c24 0%, #2f1438 50%, #17153b 100%)',
  },
  {
    id: 'emerald-mist',
    name: 'Emerald Mist',
    css: 'radial-gradient(ellipse 75% 60% at 24% 24%, rgba(52, 211, 153, 0.5), transparent 54%), radial-gradient(ellipse 75% 60% at 80% 70%, rgba(14, 165, 233, 0.44), transparent 54%), linear-gradient(145deg, #041915 0%, #09322c 50%, #0b1325 100%)',
  },
  {
    id: 'slate-minimal',
    name: 'Slate Minimal',
    css: 'radial-gradient(ellipse 80% 50% at 50% 0%, rgba(148, 163, 184, 0.34), transparent 60%), radial-gradient(ellipse 60% 50% at 80% 80%, rgba(59, 130, 246, 0.16), transparent 60%), linear-gradient(180deg, #1a2436 0%, #0b1120 100%)',
  },
  {
    id: 'morning-frost',
    name: 'Morning Frost',
    css: 'radial-gradient(ellipse 75% 65% at 18% 20%, rgba(125, 211, 252, 0.72), transparent 54%), radial-gradient(ellipse 75% 65% at 84% 78%, rgba(196, 181, 253, 0.68), transparent 56%), radial-gradient(ellipse 50% 50% at 55% 42%, rgba(251, 207, 232, 0.32), transparent 60%), linear-gradient(140deg, #293548 0%, #3b4b63 52%, #1b2434 100%)',
  },
];

let activeObjectUrl = null;

export function revokeActiveWallpaperUrl() {
  if (activeObjectUrl) {
    URL.revokeObjectURL(activeObjectUrl);
    activeObjectUrl = null;
  }
}

export function getBuiltinWallpaper(id) {
  return BUILTIN_WALLPAPERS.find((w) => w.id === id) || BUILTIN_WALLPAPERS[0];
}

/**
 * Validates and saves a user-uploaded wallpaper image into IndexedDB.
 * @param {File} file
 * @returns {Promise<{ ok: boolean, id?: string, error?: string }>}
 */
export async function saveCustomWallpaper(file) {
  if (!file) {
    return { ok: false, error: 'No file selected.' };
  }
  if (!ALLOWED_WALLPAPER_TYPES.has(file.type)) {
    return {
      ok: false,
      error: 'Unsupported image format. Please choose a PNG, JPEG, or WebP image.',
    };
  }
  if (file.size <= 0 || file.size > MAX_WALLPAPER_BYTES) {
    return {
      ok: false,
      error: 'Image size must be under 6 MB.',
    };
  }

  try {
    await putWallpaperRecord({
      id: CUSTOM_WALLPAPER_ID,
      name: file.name || 'Custom Wallpaper',
      mimeType: file.type,
      blob: file,
      size: file.size,
      createdAt: Date.now(),
    });
    return { ok: true, id: CUSTOM_WALLPAPER_ID };
  } catch {
    return {
      ok: false,
      error: 'Could not save custom wallpaper to local IndexedDB storage.',
    };
  }
}

export async function removeCustomWallpaper() {
  revokeActiveWallpaperUrl();
  try {
    await deleteWallpaperRecord(CUSTOM_WALLPAPER_ID);
  } catch {
    // Ignore if missing
  }
}

export async function applyWallpaper(wallpaperEl, dimEl, desktopSettings) {
  if (!wallpaperEl || !dimEl) return;
  dimEl.style.opacity = String(Math.max(0, Math.min(0.7, desktopSettings.overlayDim / 100)));

  if (desktopSettings.wallpaperFit === 'fill') {
    wallpaperEl.style.backgroundSize = '100% 100%';
  } else {
    wallpaperEl.style.backgroundSize = desktopSettings.wallpaperFit;
  }

  if (desktopSettings.wallpaperId === CUSTOM_WALLPAPER_ID) {
    try {
      const record = await getWallpaperRecord(CUSTOM_WALLPAPER_ID);
      if (record && record.blob) {
        revokeActiveWallpaperUrl();
        activeObjectUrl = URL.createObjectURL(record.blob);
        wallpaperEl.style.backgroundImage = `url("${activeObjectUrl}")`;
        return;
      }
    } catch {
      // Fallback to built-in wallpaper below
    }
  }

  revokeActiveWallpaperUrl();
  const builtin = getBuiltinWallpaper(desktopSettings.wallpaperId);
  wallpaperEl.style.backgroundImage = builtin.css;
}
