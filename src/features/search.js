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
