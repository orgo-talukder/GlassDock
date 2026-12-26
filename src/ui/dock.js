import { el, showToast } from '../utils/dom.js';
import { openValidatedUrl } from '../services/chrome-api.js';
import { createShortcutIconElement } from './brand-icons.js';
import { createLaunchpadDockIcon, createSettingsDockIcon, icon } from './icons.js';

let activeDockMenuCleanup = null;

function closeDockContextMenu() {
  if (typeof activeDockMenuCleanup === 'function') {
    activeDockMenuCleanup();
    activeDockMenuCleanup = null;
  }
}

function openDockContextMenu({ x, y, items }) {
  closeDockContextMenu();

  const menu = el('div', {
    className: 'gd-dock-menu gd-glass',
    role: 'menu',
    'aria-label': 'Dock options',
  });

  for (const item of items) {
    if (item.divider) {
      menu.appendChild(el('div', { className: 'gd-dock-menu__divider', role: 'separator' }));
      continue;
    }
    menu.appendChild(
      el(
        'button',
        {
          type: 'button',
          role: 'menuitem',
          className: `gd-dock-menu__item ${item.danger ? 'gd-dock-menu__item--danger' : ''}`,
          onClick: () => {
            closeDockContextMenu();
            item.onSelect();
          },
        },
        icon(item.iconName, 14, 2),
        el('span', {}, item.label),
      ),
    );
  }

  menu.style.visibility = 'hidden';
  document.body.appendChild(menu);

  const rect = menu.getBoundingClientRect();
  const left = Math.max(8, Math.min(x, window.innerWidth - rect.width - 8));
  const top = Math.max(8, Math.min(y, window.innerHeight - rect.height - 8));
  menu.style.left = `${left}px`;
  menu.style.top = `${top}px`;
  menu.style.visibility = 'visible';

  const onOutside = (e) => {
    if (!menu.contains(e.target)) closeDockContextMenu();
  };
  const onKey = (e) => {
    if (e.key === 'Escape') closeDockContextMenu();
  };

  window.addEventListener('pointerdown', onOutside, true);
  window.addEventListener('keydown', onKey, true);
  window.addEventListener('resize', closeDockContextMenu);

  activeDockMenuCleanup = () => {
    window.removeEventListener('pointerdown', onOutside, true);
    window.removeEventListener('keydown', onKey, true);
    window.removeEventListener('resize', closeDockContextMenu);
    menu.remove();
  };
}

function dockButton({ className, label, iconNode, active, shortcutId, onClick, onContextMenu }) {
  return el(
    'button',
    {
      type: 'button',
      className: `gd-dock__item ${className}`.trim(),
      'aria-label': label,
      dataset: shortcutId ? { shortcutId } : undefined,
      onClick,
      onContextMenu,
    },
    iconNode,
    el('span', { className: 'gd-dock__tooltip', 'aria-hidden': 'true' }, label),
    active && el('span', { className: 'gd-dock__dot', 'aria-hidden': 'true' }),
  );
}

/**
 * Enables silky-smooth macOS-style pointer drag-and-drop reordering for pinned Dock icons.
 * Uses layout midpoints + FLIP sibling animations and window-level listeners.
 */
function attachDockReorder({
  nav,
  btn,
  shortcut,
  isVertical,
  isLocked,
  onReorderPinned,
  suppressNextClick,
}) {
  btn.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;

    const startX = e.clientX;
    const startY = e.clientY;
    let dragging = false;
    let lastClientPos = isVertical ? e.clientY : e.clientX;
    let startPointerOffset = 0;

    const getPinnedButtons = () =>
      Array.from(nav.querySelectorAll('.gd-dock__item[data-shortcut-id]'));

    const playFlip = (nodes, beforeRects) => {
      for (const node of nodes) {
        if (node === btn) continue;
        const prev = beforeRects.get(node);
        if (!prev) continue;
        const next = node.getBoundingClientRect();
        const dx = prev.left - next.left;
        const dy = prev.top - next.top;
        if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) continue;
        node.style.transition = 'none';
        node.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
        // Force layout reflow once so the transition runs smoothly
        node.getBoundingClientRect();
        node.style.transition = 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)';
        node.style.transform = '';
      }
    };

    const onMove = (ev) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (!dragging) {
        if (Math.hypot(dx, dy) < 5) return;
        if (isLocked) {
          cleanup();
          showToast('Dock is locked. Right-click Dock to unlock.');
          return;
        }
        dragging = true;
        closeDockContextMenu();
        startPointerOffset = isVertical ? ev.clientY : ev.clientX;
        nav.classList.add('gd-dock--dragging');
        btn.classList.add('gd-dock__item--dragging');
        btn.style.transition = 'none';
      }

      ev.preventDefault();
      lastClientPos = isVertical ? ev.clientY : ev.clientX;

      const siblings = getPinnedButtons();
      const targetBeforeRects = new Map();
      for (const s of siblings) {
        targetBeforeRects.set(s, s.getBoundingClientRect());
      }

      // Compute reorder target strictly from sibling midpoints
      let swapTarget = null;
      let insertAfter = false;
      for (const sib of siblings) {
        if (sib === btn) continue;
        const r = sib.getBoundingClientRect();
        const mid = isVertical ? r.top + r.height / 2 : r.left + r.width / 2;
        if (
          (btn.compareDocumentPosition(sib) & Node.DOCUMENT_POSITION_FOLLOWING) &&
          lastClientPos > mid
        ) {
          swapTarget = sib;
          insertAfter = true;
        } else if (
          (btn.compareDocumentPosition(sib) & Node.DOCUMENT_POSITION_PRECEDING) &&
          lastClientPos < mid
        ) {
          swapTarget = sib;
          insertAfter = false;
          break;
        }
      }

      if (swapTarget) {
        const beforeNodeRect = btn.getBoundingClientRect();
        if (insertAfter) {
          nav.insertBefore(btn, swapTarget.nextSibling);
        } else {
          nav.insertBefore(btn, swapTarget);
        }
        const afterNodeRect = btn.getBoundingClientRect();
        const delta = isVertical
          ? beforeNodeRect.top - afterNodeRect.top
          : beforeNodeRect.left - afterNodeRect.left;
        startPointerOffset -= delta;
        playFlip(getPinnedButtons(), targetBeforeRects);
      }

      const travel = lastClientPos - startPointerOffset;
      btn.style.transform = isVertical
        ? `translate3d(0, ${travel}px, 0) scale(1.12)`
        : `translate3d(${travel}px, -6px, 0) scale(1.12)`;
    };

    const cleanup = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };

    const onUp = () => {
      cleanup();
      if (!dragging) return;

      suppressNextClick(shortcut.id);
      nav.classList.remove('gd-dock--dragging');
      btn.classList.remove('gd-dock__item--dragging');
      btn.style.transition = 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1)';
      btn.style.transform = '';

      window.setTimeout(() => {
        btn.style.transition = '';
        for (const sib of getPinnedButtons()) {
          sib.style.transition = '';
          sib.style.transform = '';
        }
      }, 240);

      const orderedIds = getPinnedButtons()
        .map((n) => n.dataset.shortcutId)
        .filter(Boolean);
      if (typeof onReorderPinned === 'function' && orderedIds.length > 0) {
        onReorderPinned(orderedIds);
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  });
}

export function renderDock({
  dockSettings,
  windows,
  shortcuts,
  openInNewTab,
  onWindowAction,
  onReorderPinned,
  onToggleDockLock,
  onUnpinShortcut,
  onOpenDockSettings,
}) {
  closeDockContextMenu();
  const isVertical = dockSettings.position === 'left' || dockSettings.position === 'right';
  const isLocked = Boolean(dockSettings.locked);
  let suppressedClickId = null;

  const suppressNextClick = (id) => {
    suppressedClickId = id;
    window.setTimeout(() => {
      if (suppressedClickId === id) suppressedClickId = null;
    }, 120);
  };

  const container = el('div', {
    className: [
      'gd-dock-container',
      `gd-dock-container--${dockSettings.position}`,
      dockSettings.autoHide ? 'gd-dock-container--autohide' : '',
    ]
      .filter(Boolean)
      .join(' '),
  });

  const nav = el('nav', {
    className: [
      'gd-dock',
      `gd-dock--${dockSettings.size}`,
      dockSettings.magnification ? 'gd-dock--magnify' : '',
      isLocked ? 'gd-dock--locked' : '',
    ]
      .filter(Boolean)
      .join(' '),
    'aria-label': 'Workspace dock',
    onContextMenu: (e) => {
      if (e.target.closest('.gd-dock__item[data-shortcut-id]')) return;
      e.preventDefault();
      openDockContextMenu({
        x: e.clientX,
        y: e.clientY,
        items: [
          {
            label: isLocked ? 'Unlock Dock Position' : 'Lock Dock Position',
            iconName: isLocked ? 'unlock' : 'lock',
            onSelect: () => onToggleDockLock && onToggleDockLock(!isLocked),
          },
          { divider: true },
          {
            label: 'Dock Settings…',
            iconName: 'sliders',
            onSelect: () => onOpenDockSettings && onOpenDockSettings(),
          },
        ],
      });
    },
  });

  // Built-in core controls (macOS-inspired Launchpad & Settings)
  nav.appendChild(
    dockButton({
      className: 'gd-dock__item--launcher',
      label: windows.launcher.open && windows.launcher.minimized ? 'Restore Launchpad' : 'Launchpad',
      iconNode: createLaunchpadDockIcon(32),
      active: windows.launcher.open,
      onClick: () => {
        if (windows.launcher.open && !windows.launcher.minimized) {
          onWindowAction({ type: 'MINIMIZE', id: 'launcher' });
        } else {
          onWindowAction({ type: 'OPEN', id: 'launcher' });
        }
      },
    }),
  );

  nav.appendChild(
    dockButton({
      className: 'gd-dock__item--settings',
      label: windows.settings.open && windows.settings.minimized ? 'Restore Settings' : 'Settings',
      iconNode: createSettingsDockIcon(34),
      active: windows.settings.open,
      onClick: () => {
        if (windows.settings.open && !windows.settings.minimized) {
          onWindowAction({ type: 'MINIMIZE', id: 'settings' });
        } else {
          onWindowAction({ type: 'OPEN', id: 'settings' });
        }
      },
    }),
  );

  // User-pinned website shortcuts (draggable to reorder when unlocked)
  const pinned = dockSettings.showPinnedShortcuts
    ? shortcuts.filter((s) => s.isPinnedToDock)
    : [];

  if (pinned.length > 0) {
    nav.appendChild(el('div', { className: 'gd-dock__divider', 'aria-hidden': 'true' }));
    for (const sc of pinned) {
      const iconEl = createShortcutIconElement(sc, 'gd-dock__initial', 24);
      const btn = dockButton({
        className: 'gd-dock__item--pinned',
        label: sc.title,
        iconNode: iconEl,
        active: false,
        shortcutId: sc.id,
        onClick: () => {
          if (suppressedClickId === sc.id) {
            suppressedClickId = null;
            return;
          }
          openValidatedUrl(sc.url, openInNewTab);
        },
        onContextMenu: (e) => {
          e.preventDefault();
          e.stopPropagation();
          openDockContextMenu({
            x: e.clientX,
            y: e.clientY,
            items: [
              {
                label: `Open ${sc.title}`,
                iconName: 'externalLink',
                onSelect: () => openValidatedUrl(sc.url, openInNewTab),
              },
              { divider: true },
              {
                label: isLocked ? 'Unlock Dock Position' : 'Lock Dock Position',
                iconName: isLocked ? 'unlock' : 'lock',
                onSelect: () => onToggleDockLock && onToggleDockLock(!isLocked),
              },
              {
                label: 'Unpin from Dock',
                iconName: 'pinOff',
                danger: true,
                onSelect: () => onUnpinShortcut && onUnpinShortcut(sc.id),
              },
            ],
          });
        },
      });
      if (iconEl.style.background) {
        btn.style.background = iconEl.style.background;
        iconEl.style.background = 'transparent';
      }
      attachDockReorder({
        nav,
        btn,
        shortcut: sc,
        isVertical,
        isLocked,
        onReorderPinned,
        suppressNextClick,
      });
      nav.appendChild(btn);
    }
  }

  // Minimized windows restore directly via their own Dock icons
  const minimized = dockSettings.showMinimizedWindows
    ? Object.values(windows).filter(
        (w) => w.open && w.minimized && w.id !== 'settings' && w.id !== 'launcher',
      )
    : [];

  if (minimized.length > 0) {
    nav.appendChild(el('div', { className: 'gd-dock__divider', 'aria-hidden': 'true' }));
    for (const win of minimized) {
      nav.appendChild(
        dockButton({
          className: 'gd-dock__item--minimized',
          label: `Restore ${win.title}`,
          iconNode: icon(win.iconName || 'window', 19, 2),
          active: true,
          onClick: () => onWindowAction({ type: 'RESTORE', id: win.id }),
        }),
      );
    }
  }

  container.appendChild(nav);
  return container;
}
