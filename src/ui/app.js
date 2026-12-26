import { clearElement, el, showToast } from '../utils/dom.js';
import { formatDate, formatTime, formatTimeParts, getGreeting } from '../utils/date-time.js';
import {
  clearAllLocalData,
  loadSettings,
  loadWorkspace,
  resetSettings,
  saveSettings,
  saveWorkspace,
} from '../services/storage.js';
import { createDefaultWorkspace } from '../services/migrations.js';
import { applyAppearance, updateTabFavicon } from '../features/appearance.js';
import { applyWallpaper } from '../features/wallpapers.js';
import {
  createInitialWindowState,
  renderWindowFrame,
  windowReducer,
} from './window-manager.js';
import { renderDesktop, renderOnboardingDialog } from './desktop.js';
import { updateWorldClockInPlace } from './widgets.js';
import { renderDock } from './dock.js';
import { renderLauncherContent } from './launcher.js';
import { renderSettingsContent } from './settings.js';

const appRoot = document.getElementById('app');

const state = {
  settings: null,
  workspace: null,
  windowState: createInitialWindowState(),
  settingsCategory: 'appearance',
  settingsSearch: '',
  launcherFilter: '',
  launcherCategory: 'all',
  clockTimerId: null,
};

let wallpaperEl = null;
let wallpaperDimEl = null;
let desktopSlot = null;
let windowLayerEl = null;
let dockSlot = null;
let onboardingSlot = null;

function ensureShell() {
  clearElement(appRoot);
  wallpaperEl = el('div', { className: 'gd-wallpaper', 'aria-hidden': 'true' });
  wallpaperDimEl = el('div', { className: 'gd-wallpaper__dim', 'aria-hidden': 'true' });
  desktopSlot = el('div', { style: { width: '100%', height: '100%' } });
  windowLayerEl = el('div', { className: 'gd-window-layer' });
  dockSlot = el('div', {});
  onboardingSlot = el('div', {});

  appRoot.appendChild(wallpaperEl);
  appRoot.appendChild(wallpaperDimEl);
  appRoot.appendChild(desktopSlot);
  appRoot.appendChild(windowLayerEl);
  appRoot.appendChild(dockSlot);
  appRoot.appendChild(onboardingSlot);
}

function updateClockInPlace() {
  if (!state.settings) return;
  const now = new Date();
  const timeText = formatTime(now, state.settings.general.timeFormat, state.settings.general.showSeconds);
  const { time: heroDigits, period: heroPeriod } = formatTimeParts(
    now,
    state.settings.general.timeFormat,
    state.settings.general.showSeconds,
  );
  const dateText = formatDate(now, state.settings.general.dateFormat);
  const greetingText = getGreeting(now.getHours(), state.settings.general.greetingName);

  const heroTimeMain = document.querySelector('[data-clock-main="hero"]');
  const heroTimePeriod = document.querySelector('[data-clock-period="hero"]');
  if (heroTimeMain) {
    heroTimeMain.textContent = heroDigits;
    if (heroTimePeriod) {
      heroTimePeriod.textContent = heroPeriod;
      heroTimePeriod.style.display = heroPeriod ? '' : 'none';
    }
  } else {
    const heroTime = document.querySelector('[data-clock="hero"]');
    if (heroTime) heroTime.textContent = timeText;
  }
  const heroDate = document.querySelector('[data-date="hero"]');
  if (heroDate) heroDate.textContent = dateText;
  const heroGreeting = document.querySelector('[data-greeting="hero"]');
  if (heroGreeting) heroGreeting.textContent = greetingText;

  const widgetTime = document.querySelector('.gd-widget__clock-time');
  if (widgetTime) widgetTime.textContent = timeText;
  const widgetDate = document.querySelector('.gd-widget__clock-date');
  if (widgetDate) widgetDate.textContent = dateText;
  updateWorldClockInPlace(now, state.settings.general.timeFormat);
}

function startClockTicker() {
  if (state.clockTimerId) {
    window.clearInterval(state.clockTimerId);
  }
  state.clockTimerId = window.setInterval(updateClockInPlace, 1000);
}

function renderDesktopOnly() {
  clearElement(desktopSlot);
  // Remove any previously portaled menus or dragged floating widgets attached to body
  document.querySelectorAll('body > .gd-engine-menu').forEach((n) => n.remove());
  document.querySelectorAll('body > .gd-widget--floating').forEach((n) => n.remove());
  desktopSlot.appendChild(
    renderDesktop({
      settings: state.settings,
      workspace: state.workspace,
      now: new Date(),
      onOpenWindow: (id) => dispatchWindow({ type: 'OPEN', id }),
      onNotesChange: (notes) => updateWorkspace({ ...state.workspace, notes }),
      onUpdateWidget: (widgetId, patch) => {
        const nextWidgets = state.workspace.widgets.map((w) =>
          w.id === widgetId ? { ...w, ...patch } : w,
        );
        updateWorkspace({ ...state.workspace, widgets: nextWidgets });
      },
      onSearchProviderChange: async (providerId) => {
        await updateSettings({ search: { ...state.settings.search, providerId } });
        const input = desktopSlot.querySelector('.gd-search__input');
        if (input) input.focus();
      },
      onOpenSearchSettings: () => {
        state.settingsCategory = 'search';
        dispatchWindow({ type: 'OPEN', id: 'settings' });
      },
    }),
  );
}

function renderDockOnly() {
  clearElement(dockSlot);
  dockSlot.appendChild(
    renderDock({
      dockSettings: state.settings.dock,
      windows: state.windowState.windows,
      shortcuts: state.workspace.shortcuts,
      openInNewTab: state.settings.search.openInNewTab,
      onWindowAction: dispatchWindow,
      onReorderPinned: (orderedIds) => {
        const byId = new Map(state.workspace.shortcuts.map((s) => [s.id, s]));
        const reorderedPinned = orderedIds.map((id) => byId.get(id)).filter(Boolean);
        if (reorderedPinned.length === 0) return;
        let pIdx = 0;
        const nextShortcuts = state.workspace.shortcuts
          .map((s) => (s.isPinnedToDock ? reorderedPinned[pIdx++] || s : s))
          .map((s, idx) => ({ ...s, order: idx }));
        updateWorkspace({ ...state.workspace, shortcuts: nextShortcuts });
      },
      onToggleDockLock: (nextLocked) => {
        updateSettings({ dock: { ...state.settings.dock, locked: nextLocked } });
        showToast(nextLocked ? 'Dock position locked.' : 'Dock position unlocked.');
      },
      onUnpinShortcut: (shortcutId) => {
        const nextShortcuts = state.workspace.shortcuts.map((s) =>
          s.id === shortcutId ? { ...s, isPinnedToDock: false, updatedAt: Date.now() } : s,
        );
        updateWorkspace({ ...state.workspace, shortcuts: nextShortcuts });
        showToast('Removed from Dock.');
      },
      onOpenDockSettings: () => {
        state.settingsCategory = 'dock';
        dispatchWindow({ type: 'OPEN', id: 'settings' });
      },
    }),
  );
}

function renderWindowsOnly({ resetSettingsContentScroll = false } = {}) {
  const { windows, focusedId } = state.windowState;
  const previouslyVisible = new Set(
    Array.from(windowLayerEl.querySelectorAll('.gd-window')).map((n) => n.dataset.winId),
  );

  // Preserve scroll positions across re-renders so Settings/Launchpad never jump to top
  const prevSettingsContent = windowLayerEl.querySelector('.gd-settings__content');
  const prevSettingsSidebar = windowLayerEl.querySelector('.gd-settings__sidebar');
  const prevLauncherContent = windowLayerEl.querySelector('.gd-launcher__content');
  const savedScroll = {
    settingsContent: prevSettingsContent ? prevSettingsContent.scrollTop : 0,
    settingsSidebar: prevSettingsSidebar ? prevSettingsSidebar.scrollTop : 0,
    launcherContent: prevLauncherContent ? prevLauncherContent.scrollTop : 0,
  };

  clearElement(windowLayerEl);

  const appendWindowFrame = (winState, contentEl) => {
    const frame = renderWindowFrame({
      windowState: winState,
      focused: focusedId === winState.id,
      dockPosition: state.settings.dock.position,
      contentEl,
      onDispatch: dispatchWindow,
    });
    if (frame) {
      frame.dataset.winId = winState.id;
      if (previouslyVisible.has(winState.id)) {
        frame.style.animation = 'none';
      }
      windowLayerEl.appendChild(frame);
    }
  };

  if (windows.launcher.open && !windows.launcher.minimized) {
    const launcherBody = renderLauncherContent({
      settings: state.settings,
      workspace: state.workspace,
      filterQuery: state.launcherFilter,
      activeCategory: state.launcherCategory,
      onFilterChange: (q) => {
        // Grid updates in-place inside launcher.js — no window re-render or flicker!
        state.launcherFilter = q;
      },
      onCategoryChange: (cat) => {
        state.launcherCategory = cat;
      },
      onShortcutsChange: (shortcuts) => updateWorkspace({ ...state.workspace, shortcuts }),
      onCreateCategory: (cat) => {
        const prev = Array.isArray(state.workspace.customCategories)
          ? state.workspace.customCategories
          : [];
        if (prev.some((c) => c.id === cat.id)) return;
        updateWorkspace({
          ...state.workspace,
          customCategories: [...prev, cat],
        });
      },
      onOpenWindow: (id) => dispatchWindow({ type: 'OPEN', id }),
    });

    appendWindowFrame(windows.launcher, launcherBody);
  }

  if (windows.settings.open && !windows.settings.minimized) {
    const settingsBody = renderSettingsContent({
      settings: state.settings,
      workspace: state.workspace,
      activeCategory: state.settingsCategory,
      searchQuery: state.settingsSearch,
      onCategoryChange: (cat) => {
        state.settingsCategory = cat;
        renderWindowsOnly({ resetSettingsContentScroll: true });
      },
      onSearchChange: (q) => {
        state.settingsSearch = q;
        renderWindowsOnly();
        const input = windowLayerEl.querySelector('.gd-settings__search input');
        if (input) {
          input.focus();
          input.setSelectionRange(q.length, q.length);
        }
      },
      onUpdateSettings: updateSettings,
      onUpdateWorkspace: updateWorkspace,
      onResetSettings: async () => {
        state.settings = await resetSettings();
        applyAllVisuals();
        renderAll();
        showToast('Settings reset to defaults.');
      },
      onClearAllData: async () => {
        const fresh = await clearAllLocalData();
        state.settings = fresh.settings;
        state.workspace = fresh.workspace;
        applyAllVisuals();
        renderAll();
        showToast('All local data cleared.');
      },
    });

    appendWindowFrame(windows.settings, settingsBody);
  }

  // Restore scroll positions immediately for already-open windows
  if (previouslyVisible.has('settings')) {
    const nextSettingsSidebar = windowLayerEl.querySelector('.gd-settings__sidebar');
    if (nextSettingsSidebar) nextSettingsSidebar.scrollTop = savedScroll.settingsSidebar;
    if (!resetSettingsContentScroll) {
      const nextSettingsContent = windowLayerEl.querySelector('.gd-settings__content');
      if (nextSettingsContent) nextSettingsContent.scrollTop = savedScroll.settingsContent;
    }
  }
  if (previouslyVisible.has('launcher')) {
    const nextLauncherContent = windowLayerEl.querySelector('.gd-launcher__content');
    if (nextLauncherContent) nextLauncherContent.scrollTop = savedScroll.launcherContent;
  }
}

function renderOnboardingOnly() {
  clearElement(onboardingSlot);
  if (state.settings.onboardingCompleted) return;

  onboardingSlot.appendChild(
    renderOnboardingDialog({
      settings: state.settings,
      onPreviewTheme: (theme) => {
        applyAppearance({ ...state.settings.appearance, theme });
      },
      onSkip: async () => {
        await updateSettings({ onboardingCompleted: true });
      },
      onComplete: async ({ theme, keepSamples }) => {
        if (!keepSamples) {
          state.workspace = await saveWorkspace(createDefaultWorkspace(false));
        }
        await updateSettings({
          onboardingCompleted: true,
          appearance: { ...state.settings.appearance, theme },
        });
        showToast('Workspace ready!');
      },
    }),
  );
}

function applyAllVisuals() {
  applyAppearance(state.settings.appearance);
  applyWallpaper(wallpaperEl, wallpaperDimEl, state.settings.desktop);
}

function renderAll() {
  renderDesktopOnly();
  renderWindowsOnly();
  renderDockOnly();
  renderOnboardingOnly();
}

const pendingMinimizeTimers = new Map();

function prefersReducedMotion() {
  if (state.settings && state.settings.appearance && state.settings.appearance.reducedMotion) {
    return true;
  }
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function clearPendingMinimize(id) {
  const timer = pendingMinimizeTimers.get(id);
  if (timer) {
    window.clearTimeout(timer);
    pendingMinimizeTimers.delete(id);
  }
  const allTimer = pendingMinimizeTimers.get('__all__');
  if (allTimer) {
    window.clearTimeout(allTimer);
    pendingMinimizeTimers.delete('__all__');
  }
}

function commitWindowAction(action) {
  state.windowState = windowReducer(state.windowState, action);
  renderWindowsOnly();
  renderDockOnly();
}

function dispatchWindow(action) {
  if (action.type === 'OPEN' || action.type === 'RESTORE' || action.type === 'CLOSE') {
    clearPendingMinimize(action.id);
    commitWindowAction(action);
    return;
  }

  if (action.type === 'MINIMIZE') {
    const winEl = windowLayerEl.querySelector(`.gd-window[data-win-id="${action.id}"]`);
    if (!winEl || prefersReducedMotion()) {
      clearPendingMinimize(action.id);
      commitWindowAction(action);
      return;
    }
    if (pendingMinimizeTimers.has(action.id)) return;
    winEl.style.animation = '';
    winEl.classList.add('gd-window--minimizing');
    const timer = window.setTimeout(() => {
      pendingMinimizeTimers.delete(action.id);
      commitWindowAction(action);
    }, 220);
    pendingMinimizeTimers.set(action.id, timer);
    return;
  }

  if (action.type === 'MINIMIZE_ALL') {
    const openEls = Array.from(windowLayerEl.querySelectorAll('.gd-window'));
    if (openEls.length === 0 || prefersReducedMotion()) {
      for (const id of Array.from(pendingMinimizeTimers.keys())) {
        clearPendingMinimize(id);
      }
      commitWindowAction(action);
      return;
    }
    if (pendingMinimizeTimers.has('__all__')) return;
    for (const elNode of openEls) {
      elNode.style.animation = '';
      elNode.classList.add('gd-window--minimizing');
    }
    const timer = window.setTimeout(() => {
      pendingMinimizeTimers.delete('__all__');
      for (const id of Array.from(pendingMinimizeTimers.keys())) {
        clearPendingMinimize(id);
      }
      commitWindowAction(action);
    }, 220);
    pendingMinimizeTimers.set('__all__', timer);
    return;
  }

  commitWindowAction(action);
}

async function updateSettings(patch, { rerenderWindows = true } = {}) {
  const next = {
    ...state.settings,
    ...patch,
    general: patch.general ? { ...state.settings.general, ...patch.general } : state.settings.general,
    appearance: patch.appearance
      ? { ...state.settings.appearance, ...patch.appearance }
      : state.settings.appearance,
    dock: patch.dock ? { ...state.settings.dock, ...patch.dock } : state.settings.dock,
    desktop: patch.desktop ? { ...state.settings.desktop, ...patch.desktop } : state.settings.desktop,
    search: patch.search ? { ...state.settings.search, ...patch.search } : state.settings.search,
  };
  state.settings = await saveSettings(next);
  applyAllVisuals();
  renderDesktopOnly();
  renderDockOnly();
  renderOnboardingOnly();
  if (rerenderWindows) {
    renderWindowsOnly();
  }
}

async function updateWorkspace(nextWorkspace) {
  state.workspace = await saveWorkspace(nextWorkspace);
  renderDesktopOnly();
  renderDockOnly();
  renderWindowsOnly();
}

async function bootstrap() {
  ensureShell();
  const [settings, workspace] = await Promise.all([loadSettings(), loadWorkspace()]);
  state.settings = settings;
  state.workspace = workspace;

  applyAllVisuals();
  renderAll();
  startClockTicker();

  // Minimize open windows when clicking outside them on the desktop
  document.addEventListener('pointerdown', (e) => {
    const hasVisibleWindow = Object.values(state.windowState.windows).some(
      (w) => w.open && !w.minimized,
    );
    if (!hasVisibleWindow) return;

    const target = e.target;
    if (!(target instanceof Element)) return;
    if (
      target.closest('.gd-window') ||
      target.closest('.gd-dock') ||
      target.closest('.gd-dialog-backdrop') ||
      target.closest('.gd-dialog') ||
      target.closest('.gd-ctx-menu') ||
      target.closest('.gd-engine-menu') ||
      target.closest('.gd-provider-menu')
    ) {
      return;
    }

    dispatchWindow({ type: 'MINIMIZE_ALL' });
  });

  // Global keyboard shortcuts: Escape minimizes open window, Cmd/Ctrl+K or typing focuses search
  document.addEventListener('keydown', (e) => {
    const hasModal = Boolean(
      document.querySelector('.gd-dialog-backdrop, .gd-ctx-menu, .gd-provider-menu'),
    );
    const hasEngineMenu = Boolean(
      desktopSlot.querySelector('.gd-engine-menu[style*="flex"]'),
    );

    if (e.key === 'Escape') {
      if (hasModal || hasEngineMenu) return;
      const hasVisibleWindow = Object.values(state.windowState.windows).some(
        (w) => w.open && !w.minimized,
      );
      if (hasVisibleWindow) {
        dispatchWindow({ type: 'MINIMIZE_ALL' });
      }
      return;
    }

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      if (hasModal) return;
      e.preventDefault();
      const hasVisibleWindow = Object.values(state.windowState.windows).some(
        (w) => w.open && !w.minimized,
      );
      if (hasVisibleWindow) return;
      const searchInput = desktopSlot.querySelector('.gd-search__input');
      if (searchInput) searchInput.focus();
      return;
    }

    // Type-to-search on desktop when nothing else is focused
    if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1 || e.key === ' ') return;
    if (hasModal) return;
    const hasVisibleWindow = Object.values(state.windowState.windows).some(
      (w) => w.open && !w.minimized,
    );
    if (hasVisibleWindow) return;
    const active = document.activeElement;
    if (
      active &&
      (active.tagName === 'INPUT' ||
        active.tagName === 'TEXTAREA' ||
        active.tagName === 'SELECT' ||
        active.isContentEditable)
    ) {
      return;
    }
    const searchInput = desktopSlot.querySelector('.gd-search__input');
    if (searchInput) searchInput.focus();
  });

  // Keep System theme & tab favicon in sync with browser/OS color scheme changes
  if (typeof window.matchMedia === 'function') {
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    mq.addEventListener('change', () => {
      updateTabFavicon();
      if (state.settings && state.settings.appearance.theme === 'system') {
        applyAppearance(state.settings.appearance);
      }
    });
  }
}

bootstrap();
