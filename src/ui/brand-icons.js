import { getLogoRecord, putLogoRecord } from '../services/indexeddb.js';
import { icon } from './icons.js';

const webpObjectUrlCache = new Map();

/**
 * Real official app icons downloaded and converted to 128x128 WebP in ./icons/apps/
 * Uses specificity scoring (host+path > exact host > subdomain) so Google product
 * icons never collide with the generic Google logo.
 */
const APP_ICON_MAP = [
  // Google Suite (specific path & subdomain rules)
  { match: ['docs.google.com/spreadsheets'], slug: 'google-sheets', bg: '#ffffff' },
  { match: ['docs.google.com/presentation'], slug: 'google-slides', bg: '#ffffff' },
  { match: ['docs.google.com/forms'], slug: 'google-forms', bg: '#ffffff' },
  { match: ['docs.google.com'], slug: 'google-docs', bg: '#ffffff' },
  { match: ['google.com/flights'], slug: 'google-flights', bg: '#ffffff' },
  { match: ['google.com/travel'], slug: 'google-travel', bg: '#ffffff' },
  { match: ['google.com/finance'], slug: 'google-finance', bg: '#ffffff' },
  { match: ['music.youtube.com'], slug: 'youtube-music', bg: '#ffffff' },
  { match: ['youtube.com', 'youtu.be'], slug: 'youtube', bg: '#ffffff' },
  { match: ['mail.google.com'], slug: 'gmail', bg: '#ffffff' },
  { match: ['gemini.google.com'], slug: 'gemini', bg: '#ffffff' },
  { match: ['drive.google.com'], slug: 'google-drive', bg: '#ffffff' },
  { match: ['maps.google.com'], slug: 'google-maps', bg: '#ffffff' },
  { match: ['photos.google.com'], slug: 'google-photos', bg: '#ffffff' },
  { match: ['calendar.google.com'], slug: 'google-calendar', bg: '#ffffff' },
  { match: ['meet.google.com'], slug: 'google-meet', bg: '#ffffff' },
  { match: ['translate.google.com'], slug: 'google-translate', bg: '#ffffff' },
  { match: ['keep.google.com'], slug: 'google-keep', bg: '#ffffff' },
  { match: ['contacts.google.com'], slug: 'google-contacts', bg: '#ffffff' },
  { match: ['news.google.com'], slug: 'google-news', bg: '#ffffff' },
  { match: ['play.google.com'], slug: 'google-play', bg: '#ffffff' },
  { match: ['classroom.google.com'], slug: 'google-classroom', bg: '#ffffff' },
  { match: ['earth.google.com'], slug: 'google-earth', bg: '#0f172a' },
  { match: ['notebooklm.google.com'], slug: 'notebooklm', bg: '#ffffff' },
  { match: ['aistudio.google.com'], slug: 'ai-studio', bg: '#ffffff' },
  { match: ['scholar.google.com'], slug: 'google-scholar', bg: '#ffffff' },
  { match: ['chat.google.com'], slug: 'google-chat', bg: '#ffffff' },
  { match: ['sites.google.com'], slug: 'google-sites', bg: '#ffffff' },
  { match: ['messages.google.com'], slug: 'google-messages', bg: '#ffffff' },
  { match: ['books.google.com'], slug: 'google-books', bg: '#ffffff' },
  { match: ['one.google.com'], slug: 'google-one', bg: '#ffffff' },
  { match: ['passwords.google.com'], slug: 'google-passwords', bg: '#ffffff' },
  { match: ['myaccount.google.com'], slug: 'google-account', bg: '#ffffff' },
  { match: ['fonts.google.com'], slug: 'google-fonts', bg: '#ffffff' },
  { match: ['blogger.com'], slug: 'blogger', bg: '#ffffff' },
  { match: ['colab.research.google.com'], slug: 'google-colab', bg: '#ffffff' },
  { match: ['console.firebase.google.com'], slug: 'firebase', bg: '#ffffff' },
  { match: ['analytics.google.com'], slug: 'google-analytics', bg: '#ffffff' },
  { match: ['console.cloud.google.com'], slug: 'google-cloud', bg: '#ffffff' },
  { match: ['google.com'], slug: 'google', bg: '#ffffff' },

  // Everyday Popular Apps
  { match: ['chatgpt.com', 'openai.com'], slug: 'chatgpt', bg: '#ffffff' },
  // AI Apps & Assistants
  { match: ['claude.ai'], slug: 'claude', bg: '#ffffff' },
  { match: ['deepseek.com'], slug: 'deepseek', bg: '#ffffff' },
  { match: ['grok.com'], slug: 'grok', bg: '#ffffff' },
  { match: ['copilot.microsoft.com'], slug: 'copilot', bg: '#ffffff' },
  { match: ['meta.ai'], slug: 'meta-ai', bg: '#ffffff' },
  { match: ['qwen.ai'], slug: 'qwen', bg: '#ffffff' },
  { match: ['mistral.ai'], slug: 'mistral', bg: '#ffffff' },
  { match: ['poe.com'], slug: 'poe', bg: '#ffffff' },
  { match: ['kimi.moonshot.cn', 'moonshot.cn'], slug: 'kimi', bg: '#ffffff' },
  { match: ['character.ai'], slug: 'character-ai', bg: '#ffffff' },
  { match: ['perplexity.ai'], slug: 'perplexity', bg: '#ffffff' },
  { match: ['you.com'], slug: 'you-ai', bg: '#ffffff' },
  { match: ['consensus.app'], slug: 'consensus', bg: '#ffffff' },
  { match: ['cursor.com'], slug: 'cursor', bg: '#ffffff' },
  { match: ['v0.dev'], slug: 'v0', bg: '#ffffff' },
  { match: ['lovable.dev'], slug: 'lovable', bg: '#ffffff' },
  { match: ['bolt.new'], slug: 'bolt-new', bg: '#ffffff' },
  { match: ['replit.com'], slug: 'replit', bg: '#ffffff' },
  { match: ['huggingface.co'], slug: 'huggingface', bg: '#ffffff' },
  { match: ['midjourney.com'], slug: 'midjourney', bg: '#ffffff' },
  { match: ['leonardo.ai'], slug: 'leonardo-ai', bg: '#ffffff' },
  { match: ['ideogram.ai'], slug: 'ideogram', bg: '#ffffff' },
  { match: ['firefly.adobe.com'], slug: 'adobe-firefly', bg: '#ffffff' },
  { match: ['playground.com'], slug: 'playground-ai', bg: '#ffffff' },
  { match: ['sora.com'], slug: 'sora', bg: '#ffffff' },
  { match: ['runwayml.com'], slug: 'runway', bg: '#ffffff' },
  { match: ['klingai.com'], slug: 'kling-ai', bg: '#ffffff' },
  { match: ['pika.art'], slug: 'pika', bg: '#ffffff' },
  { match: ['elevenlabs.io'], slug: 'elevenlabs', bg: '#ffffff' },
  { match: ['suno.com'], slug: 'suno', bg: '#ffffff' },
  { match: ['udio.com'], slug: 'udio', bg: '#ffffff' },
  { match: ['gamma.app'], slug: 'gamma', bg: '#ffffff' },
  { match: ['grammarly.com'], slug: 'grammarly', bg: '#ffffff' },
  { match: ['quillbot.com'], slug: 'quillbot', bg: '#ffffff' },
  { match: ['otter.ai'], slug: 'otter-ai', bg: '#ffffff' },
  { match: ['whatsapp.com'], slug: 'whatsapp', bg: '#ffffff' },
  { match: ['telegram.org'], slug: 'telegram', bg: '#ffffff' },
  { match: ['facebook.com'], slug: 'facebook', bg: '#ffffff' },
  { match: ['instagram.com'], slug: 'instagram', bg: '#ffffff' },
  { match: ['x.com', 'twitter.com'], slug: 'x', bg: '#09090b' },
  { match: ['wikipedia.org'], slug: 'wikipedia', bg: '#ffffff' },
  { match: ['canva.com'], slug: 'canva', bg: '#ffffff' },
  { match: ['figma.com'], slug: 'figma', bg: '#1e1e1e' },
  { match: ['notion.so'], slug: 'notion', bg: '#ffffff' },
  { match: ['reddit.com'], slug: 'reddit', bg: '#ffffff' },
  { match: ['spotify.com'], slug: 'spotify', bg: '#121212' },
  { match: ['discord.com'], slug: 'discord', bg: '#5865f2' },
  { match: ['github.com'], slug: 'github', bg: '#ffffff' },
  { match: ['amazon.com'], slug: 'amazon', bg: '#ffffff' },

  // Search Engines
  { match: ['bing.com'], slug: 'bing', bg: '#ffffff' },
  { match: ['duckduckgo.com'], slug: 'duckduckgo', bg: '#ffffff' },
  { match: ['search.brave.com', 'brave.com'], slug: 'brave', bg: '#ffffff' },
  { match: ['startpage.com'], slug: 'startpage', bg: '#ffffff' },
  { match: ['yahoo.com'], slug: 'yahoo', bg: '#ffffff' },
  { match: ['ecosia.org'], slug: 'ecosia', bg: '#ffffff' },
  { match: ['qwant.com'], slug: 'qwant', bg: '#ffffff' },
  { match: ['yandex.com', 'yandex.ru'], slug: 'yandex', bg: '#ffffff' },
  { match: ['kagi.com'], slug: 'kagi', bg: '#ffffff' },
  { match: ['mojeek.com'], slug: 'mojeek', bg: '#ffffff' },
  { match: ['swisscows.com'], slug: 'swisscows', bg: '#ffffff' },
];

function getHostname(url) {
  try {
    return new URL(url).hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return '';
  }
}

/**
 * Finds the best matching bundled WebP app icon using specificity scoring.
 * @param {string} url
 * @returns {{ match: string[], slug: string, bg: string, src: string } | null}
 */
export function findBrandMark(url) {
  const host = getHostname(url);
  if (!host) return null;
  let hostAndPath = host;
  try {
    const parsed = new URL(url);
    hostAndPath = `${host}${parsed.pathname}`.toLowerCase();
  } catch {
    hostAndPath = host;
  }

  let best = null;
  let bestScore = -1;

  for (const entry of APP_ICON_MAP) {
    for (const rawPattern of entry.match) {
      const m = rawPattern.toLowerCase();
      let score = -1;
      if (m.includes('/')) {
        if (hostAndPath.startsWith(m)) {
          score = 2000 + m.length;
        }
      } else if (host === m) {
        score = 1000 + m.length;
      } else if (host.endsWith(`.${m}`)) {
        score = m.length;
      }
      if (score > bestScore) {
        bestScore = score;
        best = entry;
      }
    }
  }

  if (!best) return null;
  return {
    ...best,
    src: `./icons/apps/${best.slug}.webp`,
  };
}

/**
 * Builds Chrome/Brave MV3 local favicon URL (_favicon/ API).
 */
export function getExtensionFaviconUrl(pageUrl, size = 64) {
  if (
    typeof chrome === 'undefined' ||
    !chrome.runtime ||
    typeof chrome.runtime.getURL !== 'function'
  ) {
    return null;
  }
  try {
    const u = new URL(chrome.runtime.getURL('/_favicon/'));
    u.searchParams.set('pageUrl', pageUrl);
    u.searchParams.set('size', String(size));
    return u.toString();
  } catch {
    return null;
  }
}

function convertImageToWebpBlob(img, size = 64) {
  return new Promise((resolve) => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(null);
        return;
      }
      ctx.drawImage(img, 0, 0, size, size);
      canvas.toBlob((blob) => resolve(blob), 'image/webp', 0.92);
    } catch {
      resolve(null);
    }
  });
}

/**
 * Returns the real WebP brand icon element for a search provider ID or provider object.
 */
export function createSearchEngineIcon(providerOrId, size = 18) {
  const providerId =
    providerOrId && typeof providerOrId === 'object' ? providerOrId.id : providerOrId;
  const providerTemplate =
    providerOrId && typeof providerOrId === 'object' ? providerOrId.template || '' : '';

  const providerSlugs = {
    google: 'google',
    bing: 'bing',
    duckduckgo: 'duckduckgo',
    brave: 'brave',
    startpage: 'startpage',
    yahoo: 'yahoo',
    ecosia: 'ecosia',
    qwant: 'qwant',
    yandex: 'yandex',
    kagi: 'kagi',
    mojeek: 'mojeek',
    swisscows: 'swisscows',
    perplexity: 'perplexity',
    youtube: 'youtube',
    chatgpt: 'chatgpt',
    github: 'github',
    wikipedia: 'wikipedia',
    reddit: 'reddit',
    amazon: 'amazon',
    maps: 'google-maps',
  };
  const wrap = document.createElement('span');
  wrap.className = 'gd-engine-icon';
  const slug = providerSlugs[providerId];
  if (slug) {
    const img = document.createElement('img');
    img.src = `./icons/apps/${slug}.webp`;
    img.alt = '';
    img.width = size;
    img.height = size;
    img.style.borderRadius = '4px';
    img.style.objectFit = 'contain';
    img.draggable = false;
    wrap.appendChild(img);
    return wrap;
  }

  // Custom engine: show its website's real tab favicon via MV3 _favicon/ API
  if (providerTemplate) {
    try {
      const origin = new URL(providerTemplate.replace('{query}', 'test')).origin;
      const favUrl = getExtensionFaviconUrl(origin, 64);
      if (favUrl) {
        const img = document.createElement('img');
        img.src = favUrl;
        img.alt = '';
        img.width = size;
        img.height = size;
        img.style.borderRadius = '4px';
        img.style.objectFit = 'contain';
        img.draggable = false;
        img.addEventListener(
          'error',
          () => {
            img.remove();
            wrap.appendChild(icon('globe', size, 2));
          },
          { once: true },
        );
        wrap.appendChild(img);
        return wrap;
      }
    } catch {
      // Fall back to globe icon below
    }
  }

  wrap.appendChild(icon('globe', size, 2));
  return wrap;
}

/**
 * Creates a polished icon element for a website shortcut:
 * 1) Real downloaded WebP official icon (./icons/apps/<slug>.webp)
 * 2) IndexedDB cached WebP favicon (for custom user-added sites)
 * 3) MV3 _favicon/ API (auto-converted to WebP & cached)
 * 4) Monogram fallback
 */
export function createShortcutIconElement(shortcut, containerClass, _size = 28) {
  const wrap = document.createElement('span');
  wrap.className = containerClass;

  const mark = findBrandMark(shortcut.url);
  const preferTabFavicon = shortcut.iconKind === 'favicon';

  if (mark && !preferTabFavicon) {
    wrap.style.background = mark.bg;
    const img = document.createElement('img');
    img.src = mark.src;
    img.alt = '';
    img.className = 'gd-brand-favicon gd-brand-favicon--official';
    img.draggable = false;
    img.addEventListener('error', () => {
      img.remove();
      wrap.textContent = (shortcut.title || '?').charAt(0).toUpperCase();
    }, { once: true });
    wrap.appendChild(img);
    return wrap;
  }

  const host = getHostname(shortcut.url);
  wrap.style.background = '#ffffff';
  wrap.style.color = '#1e293b';

  const applyFallback = (img) => {
    img.remove();
    if (mark) {
      wrap.style.background = mark.bg;
      const fallbackImg = document.createElement('img');
      fallbackImg.src = mark.src;
      fallbackImg.alt = '';
      fallbackImg.className = 'gd-brand-favicon gd-brand-favicon--official';
      fallbackImg.draggable = false;
      fallbackImg.addEventListener('error', () => {
        fallbackImg.remove();
        wrap.textContent = (shortcut.title || '?').charAt(0).toUpperCase();
      }, { once: true });
      wrap.appendChild(fallbackImg);
      return;
    }
    wrap.textContent = (shortcut.title || '?').charAt(0).toUpperCase();
  };

  if (host && webpObjectUrlCache.has(host)) {
    const img = document.createElement('img');
    img.src = webpObjectUrlCache.get(host);
    img.alt = '';
    img.className = 'gd-brand-favicon';
    img.draggable = false;
    img.addEventListener('error', () => applyFallback(img), { once: true });
    wrap.appendChild(img);
    return wrap;
  }

  const faviconUrl = getExtensionFaviconUrl(shortcut.url, 64);
  if (faviconUrl) {
    const img = document.createElement('img');
    img.alt = '';
    img.className = 'gd-brand-favicon';
    img.draggable = false;

    const loadFromFaviconApi = () => {
      img.addEventListener('load', async () => {
        if (!host) return;
        const webpBlob = await convertImageToWebpBlob(img, 64);
        if (webpBlob && webpBlob.type === 'image/webp') {
          try {
            await putLogoRecord({
              host,
              mimeType: 'image/webp',
              blob: webpBlob,
              updatedAt: Date.now(),
            });
            const objUrl = URL.createObjectURL(webpBlob);
            webpObjectUrlCache.set(host, objUrl);
          } catch {
            // Safe fallback
          }
        }
      }, { once: true });
      img.addEventListener('error', () => applyFallback(img), { once: true });
      img.src = faviconUrl;
    };

    if (host && typeof indexedDB !== 'undefined') {
      getLogoRecord(host)
        .then((record) => {
          if (record && record.blob) {
            const objUrl = URL.createObjectURL(record.blob);
            webpObjectUrlCache.set(host, objUrl);
            img.src = objUrl;
          } else {
            loadFromFaviconApi();
          }
        })
        .catch(() => loadFromFaviconApi());
    } else {
      loadFromFaviconApi();
    }

    wrap.appendChild(img);
    return wrap;
  }

  if (mark) {
    wrap.style.background = mark.bg;
    const img = document.createElement('img');
    img.src = mark.src;
    img.alt = '';
    img.className = 'gd-brand-favicon gd-brand-favicon--official';
    img.draggable = false;
    wrap.appendChild(img);
    return wrap;
  }

  wrap.textContent = (shortcut.title || '?').charAt(0).toUpperCase();
  return wrap;
}
