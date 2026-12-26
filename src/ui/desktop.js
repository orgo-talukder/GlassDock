import { clearElement, el } from '../utils/dom.js';
import { formatDate, formatTimeParts, getGreeting } from '../utils/date-time.js';
import { extractDomainLabel } from '../utils/url.js';
import {
  buildSearchUrl,
  fetchSearchSuggestions,
  getEffectiveSearchCategories,
  getEffectiveSearchProviders,
  getSearchProvider,
  getShortcutSuggestions,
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
  onUpdateWidget,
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

  // Hero clock & greeting (3-tier macOS Tahoe Lock Screen hierarchy)
  const clockStyle = settings.general.clockStyle || 'glass';
  const hero = el('section', {
    className: `gd-hero gd-hero--${clockStyle}`,
    'aria-label': 'Current time and greeting',
  });
  hero.appendChild(
    el(
      'div',
      { className: 'gd-hero__date', dataset: { date: 'hero' } },
      formatDate(now, settings.general.dateFormat),
    ),
  );
  const { time: heroDigits, period: heroPeriod } = formatTimeParts(
    now,
    settings.general.timeFormat,
    settings.general.showSeconds,
  );
  hero.appendChild(
    el(
      'div',
      { className: 'gd-hero__time', dataset: { clock: 'hero' } },
      el('span', { className: 'gd-hero__time-main', dataset: { clockMain: 'hero' } }, heroDigits),
      el(
        'span',
        {
          className: 'gd-hero__period',
          dataset: { clockPeriod: 'hero' },
          style: heroPeriod ? undefined : { display: 'none' },
        },
        heroPeriod,
      ),
    ),
  );
  if (settings.general.greetingEnabled) {
    hero.appendChild(
      el(
        'h1',
        { className: 'gd-hero__greeting', dataset: { greeting: 'hero' } },
        getGreeting(now.getHours(), settings.general.greetingName),
      ),
    );
  }
  main.appendChild(hero);

  // Search Bar with clickable Search Engine switcher dropdown
  const effectiveProviders = getEffectiveSearchProviders(settings.search);
  const provider = getSearchProvider(settings.search.providerId, settings.search);
  const searchWrap = el('div', { className: 'gd-search-wrap' });
  const searchInput = el('input', {
    type: 'search',
    className: 'gd-search__input',
    placeholder: 'Search or type an app...',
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
    createSearchEngineIcon(provider, 18),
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
    if (dropdown.parentNode === document.body) {
      searchWrap.appendChild(dropdown);
    }
    engineTrigger.setAttribute('aria-expanded', 'false');
    document.removeEventListener('pointerdown', handleOutside);
    document.removeEventListener('keydown', handleEscape);
    window.removeEventListener('resize', closeDropdown);
  };

  const handleOutside = (e) => {
    if (!searchWrap.contains(e.target) && !dropdown.contains(e.target)) {
      closeDropdown();
    }
  };

  const handleEscape = (e) => {
    if (e.key === 'Escape') {
      closeDropdown();
      engineTrigger.focus();
    }
  };

  const positionDropdown = () => {
    const tRect = engineTrigger.getBoundingClientRect();
    const bottomDockClearance = settings.dock.position === 'bottom' ? 96 : 16;
    const width = Math.min(400, window.innerWidth - 20);
    dropdown.style.position = 'fixed';
    dropdown.style.zIndex = '650';
    dropdown.style.width = `${width}px`;
    dropdown.style.maxHeight = 'none';
    dropdown.style.visibility = 'hidden';
    dropdown.style.display = 'flex';
    document.body.appendChild(dropdown);

    const naturalH = dropdown.scrollHeight || 280;
    const spaceBelow = Math.max(110, window.innerHeight - tRect.bottom - bottomDockClearance - 12);
    const spaceAbove = Math.max(110, tRect.top - 16);
    const openUp = spaceBelow < Math.min(naturalH, 280) && spaceAbove > spaceBelow;
    const available = Math.min(openUp ? spaceAbove : spaceBelow, 360);
    const finalH = Math.min(naturalH, available);

    const left = Math.max(10, Math.min(tRect.left - 4, window.innerWidth - width - 10));
    const top = openUp
      ? Math.max(10, tRect.top - finalH - 10)
      : Math.min(window.innerHeight - bottomDockClearance - finalH, tRect.bottom + 12);

    dropdown.style.left = `${left}px`;
    dropdown.style.top = `${top}px`;
    dropdown.style.maxHeight = `${Math.max(140, available)}px`;
    dropdown.style.visibility = 'visible';
  };

  engineTrigger.addEventListener('click', (e) => {
    e.stopPropagation();
    if (dropdownOpen) {
      closeDropdown();
      return;
    }
    dropdownOpen = true;
    positionDropdown();
    engineTrigger.setAttribute('aria-expanded', 'true');
    document.addEventListener('pointerdown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    window.addEventListener('resize', closeDropdown);
  });

  const hasCustomEngine = Boolean(
    settings.search.customUrlTemplate && settings.search.customUrlTemplate.trim(),
  );

  const scrollArea = el('div', { className: 'gd-engine-scroll' });
  const effectiveCategories = getEffectiveSearchCategories(settings.search);

  for (const cat of effectiveCategories) {
    const catProviders = effectiveProviders.filter(
      (p) => (p.category || 'web') === cat.id,
    );
    if (catProviders.length === 0) continue;

    const groupEl = el('div', { className: 'gd-engine-group', role: 'group', 'aria-label': cat.label });
    groupEl.appendChild(el('div', { className: 'gd-engine-group__label' }, cat.label));

    const gridEl = el('div', { className: 'gd-engine-grid' });
    for (const p of catProviders) {
      const isActive = p.id === provider.id;
      gridEl.appendChild(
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
          createSearchEngineIcon(p, 16),
          el('span', { className: 'gd-engine-option__name' }, p.name),
          isActive ? el('span', { className: 'gd-engine-option__check' }, icon('check', 13, 2.5)) : null,
        ),
      );
    }

    groupEl.appendChild(gridEl);
    scrollArea.appendChild(groupEl);
  }

  dropdown.appendChild(scrollArea);
  dropdown.appendChild(
    el(
      'div',
      { className: 'gd-engine-footer' },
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
        el('span', { className: 'gd-engine-icon gd-engine-icon--add' }, icon('plus', 14, 2.3)),
        el('span', { className: 'gd-engine-option__name' }, 'Add Search Engine'),
      ),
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
      settings.search,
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
      const count = settings.desktop.quickLinksCount || 8;
      const showLabels = settings.desktop.showQuickLinkLabels !== false;
      const quickLinks = el('section', {
        className: 'gd-quicklinks',
        'aria-label': 'Quick links',
      });
      for (const sc of workspace.shortcuts.slice(0, count)) {
        quickLinks.appendChild(
          el(
            'button',
            {
              type: 'button',
              className: 'gd-quicklink',
              title: sc.title,
              onClick: () => openValidatedUrl(sc.url, settings.search.openInNewTab),
            },
            createShortcutIconElement(sc, 'gd-quicklink__avatar', 28),
            showLabels ? el('span', { className: 'gd-quicklink__title' }, sc.title) : null,
          ),
        );
      }
      main.appendChild(quickLinks);
    }
  }

  // Widgets (in-flow grid + free-positioned floating cards)
  const { grid: widgetsGrid, floatingCards } = renderWidgetsGrid({
    settings,
    workspace,
    now,
    onNotesChange,
    onUpdateWidget,
  });
  if (widgetsGrid) main.appendChild(widgetsGrid);
  for (const card of floatingCards) main.appendChild(card);

  return main;
}

function createThemeMiniPreview(mode) {
  const frame = el('div', {
    className: `gd-onboard-mock gd-onboard-mock--${mode}`,
    'aria-hidden': 'true',
  });

  if (mode === 'system') {
    frame.appendChild(
      el(
        'div',
        { className: 'gd-onboard-split gd-onboard-split--light' },
        el(
          'div',
          { className: 'gd-onboard-win' },
          el(
            'div',
            { className: 'gd-onboard-win__bar' },
            el('span', { className: 'gd-mini-dot gd-mini-dot--r' }),
            el('span', { className: 'gd-mini-dot gd-mini-dot--y' }),
            el('span', { className: 'gd-mini-dot gd-mini-dot--g' }),
          ),
          el('div', { className: 'gd-onboard-win__body' }, el('span'), el('span')),
        ),
        el('div', { className: 'gd-onboard-dock' }),
      ),
    );
    frame.appendChild(
      el(
        'div',
        { className: 'gd-onboard-split gd-onboard-split--dark' },
        el(
          'div',
          { className: 'gd-onboard-win' },
          el(
            'div',
            { className: 'gd-onboard-win__bar' },
            el('span', { className: 'gd-mini-dot gd-mini-dot--r' }),
            el('span', { className: 'gd-mini-dot gd-mini-dot--y' }),
            el('span', { className: 'gd-mini-dot gd-mini-dot--g' }),
          ),
          el('div', { className: 'gd-onboard-win__body' }, el('span'), el('span')),
        ),
        el('div', { className: 'gd-onboard-dock' }),
      ),
    );
    return frame;
  }

  frame.appendChild(
    el(
      'div',
      { className: 'gd-onboard-win' },
      el(
        'div',
        { className: 'gd-onboard-win__bar' },
        el('span', { className: 'gd-mini-dot gd-mini-dot--r' }),
        el('span', { className: 'gd-mini-dot gd-mini-dot--y' }),
        el('span', { className: 'gd-mini-dot gd-mini-dot--g' }),
      ),
      el(
        'div',
        { className: 'gd-onboard-win__body' },
        el('span', { className: 'gd-onboard-line gd-onboard-line--lg' }),
        el('span', { className: 'gd-onboard-line' }),
      ),
    ),
  );
  frame.appendChild(el('div', { className: 'gd-onboard-dock' }));
  return frame;
}

export function renderOnboardingDialog({ settings, onComplete, onSkip, onPreviewTheme }) {
  let selectedTheme = settings.appearance.theme;
  let keepSamples = true;

  const backdrop = el('div', { className: 'gd-dialog-backdrop gd-onboard-backdrop', role: 'presentation' });
  const dialog = el('div', {
    className: 'gd-onboard gd-glass',
    role: 'dialog',
    'aria-modal': 'true',
    'aria-labelledby': 'gd-onboard-title',
  });

  // Hero header with official app logo
  dialog.appendChild(
    el(
      'div',
      { className: 'gd-onboard__hero' },
      el(
        'div',
        { className: 'gd-onboard__logo-wrap' },
        el('img', {
          src: './icons/icon-128.png',
          alt: 'GlassDesk',
          className: 'gd-onboard__logo',
          draggable: false,
        }),
      ),
      el('h2', { id: 'gd-onboard-title', className: 'gd-onboard__title' }, 'Welcome to GlassDesk'),
      el(
        'p',
        { className: 'gd-onboard__subtitle' },
        'A calm, macOS-inspired workspace for every new tab.',
      ),
    ),
  );

  // macOS Setup Assistant visual theme preview cards
  const themeModes = [
    { id: 'system', label: 'Auto' },
    { id: 'light', label: 'Light' },
    { id: 'dark', label: 'Dark' },
  ];

  const themeGrid = el('div', {
    className: 'gd-onboard-themes',
    role: 'radiogroup',
    'aria-label': 'Choose appearance theme',
  });

  const syncThemeSelection = (nextTheme) => {
    selectedTheme = nextTheme;
    const buttons = Array.from(themeGrid.querySelectorAll('.gd-onboard-card'));
    for (const btn of buttons) {
      const active = btn.dataset.themeChoice === selectedTheme;
      btn.classList.toggle('gd-onboard-card--active', active);
      btn.setAttribute('aria-checked', String(active));
    }
    if (typeof onPreviewTheme === 'function') {
      onPreviewTheme(selectedTheme);
    }
  };

  themeModes.forEach((mode, idx) => {
    const active = selectedTheme === mode.id;
    const card = el(
      'button',
      {
        type: 'button',
        role: 'radio',
        'aria-checked': String(active),
        className: `gd-onboard-card ${active ? 'gd-onboard-card--active' : ''}`,
        dataset: { themeChoice: mode.id },
        onClick: () => syncThemeSelection(mode.id),
        onKeyDown: (e) => {
          if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
            e.preventDefault();
            const next = themeModes[(idx + 1) % themeModes.length];
            syncThemeSelection(next.id);
            const targetBtn = themeGrid.querySelector(`[data-theme-choice="${next.id}"]`);
            if (targetBtn) targetBtn.focus();
          } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
            e.preventDefault();
            const prev = themeModes[(idx - 1 + themeModes.length) % themeModes.length];
            syncThemeSelection(prev.id);
            const targetBtn = themeGrid.querySelector(`[data-theme-choice="${prev.id}"]`);
            if (targetBtn) targetBtn.focus();
          }
        },
      },
      el(
        'div',
        { className: 'gd-onboard-card__preview' },
        createThemeMiniPreview(mode.id),
        el('span', { className: 'gd-onboard-card__check', 'aria-hidden': 'true' }, icon('check', 11, 3)),
      ),
      el('span', { className: 'gd-onboard-card__label' }, mode.label),
    );
    themeGrid.appendChild(card);
  });

  dialog.appendChild(
    el(
      'div',
      { className: 'gd-onboard__section' },
      el('span', { className: 'gd-onboard__section-label' }, 'Appearance'),
      themeGrid,
    ),
  );

  // Clean macOS-style switch row for sample shortcuts
  const switchBtn = el(
    'button',
    {
      type: 'button',
      role: 'switch',
      id: 'gd-onboard-samples',
      'aria-checked': String(keepSamples),
      'aria-label': 'Include popular apps in Launchpad',
      className: 'gd-toggle',
      onClick: () => {
        keepSamples = !keepSamples;
        switchBtn.setAttribute('aria-checked', String(keepSamples));
      },
    },
    el('span', { className: 'gd-toggle__thumb' }),
  );

  dialog.appendChild(
    el(
      'div',
      { className: 'gd-onboard__option' },
      el(
        'div',
        { className: 'gd-onboard__option-text' },
        el('strong', {}, 'Include popular apps'),
        el('span', {}, 'Pre-load Google Suite, AI tools & daily shortcuts in Launchpad.'),
      ),
      switchBtn,
    ),
  );

  // Footer with subtle privacy trust line + actions
  dialog.appendChild(
    el(
      'div',
      { className: 'gd-onboard__footer' },
      el(
        'span',
        { className: 'gd-onboard__privacy' },
        icon('shield', 13, 2),
        el('span', {}, '100% local · No account required'),
      ),
      el(
        'div',
        { className: 'gd-onboard__actions' },
        el('button', { type: 'button', className: 'gd-btn gd-btn--secondary gd-onboard__btn', onClick: onSkip }, 'Skip'),
        el(
          'button',
          {
            type: 'button',
            className: 'gd-btn gd-btn--primary gd-onboard__btn',
            onClick: () => onComplete({ theme: selectedTheme, keepSamples }),
          },
          'Get Started',
        ),
      ),
    ),
  );

  backdrop.appendChild(dialog);
  return backdrop;
}
