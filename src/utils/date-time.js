/**
 * @param {number} hour
 * @param {string} [name]
 * @returns {string}
 */
export function getGreeting(hour, name = '') {
  let base = 'Good evening';
  if (hour >= 5 && hour < 12) base = 'Good morning';
  else if (hour >= 12 && hour < 17) base = 'Good afternoon';
  else if (hour >= 17 && hour < 21) base = 'Good evening';
  else base = 'Good night';

  const trimmed = typeof name === 'string' ? name.trim() : '';
  return trimmed ? `${base}, ${trimmed}` : base;
}

/**
 * @param {Date} date
 * @param {'12h' | '24h'} timeFormat
 * @param {boolean} [showSeconds]
 * @returns {string}
 */
export function formatTime(date, timeFormat, showSeconds = false) {
  /** @type {Intl.DateTimeFormatOptions} */
  const options = {
    hour: timeFormat === '12h' ? 'numeric' : '2-digit',
    minute: '2-digit',
    hour12: timeFormat === '12h',
  };
  if (showSeconds) options.second = '2-digit';
  return new Intl.DateTimeFormat(undefined, options).format(date);
}

/**
 * Splits formatted time into main digits and optional AM/PM period
 * for refined typographic hierarchy on the hero clock.
 * @param {Date} date
 * @param {'12h' | '24h'} timeFormat
 * @param {boolean} [showSeconds]
 * @returns {{ time: string, period: string }}
 */
export function formatTimeParts(date, timeFormat, showSeconds = false) {
  /** @type {Intl.DateTimeFormatOptions} */
  const options = {
    hour: timeFormat === '12h' ? 'numeric' : '2-digit',
    minute: '2-digit',
    hour12: timeFormat === '12h',
  };
  if (showSeconds) options.second = '2-digit';

  const parts = new Intl.DateTimeFormat(undefined, options).formatToParts(date);
  let period = '';
  const timeChunks = [];
  for (const part of parts) {
    if (part.type === 'dayPeriod') {
      period = part.value.trim().toUpperCase();
    } else {
      timeChunks.push(part.value);
    }
  }
  return {
    time: timeChunks.join('').trim(),
    period,
  };
}

/**
 * @param {Date} date
 * @param {'full' | 'medium' | 'short'} format
 * @returns {string}
 */
export function formatDate(date, format = 'full') {
  if (format === 'short') {
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(date);
  }
  if (format === 'medium') {
    return new Intl.DateTimeFormat(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    }).format(date);
  }
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(date);
}
