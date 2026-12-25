import { clearElement, el, showToast } from '../utils/dom.js';
import { formatDate, formatTime, getGreeting } from '../utils/date-time.js';
import {
  clearAllLocalData,
  loadSettings,
  loadWorkspace,
  resetSettings,
  saveSettings,
  saveWorkspace,
} from '../services/storage.js';
import { createDefaultWorkspace } from '../services/migrations.js';
import { applyAppearance } from '../features/appearance.js';
import { applyWallpaper } from '../features/wallpapers.js';
import {
  createInitialWindowState,
  renderWindowFrame,
  windowReducer,
} from './window-manager.js';
import { renderDesktop, renderOnboardingDialog } from './desktop.js';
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
  const dateText = formatDate(now, state.settings.general.dateFormat);
  const greetingText = getGreeting(now.getHours(), state.settings.general.greetingName);

  const heroTime = document.querySelector('[data-clock="hero"]');
  if (heroTime) heroTime.textContent = timeText;
  const heroDate = document.querySelector('[data-date="hero"]');
  if (heroDate) heroDate.textContent = dateText;
  const heroGreeting = document.querySelector('[data-greeting="hero"]');
  if (heroGreeting) heroGreeting.textContent = greetingText;

  const widgetTime = document.querySelector('.gd-widget__clock-time');
  if (widgetTime) widgetTime.textContent = timeText;
  const widgetDate = document.querySelector('.gd-widget__clock-date');
  if (widgetDate) widgetDate.textContent = dateText;
}

function startClockTicker() {
  if (state.clockTimerId) {
    window.clearInterval(state.clockTimerId);
  }
  state.clockTimerId = window.setInterval(updateClockInPlace, 1000);
}

function renderDesktopOnly() {
  clearElement(desktopSlot);
  desktopSlot.appendChild(
    renderDesktop({
      settings: state.settings,
      workspace: state.workspace,
      now: new Date(),
      onOpenWindow: (id) => dispatchWindow({ type: 'OPEN', id }),
      onNotesChange: (notes) => updateWorkspace({ ...state.workspace, notes }),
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
    }),
  );
}

function renderWindowsOnly() {
  const { windows, focusedId } = state.windowState;
  const previouslyVisible = new Set(
    Array.from(windowLayerEl.querySelectorAll('.gd-window')).map((n) => n.dataset.winId),
  );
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
        renderWindowsOnly();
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
}

function renderOnboardingOnly() {
  clearElement(onboardingSlot);
  if (state.settings.onboardingCompleted) return;

  onboardingSlot.appendChild(
    renderOnboardingDialog({
      settings: state.settings,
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

function dispatchWindow(action) {
  state.windowState = windowReducer(state.windowState, action);
  renderWindowsOnly();
  renderDockOnly();
}

async function updateSettings(patch) {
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
  renderAll();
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

  // Keep System theme in sync with OS changes
  if (typeof window.matchMedia === 'function') {
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    mq.addEventListener('change', () => {
      if (state.settings && state.settings.appearance.theme === 'system') {
        applyAppearance(state.settings.appearance);
      }
    });
  }
}

bootstrap();
