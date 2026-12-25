const ALLOWED_PROTOCOLS = new Set(['http:', 'https:']);

/**
 * Validates and normalizes an external website URL.
 * Only http: and https: schemes are permitted.
 * @param {string} raw
 * @returns {{ valid: boolean, normalized?: string, error?: string }}
 */
export function validateExternalUrl(raw) {
  if (typeof raw !== 'string') {
    return { valid: false, error: 'URL must be text.' };
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: false, error: 'URL is required.' };
  }

  // Explicitly block dangerous schemes before attempting https:// prefix
  const schemeMatch = /^([a-zA-Z][a-zA-Z0-9+.-]*):/.exec(trimmed);
  if (schemeMatch && schemeMatch[1]) {
    const scheme = `${schemeMatch[1].toLowerCase()}:`;
    if (!ALLOWED_PROTOCOLS.has(scheme)) {
      return {
        valid: false,
        error: `Unsupported URL scheme "${scheme}". Only http:// and https:// are allowed.`,
      };
    }
  }

  const candidate = schemeMatch ? trimmed : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (!ALLOWED_PROTOCOLS.has(parsed.protocol)) {
      return {
        valid: false,
        error: 'Only http:// and https:// URLs are allowed.',
      };
    }
    if (!parsed.hostname || (!parsed.hostname.includes('.') && parsed.hostname !== 'localhost')) {
      return {
        valid: false,
        error: 'Please enter a valid domain name (e.g. https://example.com).',
      };
    }
    return { valid: true, normalized: parsed.toString() };
  } catch {
    return { valid: false, error: 'Please enter a valid URL.' };
  }
}

/**
 * @param {string} url
 * @returns {string}
 */
export function extractDomainLabel(url) {
  try {
    const parsed = new URL(url);
    return parsed.hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

/**
 * Validates a custom search engine URL template containing {query}.
 * @param {string} template
 * @returns {{ valid: boolean, normalized?: string, error?: string }}
 */
export function validateSearchUrlTemplate(template) {
  if (typeof template !== 'string') {
    return { valid: false, error: 'Custom search URL template must be text.' };
  }
  const trimmed = template.trim();
  if (!trimmed) {
    return { valid: false, error: 'Custom search URL template is required.' };
  }
  if (!trimmed.includes('{query}')) {
    return {
      valid: false,
      error: 'Template must include {query} placeholder (e.g. https://example.com/search?q={query}).',
    };
  }
  const sampleUrl = trimmed.replace('{query}', 'test');
  const checked = validateExternalUrl(sampleUrl);
  if (!checked.valid) {
    return { valid: false, error: checked.error || 'Invalid URL template.' };
  }
  return { valid: true, normalized: trimmed };
}
