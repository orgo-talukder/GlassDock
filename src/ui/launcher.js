import { el, showToast } from '../utils/dom.js';
import { openValidatedUrl } from '../services/chrome-api.js';
import { buildShortcut, reorderShortcuts } from '../features/shortcuts.js';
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
 */
export function openShortcutEditorDialog({ existing = null, onSave }) {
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
    el('div', { className: 'gd-form-field' }, el('label', { className: 'gd-form-label' }, 'Title'), titleInput),
    el('div', { className: 'gd-form-field' }, el('label', { className: 'gd-form-label' }, 'Website URL (http/https only)'), urlInput),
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

  backdrop.appendChild(form);
  document.body.appendChild(backdrop);
  titleInput.focus();
}

export function renderLauncherContent({
  settings,
  workspace,
  filterQuery,
  onFilterChange,
  onShortcutsChange,
  onOpenWindow,
}) {
  closeActiveContextMenu();

  const root = el('div', { className: 'gd-launcher' });

  const searchInput = el('input', {
    type: 'search',
    placeholder: 'Search apps and shortcuts...',
    value: filterQuery,
    'aria-label': 'Filter launcher shortcuts',
    onInput: (e) => onFilterChange(e.target.value),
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

  const content = el('div', { className: 'gd-launcher__content' });
  const q = filterQuery.trim().toLowerCase();

  const filteredShortcuts = workspace.shortcuts.filter(
    (sc) => !q || sc.title.toLowerCase().includes(q) || sc.url.toLowerCase().includes(q),
  );

  if (filteredShortcuts.length === 0) {
    content.appendChild(
      el(
        'div',
        { className: 'gd-empty-card gd-glass', style: { width: '100%' } },
        el(
          'span',
          {},
          q
            ? `No apps matched "${filterQuery}".`
            : 'No shortcuts yet. Click "+ Add" to add your favorite websites.',
        ),
      ),
    );
  } else {
    content.appendChild(
      el(
        'div',
        { className: 'gd-launcher__meta' },
        el('span', {}, `${filteredShortcuts.length} ${filteredShortcuts.length === 1 ? 'app' : 'apps'}`),
        el('span', {}, 'Right-click for options • Drag to reorder'),
      ),
    );

    const grid = el('div', {
      className: 'gd-launcher__grid',
      style: { gridTemplateColumns: `repeat(${settings.desktop.launcherColumns}, minmax(0, 1fr))` },
    });

    let draggedId = null;

    for (const sc of filteredShortcuts) {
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
        draggable: !q,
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
          sc.isPinnedToDock ? el('span', { className: 'gd-app-tile__pin-dot', title: 'Pinned to Dock', 'aria-hidden': 'true' }) : null,
          el('span', { className: 'gd-app-tile__name' }, sc.title),
        ),
      );

      grid.appendChild(tile);
    }

    content.appendChild(grid);
  }

  root.appendChild(content);
  return root;
}
