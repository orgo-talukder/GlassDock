import { el } from '../utils/dom.js';
import { icon } from './icons.js';

function getViewport() {
  if (typeof window === 'undefined') return { width: 1280, height: 800 };
  return { width: window.innerWidth, height: window.innerHeight };
}

const BOTTOM_DOCK_CLEARANCE = 96;

export function clampWindowBounds(bounds, minBounds, viewport = getViewport()) {
  const maxHeight = Math.max(240, viewport.height - BOTTOM_DOCK_CLEARANCE - 16);
  const width = Math.max(minBounds.width, Math.min(bounds.width, viewport.width - 16));
  const height = Math.max(Math.min(minBounds.height, maxHeight), Math.min(bounds.height, maxHeight));
  const x = Math.max(8, Math.min(bounds.x, Math.max(8, viewport.width - width - 8)));
  const maxY = Math.max(8, viewport.height - height - BOTTOM_DOCK_CLEARANCE);
  const y = Math.max(12, Math.min(bounds.y, maxY));
  return { x, y, width, height };
}

function centeredBounds(width, height, offsetY = -12) {
  const vp = getViewport();
  const maxW = Math.max(320, vp.width - 32);
  const maxH = Math.max(300, vp.height - BOTTOM_DOCK_CLEARANCE - 32);
  const w = Math.min(width, maxW);
  const h = Math.min(height, maxH);
  return clampWindowBounds(
    {
      x: Math.round((vp.width - w) / 2),
      y: Math.round(Math.max(16, (vp.height - BOTTOM_DOCK_CLEARANCE - h) / 2 + offsetY)),
      width: w,
      height: h,
    },
    { width: Math.min(w, 420), height: Math.min(h, 300) },
    vp,
  );
}

export function createInitialWindowState() {
  const settingsBounds = centeredBounds(860, 560, 0);
  const launcherBounds = centeredBounds(820, 520, 0);

  return {
    focusedId: null,
    topZIndex: 100,
    windows: {
      settings: {
        id: 'settings',
        title: 'Settings',
        iconName: 'settings',
        open: false,
        minimized: false,
        maximized: false,
        zIndex: 100,
        bounds: settingsBounds,
        restoreBounds: { ...settingsBounds },
        minBounds: { width: 540, height: 400 },
        resizable: true,
        minimizable: true,
        maximizable: true,
      },
      launcher: {
        id: 'launcher',
        title: 'Launchpad',
        iconName: 'grid',
        open: false,
        minimized: false,
        maximized: false,
        zIndex: 100,
        bounds: launcherBounds,
        restoreBounds: { ...launcherBounds },
        minBounds: { width: 440, height: 340 },
        resizable: false,
        minimizable: true,
        maximizable: false,
      },
    },
  };
}

/**
 * Pure reducer for window state transitions (easy to unit test).
 */
export function windowReducer(state, action, viewport = getViewport()) {
  if (action.type === 'MINIMIZE_ALL') {
    const nextWindows = { ...state.windows };
    for (const key of Object.keys(nextWindows)) {
      if (nextWindows[key].open) {
        nextWindows[key] = { ...nextWindows[key], minimized: true };
      }
    }
    return { ...state, windows: nextWindows, focusedId: null };
  }

  const target = state.windows[action.id];
  if (!target) return state;

  switch (action.type) {
    case 'OPEN': {
      const nextZ = state.topZIndex + 1;
      return {
        topZIndex: nextZ,
        focusedId: action.id,
        windows: {
          ...state.windows,
          [action.id]: {
            ...target,
            open: true,
            minimized: false,
            zIndex: nextZ,
            bounds: target.maximized
              ? target.bounds
              : clampWindowBounds(target.bounds, target.minBounds, viewport),
          },
        },
      };
    }

    case 'CLOSE': {
      const nextWindows = {
        ...state.windows,
        [action.id]: {
          ...target,
          open: false,
          minimized: false,
          maximized: false,
        },
      };
      const remaining = Object.values(nextWindows)
        .filter((w) => w.open && !w.minimized)
        .sort((a, b) => b.zIndex - a.zIndex);
      return {
        ...state,
        windows: nextWindows,
        focusedId: remaining[0] ? remaining[0].id : null,
      };
    }

    case 'MINIMIZE': {
      if (!target.minimizable) return state;
      const nextWindows = {
        ...state.windows,
        [action.id]: { ...target, minimized: true },
      };
      const remaining = Object.values(nextWindows)
        .filter((w) => w.open && !w.minimized)
        .sort((a, b) => b.zIndex - a.zIndex);
      return {
        ...state,
        windows: nextWindows,
        focusedId: remaining[0] ? remaining[0].id : null,
      };
    }

    case 'RESTORE': {
      const nextZ = state.topZIndex + 1;
      return {
        topZIndex: nextZ,
        focusedId: action.id,
        windows: {
          ...state.windows,
          [action.id]: {
            ...target,
            open: true,
            minimized: false,
            zIndex: nextZ,
          },
        },
      };
    }

    case 'TOGGLE_MAXIMIZE': {
      if (!target.maximizable) return state;
      const nextZ = state.topZIndex + 1;
      if (target.maximized) {
        return {
          topZIndex: nextZ,
          focusedId: action.id,
          windows: {
            ...state.windows,
            [action.id]: {
              ...target,
              maximized: false,
              zIndex: nextZ,
              bounds: clampWindowBounds(target.restoreBounds, target.minBounds, viewport),
            },
          },
        };
      }
      return {
        topZIndex: nextZ,
        focusedId: action.id,
        windows: {
          ...state.windows,
          [action.id]: {
            ...target,
            maximized: true,
            minimized: false,
            zIndex: nextZ,
            restoreBounds: { ...target.bounds },
          },
        },
      };
    }

    case 'FOCUS': {
      if (state.focusedId === action.id && target.zIndex === state.topZIndex) {
        return state;
      }
      const nextZ = state.topZIndex + 1;
      return {
        topZIndex: nextZ,
        focusedId: action.id,
        windows: {
          ...state.windows,
          [action.id]: { ...target, zIndex: nextZ },
        },
      };
    }

    case 'SET_BOUNDS': {
      if (target.maximized) return state;
      const nextBounds = clampWindowBounds(action.bounds, target.minBounds, viewport);
      return {
        ...state,
        windows: {
          ...state.windows,
          [action.id]: { ...target, bounds: nextBounds },
        },
      };
    }

    default:
      return state;
  }
}

/**
 * Renders a simulated window frame with drag, resize, close, minimize, maximize/restore.
 */
export function renderWindowFrame({
  windowState,
  focused,
  dockPosition,
  contentEl,
  onDispatch,
}) {
  if (!windowState.open || windowState.minimized) return null;

  const frame = el('section', {
    className: [
      'gd-window',
      'gd-glass',
      focused ? 'gd-window--focused' : '',
      windowState.maximized ? 'gd-window--maximized' : '',
    ]
      .filter(Boolean)
      .join(' '),
    role: 'dialog',
    'aria-label': windowState.title,
    'aria-modal': 'false',
    style: { zIndex: String(windowState.zIndex) },
    onMouseDown: (e) => {
      if (e.target.closest('.gd-window__titlebar') || e.target.closest('.gd-resize')) {
        return;
      }
      if (!focused) onDispatch({ type: 'FOCUS', id: windowState.id });
    },
  });

  const applyFrameBounds = (bounds) => {
    if (windowState.maximized) {
      frame.style.left = dockPosition === 'left' ? '92px' : '14px';
      frame.style.right = dockPosition === 'right' ? '92px' : '14px';
      frame.style.top = '14px';
      frame.style.bottom = dockPosition === 'bottom' ? '92px' : '14px';
      frame.style.width = 'auto';
      frame.style.height = 'auto';
    } else {
      frame.style.right = 'auto';
      frame.style.bottom = 'auto';
      frame.style.left = `${bounds.x}px`;
      frame.style.top = `${bounds.y}px`;
      frame.style.width = `${bounds.width}px`;
      frame.style.height = `${bounds.height}px`;
    }
  };
  applyFrameBounds(windowState.bounds);

  let interaction = null;

  const onPointerMove = (e) => {
    if (!interaction) return;
    const dx = e.clientX - interaction.startX;
    const dy = e.clientY - interaction.startY;
    const sb = interaction.startBounds;

    if (interaction.kind === 'drag') {
      const next = clampWindowBounds(
        { ...sb, x: sb.x + dx, y: sb.y + dy },
        windowState.minBounds,
      );
      interaction.latestBounds = next;
      applyFrameBounds(next);
      return;
    }

    if (interaction.kind === 'resize') {
      let { x, y, width, height } = sb;
      const minW = windowState.minBounds.width;
      const minH = windowState.minBounds.height;
      if (interaction.dir.includes('e')) width = Math.max(minW, sb.width + dx);
      if (interaction.dir.includes('s')) height = Math.max(minH, sb.height + dy);
      if (interaction.dir.includes('w')) {
        const nextW = Math.max(minW, sb.width - dx);
        x = sb.x + (sb.width - nextW);
        width = nextW;
      }
      const next = clampWindowBounds({ x, y, width, height }, windowState.minBounds);
      interaction.latestBounds = next;
      applyFrameBounds(next);
    }
  };

  const cleanupInteractionListeners = () => {
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', onPointerUp);
  };

  const onPointerUp = () => {
    if (!interaction) return;
    const finished = interaction;
    interaction = null;
    cleanupInteractionListeners();
    if (finished.latestBounds) {
      onDispatch({ type: 'SET_BOUNDS', id: windowState.id, bounds: finished.latestBounds });
    }
    if (!focused) {
      onDispatch({ type: 'FOCUS', id: windowState.id });
    }
  };

  const startInteraction = (kind, dir, e) => {
    cleanupInteractionListeners();
    interaction = {
      kind,
      dir,
      startX: e.clientX,
      startY: e.clientY,
      startBounds: { ...windowState.bounds },
      latestBounds: null,
    };
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
  };

  const titlebar = el(
    'div',
    {
      className: 'gd-window__titlebar',
      onPointerDown: (e) => {
        if (windowState.maximized || e.button !== 0 || window.innerWidth <= 720) return;
        if (e.target.closest('button')) return;
        e.preventDefault();
        startInteraction('drag', null, e);
      },
      onDblClick: () => {
        if (windowState.maximizable) {
          onDispatch({ type: 'TOGGLE_MAXIMIZE', id: windowState.id });
        }
      },
    },
    el(
      'div',
      { className: 'gd-window__controls', 'aria-label': 'Window controls' },
      el(
        'button',
        {
          type: 'button',
          className: 'gd-win-dot gd-win-dot--close',
          'aria-label': `Close ${windowState.title}`,
          title: `Close ${windowState.title}`,
          onClick: () => onDispatch({ type: 'CLOSE', id: windowState.id }),
        },
        icon('close', 8, 3),
      ),
      windowState.minimizable &&
        el(
          'button',
          {
            type: 'button',
            className: 'gd-win-dot gd-win-dot--min',
            'aria-label': `Minimize ${windowState.title}`,
            title: `Minimize ${windowState.title}`,
            onClick: () => onDispatch({ type: 'MINIMIZE', id: windowState.id }),
          },
          icon('minus', 8, 3),
        ),
      windowState.maximizable &&
        el(
          'button',
          {
            type: 'button',
            className: 'gd-win-dot gd-win-dot--max',
            'aria-label': windowState.maximized
              ? `Restore ${windowState.title}`
              : `Maximize ${windowState.title}`,
            title: windowState.maximized ? 'Restore' : 'Maximize',
            onClick: () => onDispatch({ type: 'TOGGLE_MAXIMIZE', id: windowState.id }),
          },
          icon(windowState.maximized ? 'restore' : 'maximize', 7, 2.8),
        ),
    ),
    el(
      'div',
      { className: 'gd-window__title' },
      icon(windowState.iconName, 15, 2),
      el('span', {}, windowState.title),
    ),
  );

  const body = el('div', { className: 'gd-window__body' }, contentEl);
  frame.appendChild(titlebar);
  frame.appendChild(body);

  if (windowState.resizable && !windowState.maximized) {
    for (const dir of ['e', 'w', 's', 'se']) {
      const handle = el('div', {
        className: `gd-resize gd-resize--${dir}`,
        'aria-hidden': 'true',
        onPointerDown: (e) => {
          if (e.button !== 0 || window.innerWidth <= 720) return;
          e.stopPropagation();
          e.preventDefault();
          startInteraction('resize', dir, e);
        },
      });
      frame.appendChild(handle);
    }
  }

  return frame;
}
