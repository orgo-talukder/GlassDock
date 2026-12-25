import { el } from '../utils/dom.js';
import { openValidatedUrl } from '../services/chrome-api.js';
import { createShortcutIconElement } from './brand-icons.js';
import { createLaunchpadDockIcon, createSettingsDockIcon, icon } from './icons.js';

function dockButton({ className, label, iconNode, active, onClick }) {
  return el(
    'button',
    {
      type: 'button',
      className: `gd-dock__item ${className}`.trim(),
      'aria-label': label,
      onClick,
    },
    iconNode,
    el('span', { className: 'gd-dock__tooltip', 'aria-hidden': 'true' }, label),
    active && el('span', { className: 'gd-dock__dot', 'aria-hidden': 'true' }),
  );
}

export function renderDock({
  dockSettings,
  windows,
  shortcuts,
  openInNewTab,
  onWindowAction,
}) {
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
    ]
      .filter(Boolean)
      .join(' '),
    'aria-label': 'Workspace dock',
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

  // User-pinned website shortcuts
  const pinned = dockSettings.showPinnedShortcuts
    ? shortcuts.filter((s) => s.isPinnedToDock)
    : [];

  if (pinned.length > 0) {
    nav.appendChild(el('div', { className: 'gd-dock__divider', 'aria-hidden': 'true' }));
    for (const sc of pinned) {
      const iconEl = createShortcutIconElement(sc, 'gd-dock__initial', 24);
      const btn = dockButton({
        className: '',
        label: sc.title,
        iconNode: iconEl,
        active: false,
        onClick: () => openValidatedUrl(sc.url, openInNewTab),
      });
      if (iconEl.style.background) {
        btn.style.background = iconEl.style.background;
        iconEl.style.background = 'transparent';
      }
      nav.appendChild(btn);
    }
  }

  // Minimized windows restore directly via their own Dock icons (no duplicate blue tile)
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
