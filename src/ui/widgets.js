import { el, showToast } from '../utils/dom.js';
import { formatDate, formatTime } from '../utils/date-time.js';
import { createId } from '../utils/validation.js';
import { icon } from './icons.js';

export const WIDGET_META = {
  notes: { label: 'Quick Notes', desc: 'Fast reminders and lightweight checklist.' },
  clock: { label: 'Clock & Date', desc: 'Secondary digital clock card.' },
  calendar: { label: 'Mini Calendar', desc: 'Current month grid with today highlighted.' },
  pomodoro: { label: 'Pomodoro Timer', desc: '25 / 5 minute focus timer (works offline).' },
  focus: { label: 'Daily Focus', desc: 'Set one main goal for the day.' },
  worldclock: { label: 'World Clock', desc: 'Compare time across Dhaka, London & New York.' },
  quote: { label: 'Daily Quote', desc: 'Calm rotating inspiration (100% offline).' },
};

const WORLD_CITIES = [
  { label: 'Dhaka', zone: 'Asia/Dhaka' },
  { label: 'London', zone: 'Europe/London' },
  { label: 'New York', zone: 'America/New_York' },
];

const DAILY_QUOTES = [
  { text: 'Simplicity is about subtracting the obvious and adding the meaningful.', author: 'John Maeda' },
  { text: 'Small daily improvements over time lead to stunning results.', author: 'Robin Sharma' },
  { text: 'Focus is a matter of deciding what things you are not going to do.', author: 'John Carmack' },
  { text: 'Do less, but do it with complete attention.', author: 'GlassDesk' },
  { text: 'Clarity of mind comes from clarity of workspace.', author: 'GlassDesk' },
  { text: 'Well begun is half done.', author: 'Aristotle' },
  { text: 'The secret of getting ahead is getting started.', author: 'Mark Twain' },
  { text: 'Quality is never an accident; it is always the result of intelligent effort.', author: 'John Ruskin' },
  { text: 'Progress, not perfection.', author: 'Unknown' },
  { text: 'Calm spaces invite clear thinking.', author: 'GlassDesk' },
];

// In-memory Pomodoro state so ticking survives minor desktop refreshes
const pomodoroState = {
  mode: 'focus', // 'focus' | 'break'
  remainingSec: 25 * 60,
  running: false,
  intervalId: null,
};

function formatTimer(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function getWorldCityTime(date, timeZone, timeFormat) {
  try {
    return new Intl.DateTimeFormat(undefined, {
      timeZone,
      hour: timeFormat === '12h' ? 'numeric' : '2-digit',
      minute: '2-digit',
      hour12: timeFormat === '12h',
    }).format(date);
  } catch {
    return '--:--';
  }
}

export function updateWorldClockInPlace(now, timeFormat) {
  document.querySelectorAll('[data-world-zone]').forEach((node) => {
    const zone = node.dataset.worldZone;
    if (zone) {
      node.textContent = getWorldCityTime(now, zone, timeFormat);
    }
  });
}

let activeWidgetCtxCleanup = null;

export function closeWidgetContextMenu() {
  if (typeof activeWidgetCtxCleanup === 'function') {
    activeWidgetCtxCleanup();
    activeWidgetCtxCleanup = null;
  }
}

function openWidgetContextMenu({ x, y, widget, onUpdateWidget }) {
  closeWidgetContextMenu();
  const isLocked = Boolean(widget.locked);
  const isFloating = typeof widget.x === 'number' && typeof widget.y === 'number';

  const menu = el(
    'div',
    {
      className: 'gd-ctx-menu gd-glass gd-widget-ctx-menu',
      role: 'menu',
      'aria-label': `${WIDGET_META[widget.type]?.label || 'Widget'} options`,
    },
    el(
      'button',
      {
        type: 'button',
        role: 'menuitem',
        className: 'gd-ctx-item',
        onClick: () => {
          closeWidgetContextMenu();
          onUpdateWidget(widget.id, { locked: !isLocked });
          showToast(isLocked ? 'Widget unlocked — drag to move.' : 'Widget locked in place.');
        },
      },
      icon(isLocked ? 'unlock' : 'lock', 14, 2),
      el('span', {}, isLocked ? 'Unlock Position' : 'Lock Position'),
    ),
    isFloating &&
      el(
        'button',
        {
          type: 'button',
          role: 'menuitem',
          className: 'gd-ctx-item',
          onClick: () => {
            closeWidgetContextMenu();
            onUpdateWidget(widget.id, { x: null, y: null, locked: false });
            showToast('Widget position reset.');
          },
        },
        icon('rotateCcw', 14, 2),
        el('span', {}, 'Reset Position'),
      ),
    el('div', { className: 'gd-ctx-divider', role: 'separator' }),
    el(
      'button',
      {
        type: 'button',
        role: 'menuitem',
        className: 'gd-ctx-item gd-ctx-item--danger',
        onClick: () => {
          closeWidgetContextMenu();
          onUpdateWidget(widget.id, { visible: false });
          showToast('Widget hidden. Re-enable in Settings → Widgets.');
        },
      },
      icon('eyeOff', 14, 2),
      el('span', {}, 'Hide Widget'),
    ),
  );

  menu.style.left = `${x}px`;
  menu.style.top = `${y}px`;
  menu.style.visibility = 'hidden';
  document.body.appendChild(menu);

  const rect = menu.getBoundingClientRect();
  menu.style.left = `${Math.max(8, Math.min(x, window.innerWidth - rect.width - 8))}px`;
  menu.style.top = `${Math.max(8, Math.min(y, window.innerHeight - rect.height - 8))}px`;
  menu.style.visibility = 'visible';

  const onOutside = (e) => {
    if (!menu.contains(e.target)) closeWidgetContextMenu();
  };
  const onKey = (e) => {
    if (e.key === 'Escape') closeWidgetContextMenu();
  };
  window.addEventListener('pointerdown', onOutside, true);
  window.addEventListener('keydown', onKey);
  window.addEventListener('resize', closeWidgetContextMenu);

  activeWidgetCtxCleanup = () => {
    window.removeEventListener('pointerdown', onOutside, true);
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('resize', closeWidgetContextMenu);
    menu.remove();
  };
}

function makeWidgetHeader(title, iconName, widget) {
  return el(
    'div',
    { className: 'gd-widget__header' },
    el(
      'span',
      { className: 'gd-widget__title-wrap' },
      el('span', {}, title),
      widget.locked
        ? el(
            'span',
            { className: 'gd-widget__lock-badge', title: 'Locked (Right-click to unlock)' },
            icon('lock', 11, 2.2),
          )
        : null,
    ),
    icon(iconName, 14, 2),
  );
}

function attachWidgetInteractions(card, widget, onUpdateWidget) {
  // Right-click context menu for Lock / Unlock / Reset / Hide
  card.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    e.stopPropagation();
    openWidgetContextMenu({
      x: e.clientX,
      y: e.clientY,
      widget,
      onUpdateWidget,
    });
  });

  // Free drag-to-move on desktop when unlocked
  let drag = null;

  const onMove = (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) < 4) return;
    drag.moved = true;

    const maxX = Math.max(8, window.innerWidth - drag.width - 8);
    const maxY = Math.max(8, window.innerHeight - drag.height - 86);
    const nextX = Math.round(Math.max(8, Math.min(drag.origX + dx, maxX)));
    const nextY = Math.round(Math.max(8, Math.min(drag.origY + dy, maxY)));

    if (!card.classList.contains('gd-widget--floating')) {
      card.style.width = `${drag.width}px`;
      card.classList.add('gd-widget--floating');
      document.body.appendChild(card);
    }
    card.classList.add('gd-widget--dragging');
    card.style.left = `${nextX}px`;
    card.style.top = `${nextY}px`;
    drag.latest = { x: nextX, y: nextY };
  };

  const onUp = () => {
    if (!drag) return;
    const finished = drag;
    drag = null;
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    card.classList.remove('gd-widget--dragging');
    if (finished.moved && finished.latest) {
      onUpdateWidget(widget.id, { x: finished.latest.x, y: finished.latest.y });
    }
  };

  card.addEventListener('pointerdown', (e) => {
    if (widget.locked || e.button !== 0 || window.innerWidth <= 720) return;
    if (e.target.closest('button, input, textarea, select, a, label')) return;

    const rect = card.getBoundingClientRect();
    drag = {
      startX: e.clientX,
      startY: e.clientY,
      origX: rect.left,
      origY: rect.top,
      width: rect.width,
      height: rect.height,
      moved: false,
      latest: null,
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  });
}

function buildCalendarBody(now) {
  const year = now.getFullYear();
  const month = now.getMonth();
  const todayDate = now.getDate();
  const monthLabel = new Intl.DateTimeFormat(undefined, {
    month: 'long',
    year: 'numeric',
  }).format(now);

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const daysHeader = el(
    'div',
    { className: 'gd-cal-grid gd-cal-grid--head' },
    ...['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d) => el('span', {}, d)),
  );

  const cells = [];
  for (let i = 0; i < firstDay; i++) {
    cells.push(el('span', { className: 'gd-cal-cell gd-cal-cell--empty' }));
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(
      el(
        'span',
        { className: `gd-cal-cell ${d === todayDate ? 'gd-cal-cell--today' : ''}` },
        String(d),
      ),
    );
  }

  return [
    el('div', { className: 'gd-cal-month' }, monthLabel),
    daysHeader,
    el('div', { className: 'gd-cal-grid' }, ...cells),
  ];
}

function buildPomodoroBody() {
  const timeDisplay = el('div', { className: 'gd-pomo-time' }, formatTimer(pomodoroState.remainingSec));
  const modeLabel = el('span', { className: 'gd-pomo-mode' }, pomodoroState.mode === 'focus' ? 'Focus' : 'Break');
  const toggleBtn = el(
    'button',
    { type: 'button', className: 'gd-btn gd-btn--primary gd-btn--sm' },
    pomodoroState.running ? 'Pause' : 'Start',
  );

  const syncUi = () => {
    timeDisplay.textContent = formatTimer(pomodoroState.remainingSec);
    modeLabel.textContent = pomodoroState.mode === 'focus' ? 'Focus (25m)' : 'Break (5m)';
    toggleBtn.textContent = pomodoroState.running ? 'Pause' : 'Start';
  };

  const stopInterval = () => {
    if (pomodoroState.intervalId) {
      window.clearInterval(pomodoroState.intervalId);
      pomodoroState.intervalId = null;
    }
    pomodoroState.running = false;
  };

  toggleBtn.addEventListener('click', () => {
    if (pomodoroState.running) {
      stopInterval();
      syncUi();
      return;
    }
    pomodoroState.running = true;
    syncUi();
    pomodoroState.intervalId = window.setInterval(() => {
      if (pomodoroState.remainingSec > 0) {
        pomodoroState.remainingSec -= 1;
        timeDisplay.textContent = formatTimer(pomodoroState.remainingSec);
      } else {
        stopInterval();
        pomodoroState.mode = pomodoroState.mode === 'focus' ? 'break' : 'focus';
        pomodoroState.remainingSec = pomodoroState.mode === 'focus' ? 25 * 60 : 5 * 60;
        syncUi();
        showToast(pomodoroState.mode === 'break' ? 'Focus session complete! Take a break.' : 'Break finished! Ready to focus.');
      }
    }, 1000);
  });

  const resetBtn = el(
    'button',
    {
      type: 'button',
      className: 'gd-btn gd-btn--secondary gd-btn--sm',
      onClick: () => {
        stopInterval();
        pomodoroState.remainingSec = pomodoroState.mode === 'focus' ? 25 * 60 : 5 * 60;
        syncUi();
      },
    },
    'Reset',
  );

  const switchBtn = el(
    'button',
    {
      type: 'button',
      className: 'gd-btn gd-btn--secondary gd-btn--sm',
      onClick: () => {
        stopInterval();
        pomodoroState.mode = pomodoroState.mode === 'focus' ? 'break' : 'focus';
        pomodoroState.remainingSec = pomodoroState.mode === 'focus' ? 25 * 60 : 5 * 60;
        syncUi();
      },
    },
    pomodoroState.mode === 'focus' ? 'Break' : 'Focus',
  );

  syncUi();

  return [
    el('div', { className: 'gd-pomo-top' }, timeDisplay, modeLabel),
    el('div', { className: 'gd-pomo-actions' }, toggleBtn, resetBtn, switchBtn),
  ];
}

function buildFocusBody(widget, onUpdateWidget) {
  const ws = widget.settings || {};
  const text = typeof ws.text === 'string' ? ws.text : '';
  const done = Boolean(ws.done);

  if (!text) {
    const input = el('input', {
      type: 'text',
      className: 'gd-input',
      placeholder: 'What is your main focus today?',
      maxLength: 140,
      'aria-label': 'Daily focus goal',
    });
    const form = el(
      'form',
      {
        className: 'gd-notes-form',
        onSubmit: (e) => {
          e.preventDefault();
          const val = input.value.trim();
          if (!val) return;
          onUpdateWidget(widget.id, { settings: { text: val, done: false } });
        },
      },
      input,
      el('button', { type: 'submit', className: 'gd-btn gd-btn--primary gd-btn--sm' }, 'Set'),
    );
    return [form];
  }

  return [
    el(
      'div',
      { className: `gd-focus-item ${done ? 'gd-note-item--done' : ''}` },
      el('input', {
        type: 'checkbox',
        checked: done,
        'aria-label': 'Mark daily focus complete',
        onChange: () => {
          onUpdateWidget(widget.id, { settings: { text, done: !done } });
        },
      }),
      el('span', { className: 'gd-note-item__text' }, text),
      el(
        'button',
        {
          type: 'button',
          className: 'gd-icon-btn',
          style: { width: '24px', height: '24px' },
          'aria-label': 'Clear daily focus',
          onClick: () => {
            onUpdateWidget(widget.id, { settings: { text: '', done: false } });
          },
        },
        icon('close', 12, 2),
      ),
    ),
  ];
}

function buildWorldClockBody(now, timeFormat) {
  return [
    el(
      'div',
      { className: 'gd-world-list' },
      ...WORLD_CITIES.map((city) =>
        el(
          'div',
          { className: 'gd-world-row' },
          el('span', { className: 'gd-world-city' }, city.label),
          el(
            'span',
            { className: 'gd-world-time', dataset: { worldZone: city.zone } },
            getWorldCityTime(now, city.zone, timeFormat),
          ),
        ),
      ),
    ),
  ];
}

function buildQuoteBody(now) {
  const start = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((now - start) / 86400000);
  const quote = DAILY_QUOTES[dayOfYear % DAILY_QUOTES.length];
  return [
    el('blockquote', { className: 'gd-quote-text' }, `“${quote.text}”`),
    el('span', { className: 'gd-quote-author' }, `— ${quote.author}`),
  ];
}

export function renderWidgetsGrid({
  settings,
  workspace,
  now,
  onNotesChange,
  onUpdateWidget,
}) {
  closeWidgetContextMenu();
  const visibleWidgets = workspace.widgets
    .filter((w) => w.visible)
    .sort((a, b) => a.order - b.order);

  if (!settings.desktop.showWidgets || visibleWidgets.length === 0) {
    return { grid: null, floatingCards: [] };
  }

  const grid = el('section', {
    className: 'gd-widgets',
    'aria-label': 'Workspace widgets',
  });
  const floatingCards = [];

  for (const widget of visibleWidgets) {
    const isFloating = typeof widget.x === 'number' && typeof widget.y === 'number';
    const card = el('article', {
      className: [
        'gd-widget',
        'gd-glass',
        `gd-widget--${widget.size}`,
        isFloating ? 'gd-widget--floating' : '',
        widget.locked ? 'gd-widget--locked' : 'gd-widget--draggable',
      ]
        .filter(Boolean)
        .join(' '),
      dataset: { widgetId: widget.id },
      title: widget.locked
        ? 'Locked — right-click to unlock'
        : 'Drag to move • Right-click to lock or hide',
    });

    if (isFloating) {
      const clampedX = Math.max(8, Math.min(widget.x, Math.max(8, window.innerWidth - 260)));
      const clampedY = Math.max(8, Math.min(widget.y, Math.max(8, window.innerHeight - 160)));
      card.style.left = `${clampedX}px`;
      card.style.top = `${clampedY}px`;
    }

    if (widget.type === 'clock') {
      card.appendChild(makeWidgetHeader('Clock', 'clock', widget));
      card.appendChild(
        el(
          'div',
          { className: 'gd-widget__clock-time' },
          formatTime(now, settings.general.timeFormat, settings.general.showSeconds),
        ),
      );
      card.appendChild(
        el('div', { className: 'gd-widget__clock-date' }, formatDate(now, settings.general.dateFormat)),
      );
    }

    if (widget.type === 'notes') {
      const input = el('input', {
        type: 'text',
        className: 'gd-input',
        placeholder: 'Add a quick note or task...',
        maxLength: 280,
        'aria-label': 'New quick note',
      });
      const form = el(
        'form',
        {
          className: 'gd-notes-form',
          onSubmit: (e) => {
            e.preventDefault();
            const text = input.value.trim();
            if (!text) return;
            const nextNotes = [
              { id: createId('note'), text, done: false, createdAt: Date.now() },
              ...workspace.notes,
            ];
            input.value = '';
            onNotesChange(nextNotes);
          },
        },
        input,
        el('button', { type: 'submit', className: 'gd-btn gd-btn--primary gd-btn--sm' }, 'Add'),
      );
      const list = el('ul', { className: 'gd-notes-list' });
      if (workspace.notes.length === 0) {
        list.appendChild(
          el('li', { className: 'gd-notes-empty' }, 'No notes yet. Add a quick reminder above.'),
        );
      } else {
        for (const note of workspace.notes) {
          list.appendChild(
            el(
              'li',
              { className: `gd-note-item ${note.done ? 'gd-note-item--done' : ''}`.trim() },
              el('input', {
                type: 'checkbox',
                checked: note.done,
                'aria-label': `Mark "${note.text}" as ${note.done ? 'incomplete' : 'complete'}`,
                onChange: () => {
                  onNotesChange(
                    workspace.notes.map((n) =>
                      n.id === note.id ? { ...n, done: !n.done } : n,
                    ),
                  );
                },
              }),
              el('span', { className: 'gd-note-item__text' }, note.text),
              el(
                'button',
                {
                  type: 'button',
                  className: 'gd-icon-btn',
                  style: { width: '24px', height: '24px' },
                  'aria-label': `Delete note "${note.text}"`,
                  onClick: () => {
                    onNotesChange(workspace.notes.filter((n) => n.id !== note.id));
                  },
                },
                icon('trash', 12, 2),
              ),
            ),
          );
        }
      }
      card.appendChild(makeWidgetHeader('Quick Notes', 'note', widget));
      card.appendChild(form);
      card.appendChild(list);
    }

    if (widget.type === 'calendar') {
      card.appendChild(makeWidgetHeader('Calendar', 'calendar', widget));
      for (const n of buildCalendarBody(now)) card.appendChild(n);
    }

    if (widget.type === 'pomodoro') {
      card.appendChild(makeWidgetHeader('Focus Timer', 'timer', widget));
      for (const n of buildPomodoroBody()) card.appendChild(n);
    }

    if (widget.type === 'focus') {
      card.appendChild(makeWidgetHeader('Daily Focus', 'target', widget));
      for (const n of buildFocusBody(widget, onUpdateWidget)) card.appendChild(n);
    }

    if (widget.type === 'worldclock') {
      card.appendChild(makeWidgetHeader('World Clock', 'globe', widget));
      for (const n of buildWorldClockBody(now, settings.general.timeFormat)) card.appendChild(n);
    }

    if (widget.type === 'quote') {
      card.appendChild(makeWidgetHeader('Daily Quote', 'quote', widget));
      for (const n of buildQuoteBody(now)) card.appendChild(n);
    }

    attachWidgetInteractions(card, widget, onUpdateWidget);
    if (isFloating) {
      floatingCards.push(card);
    } else {
      grid.appendChild(card);
    }
  }

  return { grid: grid.childNodes.length > 0 ? grid : null, floatingCards };
}
