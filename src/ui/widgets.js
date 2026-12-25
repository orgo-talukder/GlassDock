import { el } from '../utils/dom.js';
import { formatDate, formatTime } from '../utils/date-time.js';
import { createId } from '../utils/validation.js';
import { icon } from './icons.js';

export function renderWidgetsGrid({
  settings,
  workspace,
  now,
  onNotesChange,
}) {
  const visibleWidgets = workspace.widgets
    .filter((w) => w.visible)
    .sort((a, b) => a.order - b.order);

  if (!settings.desktop.showWidgets || visibleWidgets.length === 0) {
    return null;
  }

  const grid = el('section', {
    className: 'gd-widgets',
    'aria-label': 'Workspace widgets',
  });

  for (const widget of visibleWidgets) {
    if (widget.type === 'clock') {
      grid.appendChild(
        el(
          'article',
          { className: `gd-widget gd-glass gd-widget--${widget.size}` },
          el(
            'div',
            { className: 'gd-widget__header' },
            el('span', {}, 'Clock'),
            icon('clock', 14, 2),
          ),
          el(
            'div',
            { className: 'gd-widget__clock-time' },
            formatTime(now, settings.general.timeFormat, settings.general.showSeconds),
          ),
          el(
            'div',
            { className: 'gd-widget__clock-date' },
            formatDate(now, settings.general.dateFormat),
          ),
        ),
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
              {
                className: `gd-note-item ${note.done ? 'gd-note-item--done' : ''}`.trim(),
              },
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

      grid.appendChild(
        el(
          'article',
          { className: `gd-widget gd-glass gd-widget--${widget.size}` },
          el(
            'div',
            { className: 'gd-widget__header' },
            el('span', {}, 'Quick Notes'),
            icon('note', 14, 2),
          ),
          form,
          list,
        ),
      );
    }
  }

  return grid;
}
