import { clearElement, el, showToast } from '../utils/dom.js';
import { openValidatedUrl } from '../services/chrome-api.js';
import {
  buildShortcut,
  createCategoryId,
  getAllShortcutCategories,
  inferShortcutCategory,
  reorderShortcuts,
} from '../features/shortcuts.js';
import { validateExternalUrl } from '../utils/url.js';
import { createShortcutIconElement } from './brand-icons.js';
import { icon } from './icons.js';

let activeContextMenuCleanup = null;

function closeActiveContextMenu() {
  if (typeof activeContextMenuCleanup === 'function') {
    activeContextMenuCleanup();
    activeContextMenuCleanup = null;
  }
}

/**
 * Opens a macOS-style Liquid Glass context menu at (x, y) for a shortcut.
 */
function openShortcutContextMenu({ x, y, shortcut, openInNewTab, onTogglePin, onEdit, onDelete }) {
  closeActiveContextMenu();

  const menu = el(
    'div',
    {
      className: 'gd-ctx-menu gd-glass',
      role: 'menu',
      'aria-label': `${shortcut.title} actions`,
    },
    el(
      'button',
      {
        type: 'button',
        role: 'menuitem',
        className: 'gd-ctx-item',
        onClick: () => {
          closeActiveContextMenu();
          openValidatedUrl(shortcut.url, openInNewTab);
        },
      },
      icon('externalLink', 14, 2),
      el('span', {}, 'Open in New Tab'),
    ),
    el(
      'button',
      {
        type: 'button',
        role: 'menuitem',
        className: 'gd-ctx-item',
        onClick: () => {
          closeActiveContextMenu();
          onTogglePin();
        },
      },
      icon(shortcut.isPinnedToDock ? 'pinOff' : 'pin', 14, 2),
      el('span', {}, shortcut.isPinnedToDock ? 'Unpin from Dock' : 'Pin to Dock'),
    ),
    el(
      'button',
      {
        type: 'button',
        role: 'menuitem',
        className: 'gd-ctx-item',
        onClick: () => {
          closeActiveContextMenu();
          onEdit();
        },
      },
      icon('edit', 14, 2),
      el('span', {}, 'Edit Shortcut'),
    ),
    el('div', { className: 'gd-ctx-divider', role: 'separator' }),
    el(
      'button',
      {
        type: 'button',
        role: 'menuitem',
        className: 'gd-ctx-item gd-ctx-item--danger',
        onClick: () => {
          closeActiveContextMenu();
          onDelete();
        },
      },
      icon('trash', 14, 2),
      el('span', {}, 'Delete'),
    ),
  );

  menu.style.left = `${x}px`;
  menu.style.top = `${y}px`;
  menu.style.visibility = 'hidden';
  document.body.appendChild(menu);

  // Smart viewport edge clamping
  const rect = menu.getBoundingClientRect();
  const clampedX = Math.max(8, Math.min(x, window.innerWidth - rect.width - 8));
  const clampedY = Math.max(8, Math.min(y, window.innerHeight - rect.height - 8));
  menu.style.left = `${clampedX}px`;
  menu.style.top = `${clampedY}px`;
  menu.style.visibility = 'visible';

  const onOutside = (e) => {
    if (!menu.contains(e.target)) closeActiveContextMenu();
  };
  const onKey = (e) => {
    if (e.key === 'Escape') closeActiveContextMenu();
  };
  const onScrollOrResize = () => closeActiveContextMenu();

  window.addEventListener('pointerdown', onOutside, true);
  window.addEventListener('keydown', onKey);
  window.addEventListener('resize', onScrollOrResize);
  window.addEventListener('scroll', onScrollOrResize, true);

  activeContextMenuCleanup = () => {
    window.removeEventListener('pointerdown', onOutside, true);
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('resize', onScrollOrResize);
    window.removeEventListener('scroll', onScrollOrResize, true);
    menu.remove();
  };

  const firstItem = menu.querySelector('button');
  if (firstItem) firstItem.focus();
}

/**
 * Opens an accessible modal dialog for adding or editing a website shortcut.
 * Includes live tab favicon preview, Liquid Glass category dropdown, and inline category creation.
 */
export function openShortcutEditorDialog({
  existing = null,
  customCategories = [],
  onCreateCategory = null,
  onSave,
}) {
  let localCustomCategories = Array.isArray(customCategories) ? [...customCategories] : [];
  let selectedCategory = existing
    ? inferShortcutCategory(existing, localCustomCategories)
    : 'other';
  let dropdownCleanup = null;

  const closeDropdown = () => {
    if (typeof dropdownCleanup === 'function') {
      dropdownCleanup();
      dropdownCleanup = null;
    }
  };

  const backdrop = el('div', {
    className: 'gd-dialog-backdrop',
    role: 'presentation',
    onMouseDown: (e) => {
      if (e.target === backdrop) close();
    },
  });

  const close = () => {
    closeDropdown();
    window.removeEventListener('keydown', onKey);
    backdrop.remove();
  };
  const onKey = (e) => {
    if (e.key === 'Escape') {
      if (dropdownCleanup) {
        closeDropdown();
        return;
      }
      close();
    }
  };
  window.addEventListener('keydown', onKey);

  const titleInput = el('input', {
    type: 'text',
    className: 'gd-input',
    placeholder: 'e.g. GitHub',
    maxLength: 60,
    value: existing ? existing.title : '',
    'aria-label': 'Shortcut title',
  });

  const urlInput = el('input', {
    type: 'text',
    className: 'gd-input',
    placeholder: 'https://github.com',
    value: existing ? existing.url : '',
    'aria-label': 'Shortcut URL',
  });

  // Live website tab favicon preview
  const previewIconSlot = el('div', { className: 'gd-sc-preview__icon' });
  const previewLabel = el(
    'span',
    { className: 'gd-sc-preview__text' },
    'Enter a URL to preview its tab icon',
  );

  const updatePreview = () => {
    clearElement(previewIconSlot);
    const checked = validateExternalUrl(urlInput.value);
    if (!checked.valid || !checked.normalized) {
      previewIconSlot.appendChild(icon('globe', 18, 2));
      previewLabel.textContent = 'Enter a valid URL to preview its tab icon';
      return;
    }
    const previewShortcut = {
      title: titleInput.value.trim() || 'W',
      url: checked.normalized,
      iconKind: existing ? existing.iconKind : 'favicon',
    };
    previewIconSlot.appendChild(createShortcutIconElement(previewShortcut, 'gd-sc-preview__badge', 24));
    try {
      const host = new URL(checked.normalized).hostname.replace(/^www\./, '');
      previewLabel.textContent = `Tab icon from ${host}`;
    } catch {
      previewLabel.textContent = 'Website tab icon ready';
    }
  };

  urlInput.addEventListener('input', updatePreview);
  titleInput.addEventListener('input', updatePreview);

  // Category dropdown + inline "+ New Category" creator
  const getSelectableCategories = () =>
    getAllShortcutCategories(localCustomCategories).filter((c) => c.id !== 'all');

  const getCategoryLabel = (catId) => {
    const found = getSelectableCategories().find((c) => c.id === catId);
    return found ? found.label : 'Other';
  };

  const catTriggerText = el('span', {}, getCategoryLabel(selectedCategory));
  const catTrigger = el(
    'button',
    {
      type: 'button',
      className: 'gd-provider-trigger',
      style: { width: '100%' },
      'aria-haspopup': 'listbox',
      'aria-expanded': 'false',
      'aria-label': 'Shortcut category',
    },
    el('span', { className: 'gd-provider-trigger__left' }, catTriggerText),
    el('span', { className: 'gd-provider-trigger__chev' }, icon('chevronDown', 14, 2.2)),
  );

  const newCatRow = el('div', { className: 'gd-new-cat-row', style: { display: 'none' } });
  const newCatInput = el('input', {
    type: 'text',
    className: 'gd-input',
    placeholder: 'New category name...',
    maxLength: 32,
    'aria-label': 'New category name',
  });
  const newCatSaveBtn = el(
    'button',
    { type: 'button', className: 'gd-btn gd-btn--primary gd-btn--sm' },
    'Create',
  );
  const newCatCancelBtn = el(
    'button',
    { type: 'button', className: 'gd-btn gd-btn--secondary gd-btn--sm' },
    'Cancel',
  );

  const hideNewCategoryRow = () => {
    newCatRow.style.display = 'none';
    newCatInput.value = '';
  };

  const commitNewCategory = () => {
    const label = newCatInput.value.trim().slice(0, 32);
    if (!label) return;
    const all = getSelectableCategories();
    const existingMatch = all.find((c) => c.label.toLowerCase() === label.toLowerCase());
    if (existingMatch) {
      selectedCategory = existingMatch.id;
      catTriggerText.textContent = existingMatch.label;
      hideNewCategoryRow();
      return;
    }

    let id = createCategoryId(label);
    const takenIds = new Set(all.map((c) => c.id));
    let suffix = 2;
    while (takenIds.has(id)) {
      id = `${createCategoryId(label)}-${suffix}`;
      suffix += 1;
    }

    const newCat = { id, label };
    localCustomCategories = [...localCustomCategories, newCat];
    selectedCategory = id;
    catTriggerText.textContent = label;
    if (typeof onCreateCategory === 'function') {
      onCreateCategory(newCat);
    }
    hideNewCategoryRow();
    showToast(`Created category "${label}"`);
  };

  newCatSaveBtn.addEventListener('click', commitNewCategory);
  newCatCancelBtn.addEventListener('click', hideNewCategoryRow);
  newCatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      commitNewCategory();
    } else if (e.key === 'Escape') {
      e.stopPropagation();
      hideNewCategoryRow();
    }
  });
  newCatRow.appendChild(newCatInput);
  newCatRow.appendChild(newCatSaveBtn);
  newCatRow.appendChild(newCatCancelBtn);

  catTrigger.addEventListener('click', (e) => {
    e.stopPropagation();
    const wasOpen = catTrigger.getAttribute('aria-expanded') === 'true';
    closeDropdown();
    if (wasOpen) return;

    const menu = el('div', {
      className: 'gd-provider-menu gd-glass',
      role: 'listbox',
      'aria-label': 'Select category',
    });

    for (const cat of getSelectableCategories()) {
      const isSelected = cat.id === selectedCategory;
      menu.appendChild(
        el(
          'button',
          {
            type: 'button',
            role: 'option',
            className: `gd-engine-option ${isSelected ? 'gd-engine-option--active' : ''}`,
            'aria-selected': String(isSelected),
            onClick: () => {
              selectedCategory = cat.id;
              catTriggerText.textContent = cat.label;
              closeDropdown();
            },
          },
          el('span', { className: 'gd-engine-option__name' }, cat.label),
          isSelected
            ? el('span', { className: 'gd-engine-option__check' }, icon('check', 14, 2.4))
            : null,
        ),
      );
    }

    menu.appendChild(el('div', { className: 'gd-engine-divider', role: 'separator' }));
    menu.appendChild(
      el(
        'button',
        {
          type: 'button',
          className: 'gd-engine-option gd-engine-option--add',
          onClick: () => {
            closeDropdown();
            newCatRow.style.display = 'flex';
            newCatInput.focus();
          },
        },
        el('span', { className: 'gd-engine-icon' }, icon('plus', 14, 2.2)),
        el('span', { className: 'gd-engine-option__name' }, 'Create New Category'),
      ),
    );

    menu.style.position = 'fixed';
    menu.style.zIndex = '1200';
    menu.style.visibility = 'hidden';
    document.body.appendChild(menu);

    const tRect = catTrigger.getBoundingClientRect();
    const mRect = menu.getBoundingClientRect();
    const width = Math.max(tRect.width, mRect.width, 210);
    menu.style.width = `${width}px`;

    const left = Math.max(8, Math.min(tRect.left, window.innerWidth - width - 8));
    const spaceBelow = window.innerHeight - tRect.bottom - 12;
    const spaceAbove = tRect.top - 12;
    const menuH = Math.min(mRect.height, 250);
    const openUp = spaceBelow < menuH && spaceAbove > spaceBelow;
    const top = openUp
      ? Math.max(8, tRect.top - menuH - 6)
      : Math.min(window.innerHeight - menuH - 8, tRect.bottom + 6);

    menu.style.left = `${left}px`;
    menu.style.top = `${top}px`;
    menu.style.visibility = 'visible';
    catTrigger.setAttribute('aria-expanded', 'true');

    const onOutside = (ev) => {
      if (!menu.contains(ev.target) && !catTrigger.contains(ev.target)) {
        closeDropdown();
      }
    };
    document.addEventListener('pointerdown', onOutside, true);
    dropdownCleanup = () => {
      document.removeEventListener('pointerdown', onOutside, true);
      catTrigger.setAttribute('aria-expanded', 'false');
      menu.remove();
    };
  });

  const pinCheckbox = el('input', {
    type: 'checkbox',
    id: 'gd-sc-pin',
    checked: existing ? existing.isPinnedToDock : false,
  });

  const errorEl = el('p', {
    className: 'gd-error-text',
    role: 'alert',
    style: { display: 'none' },
  });

  const form = el(
    'form',
    {
      className: 'gd-dialog gd-glass',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': 'gd-sc-dialog-title',
      onSubmit: (e) => {
        e.preventDefault();
        const built = buildShortcut(
          {
            title: titleInput.value,
            url: urlInput.value,
            iconColor: '#ffffff',
            iconKind: existing ? existing.iconKind : 'favicon',
            category: selectedCategory,
            isPinnedToDock: pinCheckbox.checked,
          },
          existing ? existing.order : 9999,
        );
        if (!built.ok || !built.shortcut) {
          errorEl.textContent = built.error || 'Please check the title and URL.';
          errorEl.style.display = 'block';
          return;
        }
        errorEl.style.display = 'none';
        onSave(
          existing
            ? {
                ...built.shortcut,
                id: existing.id,
                order: existing.order,
                createdAt: existing.createdAt,
              }
            : built.shortcut,
        );
        close();
      },
    },
    el('h2', { id: 'gd-sc-dialog-title', className: 'gd-dialog__title' }, existing ? 'Edit Shortcut' : 'Add Website Shortcut'),
    el('div', { className: 'gd-sc-preview' }, previewIconSlot, previewLabel),
    el('div', { className: 'gd-form-field' }, el('label', { className: 'gd-form-label' }, 'Title'), titleInput),
    el('div', { className: 'gd-form-field' }, el('label', { className: 'gd-form-label' }, 'Website URL (http/https only)'), urlInput),
    el(
      'div',
      { className: 'gd-form-field' },
      el('label', { className: 'gd-form-label' }, 'Category'),
      catTrigger,
      newCatRow,
    ),
    el(
      'label',
      { className: 'gd-form-row', for: 'gd-sc-pin', style: { fontSize: 'var(--gd-text-xs)', cursor: 'pointer' } },
      el('span', {}, 'Pin this shortcut to the Dock'),
      pinCheckbox,
    ),
    errorEl,
    el(
      'div',
      { className: 'gd-dialog__actions' },
      el('button', { type: 'button', className: 'gd-btn gd-btn--secondary', onClick: close }, 'Cancel'),
      el('button', { type: 'submit', className: 'gd-btn gd-btn--primary' }, existing ? 'Save Changes' : 'Add Shortcut'),
    ),
  );

  updatePreview();
  backdrop.appendChild(form);
  document.body.appendChild(backdrop);
  titleInput.focus();
}

export function renderLauncherContent({
  settings,
  workspace,
  filterQuery,
  activeCategory = 'all',
  onFilterChange,
  onCategoryChange,
  onShortcutsChange,
  onCreateCategory,
  onOpenWindow,
}) {
  closeActiveContextMenu();

  const root = el('div', { className: 'gd-launcher' });
  const catsBar = el('div', {
    className: 'gd-launcher__cats',
    role: 'tablist',
    'aria-label': 'Filter apps by category',
  });
  const content = el('div', { className: 'gd-launcher__content' });

  const allCategories = getAllShortcutCategories(workspace.customCategories);
  let currentQuery = filterQuery || '';
  let currentCategory = activeCategory || 'all';
  let draggedId = null;

  // Precompute category counts for pills
  const categoryCounts = { all: workspace.shortcuts.length };
  for (const sc of workspace.shortcuts) {
    const cat = inferShortcutCategory(sc, workspace.customCategories);
    categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
  }

  const createTile = (sc, allowDrag) => {
    const openMenuAt = (clientX, clientY) => {
      openShortcutContextMenu({
        x: clientX,
        y: clientY,
        shortcut: sc,
        openInNewTab: settings.search.openInNewTab,
        onTogglePin: () => {
          onShortcutsChange(
            workspace.shortcuts.map((item) =>
              item.id === sc.id ? { ...item, isPinnedToDock: !item.isPinnedToDock } : item,
            ),
          );
          showToast(sc.isPinnedToDock ? `Unpinned "${sc.title}"` : `Pinned "${sc.title}" to Dock`);
        },
        onEdit: () => {
          openShortcutEditorDialog({
            existing: sc,
            customCategories: workspace.customCategories,
            onCreateCategory,
            onSave: (updated) => {
              onShortcutsChange(
                workspace.shortcuts.map((item) => (item.id === sc.id ? updated : item)),
              );
              showToast(`Updated "${updated.title}"`);
            },
          });
        },
        onDelete: () => {
          onShortcutsChange(workspace.shortcuts.filter((item) => item.id !== sc.id));
          showToast(`Removed "${sc.title}"`);
        },
      });
    };

    const tile = el('button', {
      type: 'button',
      className: 'gd-app-tile',
      title: `${sc.title} — Right-click for options`,
      draggable: allowDrag,
      onClick: () => openValidatedUrl(sc.url, settings.search.openInNewTab),
      onContextMenu: (e) => {
        e.preventDefault();
        e.stopPropagation();
        openMenuAt(e.clientX, e.clientY);
      },
      onKeyDown: (e) => {
        if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) {
          e.preventDefault();
          const rect = tile.getBoundingClientRect();
          openMenuAt(rect.left + rect.width / 2, rect.top + rect.height / 2);
        }
      },
      onDragStart: (e) => {
        closeActiveContextMenu();
        draggedId = sc.id;
        tile.classList.add('gd-app-tile--dragging');
        e.dataTransfer.effectAllowed = 'move';
      },
      onDragEnd: () => {
        draggedId = null;
        tile.classList.remove('gd-app-tile--dragging');
      },
      onDragOver: (e) => {
        if (!draggedId || draggedId === sc.id) return;
        e.preventDefault();
        tile.classList.add('gd-app-tile--dragover');
      },
      onDragLeave: () => {
        tile.classList.remove('gd-app-tile--dragover');
      },
      onDrop: (e) => {
        e.preventDefault();
        tile.classList.remove('gd-app-tile--dragover');
        if (!draggedId || draggedId === sc.id) return;
        const reordered = reorderShortcuts(workspace.shortcuts, draggedId, sc.id);
        onShortcutsChange(reordered);
      },
    });

    tile.appendChild(createShortcutIconElement(sc, 'gd-app-tile__icon', 30));
    tile.appendChild(
      el(
        'span',
        { className: 'gd-app-tile__label-row' },
        sc.isPinnedToDock
          ? el('span', { className: 'gd-app-tile__pin-dot', title: 'Pinned to Dock', 'aria-hidden': 'true' })
          : null,
        el('span', { className: 'gd-app-tile__name' }, sc.title),
      ),
    );
    return tile;
  };

  const renderCategoryPills = () => {
    clearElement(catsBar);
    for (const cat of allCategories) {
      const count = categoryCounts[cat.id] || 0;
      if (cat.id !== 'all' && count === 0) continue;
      const isActive = cat.id === currentCategory;
      catsBar.appendChild(
        el(
          'button',
          {
            type: 'button',
            role: 'tab',
            'aria-selected': String(isActive),
            className: `gd-cat-pill ${isActive ? 'gd-cat-pill--active' : ''}`,
            onClick: () => {
              currentCategory = cat.id;
              if (onCategoryChange) onCategoryChange(cat.id);
              renderCategoryPills();
              renderGrid();
              content.scrollTop = 0;
            },
          },
          el('span', {}, cat.label),
          el('span', { className: 'gd-cat-pill__count' }, String(count)),
        ),
      );
    }
  };

  const renderGrid = () => {
    clearElement(content);
    const q = currentQuery.trim().toLowerCase();

    const filteredShortcuts = workspace.shortcuts.filter((sc) => {
      const matchesCat =
        currentCategory === 'all' ||
        inferShortcutCategory(sc, workspace.customCategories) === currentCategory;
      if (!matchesCat) return false;
      return !q || sc.title.toLowerCase().includes(q) || sc.url.toLowerCase().includes(q);
    });

    if (filteredShortcuts.length === 0) {
      content.appendChild(
        el(
          'div',
          { className: 'gd-empty-card gd-glass', style: { width: '100%' } },
          el(
            'span',
            {},
            q
              ? `No apps matched "${currentQuery}".`
              : 'No shortcuts in this category yet. Click "+ Add" to add one.',
          ),
        ),
      );
      return;
    }

    content.appendChild(
      el(
        'div',
        { className: 'gd-launcher__meta' },
        el('span', {}, `${filteredShortcuts.length} ${filteredShortcuts.length === 1 ? 'app' : 'apps'}`),
        el('span', {}, 'Right-click for options • Drag to reorder'),
      ),
    );

    const allowDrag = !q;

    // Group visually by category when viewing "All"
    if (currentCategory === 'all') {
      const groups = new Map();
      for (const sc of filteredShortcuts) {
        const catId = inferShortcutCategory(sc, workspace.customCategories);
        if (!groups.has(catId)) groups.set(catId, []);
        groups.get(catId).push(sc);
      }

      for (const catDef of allCategories) {
        if (catDef.id === 'all') continue;
        const items = groups.get(catDef.id);
        if (!items || items.length === 0) continue;

        const grid = el('div', {
          className: 'gd-launcher__grid',
          style: { gridTemplateColumns: `repeat(${settings.desktop.launcherColumns}, minmax(0, 1fr))` },
        });
        for (const sc of items) {
          grid.appendChild(createTile(sc, allowDrag));
        }

        content.appendChild(
          el(
            'section',
            { className: 'gd-launcher__group' },
            el(
              'h3',
              { className: 'gd-launcher__group-header' },
              el('span', {}, catDef.label),
              el('span', { className: 'gd-launcher__group-count' }, String(items.length)),
            ),
            grid,
          ),
        );
      }
      return;
    }

    const grid = el('div', {
      className: 'gd-launcher__grid',
      style: { gridTemplateColumns: `repeat(${settings.desktop.launcherColumns}, minmax(0, 1fr))` },
    });
    for (const sc of filteredShortcuts) {
      grid.appendChild(createTile(sc, allowDrag));
    }
    content.appendChild(grid);
  };

  const searchInput = el('input', {
    type: 'search',
    placeholder: 'Search apps and shortcuts...',
    value: currentQuery,
    'aria-label': 'Filter launcher shortcuts',
    onInput: (e) => {
      currentQuery = e.target.value;
      onFilterChange(currentQuery);
      renderGrid();
    },
  });

  root.appendChild(
    el(
      'div',
      { className: 'gd-launcher__toolbar' },
      el('div', { className: 'gd-launcher__search' }, icon('search', 15, 2), searchInput),
      el(
        'div',
        { className: 'gd-launcher__toolbar-actions' },
        el(
          'button',
          {
            type: 'button',
            className: 'gd-icon-btn',
            title: 'Open Settings',
            'aria-label': 'Open Settings',
            onClick: () => onOpenWindow('settings'),
          },
          icon('settings', 16, 2),
        ),
        el(
          'button',
          {
            type: 'button',
            className: 'gd-btn gd-btn--primary gd-btn--sm gd-launcher__add-btn',
            onClick: () =>
              openShortcutEditorDialog({
                customCategories: workspace.customCategories,
                onCreateCategory,
                onSave: (shortcut) => {
                  const next = [...workspace.shortcuts, { ...shortcut, order: workspace.shortcuts.length }];
                  onShortcutsChange(next);
                  showToast(`Added "${shortcut.title}"`);
                },
              }),
          },
          icon('plus', 14, 2.2),
          el('span', {}, 'Add'),
        ),
      ),
    ),
  );

  renderCategoryPills();
  renderGrid();
  root.appendChild(catsBar);
  root.appendChild(content);
  return root;
}
