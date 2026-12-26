import { validateExternalUrl, validateSearchUrlTemplate } from '../utils/url.js';

export const SEARCH_PROVIDERS = [
  {
    id: 'google',
    name: 'Google',
    template: 'https://www.google.com/search?q={query}',
  },
  {
    id: 'bing',
    name: 'Bing',
    template: 'https://www.bing.com/search?q={query}',
  },
  {
    id: 'duckduckgo',
    name: 'DuckDuckGo',
    template: 'https://duckduckgo.com/?q={query}',
  },
  {
    id: 'brave',
    name: 'Brave Search',
    template: 'https://search.brave.com/search?q={query}',
  },
  {
    id: 'startpage',
    name: 'Startpage',
    template: 'https://www.startpage.com/sp/search?query={query}',
  },
  {
    id: 'yahoo',
    name: 'Yahoo',
    template: 'https://search.yahoo.com/search?p={query}',
  },
  {
    id: 'ecosia',
    name: 'Ecosia',
    template: 'https://www.ecosia.org/search?q={query}',
  },
  {
    id: 'qwant',
    name: 'Qwant',
    template: 'https://www.qwant.com/?q={query}',
  },
  {
    id: 'yandex',
    name: 'Yandex',
    template: 'https://yandex.com/search/?text={query}',
  },
  {
    id: 'kagi',
    name: 'Kagi',
    template: 'https://kagi.com/search?q={query}',
  },
  {
    id: 'mojeek',
    name: 'Mojeek',
    template: 'https://www.mojeek.com/search?q={query}',
  },
  {
    id: 'swisscows',
    name: 'Swisscows',
    template: 'https://swisscows.com/en/web?query={query}',
  },
  {
    id: 'perplexity',
    name: 'Perplexity',
    template: 'https://www.perplexity.ai/search?q={query}',
  },
  {
    id: 'youtube',
    name: 'YouTube',
    template: 'https://www.youtube.com/results?search_query={query}',
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    template: 'https://chatgpt.com/?q={query}',
  },
  {
    id: 'github',
    name: 'GitHub',
    template: 'https://github.com/search?q={query}',
  },
  {
    id: 'wikipedia',
    name: 'Wikipedia',
    template: 'https://en.wikipedia.org/w/index.php?search={query}',
  },
  {
    id: 'reddit',
    name: 'Reddit',
    template: 'https://www.reddit.com/search/?q={query}',
  },
  {
    id: 'amazon',
    name: 'Amazon',
    template: 'https://www.amazon.com/s?k={query}',
  },
  {
    id: 'maps',
    name: 'Google Maps',
    template: 'https://www.google.com/maps/search/{query}',
  },
  {
    id: 'custom',
    name: 'Custom',
    template: '',
  },
];

export function getSearchProvider(providerId) {
  return SEARCH_PROVIDERS.find((p) => p.id === providerId) || SEARCH_PROVIDERS[0];
}

/**
 * Builds a safe, encoded search URL for the selected provider.
 * @param {string} query
 * @param {string} providerId
 * @param {string} [customTemplate]
 * @returns {{ ok: boolean, url?: string, error?: string }}
 */
export function buildSearchUrl(query, providerId, customTemplate = '') {
  const trimmed = typeof query === 'string' ? query.trim() : '';
  if (!trimmed) {
    return { ok: false, error: 'Enter a search query first.' };
  }

  const provider = getSearchProvider(providerId);
  const encoded = encodeURIComponent(trimmed);

  if (provider.id === 'custom') {
    const check = validateSearchUrlTemplate(customTemplate);
    if (!check.valid || !check.normalized) {
      return { ok: false, error: check.error || 'Configure a valid custom search URL in Settings.' };
    }
    const built = check.normalized.replace('{query}', encoded);
    const verified = validateExternalUrl(built);
    if (!verified.valid || !verified.normalized) {
      return { ok: false, error: 'Resulting search URL is invalid.' };
    }
    return { ok: true, url: verified.normalized };
  }

  const built = provider.template.replace('{query}', encoded);
  return { ok: true, url: built };
}

/**
 * Returns local saved shortcut suggestions matching a search query.
 * Works instantaneously offline with zero network calls.
 * @param {string} query
 * @param {Array<{ id: string, title: string, url: string }>} shortcuts
 * @param {number} [limit]
 */
export function getShortcutSuggestions(query, shortcuts, limit = 4) {
  const q = typeof query === 'string' ? query.trim().toLowerCase() : '';
  if (!q || !Array.isArray(shortcuts)) return [];

  const scored = [];
  for (const sc of shortcuts) {
    if (!sc || typeof sc.title !== 'string' || typeof sc.url !== 'string') continue;
    const title = sc.title.toLowerCase();
    const url = sc.url.toLowerCase();
    let score = 0;
    if (title === q) score = 100;
    else if (title.startsWith(q)) score = 70;
    else if (title.includes(q)) score = 40;
    else if (url.includes(q)) score = 20;
    if (score > 0) scored.push({ sc, score });
  }

  scored.sort((a, b) => b.score - a.score || a.sc.title.localeCompare(b.sc.title));
  return scored.slice(0, limit).map((item) => item.sc);
}

/**
 * Fetches live autocomplete suggestions from Google Suggest endpoint.
 * Gracefully returns [] if offline, blocked, or aborted.
 * @param {string} query
 * @param {string} [providerId]
 * @param {AbortSignal} [signal]
 * @returns {Promise<string[]>}
 */
export async function fetchSearchSuggestions(query, providerId = 'google', signal) {
  const trimmed = typeof query === 'string' ? query.trim() : '';
  if (!trimmed || typeof fetch !== 'function') return [];

  const endpoint = new URL('https://suggestqueries.google.com/complete/search');
  endpoint.searchParams.set('client', 'firefox');
  endpoint.searchParams.set('q', trimmed);
  if (providerId === 'youtube') {
    endpoint.searchParams.set('ds', 'yt');
  }

  try {
    const response = await fetch(endpoint.toString(), { signal });
    if (!response.ok) return [];
    const data = await response.json();
    if (!Array.isArray(data) || !Array.isArray(data[1])) return [];
    return data[1]
      .filter((item) => typeof item === 'string' && item.trim().length > 0)
      .slice(0, 6);
  } catch {
    return [];
  }
}
