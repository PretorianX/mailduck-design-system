import { useState } from 'react';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  PlusIcon,
} from '../src/components/Icons';
import { Recipients, emails, valid } from './People';
const iso = (d: Date) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
const date = (key: string) => new Date(key + 'T12:00:00');
function shift(key: string, n: number) {
  const d = date(key);
  d.setDate(d.getDate() + n);
  return iso(d);
}
function fresh(day: string, id: number) {
  return {
    day,
    id,
    title: '',
    start: '10:00',
    end: '10:30',
    guests: '',
    location: '',
  };
}
export function Agenda({ create }: { create: boolean }) {
  const today = iso(new Date());
  const [day, select] = useState(today);
  const [events, save] = useState([
    {
      ...fresh(today, 1),
      title: 'Design review',
      guests: 'marta.silva@example.com, alex.chen@example.com, ',
      location: 'Studio 2',
    },
    { ...fresh(shift(today, 2), 2), title: 'Planning session' },
  ]);
  const [draft, edit] = useState<ReturnType<typeof fresh> | null>(
    create ? fresh(today, 0) : null,
  );
  const [error, warn] = useState('');
  const first = day.slice(0, 8) + '01';
  const start = shift(first, -((date(first).getDay() + 6) % 7));
  const items = events
    .filter((e) => e.day === day)
    .sort((a, b) => a.start.localeCompare(b.start));
  function close() {
    edit(null);
    warn('');
  }
  if (draft)
    return (
      <form
        className="module"
        onSubmit={(e) => {
          e.preventDefault();
          if (!draft.title.trim()) return warn('Enter an event title.');
          if (draft.end <= draft.start)
            return warn('End time must be after the start.');
          if (!valid(draft.guests))
            return warn('Check the guest email addresses.');
          save([
            ...events.filter((v) => v.id !== draft.id),
            {
              ...draft,
              id: draft.id || Date.now(),
              guests: emails(draft.guests)
                .map((x) => x + ', ')
                .join(''),
            },
          ]);
          select(draft.day);
          close();
        }}
      >
        <header className="bar">
          <button type="button" onClick={close}>
            Cancel
          </button>
          <h2>{draft.id ? 'Edit event' : 'New event'}</h2>
          <button className="orange">Save</button>
        </header>
        <label>
          Title
          <input
            required
            placeholder="Event title"
            value={draft.title}
            onChange={(e) => edit({ ...draft, title: e.target.value })}
          />
        </label>
        <label>
          Date
          <input
            type="date"
            required
            value={draft.day}
            onChange={(e) => edit({ ...draft, day: e.target.value })}
          />
        </label>
        <div className="pair">
          {(['start', 'end'] as const).map((k) => (
            <label key={k}>
              {k === 'start' ? 'Starts' : 'Ends'}
              <input
                type="time"
                required
                value={draft[k]}
                onChange={(e) => edit({ ...draft, [k]: e.target.value })}
              />
            </label>
          ))}
        </div>
        <Recipients
          label="Guests"
          value={draft.guests}
          change={(guests) => edit({ ...draft, guests })}
        />
        <label>
          Location
          <input
            placeholder="Add location"
            value={draft.location}
            onChange={(e) => edit({ ...draft, location: e.target.value })}
          />
        </label>
        {error && <p role="alert">{error}</p>}
        {!!draft.id && (
          <button
            type="button"
            className="remove"
            onClick={() => {
              save(events.filter((v) => v.id !== draft.id));
              close();
            }}
          >
            Delete event
          </button>
        )}
      </form>
    );
  return (
    <section className="module">
      <header className="bar">
        <h1>Calendar</h1>
        <button
          className="orange"
          aria-label="New event"
          onClick={() => edit(fresh(day, 0))}
        >
          <PlusIcon />
          Event
        </button>
      </header>
      <div className="bar">
        <button
          aria-label="Previous month"
          onClick={() => select(shift(first, -1).slice(0, 8) + '01')}
        >
          <ChevronLeftIcon />
        </button>
        <strong>
          {date(day).toLocaleDateString('en', {
            month: 'long',
            year: 'numeric',
          })}
        </strong>
        <button onClick={() => select(today)}>Today</button>
        <button
          aria-label="Next month"
          onClick={() => select(shift(first, 32).slice(0, 8) + '01')}
        >
          <ChevronRightIcon />
        </button>
      </div>
      <div className="month">
        {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => (
          <small key={d}>{d}</small>
        ))}
        {Array.from({ length: 42 }, (_, i) => shift(start, i)).map((d) => (
          <button
            key={d}
            aria-label={d}
            aria-pressed={d === day}
            aria-current={d === today ? 'date' : undefined}
            data-other={d.slice(0, 7) !== day.slice(0, 7)}
            onClick={() => select(d)}
          >
            {date(d).getDate()}
            {events.some((e) => e.day === d) && <i />}
          </button>
        ))}
      </div>
      <strong>
        {date(day).toLocaleDateString('en', {
          weekday: 'long',
          day: 'numeric',
          month: 'short',
        })}
      </strong>
      {!items.length && <p>No events scheduled</p>}
      {items.map((e) => (
        <button className="entry event" key={e.id} onClick={() => edit(e)}>
          <span>
            {e.start}
            <small>{e.end}</small>
          </span>
          <span>
            {e.title}
            <small>
              {[e.location, emails(e.guests).length + ' guests']
                .filter(Boolean)
                .join(' · ')}
            </small>
          </span>
        </button>
      ))}
    </section>
  );
}
