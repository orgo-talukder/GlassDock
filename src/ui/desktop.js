import { clearElement, el } from '../utils/dom.js';
import { formatDate, formatTime, getGreeting } from '../utils/date-time.js';
import { extractDomainLabel } from '../utils/url.js';
import {
  buildSearchUrl,
  fetchSearchSuggestions,
  getSearchProvider,
  getShortcutSuggestions,
  SEARCH_PROVIDERS,
} from '../features/search.js';
import { openValidatedUrl } from '../services/chrome-api.js';
import { renderWidgetsGrid } from './widgets.js';
import { createSearchEngineIcon, createShortcutIconElement } from './brand-icons.js';
import { icon } from './icons.js';

export function renderDesktop({
  settings,
  workspace,
  now,
  onOpenWindow,
  onNotesChange,
  onSearchProviderChange,
  onOpenSearchSettings,
}) {
  const dockPos = settings.dock.position;
  const main = el('main', {
    className: [
      'gd-desktop',
      dockPos === 'left' ? 'gd-desktop--dock-left' : '',
      dockPos === 'right' ? 'gd-desktop--dock-right' : '',
    ]
      .filter(Boolean)
      .join(' '),
  });

  // Hero clock & greeting (clean, focused — no top-left chrome clutter)
  const hero = el('section', { className: 'gd-hero', 'aria-label': 'Current time and greeting' });
  hero.appendChild(
    el(
      'div',
      { className: 'gd-hero__time', dataset: { clock: 'hero' } },
      formatTime(now, settings.general.timeFormat, settings.general.showSeconds),
    ),
  );
  const metaRow = el('div', { className: 'gd-hero__meta' });
  metaRow.appendChild(
    el(
      'span',
      { dataset: { date: 'hero' } },
      formatDate(now, settings.general.dateFormat),
    ),
  );
  if (settings.general.greetingEnabled) {
    metaRow.appendChild(el('span', { className: 'gd-hero__sep', 'aria-hidden': 'true' }, '•'));
    metaRow.appendChild(
      el(
        'h1',
        { dataset: { greeting: 'hero' }, style: { fontSize: 'inherit', fontWeight: 'inherit' } },
        getGreeting(now.getHours(), settings.general.greetingName),
      ),
    );
  }
  hero.appendChild(metaRow);
  main.appendChild(hero);

  // Search Bar with clickable Search Engine switcher dropdown
  const provider = getSearchProvider(settings.search.providerId);
  const searchWrap = el('div', { className: 'gd-search-wrap' });
  const searchInput = el('input', {
    type: 'search',
    className: 'gd-search__input',
    placeholder: `Search with ${provider.name}...`,
    'aria-label': `Search query using ${provider.name}`,
    autocomplete: 'off',
  });
  const searchError = el('p', {
    className: 'gd-search-error',
    role: 'alert',
    style: { display: 'none' },
  });

  let dropdownOpen = false;
  const engineTrigger = el(
    'button',
    {
      type: 'button',
      className: 'gd-engine-trigger',
      'aria-label': `Search engine: ${provider.name}. Click to change.`,
      'aria-haspopup': 'listbox',
      'aria-expanded': 'false',
      title: `Switch search engine (${provider.name})`,
    },
    createSearchEngineIcon(provider.id, 18),
    el('span', { className: 'gd-engine-trigger__chev' }, icon('chevronDown', 12, 2.2)),
  );

  const dropdown = el('div', {
    className: 'gd-engine-menu gd-glass',
    role: 'listbox',
    'aria-label': 'Select search engine',
    style: { display: 'none' },
  });

  const closeDropdown = () => {
    dropdownOpen = false;
    dropdown.style.display = 'none';
    engineTrigger.setAttribute('aria-expanded', 'false');
    document.removeEventListener('pointerdown', handleOutside);
    document.removeEventListener('keydown', handleEscape);
  };

  const handleOutside = (e) => {
    if (!searchWrap.contains(e.target)) {
      closeDropdown();
    }
  };

  const handleEscape = (e) => {
    if (e.key === 'Escape') {
      closeDropdown();
      engineTrigger.focus();
    }
  };

  engineTrigger.addEventListener('click', (e) => {
    e.stopPropagation();
    if (dropdownOpen) {
      closeDropdown();
      return;
    }
    dropdownOpen = true;
    dropdown.style.display = 'flex';
    engineTrigger.setAttribute('aria-expanded', 'true');
    document.addEventListener('pointerdown', handleOutside);
    document.addEventListener('keydown', handleEscape);
  });

  const hasCustomEngine = Boolean(
    settings.search.customUrlTemplate && settings.search.customUrlTemplate.trim(),
  );

  for (const p of SEARCH_PROVIDERS) {
    if (p.id === 'custom' && !hasCustomEngine) continue;
    const isActive = p.id === provider.id;
    dropdown.appendChild(
      el(
        'button',
        {
          type: 'button',
          role: 'option',
          className: `gd-engine-option ${isActive ? 'gd-engine-option--active' : ''}`,
          'aria-selected': String(isActive),
          onClick: () => {
            closeDropdown();
            if (p.id !== provider.id && onSearchProviderChange) {
              onSearchProviderChange(p.id);
            }
          },
        },
        createSearchEngineIcon(p.id, 16),
        el('span', { className: 'gd-engine-option__name' }, p.name),
        isActive ? el('span', { className: 'gd-engine-option__check' }, icon('check', 14, 2.4)) : null,
      ),
    );
  }

  dropdown.appendChild(el('div', { className: 'gd-engine-divider', role: 'separator' }));
  dropdown.appendChild(
    el(
      'button',
      {
        type: 'button',
        className: 'gd-engine-option gd-engine-option--add',
        onClick: () => {
          closeDropdown();
          if (onOpenSearchSettings) {
            onOpenSearchSettings();
          } else {
            onOpenWindow('settings');
          }
        },
      },
      el('span', { className: 'gd-engine-icon' }, icon('plus', 15, 2.2)),
      el('span', { className: 'gd-engine-option__name' }, 'Add Search Engine'),
    ),
  );

  const searchForm = el(
    'form',
    {
      className: 'gd-search gd-glass',
      role: 'search',
      onSubmit: (e) => {
        e.preventDefault();
        if (activeSuggestIdx >= 0 && suggestItems[activeSuggestIdx]) {
          suggestItems[activeSuggestIdx].activate();
          return;
        }
        submitSearchQuery(searchInput.value);
      },
    },
    engineTrigger,
    searchInput,
    el(
      'button',
      {
        type: 'submit',
        className: 'gd-search__submit',
        'aria-label': `Search with ${provider.name}`,
        title: `Search with ${provider.name}`,
      },
      icon('arrowRight', 16, 2.2),
    ),
  );

  // Live + local shortcut search suggestions dropdown
  const suggestionsBox = el('div', {
    className: 'gd-suggestions gd-glass',
    role: 'listbox',
    'aria-label': 'Search suggestions',
    style: { display: 'none' },
  });

  let suggestItems = [];
  let activeSuggestIdx = -1;
  let suggestTimer = null;
  let suggestAbort = null;

  const submitSearchQuery = (rawQuery) => {
    const result = buildSearchUrl(
      rawQuery,
      settings.search.providerId,
      settings.search.customUrlTemplate,
    );
    if (!result.ok || !result.url) {
      searchError.textContent = result.error || 'Enter a search query first.';
      searchError.style.display = 'block';
      return;
    }
    searchError.style.display = 'none';
    closeSuggestions();
    const opened = openValidatedUrl(result.url, settings.search.openInNewTab);
    if (opened) {
      searchInput.value = '';
    }
  };

  const closeSuggestions = () => {
    suggestItems = [];
    activeSuggestIdx = -1;
    suggestionsBox.style.display = 'none';
    clearElement(suggestionsBox);
    document.removeEventListener('pointerdown', handleSuggestOutside);
  };

  const handleSuggestOutside = (e) => {
    if (!searchWrap.contains(e.target)) {
      closeSuggestions();
    }
  };

  const updateSuggestHighlight = () => {
    const buttons = suggestionsBox.querySelectorAll('.gd-suggestion-item');
    buttons.forEach((btn, idx) => {
      const active = idx === activeSuggestIdx;
      btn.classList.toggle('gd-suggestion-item--active', active);
      btn.setAttribute('aria-selected', String(active));
    });
  };

  const renderSuggestions = (query, shortcutMatches, webSuggestions) => {
    clearElement(suggestionsBox);
    suggestItems = [];
    activeSuggestIdx = -1;

    const trimmed = query.trim();
    if (!trimmed) {
      closeSuggestions();
      return;
    }

    const addItem = (rowEl, activate) => {
      const idx = suggestItems.length;
      rowEl.setAttribute('role', 'option');
      rowEl.setAttribute('aria-selected', 'false');
      rowEl.addEventListener('pointerenter', () => {
        activeSuggestIdx = idx;
        updateSuggestHighlight();
      });
      rowEl.addEventListener('click', (e) => {
        e.preventDefault();
        activate();
      });
      suggestItems.push({ activate });
      suggestionsBox.appendChild(rowEl);
    };

    // Instant matching saved apps / shortcuts
    for (const sc of shortcutMatches) {
      const row = el(
        'button',
        { type: 'button', className: 'gd-suggestion-item' },
        createShortcutIconElement(sc, 'gd-suggestion-item__app-icon', 18),
        el(
          'span',
          { className: 'gd-suggestion-item__content' },
          el('span', { className: 'gd-suggestion-item__title' }, sc.title),
          el('span', { className: 'gd-suggestion-item__meta' }, extractDomainLabel(sc.url)),
        ),
        el('span', { className: 'gd-suggestion-item__badge' }, 'App'),
      );
      addItem(row, () => {
        closeSuggestions();
        openValidatedUrl(sc.url, settings.search.openInNewTab);
        searchInput.value = '';
      });
    }

    if (shortcutMatches.length > 0 && webSuggestions.length > 0) {
      suggestionsBox.appendChild(el('div', { className: 'gd-engine-divider', role: 'separator' }));
    }

    // Live web query suggestions
    const seen = new Set();
    for (const suggestion of webSuggestions) {
      const key = suggestion.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);

      const row = el(
        'button',
        { type: 'button', className: 'gd-suggestion-item' },
        el('span', { className: 'gd-suggestion-item__icon' }, icon('search', 14, 2)),
        el('span', { className: 'gd-suggestion-item__title' }, suggestion),
      );
      addItem(row, () => submitSearchQuery(suggestion));
    }

    // Always allow direct search when suggestions are empty
    if (suggestItems.length === 0) {
      const row = el(
        'button',
        { type: 'button', className: 'gd-suggestion-item' },
        createSearchEngineIcon(provider.id, 15),
        el('span', { className: 'gd-suggestion-item__title' }, `Search "${trimmed}" on ${provider.name}`),
      );
      addItem(row, () => submitSearchQuery(trimmed));
    }

    suggestionsBox.style.display = 'flex';
    document.addEventListener('pointerdown', handleSuggestOutside);
  };

  searchInput.addEventListener('input', () => {
    searchError.style.display = 'none';
    const raw = searchInput.value;
    const trimmed = raw.trim();

    if (suggestTimer) window.clearTimeout(suggestTimer);
    if (suggestAbort) suggestAbort.abort();

    if (!trimmed) {
      closeSuggestions();
      return;
    }

    if (dropdownOpen) closeDropdown();

    const localMatches = getShortcutSuggestions(trimmed, workspace.shortcuts, 3);
    renderSuggestions(trimmed, localMatches, []);

    if (settings.search.suggestionsEnabled === false) {
      return;
    }

    suggestTimer = window.setTimeout(async () => {
      suggestAbort = new AbortController();
      const webItems = await fetchSearchSuggestions(
        trimmed,
        settings.search.providerId,
        suggestAbort.signal,
      );
      if (searchInput.value.trim() !== trimmed) return;
      renderSuggestions(trimmed, localMatches, webItems);
    }, 150);
  });

  searchInput.addEventListener('keydown', (e) => {
    if (suggestionsBox.style.display === 'none' || suggestItems.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      activeSuggestIdx = (activeSuggestIdx + 1) % suggestItems.length;
      updateSuggestHighlight();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      activeSuggestIdx =
        activeSuggestIdx <= 0 ? suggestItems.length - 1 : activeSuggestIdx - 1;
      updateSuggestHighlight();
    } else if (e.key === 'Escape') {
      closeSuggestions();
    }
  });

  searchInput.addEventListener('focus', () => {
    const trimmed = searchInput.value.trim();
    if (!trimmed) return;
    const localMatches = getShortcutSuggestions(trimmed, workspace.shortcuts, 3);
    renderSuggestions(trimmed, localMatches, []);
    if (settings.search.suggestionsEnabled !== false) {
      if (suggestAbort) suggestAbort.abort();
      suggestAbort = new AbortController();
      fetchSearchSuggestions(trimmed, settings.search.providerId, suggestAbort.signal).then(
        (webItems) => {
          if (searchInput.value.trim() === trimmed && document.activeElement === searchInput) {
            renderSuggestions(trimmed, localMatches, webItems);
          }
        },
      );
    }
  });

  searchWrap.appendChild(searchForm);
  searchWrap.appendChild(dropdown);
  searchWrap.appendChild(suggestionsBox);
  main.appendChild(searchWrap);
  main.appendChild(searchError);

  // Quick Links
  if (settings.desktop.showQuickLinks) {
    if (workspace.shortcuts.length === 0) {
      main.appendChild(
        el(
          'div',
          { className: 'gd-empty-card gd-glass' },
          el('span', {}, 'No shortcuts yet. Add your favorite websites to Launchpad.'),
          el(
            'button',
            {
              type: 'button',
              className: 'gd-btn gd-btn--primary gd-btn--sm',
              onClick: () => onOpenWindow('launcher'),
            },
            'Add Shortcut',
          ),
        ),
      );
    } else {
      const quickLinks = el('section', {
        className: 'gd-quicklinks',
        'aria-label': 'Quick links',
      });
      for (const sc of workspace.shortcuts.slice(0, 8)) {
        quickLinks.appendChild(
          el(
            'button',
            {
              type: 'button',
              className: 'gd-quicklink',
              title: sc.url,
              onClick: () => openValidatedUrl(sc.url, settings.search.openInNewTab),
            },
            createShortcutIconElement(sc, 'gd-quicklink__avatar', 28),
            el('span', { className: 'gd-quicklink__title' }, sc.title),
          ),
        );
      }
      main.appendChild(quickLinks);
    }
  }

  // Widgets
  const widgets = renderWidgetsGrid({ settings, workspace, now, onNotesChange });
  if (widgets) main.appendChild(widgets);

  return main;
}

export function renderOnboardingDialog({ settings, onComplete, onSkip }) {
  let selectedTheme = settings.appearance.theme;
  let keepSamples = true;

  const backdrop = el('div', { className: 'gd-dialog-backdrop', role: 'presentation' });
  const dialog = el('div', {
    className: 'gd-dialog gd-glass',
    role: 'dialog',
    'aria-modal': 'true',
    'aria-labelledby': 'gd-onboard-title',
  });

  dialog.appendChild(
    el('h2', { id: 'gd-onboard-title', className: 'gd-dialog__title' }, 'Welcome to GlassDesk'),
  );
  dialog.appendChild(
    el(
      'p',
      { className: 'gd-dialog__desc' },
      'A calm, local-first workspace for every new tab. All preferences stay on your device—no account, no cloud, and zero unnecessary permissions.',
    ),
  );

  const themeChoices = el('div', { className: 'gd-theme-choices' });
  const updateThemeButtons = () => {
    for (const btn of themeChoices.querySelectorAll('button')) {
      btn.classList.toggle('gd-theme-choice--active', btn.dataset.themeChoice === selectedTheme);
    }
  };

  for (const mode of [
    { id: 'system', label: 'System' },
    { id: 'light', label: 'Light' },
    { id: 'dark', label: 'Dark' },
  ]) {
    const btn = el(
      'button',
      {
        type: 'button',
        className: `gd-theme-choice ${selectedTheme === mode.id ? 'gd-theme-choice--active' : ''}`,
        dataset: { themeChoice: mode.id },
        onClick: () => {
          selectedTheme = mode.id;
          updateThemeButtons();
        },
      },
      mode.label,
    );
    themeChoices.appendChild(btn);
  }

  dialog.appendChild(
    el('div', { className: 'gd-form-field' }, el('span', { className: 'gd-form-label' }, 'Choose your theme'), themeChoices),
  );

  const sampleToggle = el('input', {
    type: 'checkbox',
    id: 'gd-onboard-samples',
    checked: keepSamples,
    onChange: (e) => {
      keepSamples = e.target.checked;
    },
  });

  dialog.appendChild(
    el(
      'label',
      { className: 'gd-form-row', for: 'gd-onboard-samples', style: { fontSize: 'var(--gd-text-xs)', cursor: 'pointer' } },
      el('span', {}, 'Include sample website shortcuts'),
      sampleToggle,
    ),
  );

  dialog.appendChild(
    el(
      'div',
      { className: 'gd-dialog__actions' },
      el('button', { type: 'button', className: 'gd-btn gd-btn--secondary', onClick: onSkip }, 'Skip'),
      el(
        'button',
        {
          type: 'button',
          className: 'gd-btn gd-btn--primary',
          onClick: () => onComplete({ theme: selectedTheme, keepSamples }),
        },
        'Get Started',
      ),
    ),
  );

  backdrop.appendChild(dialog);
  return backdrop;
}
