import { el, showToast } from '../utils/dom.js';
import { validateSearchUrlTemplate } from '../utils/url.js';
import { createId } from '../utils/validation.js';
import { createSampleShortcuts, DEFAULT_ACCENT_COLORS } from '../services/migrations.js';
import { getExtensionVersion, getPermissionSummary } from '../services/chrome-api.js';
import {
  getEffectiveSearchCategories,
  getEffectiveSearchProviders,
} from '../features/search.js';
import {
  BUILTIN_WALLPAPERS,
  CUSTOM_WALLPAPER_ID,
  removeCustomWallpaper,
  saveCustomWallpaper,
} from '../features/wallpapers.js';
import { triggerBackupDownload, validateAndParseBackup } from '../features/backup.js';
import { openShortcutEditorDialog } from './launcher.js';
import { createSearchEngineIcon, createShortcutIconElement } from './brand-icons.js';
import { WIDGET_META } from './widgets.js';
import { icon } from './icons.js';

const CATEGORIES = [
  { id: 'general', label: 'General', iconName: 'sliders' },
  { id: 'appearance', label: 'Appearance', iconName: 'palette' },
  { id: 'dock', label: 'Desktop & Dock', iconName: 'layout' },
  { id: 'wallpaper', label: 'Wallpaper', iconName: 'image' },
  { id: 'widgets', label: 'Widgets', iconName: 'widgets' },
  { id: 'search', label: 'Search', iconName: 'search' },
  { id: 'shortcuts', label: 'Shortcuts', iconName: 'grid' },
  { id: 'privacy', label: 'Privacy & Permissions', iconName: 'shield' },
  { id: 'backup', label: 'Backup & Restore', iconName: 'database' },
  { id: 'about', label: 'About', iconName: 'info' },
];

const SEARCH_INDEX = [
  { category: 'general', title: 'Greeting', desc: 'Show or hide time-based greeting', keywords: 'hello welcome name' },
  { category: 'general', title: 'Clock format', desc: 'Switch between 12h and 24h time', keywords: 'time seconds date' },
  { category: 'appearance', title: 'Theme', desc: 'Light, Dark, or System appearance', keywords: 'color mode' },
  { category: 'appearance', title: 'Accent color', desc: 'Highlight color for buttons and active states', keywords: 'blue indigo teal rose' },
  { category: 'appearance', title: 'Glass intensity', desc: 'Adjust translucency and backdrop blur (0–100)', keywords: 'blur transparency opacity' },
  { category: 'appearance', title: 'Reduced motion', desc: 'Minimize window and dock animations', keywords: 'accessibility animation' },
  { category: 'dock', title: 'Dock position', desc: 'Place Dock at Bottom, Left, or Right', keywords: 'bottom left right' },
  { category: 'dock', title: 'Dock size & auto-hide', desc: 'Adjust icon size, magnification, and auto-hide', keywords: 'magnify hide minimized' },
  { category: 'wallpaper', title: 'Built-in wallpapers', desc: 'Pick an aurora or gradient wallpaper', keywords: 'background theme' },
  { category: 'wallpaper', title: 'Custom wallpaper upload', desc: 'Upload PNG/JPEG/WebP stored in IndexedDB', keywords: 'image photo fit dim' },
  { category: 'widgets', title: 'Clock & Quick Notes', desc: 'Toggle visibility and size of widgets', keywords: 'widget notes tasks' },
  { category: 'search', title: 'Search provider', desc: 'Google, Bing, DuckDuckGo, Brave, or Custom URL', keywords: 'engine query template' },
  { category: 'shortcuts', title: 'Shortcuts & Launchpad', desc: 'Manage shortcuts and grid columns', keywords: 'links pin launcher' },
  { category: 'privacy', title: 'Permissions & local data', desc: 'View granted permissions or clear local data', keywords: 'storage reset privacy' },
  { category: 'backup', title: 'Export & Import JSON', desc: 'Backup or restore settings and shortcuts', keywords: 'json restore export' },
  { category: 'about', title: 'About GlassDesk', desc: 'Version, architecture, and privacy summary', keywords: 'version license docs' },
];

function openConfirmDialog({ title, description, confirmLabel = 'Confirm', danger = true, onConfirm }) {
  const backdrop = el('div', {
    className: 'gd-dialog-backdrop',
    role: 'presentation',
    onMouseDown: (e) => {
      if (e.target === backdrop) close();
    },
  });
  const close = () => {
    window.removeEventListener('keydown', onKey);
    backdrop.remove();
  };
  const onKey = (e) => {
    if (e.key === 'Escape') close();
  };
  window.addEventListener('keydown', onKey);

  backdrop.appendChild(
    el(
      'div',
      { className: 'gd-dialog gd-glass', role: 'dialog', 'aria-modal': 'true' },
      el('h2', { className: 'gd-dialog__title' }, title),
      el('p', { className: 'gd-dialog__desc' }, description),
      el(
        'div',
        { className: 'gd-dialog__actions' },
        el('button', { type: 'button', className: 'gd-btn gd-btn--secondary', onClick: close }, 'Cancel'),
        el(
          'button',
          {
            type: 'button',
            className: `gd-btn ${danger ? 'gd-btn--danger' : 'gd-btn--primary'}`,
            onClick: () => {
              close();
              onConfirm();
            },
          },
          confirmLabel,
        ),
      ),
    ),
  );
  document.body.appendChild(backdrop);
}

function settingRow(title, description, control) {
  return el(
    'div',
    { className: 'gd-settings__row' },
    el('div', { className: 'gd-settings__label' }, el('strong', {}, title), description ? el('span', {}, description) : null),
    control,
  );
}

function toggleControl(label, checked, onChange) {
  return el(
    'button',
    {
      type: 'button',
      role: 'switch',
      className: 'gd-toggle',
      'aria-label': label,
      'aria-checked': String(Boolean(checked)),
      onClick: () => onChange(!checked),
    },
    el('span', { className: 'gd-toggle__thumb' }),
  );
}

function sliderControl(label, min, max, step, value, formatValue, onChange) {
  const valueLabel = el('span', { className: 'gd-slider-value' }, formatValue(value));
  const input = el('input', {
    type: 'range',
    className: 'gd-slider',
    min,
    max,
    step,
    value,
    'aria-label': label,
    onInput: (e) => {
      const next = Number(e.target.value);
      valueLabel.textContent = formatValue(next);
      onChange(next);
    },
  });
  return el('div', { className: 'gd-slider-wrap' }, input, valueLabel);
}

function segmentedControl(options, current, onChange) {
  return el(
    'div',
    { className: 'gd-segmented', role: 'group' },
    ...options.map((opt) =>
      el(
        'button',
        {
          type: 'button',
          className: `gd-segmented__btn ${current === opt.value ? 'gd-segmented__btn--active' : ''}`,
          'aria-pressed': String(current === opt.value),
          onClick: () => onChange(opt.value),
        },
        opt.label,
      ),
    ),
  );
}

let activeDropdownCleanup = null;

function closeActiveSettingsDropdown() {
  if (typeof activeDropdownCleanup === 'function') {
    activeDropdownCleanup();
    activeDropdownCleanup = null;
  }
}

/**
 * Reusable Liquid Glass dropdown menu rendered in a fixed body portal so it
 * never gets clipped by scrollable panels or rounded card borders.
 */
function glassDropdown({ label, options, value, minWidth = 170, onChange }) {
  const current = options.find((o) => o.value === value) || options[0];

  const trigger = el(
    'button',
    {
      type: 'button',
      className: 'gd-provider-trigger',
      style: { minWidth: `${minWidth}px` },
      'aria-haspopup': 'listbox',
      'aria-expanded': 'false',
      'aria-label': `${label}: ${current.label}`,
    },
    el(
      'span',
      { className: 'gd-provider-trigger__left' },
      current.icon ? current.icon() : null,
      el('span', {}, current.label),
    ),
    el('span', { className: 'gd-provider-trigger__chev' }, icon('chevronDown', 14, 2.2)),
  );

  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    const wasThisOpen = trigger.getAttribute('aria-expanded') === 'true';
    closeActiveSettingsDropdown();
    if (wasThisOpen) return;

    const menu = el('div', {
      className: 'gd-provider-menu gd-glass',
      role: 'listbox',
      'aria-label': label,
    });

    for (const opt of options) {
      const isSelected = opt.value === value;
      menu.appendChild(
        el(
          'button',
          {
            type: 'button',
            role: 'option',
            className: `gd-engine-option ${isSelected ? 'gd-engine-option--active' : ''}`,
            'aria-selected': String(isSelected),
            onClick: () => {
              closeActiveSettingsDropdown();
              if (opt.value !== value) onChange(opt.value);
            },
          },
          opt.icon ? opt.icon() : null,
          el('span', { className: 'gd-engine-option__name' }, opt.label),
          isSelected
            ? el('span', { className: 'gd-engine-option__check' }, icon('check', 14, 2.4))
            : null,
        ),
      );
    }

    menu.style.position = 'fixed';
    menu.style.zIndex = '1150';
    menu.style.visibility = 'hidden';
    document.body.appendChild(menu);

    const tRect = trigger.getBoundingClientRect();
    const mRect = menu.getBoundingClientRect();
    const width = Math.max(tRect.width, mRect.width, 176);
    menu.style.width = `${width}px`;

    const left = Math.max(8, Math.min(tRect.right - width, window.innerWidth - width - 8));
    const spaceBelow = window.innerHeight - tRect.bottom - 12;
    const spaceAbove = tRect.top - 12;
    const menuH = Math.min(mRect.height, 260);
    const openUp = spaceBelow < menuH && spaceAbove > spaceBelow;
    const top = openUp
      ? Math.max(8, tRect.top - menuH - 6)
      : Math.min(window.innerHeight - menuH - 8, tRect.bottom + 6);

    menu.style.left = `${left}px`;
    menu.style.top = `${top}px`;
    menu.style.visibility = 'visible';
    trigger.setAttribute('aria-expanded', 'true');

    const onOutside = (ev) => {
      if (!menu.contains(ev.target) && !trigger.contains(ev.target)) {
        closeActiveSettingsDropdown();
      }
    };
    const onKey = (ev) => {
      if (ev.key === 'Escape') {
        closeActiveSettingsDropdown();
        trigger.focus();
      }
    };
    const onScroll = (ev) => {
      if (menu.contains(ev.target)) return;
      closeActiveSettingsDropdown();
    };

    document.addEventListener('pointerdown', onOutside, true);
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onScroll);
    window.addEventListener('scroll', onScroll, true);

    activeDropdownCleanup = () => {
      document.removeEventListener('pointerdown', onOutside, true);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('scroll', onScroll, true);
      trigger.setAttribute('aria-expanded', 'false');
      menu.remove();
    };
  });

  return trigger;
}

export function renderSettingsContent({
  settings,
  workspace,
  activeCategory,
  searchQuery,
  onCategoryChange,
  onSearchChange,
  onUpdateSettings,
  onUpdateWorkspace,
  onResetSettings,
  onClearAllData,
}) {
  closeActiveSettingsDropdown();
  const root = el('div', { className: 'gd-settings' });

  // Left sidebar
  const sidebar = el('aside', { className: 'gd-settings__sidebar', 'aria-label': 'Settings categories' });
  const searchInput = el('input', {
    type: 'search',
    placeholder: 'Search settings...',
    value: searchQuery,
    'aria-label': 'Search settings',
    onInput: (e) => onSearchChange(e.target.value),
  });
  sidebar.appendChild(
    el('div', { className: 'gd-settings__search' }, icon('search', 14, 2), searchInput),
  );

  const q = searchQuery.trim().toLowerCase();
  if (q) {
    const matches = SEARCH_INDEX.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.desc.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q),
    );
    const list = el('div', { className: 'gd-settings__search-results' });
    if (matches.length === 0) {
      list.appendChild(el('span', { className: 'gd-notes-empty' }, 'No matching settings found.'));
    } else {
      for (const hit of matches) {
        list.appendChild(
          el(
            'button',
            {
              type: 'button',
              className: 'gd-settings__search-hit',
              onClick: () => {
                onCategoryChange(hit.category);
                onSearchChange('');
              },
            },
            el('strong', {}, hit.title),
            el('span', {}, hit.desc),
          ),
        );
      }
    }
    sidebar.appendChild(list);
  } else {
    const nav = el('nav', { className: 'gd-settings__nav' });
    for (const cat of CATEGORIES) {
      nav.appendChild(
        el(
          'button',
          {
            type: 'button',
            className: `gd-settings__nav-item ${activeCategory === cat.id ? 'gd-settings__nav-item--active' : ''}`,
            'aria-current': activeCategory === cat.id ? 'page' : undefined,
            onClick: () => onCategoryChange(cat.id),
          },
          icon(cat.iconName, 16, 2),
          el('span', {}, cat.label),
        ),
      );
    }
    sidebar.appendChild(nav);
  }

  // Right content panel
  const content = el('div', { className: 'gd-settings__content' });
  const header = (title, desc) =>
    el('div', { className: 'gd-settings__header' }, el('h2', {}, title), el('p', {}, desc));

  if (activeCategory === 'general') {
    content.appendChild(header('General', 'Configure greeting, clock display, and date formatting.'));
    content.appendChild(
      el(
        'div',
        { className: 'gd-settings__group' },
        settingRow(
          'Show greeting',
          'Display a time-aware welcome message under the clock.',
          toggleControl('Show greeting', settings.general.greetingEnabled, (v) =>
            onUpdateSettings({ general: { ...settings.general, greetingEnabled: v } }),
          ),
        ),
        settingRow(
          'Greeting name',
          'Optional name shown next to your greeting.',
          el('input', {
            type: 'text',
            className: 'gd-input',
            placeholder: 'Your name',
            maxLength: 60,
            value: settings.general.greetingName,
            onChange: (e) =>
              onUpdateSettings({ general: { ...settings.general, greetingName: e.target.value } }),
          }),
        ),
        settingRow(
          'Clock style',
          'Choose the typography finish for the hero clock.',
          segmentedControl(
            [
              { value: 'glass', label: 'Liquid Glass' },
              { value: 'bold', label: 'Bold' },
              { value: 'minimal', label: 'Minimal' },
            ],
            settings.general.clockStyle || 'glass',
            (v) => onUpdateSettings({ general: { ...settings.general, clockStyle: v } }),
          ),
        ),
        settingRow(
          'Time format',
          'Choose 12-hour or 24-hour clock format.',
          segmentedControl(
            [
              { value: '12h', label: '12h' },
              { value: '24h', label: '24h' },
            ],
            settings.general.timeFormat,
            (v) => onUpdateSettings({ general: { ...settings.general, timeFormat: v } }),
          ),
        ),
        settingRow(
          'Show seconds',
          'Update the clock every second.',
          toggleControl('Show seconds', settings.general.showSeconds, (v) =>
            onUpdateSettings({ general: { ...settings.general, showSeconds: v } }),
          ),
        ),
        settingRow(
          'Date format',
          'Adjust how the current date appears.',
          glassDropdown({
            label: 'Date format',
            minWidth: 210,
            value: settings.general.dateFormat,
            options: [
              { value: 'full', label: 'Full (Friday, December 25)' },
              { value: 'medium', label: 'Medium (Fri, Dec 25)' },
              { value: 'short', label: 'Short (Dec 25, 2026)' },
            ],
            onChange: (v) =>
              onUpdateSettings({ general: { ...settings.general, dateFormat: v } }),
          }),
        ),
      ),
    );
  }

  if (activeCategory === 'appearance') {
    content.appendChild(header('Appearance', 'Customize theme mode, accent color, glass surface, and motion.'));
    const swatches = el('div', { className: 'gd-color-swatches' });
    for (const color of DEFAULT_ACCENT_COLORS) {
      swatches.appendChild(
        el('button', {
          type: 'button',
          className: `gd-swatch ${settings.appearance.accentColor === color.value ? 'gd-swatch--active' : ''}`,
          style: { background: color.value },
          title: color.label,
          'aria-label': `Set accent color to ${color.label}`,
          onClick: () =>
            onUpdateSettings({ appearance: { ...settings.appearance, accentColor: color.value } }),
        }),
      );
    }

    content.appendChild(
      el(
        'div',
        { className: 'gd-settings__group' },
        settingRow(
          'Theme',
          'Follow your system preference or choose Light/Dark.',
          segmentedControl(
            [
              { value: 'system', label: 'System' },
              { value: 'light', label: 'Light' },
              { value: 'dark', label: 'Dark' },
            ],
            settings.appearance.theme,
            (v) => onUpdateSettings({ appearance: { ...settings.appearance, theme: v } }),
          ),
        ),
        settingRow('Accent color', 'Used for active controls, toggles, and focus rings.', swatches),
        settingRow(
          'Glass intensity',
          'Balance translucency and backdrop blur while keeping text crisp.',
          sliderControl('Glass intensity', 0, 100, 2, settings.appearance.glassIntensity, (v) => `${v}%`, (v) =>
            onUpdateSettings({ appearance: { ...settings.appearance, glassIntensity: v } }, { rerenderWindows: false }),
          ),
        ),
        settingRow(
          'Font scale',
          'Scale workspace text size.',
          sliderControl('Font scale', 0.85, 1.2, 0.05, settings.appearance.fontScale, (v) => `${Math.round(v * 100)}%`, (v) =>
            onUpdateSettings({ appearance: { ...settings.appearance, fontScale: v } }, { rerenderWindows: false }),
          ),
        ),
        settingRow(
          'Reduced motion',
          'Minimize animations across windows, dock, and dialogs.',
          toggleControl('Reduced motion', settings.appearance.reducedMotion, (v) =>
            onUpdateSettings({ appearance: { ...settings.appearance, reducedMotion: v } }),
          ),
        ),
      ),
    );
  }

  if (activeCategory === 'dock') {
    content.appendChild(header('Desktop & Dock', 'Control floating Dock behavior and Desktop layout.'));
    content.appendChild(
      el(
        'div',
        { className: 'gd-settings__group' },
        settingRow(
          'Dock position',
          'Anchor the Dock along the bottom, left, or right edge.',
          segmentedControl(
            [
              { value: 'bottom', label: 'Bottom' },
              { value: 'left', label: 'Left' },
              { value: 'right', label: 'Right' },
            ],
            settings.dock.position,
            (v) => onUpdateSettings({ dock: { ...settings.dock, position: v } }),
          ),
        ),
        settingRow(
          'Dock size',
          'Set the size of Dock icons.',
          segmentedControl(
            [
              { value: 'small', label: 'Small' },
              { value: 'medium', label: 'Medium' },
              { value: 'large', label: 'Large' },
            ],
            settings.dock.size,
            (v) => onUpdateSettings({ dock: { ...settings.dock, size: v } }),
          ),
        ),
        settingRow(
          'Hover magnification',
          'Subtly enlarge Dock icons on hover and focus.',
          toggleControl('Hover magnification', settings.dock.magnification, (v) =>
            onUpdateSettings({ dock: { ...settings.dock, magnification: v } }),
          ),
        ),
        settingRow(
          'Auto-hide Dock',
          'Tuck the Dock away until you hover or focus near it.',
          toggleControl('Auto-hide Dock', settings.dock.autoHide, (v) =>
            onUpdateSettings({ dock: { ...settings.dock, autoHide: v } }),
          ),
        ),
        settingRow(
          'Lock Dock position',
          'Prevent dragging and reordering pinned Dock icons.',
          toggleControl('Lock Dock position', Boolean(settings.dock.locked), (v) =>
            onUpdateSettings({ dock: { ...settings.dock, locked: v } }),
          ),
        ),
        settingRow(
          'Show pinned shortcuts',
          'Display pinned website shortcuts in the Dock.',
          toggleControl('Show pinned shortcuts', settings.dock.showPinnedShortcuts, (v) =>
            onUpdateSettings({ dock: { ...settings.dock, showPinnedShortcuts: v } }),
          ),
        ),
        settingRow(
          'Show minimized windows',
          'Keep minimized window restore buttons in the Dock.',
          toggleControl('Show minimized windows', settings.dock.showMinimizedWindows, (v) =>
            onUpdateSettings({ dock: { ...settings.dock, showMinimizedWindows: v } }),
          ),
        ),
        settingRow(
          'Show quick links on desktop',
          'Show your top shortcuts below the search bar.',
          toggleControl('Show quick links', settings.desktop.showQuickLinks, (v) =>
            onUpdateSettings({ desktop: { ...settings.desktop, showQuickLinks: v } }),
          ),
        ),
        settingRow(
          'Quick links count',
          'Keep shortcuts balanced in a single row.',
          segmentedControl(
            [
              { value: 4, label: '4' },
              { value: 6, label: '6' },
              { value: 8, label: '8' },
            ],
            settings.desktop.quickLinksCount || 8,
            (v) =>
              onUpdateSettings({ desktop: { ...settings.desktop, quickLinksCount: v } }),
          ),
        ),
        settingRow(
          'Show quick link labels',
          'Turn off for an ultra-minimal icon-only row.',
          toggleControl('Show quick link labels', settings.desktop.showQuickLinkLabels !== false, (v) =>
            onUpdateSettings({ desktop: { ...settings.desktop, showQuickLinkLabels: v } }),
          ),
        ),
      ),
    );
  }

  if (activeCategory === 'wallpaper') {
    content.appendChild(header('Wallpaper', 'Choose a bundled gradient or upload a custom image stored locally in IndexedDB.'));
    const gallery = el('div', { className: 'gd-wallpaper-grid' });
    for (const wp of BUILTIN_WALLPAPERS) {
      gallery.appendChild(
        el(
          'button',
          {
            type: 'button',
            className: `gd-wallpaper-card ${settings.desktop.wallpaperId === wp.id ? 'gd-wallpaper-card--active' : ''}`,
            style: { backgroundImage: wp.css },
            onClick: () =>
              onUpdateSettings({ desktop: { ...settings.desktop, wallpaperId: wp.id } }),
          },
          el('span', { className: 'gd-wallpaper-card__label' }, wp.name),
        ),
      );
    }

    const fileInput = el('input', {
      type: 'file',
      accept: 'image/png,image/jpeg,image/webp',
      className: 'gd-sr-only',
      onChange: async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const result = await saveCustomWallpaper(file);
        if (!result.ok) {
          showToast(result.error || 'Could not upload wallpaper.', 'error');
          return;
        }
        onUpdateSettings({ desktop: { ...settings.desktop, wallpaperId: CUSTOM_WALLPAPER_ID } });
        showToast('Custom wallpaper saved locally.');
        e.target.value = '';
      },
    });

    content.appendChild(
      el(
        'div',
        { className: 'gd-settings__group' },
        el('div', { className: 'gd-settings__row gd-settings__row--stack' }, el('strong', { style: { fontSize: 'var(--gd-text-sm)' } }, 'Built-in Wallpapers'), gallery),
        settingRow(
          'Custom image',
          'PNG, JPEG, or WebP up to 6 MB. Saved privately in IndexedDB.',
          el(
            'div',
            { style: { display: 'flex', gap: '8px' } },
            fileInput,
            el('button', { type: 'button', className: 'gd-btn gd-btn--primary gd-btn--sm', onClick: () => fileInput.click() }, icon('upload', 13, 2), 'Upload Image'),
            settings.desktop.wallpaperId === CUSTOM_WALLPAPER_ID
              ? el(
                  'button',
                  {
                    type: 'button',
                    className: 'gd-btn gd-btn--secondary gd-btn--sm',
                    onClick: async () => {
                      await removeCustomWallpaper();
                      onUpdateSettings({ desktop: { ...settings.desktop, wallpaperId: 'default-wallpaper' } });
                      showToast('Custom wallpaper removed.');
                    },
                  },
                  'Remove',
                )
              : null,
          ),
        ),
        settingRow(
          'Wallpaper fit',
          'Adjust how the wallpaper fills the viewport.',
          glassDropdown({
            label: 'Wallpaper fit',
            minWidth: 148,
            value: settings.desktop.wallpaperFit,
            options: [
              { value: 'cover', label: 'Cover' },
              { value: 'contain', label: 'Contain' },
              { value: 'fill', label: 'Fill' },
            ],
            onChange: (v) =>
              onUpdateSettings({ desktop: { ...settings.desktop, wallpaperFit: v } }),
          }),
        ),
        settingRow(
          'Background dim overlay',
          'Darken bright wallpapers to improve text contrast.',
          sliderControl('Background dim', 0, 70, 2, settings.desktop.overlayDim, (v) => `${v}%`, (v) =>
            onUpdateSettings({ desktop: { ...settings.desktop, overlayDim: v } }, { rerenderWindows: false }),
          ),
        ),
      ),
    );
  }

  if (activeCategory === 'widgets') {
    content.appendChild(header('Widgets', 'Turn widgets on or off. Drag any unlocked widget to move it; right-click a widget to lock or unlock its position.'));
    const group = el('div', { className: 'gd-settings__group' });
    group.appendChild(
      settingRow(
        'Enable widget area',
        'Toggle all desktop widgets at once.',
        toggleControl('Enable widgets', settings.desktop.showWidgets, (v) =>
          onUpdateSettings({ desktop: { ...settings.desktop, showWidgets: v } }),
        ),
      ),
    );
    for (const widget of workspace.widgets) {
      const meta = WIDGET_META[widget.type] || { label: widget.type, desc: '' };
      const isLocked = Boolean(widget.locked);
      group.appendChild(
        settingRow(
          meta.label,
          meta.desc,
          el(
            'div',
            { style: { display: 'flex', alignItems: 'center', gap: '8px' } },
            el(
              'button',
              {
                type: 'button',
                className: `gd-icon-btn ${isLocked ? 'gd-icon-btn--locked' : ''}`,
                title: isLocked ? `Unlock ${meta.label}` : `Lock ${meta.label}`,
                'aria-label': isLocked ? `Unlock ${meta.label}` : `Lock ${meta.label}`,
                onClick: () =>
                  onUpdateWorkspace({
                    ...workspace,
                    widgets: workspace.widgets.map((w) =>
                      w.id === widget.id ? { ...w, locked: !isLocked } : w,
                    ),
                  }),
              },
              icon(isLocked ? 'lock' : 'unlock', 14, 2),
            ),
            glassDropdown({
              label: `${meta.label} size`,
              minWidth: 112,
              value: widget.size,
              options: [
                { value: 'small', label: 'Small' },
                { value: 'medium', label: 'Medium' },
                { value: 'large', label: 'Large' },
              ],
              onChange: (v) =>
                onUpdateWorkspace({
                  ...workspace,
                  widgets: workspace.widgets.map((w) =>
                    w.id === widget.id ? { ...w, size: v } : w,
                  ),
                }),
            }),
            toggleControl(meta.label, widget.visible, (v) =>
              onUpdateWorkspace({
                ...workspace,
                widgets: workspace.widgets.map((w) =>
                  w.id === widget.id ? { ...w, visible: v } : w,
                ),
              }),
            ),
          ),
        ),
      );
    }
    content.appendChild(group);
  }

  if (activeCategory === 'search') {
    content.appendChild(
      header(
        'Search',
        'Choose your default search engine, customize built-in engines, or add new ones with categories.',
      ),
    );

    const openEngineDialog = (existing = null) => {
      const isEdit = Boolean(existing);
      const isCustom = !existing || Boolean(existing.isCustom);
      let selectedCategory = existing ? existing.category || 'web' : 'web';
      let isVisible = existing ? !existing.isHidden : true;
      let dialogCategories = getEffectiveSearchCategories(settings.search).map((c) => ({ ...c }));
      const pendingNewCategories = [];
      let creatingCategory = false;

      const backdrop = el('div', {
        className: 'gd-dialog-backdrop',
        role: 'presentation',
        onMouseDown: (e) => {
          if (e.target === backdrop) close();
        },
      });
      const close = () => {
        closeActiveSettingsDropdown();
        window.removeEventListener('keydown', onKey);
        backdrop.remove();
      };
      const onKey = (e) => {
        if (e.key === 'Escape') close();
      };
      window.addEventListener('keydown', onKey);

      const nameInput = el('input', {
        type: 'text',
        className: 'gd-input',
        style: { width: '100%' },
        maxLength: 40,
        placeholder: 'e.g. Kagi, WolframAlpha, Bangla Wiki',
        value: existing ? existing.name : '',
      });
      const urlInput = el('input', {
        type: 'text',
        className: 'gd-input',
        style: { width: '100%' },
        maxLength: 500,
        placeholder: 'https://example.com/search?q={query}',
        value: existing ? existing.template : '',
      });
      const errText = el('p', { className: 'gd-error-text', style: { display: 'none' } });

      const newCatInput = el('input', {
        type: 'text',
        className: 'gd-input',
        style: { flex: '1', minWidth: '0' },
        maxLength: 32,
        placeholder: 'New category name (e.g. Movies, Study)',
      });
      const newCatRow = el(
        'div',
        { style: { display: 'none', gap: '8px', marginTop: '8px', alignItems: 'center' } },
        newCatInput,
        el(
          'button',
          {
            type: 'button',
            className: 'gd-btn gd-btn--primary gd-btn--sm',
            onClick: () => {
              const label = newCatInput.value.trim();
              if (!label) return;
              const slug = label
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-+|-+$/g, '')
                .slice(0, 32);
              const existingCat = dialogCategories.find(
                (c) => c.id === slug || c.label.toLowerCase() === label.toLowerCase(),
              );
              if (existingCat) {
                selectedCategory = existingCat.id;
              } else {
                const newCat = { id: slug || createId('ecat'), label };
                dialogCategories.push(newCat);
                pendingNewCategories.push(newCat);
                selectedCategory = newCat.id;
              }
              newCatInput.value = '';
              creatingCategory = false;
              newCatRow.style.display = 'none';
              renderCatDropdown();
            },
          },
          'Create',
        ),
        el(
          'button',
          {
            type: 'button',
            className: 'gd-btn gd-btn--secondary gd-btn--sm',
            onClick: () => {
              creatingCategory = false;
              newCatInput.value = '';
              newCatRow.style.display = 'none';
            },
          },
          'Cancel',
        ),
      );
      newCatInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          const addBtn = newCatRow.querySelector('.gd-btn--primary');
          if (addBtn) addBtn.click();
        }
      });

      const catDropdownWrap = el('div', {});
      const renderCatDropdown = () => {
        catDropdownWrap.innerHTML = '';
        catDropdownWrap.appendChild(
          glassDropdown({
            label: 'Category',
            minWidth: 220,
            value: selectedCategory,
            options: [
              ...dialogCategories.map((c) => ({ value: c.id, label: c.label })),
              { value: '__create_new__', label: '+ Create New Category', icon: () => icon('plus', 13, 2.2) },
            ],
            onChange: (v) => {
              if (v === '__create_new__') {
                creatingCategory = true;
                newCatRow.style.display = 'flex';
                newCatInput.focus();
                return;
              }
              selectedCategory = v;
              creatingCategory = false;
              newCatRow.style.display = 'none';
              renderCatDropdown();
            },
          }),
        );
      };
      renderCatDropdown();

      const visRow = !isCustom
        ? settingRow(
            'Show in dropdown',
            'Hide this engine from the desktop search engine menu if you do not use it.',
            toggleControl('Show in dropdown', isVisible, (v) => {
              isVisible = v;
              const btn = visRow.querySelector('[role="switch"]');
              if (btn) btn.setAttribute('aria-checked', String(v));
            }),
          )
        : null;

      const handleSave = () => {
        const cleanName = nameInput.value.trim();
        if (!cleanName) {
          errText.textContent = 'Please enter a search engine name.';
          errText.style.display = 'block';
          return;
        }
        const check = validateSearchUrlTemplate(urlInput.value);
        if (!check.valid || !check.normalized) {
          errText.textContent = check.error || 'URL must include {query} and use http/https.';
          errText.style.display = 'block';
          return;
        }
        errText.style.display = 'none';

        // If user typed a new category name and clicked Save directly without clicking Create
        if (creatingCategory && newCatInput.value.trim()) {
          const label = newCatInput.value.trim();
          const slug = label
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '')
            .slice(0, 32);
          const newCat = { id: slug || createId('ecat'), label };
          if (!dialogCategories.some((c) => c.id === newCat.id)) {
            pendingNewCategories.push(newCat);
            selectedCategory = newCat.id;
          }
        }

        const prevCats = Array.isArray(settings.search.customEngineCategories)
          ? [...settings.search.customEngineCategories]
          : [];
        const seenCatIds = new Set(prevCats.map((c) => c.id));
        for (const nc of pendingNewCategories) {
          if (!seenCatIds.has(nc.id)) {
            seenCatIds.add(nc.id);
            prevCats.push(nc);
          }
        }

        const prevCustom = Array.isArray(settings.search.customEngines)
          ? [...settings.search.customEngines]
          : [];
        const prevOverrides =
          settings.search.engineOverrides && typeof settings.search.engineOverrides === 'object'
            ? { ...settings.search.engineOverrides }
            : {};

        if (isCustom) {
          if (isEdit && existing.id === 'custom') {
            onUpdateSettings({
              search: {
                ...settings.search,
                customUrlTemplate: check.normalized,
                customEngineCategories: prevCats,
                engineOverrides: {
                  ...prevOverrides,
                  custom: { name: cleanName, category: selectedCategory, template: check.normalized },
                },
              },
            });
          } else if (isEdit) {
            const nextCustom = prevCustom.map((c) =>
              c.id === existing.id
                ? { ...c, name: cleanName, category: selectedCategory, template: check.normalized }
                : c,
            );
            onUpdateSettings({
              search: {
                ...settings.search,
                customEngines: nextCustom,
                customEngineCategories: prevCats,
              },
            });
          } else {
            const newId = createId('eng');
            prevCustom.push({
              id: newId,
              name: cleanName,
              category: selectedCategory,
              template: check.normalized,
            });
            onUpdateSettings({
              search: {
                ...settings.search,
                customEngines: prevCustom,
                customEngineCategories: prevCats,
                providerId: newId,
              },
            });
          }
          showToast(isEdit ? 'Search engine updated.' : `${cleanName} added to search engines.`);
        } else {
          const ov = {};
          if (cleanName !== existing.defaultName) ov.name = cleanName;
          if (selectedCategory !== existing.defaultCategory) ov.category = selectedCategory;
          if (check.normalized !== existing.defaultTemplate) ov.template = check.normalized;
          if (!isVisible) ov.hidden = true;
          if (Object.keys(ov).length > 0) {
            prevOverrides[existing.id] = ov;
          } else {
            delete prevOverrides[existing.id];
          }
          onUpdateSettings({
            search: {
              ...settings.search,
              customEngineCategories: prevCats,
              engineOverrides: prevOverrides,
            },
          });
          showToast(`${cleanName} updated.`);
        }
        close();
      };

      const dialog = el(
        'div',
        { className: 'gd-dialog gd-glass', role: 'dialog', 'aria-modal': 'true' },
        el('h2', { className: 'gd-dialog__title' }, isEdit ? `Edit ${existing.name}` : 'Add Search Engine'),
        el(
          'p',
          { className: 'gd-dialog__desc' },
          'Use {query} where the search term belongs (for example: https://kagi.com/search?q={query}).',
        ),
        el('div', { className: 'gd-field' }, el('label', {}, 'Engine Name'), nameInput),
        el('div', { className: 'gd-field' }, el('label', {}, 'Category'), catDropdownWrap, newCatRow),
        el('div', { className: 'gd-field' }, el('label', {}, 'Search URL Template'), urlInput),
        visRow,
        errText,
        el(
          'div',
          { className: 'gd-dialog__actions' },
          el('button', { type: 'button', className: 'gd-btn gd-btn--secondary', onClick: close }, 'Cancel'),
          el(
            'button',
            { type: 'button', className: 'gd-btn gd-btn--primary', onClick: handleSave },
            isEdit ? 'Save Changes' : 'Add Engine',
          ),
        ),
      );
      backdrop.appendChild(dialog);
      document.body.appendChild(backdrop);
      nameInput.focus();
    };

    const allEngines = getEffectiveSearchProviders(settings.search, { includeHidden: true });
    const visibleEngines = allEngines.filter((p) => !p.isHidden);
    const activeProvider =
      visibleEngines.find((p) => p.id === settings.search.providerId) ||
      visibleEngines[0] ||
      allEngines[0];

    const group = el('div', { className: 'gd-settings__group' });
    group.appendChild(
      settingRow(
        'Search provider',
        'Select where desktop search queries are sent.',
        glassDropdown({
          label: 'Search provider',
          minWidth: 196,
          value: activeProvider.id,
          options: visibleEngines.map((p) => ({
            value: p.id,
            label: p.name,
            icon: () => createSearchEngineIcon(p, 16),
          })),
          onChange: (v) =>
            onUpdateSettings({ search: { ...settings.search, providerId: v } }),
        }),
      ),
    );
    group.appendChild(
      settingRow(
        'Open results in new tab',
        'Keep your GlassDesk workspace open after searching.',
        toggleControl('Open in new tab', settings.search.openInNewTab, (v) =>
          onUpdateSettings({ search: { ...settings.search, openInNewTab: v } }),
        ),
      ),
    );
    group.appendChild(
      settingRow(
        'Search suggestions',
        'Show live query autocomplete and matching shortcuts while typing.',
        toggleControl('Search suggestions', settings.search.suggestionsEnabled !== false, (v) =>
          onUpdateSettings({ search: { ...settings.search, suggestionsEnabled: v } }),
        ),
      ),
    );
    content.appendChild(group);

    // Manage & customize built-in and custom search engines
    const catLabelMap = new Map(
      getEffectiveSearchCategories(settings.search).map((c) => [c.id, c.label]),
    );
    const managerGroup = el('div', { className: 'gd-settings__group' });
    managerGroup.appendChild(
      settingRow(
        'Manage search engines',
        'Add new engines or edit the name, category, URL, and visibility of any built-in engine.',
        el(
          'button',
          {
            type: 'button',
            className: 'gd-btn gd-btn--primary gd-btn--sm',
            onClick: () => openEngineDialog(null),
          },
          icon('plus', 14, 2.2),
          'Add Engine',
        ),
      ),
    );

    const engineList = el('div', { className: 'gd-engine-table' });
    for (const eng of allEngines) {
      const catLabel = catLabelMap.get(eng.category) || 'Web Search';
      engineList.appendChild(
        el(
          'div',
          { className: `gd-engine-table__row ${eng.isHidden ? 'gd-engine-table__row--hidden' : ''}` },
          el('div', { className: 'gd-engine-table__icon' }, createSearchEngineIcon(eng, 16)),
          el(
            'div',
            { className: 'gd-engine-table__meta' },
            el(
              'div',
              { className: 'gd-engine-table__title' },
              el('strong', {}, eng.name),
              el('span', { className: 'gd-engine-badge' }, catLabel),
              eng.isCustom ? el('span', { className: 'gd-engine-badge gd-engine-badge--accent' }, 'Custom') : null,
              eng.isCustomized && !eng.isCustom
                ? el('span', { className: 'gd-engine-badge gd-engine-badge--accent' }, 'Edited')
                : null,
              eng.isHidden ? el('span', { className: 'gd-engine-badge gd-engine-badge--muted' }, 'Hidden') : null,
            ),
            el('span', { className: 'gd-engine-table__url' }, eng.template),
          ),
          el(
            'div',
            { className: 'gd-engine-table__actions' },
            el(
              'button',
              {
                type: 'button',
                className: 'gd-btn gd-btn--secondary gd-btn--sm',
                onClick: () => openEngineDialog(eng),
              },
              'Edit',
            ),
            eng.isCustomized && !eng.isCustom
              ? el(
                  'button',
                  {
                    type: 'button',
                    className: 'gd-btn gd-btn--secondary gd-btn--sm',
                    onClick: () => {
                      const nextOverrides = { ...(settings.search.engineOverrides || {}) };
                      delete nextOverrides[eng.id];
                      onUpdateSettings({ search: { ...settings.search, engineOverrides: nextOverrides } });
                      showToast(`${eng.defaultName} reset to default.`);
                    },
                  },
                  'Reset',
                )
              : null,
            eng.isCustom
              ? el(
                  'button',
                  {
                    type: 'button',
                    className: 'gd-btn gd-btn--danger gd-btn--sm',
                    onClick: () =>
                      openConfirmDialog({
                        title: `Delete ${eng.name}?`,
                        description: 'This custom search engine will be removed from your dropdown.',
                        confirmLabel: 'Delete',
                        onConfirm: () => {
                          if (eng.id === 'custom') {
                            const nextOverrides = { ...(settings.search.engineOverrides || {}) };
                            delete nextOverrides.custom;
                            onUpdateSettings({
                              search: {
                                ...settings.search,
                                customUrlTemplate: '',
                                providerId: settings.search.providerId === 'custom' ? 'google' : settings.search.providerId,
                                engineOverrides: nextOverrides,
                              },
                            });
                          } else {
                            const nextCustom = (settings.search.customEngines || []).filter(
                              (c) => c.id !== eng.id,
                            );
                            onUpdateSettings({
                              search: {
                                ...settings.search,
                                customEngines: nextCustom,
                                providerId: settings.search.providerId === eng.id ? 'google' : settings.search.providerId,
                              },
                            });
                          }
                          showToast(`${eng.name} deleted.`);
                        },
                      }),
                  },
                  'Delete',
                )
              : null,
          ),
        ),
      );
    }

    managerGroup.appendChild(engineList);
    content.appendChild(managerGroup);
  }

  if (activeCategory === 'shortcuts') {
    content.appendChild(header('Shortcuts & Launcher', 'Manage saved website shortcuts and Launchpad grid layout.'));
    content.appendChild(
      el(
        'div',
        { className: 'gd-settings__group' },
        settingRow(
          'Launchpad columns',
          'Number of columns shown per row in Launchpad.',
          sliderControl('Launcher columns', 3, 8, 1, settings.desktop.launcherColumns, (v) => `${v} cols`, (v) =>
            onUpdateSettings({ desktop: { ...settings.desktop, launcherColumns: v } }, { rerenderWindows: false }),
          ),
        ),
        settingRow(
          'Add popular everyday apps',
          'Adds any missing popular sites (ChatGPT, WhatsApp, Canva, Drive, etc.) without removing yours.',
          el(
            'button',
            {
              type: 'button',
              className: 'gd-btn gd-btn--secondary gd-btn--sm',
              onClick: () => {
                const normalizeKey = (rawUrl) => {
                  try {
                    const u = new URL(rawUrl);
                    const host = u.hostname.toLowerCase().replace(/^www\./, '');
                    const path = u.pathname.replace(/\/+$/, '').toLowerCase();
                    return path && path !== '/' ? `${host}${path}` : host;
                  } catch {
                    return rawUrl;
                  }
                };
                const existingKeys = new Set(workspace.shortcuts.map((s) => normalizeKey(s.url)));
                const popular = createSampleShortcuts();
                let addedCount = 0;
                const next = [...workspace.shortcuts];
                for (const item of popular) {
                  const key = normalizeKey(item.url);
                  if (!existingKeys.has(key)) {
                    next.push({ ...item, order: next.length });
                    existingKeys.add(key);
                    addedCount++;
                  }
                }
                if (addedCount === 0) {
                  showToast('All popular & Google apps are already added.');
                  return;
                }
                onUpdateWorkspace({ ...workspace, shortcuts: next });
                showToast(`Added ${addedCount} apps!`);
              },
            },
            'Add Popular Apps',
          ),
        ),
        settingRow(
          'Add website shortcut',
          'Only http:// and https:// URLs are allowed.',
          el(
            'button',
            {
              type: 'button',
              className: 'gd-btn gd-btn--primary gd-btn--sm',
              onClick: () =>
                openShortcutEditorDialog({
                  customCategories: workspace.customCategories,
                  onCreateCategory: (cat) => {
                    const prev = Array.isArray(workspace.customCategories)
                      ? workspace.customCategories
                      : [];
                    if (prev.some((c) => c.id === cat.id)) return;
                    onUpdateWorkspace({
                      ...workspace,
                      customCategories: [...prev, cat],
                    });
                  },
                  onSave: (shortcut) => {
                    onUpdateWorkspace({
                      ...workspace,
                      shortcuts: [...workspace.shortcuts, { ...shortcut, order: workspace.shortcuts.length }],
                    });
                    showToast(`Added "${shortcut.title}"`);
                  },
                }),
            },
            icon('plus', 13, 2.2),
            'Add',
          ),
        ),
      ),
    );

    const table = el('div', { className: 'gd-settings__group gd-shortcuts-table' });
    if (workspace.shortcuts.length === 0) {
      table.appendChild(
        el('div', { className: 'gd-settings__row' }, el('span', { className: 'gd-notes-empty' }, 'No shortcuts saved yet.')),
      );
    } else {
      for (const sc of workspace.shortcuts) {
        table.appendChild(
          el(
            'div',
            { className: 'gd-shortcuts-table__row' },
            createShortcutIconElement(sc, 'gd-shortcuts-table__dot', 16),
            el('div', { className: 'gd-shortcuts-table__meta' }, el('strong', {}, sc.title), el('span', {}, sc.url)),
            sc.isPinnedToDock ? el('span', { className: 'gd-badge gd-badge--accent' }, 'Dock') : null,
            el(
              'button',
              {
                type: 'button',
                className: 'gd-btn gd-btn--secondary gd-btn--sm',
                onClick: () =>
                  openShortcutEditorDialog({
                    existing: sc,
                    customCategories: workspace.customCategories,
                    onCreateCategory: (cat) => {
                      const prev = Array.isArray(workspace.customCategories)
                        ? workspace.customCategories
                        : [];
                      if (prev.some((c) => c.id === cat.id)) return;
                      onUpdateWorkspace({
                        ...workspace,
                        customCategories: [...prev, cat],
                      });
                    },
                    onSave: (updated) => {
                      onUpdateWorkspace({
                        ...workspace,
                        shortcuts: workspace.shortcuts.map((s) => (s.id === sc.id ? updated : s)),
                      });
                      showToast(`Updated "${updated.title}"`);
                    },
                  }),
              },
              'Edit',
            ),
            el(
              'button',
              {
                type: 'button',
                className: 'gd-btn gd-btn--danger gd-btn--sm',
                onClick: () => {
                  onUpdateWorkspace({
                    ...workspace,
                    shortcuts: workspace.shortcuts.filter((s) => s.id !== sc.id),
                  });
                  showToast(`Removed "${sc.title}"`);
                },
              },
              'Delete',
            ),
          ),
        );
      }
    }
    content.appendChild(table);
  }

  if (activeCategory === 'privacy') {
    content.appendChild(header('Privacy & Permissions', 'GlassDesk is local-first with no account, analytics, or remote scripts.'));
    const permBadge = el('span', { className: 'gd-badge' }, 'Checking...');
    getPermissionSummary().then((summary) => {
      permBadge.textContent = summary.runtimeAvailable
        ? `Granted: storage${summary.optionalGranted.length ? `, ${summary.optionalGranted.join(', ')}` : ''}`
        : 'Preview mode (localStorage fallback)';
    });

    content.appendChild(
      el(
        'div',
        { className: 'gd-settings__group' },
        settingRow('Active permissions', 'Only storage is declared for MVP.', permBadge),
        settingRow('External telemetry & analytics', 'Disabled by design. No browsing data leaves your device.', el('span', { className: 'gd-badge gd-badge--accent' }, 'Local-only')),
        settingRow(
          'Reset settings to defaults',
          'Restores appearance, Dock, and search preferences without deleting shortcuts.',
          el(
            'button',
            {
              type: 'button',
              className: 'gd-btn gd-btn--secondary gd-btn--sm',
              onClick: () =>
                openConfirmDialog({
                  title: 'Reset Settings?',
                  description: 'All preferences (theme, Dock, wallpaper, search) will return to defaults. Your shortcuts and notes will stay intact.',
                  confirmLabel: 'Reset Settings',
                  danger: false,
                  onConfirm: onResetSettings,
                }),
            },
            'Reset Settings',
          ),
        ),
        settingRow(
          'Clear all local data',
          'Removes settings, shortcuts, notes, and any custom uploaded wallpaper.',
          el(
            'button',
            {
              type: 'button',
              className: 'gd-btn gd-btn--danger gd-btn--sm',
              onClick: () =>
                openConfirmDialog({
                  title: 'Clear All Local Data?',
                  description: 'This permanently deletes your GlassDesk preferences, shortcuts, quick notes, and uploaded wallpaper from this browser.',
                  confirmLabel: 'Clear Everything',
                  danger: true,
                  onConfirm: onClearAllData,
                }),
            },
            'Clear Data',
          ),
        ),
      ),
    );
  }

  if (activeCategory === 'backup') {
    content.appendChild(header('Backup & Restore', 'Export or import your settings, shortcuts, widgets, and notes as validated JSON.'));
    const importError = el('p', { className: 'gd-error-text', style: { display: 'none' } });
    const fileInput = el('input', {
      type: 'file',
      accept: 'application/json,.json',
      className: 'gd-sr-only',
      onChange: async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          const text = await file.text();
          const parsed = validateAndParseBackup(text);
          if (!parsed.ok) {
            importError.textContent = parsed.error || 'Invalid backup file.';
            importError.style.display = 'block';
            showToast(parsed.error || 'Backup validation failed.', 'error');
            e.target.value = '';
            return;
          }
          importError.style.display = 'none';
          onUpdateSettings(parsed.settings);
          onUpdateWorkspace(parsed.workspace);
          showToast('Backup restored successfully.');
        } catch {
          importError.textContent = 'Could not read the selected file.';
          importError.style.display = 'block';
        }
        e.target.value = '';
      },
    });

    content.appendChild(
      el(
        'div',
        { className: 'gd-settings__group' },
        settingRow(
          'Export backup',
          'Download a JSON snapshot of your current workspace.',
          el(
            'button',
            {
              type: 'button',
              className: 'gd-btn gd-btn--primary gd-btn--sm',
              onClick: () => {
                triggerBackupDownload(settings, workspace);
                showToast('Backup file exported.');
              },
            },
            icon('download', 13, 2),
            'Export JSON',
          ),
        ),
        el(
          'div',
          { className: 'gd-settings__row gd-settings__row--stack' },
          el(
            'div',
            { className: 'gd-form-row' },
            el('div', { className: 'gd-settings__label' }, el('strong', {}, 'Import backup'), el('span', {}, 'Validated before replacing any data. Invalid files never overwrite your workspace.')),
            el(
              'button',
              { type: 'button', className: 'gd-btn gd-btn--secondary gd-btn--sm', onClick: () => fileInput.click() },
              icon('upload', 13, 2),
              'Import JSON',
            ),
          ),
          fileInput,
          importError,
        ),
      ),
    );
  }

  if (activeCategory === 'about') {
    content.appendChild(header('About GlassDesk', 'A calm, customizable desktop for every new tab.'));
    content.appendChild(
      el(
        'div',
        { className: 'gd-settings__group' },
        settingRow('Version', 'Manifest V3 — Zero-build pure HTML/CSS/JS', el('span', { className: 'gd-badge gd-badge--accent' }, `v${getExtensionVersion()}`)),
        el(
          'div',
          { className: 'gd-settings__row gd-settings__row--stack' },
          el('strong', { style: { fontSize: 'var(--gd-text-sm)' } }, 'Privacy & Platform Statement'),
          el(
            'div',
            { className: 'gd-about-list' },
            el('p', {}, 'GlassDesk overrides only the browser New Tab page. It does not modify browser toolbars, tab strips, or default search provider settings.'),
            el('p', {}, 'All settings, shortcuts, and notes are stored locally using chrome.storage.local, and custom wallpapers use IndexedDB.'),
            el('p', {}, 'No external servers, accounts, analytics, remotely hosted scripts, or eval() are used.'),
          ),
        ),
      ),
    );
  }

  root.appendChild(sidebar);
  root.appendChild(content);
  return root;
}
