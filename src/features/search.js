import { validateExternalUrl, validateSearchUrlTemplate } from '../utils/url.js';

export const SEARCH_PROVIDER_CATEGORIES = [
  { id: 'web', label: 'Web Search' },
  { id: 'ai', label: 'AI Search' },
  { id: 'media', label: 'Media & Apps' },
  { id: 'knowledge', label: 'Code & Knowledge' },
  { id: 'custom', label: 'Custom' },
];

export function getEffectiveSearchCategories(searchSettings = {}) {
  const customCats =
    searchSettings && Array.isArray(searchSettings.customEngineCategories)
      ? searchSettings.customEngineCategories
      : [];
  const seen = new Set(SEARCH_PROVIDER_CATEGORIES.map((c) => c.id));
  const merged = [...SEARCH_PROVIDER_CATEGORIES];
  for (const c of customCats) {
    if (!c || !c.id || !c.label || seen.has(c.id)) continue;
    seen.add(c.id);
    merged.push({ id: c.id, label: c.label });
  }
  return merged;
}

export const SEARCH_PROVIDERS = [
  {
    id: 'google',
    name: 'Google',
    category: 'web',
    template: 'https://www.google.com/search?q={query}',
  },
  {
    id: 'bing',
    name: 'Bing',
    category: 'web',
    template: 'https://www.bing.com/search?q={query}',
  },
  {
    id: 'duckduckgo',
    name: 'DuckDuckGo',
    category: 'web',
    template: 'https://duckduckgo.com/?q={query}',
  },
  {
    id: 'brave',
    name: 'Brave Search',
    category: 'web',
    template: 'https://search.brave.com/search?q={query}',
  },
  {
    id: 'startpage',
    name: 'Startpage',
    category: 'web',
    template: 'https://www.startpage.com/sp/search?query={query}',
  },
  {
    id: 'yahoo',
    name: 'Yahoo',
    category: 'web',
    template: 'https://search.yahoo.com/search?p={query}',
  },
  {
    id: 'ecosia',
    name: 'Ecosia',
    category: 'web',
    template: 'https://www.ecosia.org/search?q={query}',
  },
  {
    id: 'qwant',
    name: 'Qwant',
    category: 'web',
    template: 'https://www.qwant.com/?q={query}',
  },
  {
    id: 'yandex',
    name: 'Yandex',
    category: 'web',
    template: 'https://yandex.com/search/?text={query}',
  },
  {
    id: 'kagi',
    name: 'Kagi',
    category: 'web',
    template: 'https://kagi.com/search?q={query}',
  },
  {
    id: 'mojeek',
    name: 'Mojeek',
    category: 'web',
    template: 'https://www.mojeek.com/search?q={query}',
  },
  {
    id: 'swisscows',
    name: 'Swisscows',
    category: 'web',
    template: 'https://swisscows.com/en/web?query={query}',
  },
  {
    id: 'perplexity',
    name: 'Perplexity',
    category: 'ai',
    template: 'https://www.perplexity.ai/search?q={query}',
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    category: 'ai',
    template: 'https://chatgpt.com/?q={query}',
  },
  {
    id: 'youtube',
    name: 'YouTube',
    category: 'media',
    template: 'https://www.youtube.com/results?search_query={query}',
  },
  {
    id: 'maps',
    name: 'Google Maps',
    category: 'media',
    template: 'https://www.google.com/maps/search/{query}',
  },
  {
    id: 'amazon',
    name: 'Amazon',
    category: 'media',
    template: 'https://www.amazon.com/s?k={query}',
  },
  {
    id: 'github',
    name: 'GitHub',
    category: 'knowledge',
    template: 'https://github.com/search?q={query}',
  },
  {
    id: 'wikipedia',
    name: 'Wikipedia',
    category: 'knowledge',
    template: 'https://en.wikipedia.org/w/index.php?search={query}',
  },
  {
    id: 'reddit',
    name: 'Reddit',
    category: 'knowledge',
    template: 'https://www.reddit.com/search/?q={query}',
  },
  {
    id: 'custom',
    name: 'Custom',
    category: 'custom',
    template: '',
  },
];

export function getEffectiveSearchProviders(searchSettings = {}, { includeHidden = false } = {}) {
  const overrides =
    searchSettings && typeof searchSettings.engineOverrides === 'object' && searchSettings.engineOverrides
      ? searchSettings.engineOverrides
      : {};
  const customEngines =
    searchSettings && Array.isArray(searchSettings.customEngines)
      ? searchSettings.customEngines
      : [];
  const hasLegacyCustom = Boolean(
    searchSettings &&
      typeof searchSettings.customUrlTemplate === 'string' &&
      searchSettings.customUrlTemplate.trim(),
  );

  const list = [];
  for (const p of SEARCH_PROVIDERS) {
    if (p.id === 'custom' && !hasLegacyCustom) continue;
    const ov = overrides[p.id];
    const hidden = Boolean(ov && ov.hidden);
    if (hidden && !includeHidden) continue;
    list.push({
      ...p,
      name: (ov && ov.name) || p.name,
      category: (ov && ov.category) || p.category || 'web',
      template:
        (ov && ov.template) ||
        (p.id === 'custom' ? searchSettings.customUrlTemplate.trim() : p.template),
      isCustom: p.id === 'custom',
      isCustomized: Boolean(ov && Object.keys(ov).length > 0),
      isHidden: hidden,
      defaultName: p.name,
      defaultCategory: p.category || 'web',
      defaultTemplate: p.template,
    });
  }

  for (const c of customEngines) {
    if (!c || !c.id || !c.name || !c.template) continue;
    list.push({
      id: c.id,
      name: c.name,
      category: c.category || 'custom',
      template: c.template,
      isCustom: true,
      isCustomized: false,
      isHidden: false,
    });
  }

  return list;
}

export function getSearchProvider(providerId, searchSettings = null) {
  if (searchSettings) {
    const effective = getEffectiveSearchProviders(searchSettings, { includeHidden: true });
    return effective.find((p) => p.id === providerId) || effective[0] || SEARCH_PROVIDERS[0];
  }
  return SEARCH_PROVIDERS.find((p) => p.id === providerId) || SEARCH_PROVIDERS[0];
}

/**
 * Builds a safe, encoded search URL for the selected provider.
 * @param {string} query
 * @param {string} providerId
 * @param {string | object} [customTemplateOrSettings]
 * @returns {{ ok: boolean, url?: string, error?: string }}
 */
export function buildSearchUrl(query, providerId, customTemplateOrSettings = '') {
  const trimmed = typeof query === 'string' ? query.trim() : '';
  if (!trimmed) {
    return { ok: false, error: 'Enter a search query first.' };
  }

  const isSettingsObj =
    Boolean(customTemplateOrSettings) && typeof customTemplateOrSettings === 'object';
  const searchSettings = isSettingsObj ? customTemplateOrSettings : null;
  const legacyTemplate = isSettingsObj
    ? searchSettings.customUrlTemplate || ''
    : typeof customTemplateOrSettings === 'string'
      ? customTemplateOrSettings
      : '';

  const provider = getSearchProvider(providerId, searchSettings);
  const encoded = encodeURIComponent(trimmed);

  if (provider.id === 'custom' && !provider.template) {
    const check = validateSearchUrlTemplate(legacyTemplate);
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

  const template =
    provider.id === 'custom' && !isSettingsObj ? legacyTemplate : provider.template;
  const check = validateSearchUrlTemplate(template);
  if (!check.valid || !check.normalized) {
    return { ok: false, error: check.error || 'Configure a valid search URL template in Settings.' };
  }
  const built = check.normalized.replace('{query}', encoded);
  const verified = validateExternalUrl(built);
  if (!verified.valid || !verified.normalized) {
    return { ok: false, error: 'Resulting search URL is invalid.' };
  }
  return { ok: true, url: verified.normalized };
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
