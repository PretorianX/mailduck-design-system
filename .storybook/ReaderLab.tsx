import { InboxFolders, Workspace } from './InboxFolders';
import { ReaderActions } from './ReaderActions';
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { ThemeProvider } from 'styled-components';
import { getTheme, type ThemeMode } from '../src/theme/getTheme';
import {
  schemeCssFor,
  THEME_SCHEME_IDS,
  THEME_SCHEMES,
  type ThemeSchemeId,
} from '../src/theme/schemes';
import { Shell } from './ReaderLab.styles';

const modes = {
  classic: 'Classic',
  adaptive: 'Adaptive',
  focus: 'Adaptive + Focus',
};
type Mode = keyof typeof modes;
type Scheme = ThemeSchemeId;
const messages = [
  [
    'Eli Park',
    'Lunch tomorrow?',
    'I booked the courtyard table for 12:30. See you there!',
  ],
  [
    'Studio North',
    'Field notes · The winter issue',
    'Twelve walks, twelve field recordings and a small project for the shortest days.',
  ],
  [
    'Anika Shah',
    'Final proofs for the exhibition',
    'The complete print package is attached. Can you check the last two captions before Thursday?',
  ],
  ['Leo Kim', 'Re: New studio keys', 'Got them. Thank you!'],
  [
    'Page Turners',
    'Our January reading list',
    'Six new titles for slow mornings.',
  ],
  [
    'Nina Rossi',
    'Train tickets for Friday',
    'The 09:15 leaves from platform three. I will meet you by the clock.',
  ],
  [
    'The Workshop',
    'Your seat is reserved',
    'Doors open at 18:00. Please bring a notebook.',
  ],
  [
    'Maya Torres',
    'Re: Exhibition layout',
    'The wider margins work well. Let’s go with version two.',
  ],
  [
    'Design Weekly',
    'The quiet side of typography',
    'A closer look at rhythm, spacing and the places between letters.',
  ],
  ['Sam Bennett', 'Coffee before the review?', 'I’m free from 9 until 10.'],
  [
    'Archive',
    'November export ready',
    'Your monthly archive is ready to collect.',
  ],
  [
    'Elena Wu',
    'New photo selects',
    'The first three are my picks for the cover.',
  ],
  ['Lumen Press', 'Proof approved', 'Your order is now in production.'],
  ['Theo Ellis', 'Re: Schedule', 'Wednesday works for both of us.'],
  ['City Library', 'Books due this week', 'You can renew your books online.'],
  [
    'Open House',
    'Volunteer briefing',
    'Please arrive at the side entrance at 8:45.',
  ],
  [
    'Clara Lin',
    'Re: Copy edits',
    'I’ve updated the introduction and the credits.',
  ],
  [
    'Common Ground',
    'Saturday market',
    'We’ll be in the north hall this weekend.',
  ],
  [
    'Arun Rao',
    'Planning notes',
    'Can we move the afternoon session to the garden room?',
  ],
  [
    'Frame Lab',
    'Film scans ready',
    'Your two rolls of film have been processed.',
  ],
  [
    'Studio North',
    'Field notes · The autumn issue',
    'A collection of walks from October.',
  ],
  ['Ana Costa', 'New address', 'We’ve moved to the second floor.'],
  [
    'Bluebird Café',
    'Reservation confirmed',
    'Table for four, Friday at seven.',
  ],
  ['Owen Reid', 'Re: Travel', 'I’ll take the early train.'],
  [
    'The Gallery',
    'Opening night invitation',
    'Join us for the first viewing on Thursday evening.',
  ],
  ['Mira Hall', 'Editorial calendar', 'The new deadline is next Tuesday.'],
  [
    'Sound Library',
    'New recordings',
    'Explore the latest recordings from the coast.',
  ],
  [
    'Paper Works',
    'Sample pack dispatched',
    'Your samples will arrive in three working days.',
  ],
  ['Noah West', 'Re: Thanks', 'A pleasure working with you too.'],
  [
    'Local Post',
    'Delivery complete',
    'Your parcel was delivered to reception.',
  ],
];
const chapters = [
  [
    'The first train',
    'At seven the platform was still blue. A cyclist leaned a bicycle against the wall and waited for the train to pull away. For the first time in weeks, we could hear the river from the station.',
  ],
  [
    'On the towpath',
    'The canal follows the back of an old textile mill. In summer the reeds hide most of the brickwork. In December you can read the painted letters of the original sign from the other bank.',
  ],
  [
    'A minute of sound',
    'Stop at the footbridge and let the recorder run for sixty seconds. Listen again at home. What sounded like silence turned out to be a dozen small sounds arriving at different distances.',
  ],
  [
    'The glasshouse',
    'A gardener has written the names of the seedlings on thin wooden stakes. Condensation gathers along the iron ribs of the roof and falls on the path in a perfectly straight line.',
  ],
  [
    'Lunch at the crossing',
    'The bakery opens a little window onto the street. We bought two warm rolls and a paper bag of apples, then sat on the low wall beside the crossing.',
  ],
  [
    'Following the light',
    'Winter sun reaches the eastern wall for just twenty minutes. We came back three days in a row to photograph a shadow passing over the same four windows.',
  ],
  [
    'A map from memory',
    'Fold a sheet of paper into quarters. Draw the route without looking at a map, marking only the things you would use to guide a friend back along it.',
  ],
  [
    'The walk home',
    'By the time we reached the station the lights were coming on in the workshops. Send us your own notes by Friday for a chance to appear in the next issue.',
  ],
];
const files = [
  'Route guide',
  'Station',
  'Towpath',
  'Sound log',
  'Glasshouse',
  'Crossing',
  'Winter light',
  'Map',
  'Return route',
  'Credits',
  'Reading list',
  'December field recording transcript – complete edited edition',
];
const clip = (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <path d="M21 11.5 12 20.5a6 6 0 0 1-8.5-8.5L13 2.5a4 4 0 0 1 5.7 5.7L9.2 17.7a2 2 0 0 1-2.8-2.8L15 6.3" />
  </svg>
);

function Message({
  id,
  mode,
  focused,
  focus,
  hidden,
}: {
  id: number;
  mode: Mode;
  focused: boolean;
  focus: () => void;
  hidden: boolean;
}) {
  const [sender, subject, body] = messages[id];
  const [open, setOpen] = useState(id === 1);
  const [starred, setStarred] = useState(false);
  const [unread, setUnread] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const [attached, setAttached] = useState(false);
  const [all, setAll] = useState(false);
  const [draft, setDraft] = useState('');
  const [draftTick, setDraftTick] = useState(0);
  const [text, setText] = useState('');
  const pane = useRef<HTMLDivElement>(null);
  const undoButton = useRef<HTMLButtonElement>(null);
  const draftField = useRef<HTMLTextAreaElement>(null);
  const action = useRef<HTMLButtonElement>(null);
  const readingOffset = useRef(0);
  const fileOffset = useRef(0);
  const offset = attached ? fileOffset : readingOffset;
  const wasFocused = useRef(false);
  const classic = mode === 'classic';
  const long = [1, 8, 20].includes(id);
  const hasFiles = id === 1 || id === 2;
  useLayoutEffect(() => {
    const el = pane.current;
    if (!el || hidden) return;
    if (wasFocused.current !== focused)
      action.current?.focus({ preventScroll: true });
    wasFocused.current = focused;
    el.scrollTop = classic ? 0 : offset.current;
    function update() {
      if (!el) return;
      el.dataset.top = String(el.scrollTop > 1);
      el.dataset.bottom = String(
        el.scrollHeight - el.clientHeight - el.scrollTop > 1,
      );
    }
    update();
    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(update)
        : undefined;
    observer?.observe(el);
    observer?.observe(el.firstElementChild!);
    el.addEventListener('scroll', update);
    return () => {
      observer?.disconnect();
      el.removeEventListener('scroll', update);
    };
  }, [open, classic, focused, hidden, offset]);
  useLayoutEffect(() => {
    if (deleted) undoButton.current?.focus({ preventScroll: true });
  }, [deleted]);
  useLayoutEffect(() => {
    if (draftTick > 0) draftField.current?.focus({ preventScroll: true });
  }, [draftTick]);
  if (deleted)
    return (
      <li hidden={hidden} className="undo">
        {subject} moved to trash{' '}
        <button ref={undoButton} onClick={() => setDeleted(false)}>
          Undo
        </button>
      </li>
    );
  const actions = (
    <ReaderActions
      sender={sender}
      starred={starred}
      unread={unread}
      star={() => setStarred(!starred)}
      read={() => setUnread(!unread)}
      compose={(type) => {
        setOpen(true);
        setDraft(type);
        setDraftTick((n) => n + 1);
      }}
      trash={() => {
        if (focused) focus();
        setDeleted(true);
      }}
    />
  );
  return (
    <li hidden={hidden} className={open ? 'open' : ''}>
      {!focused && (
        <div className="summaryRow">
          <button
            className="row"
            aria-expanded={open}
            onClick={() => {
              if (!open) setUnread(false);
              setOpen(!open);
            }}
          >
            <span className="avatar">
              {sender
                .split(' ')
                .map((w) => w[0])
                .join('')}
            </span>
            <strong>
              {unread && <span aria-label="Unread">● </span>}
              {sender}
            </strong>
            <span className="subject">
              {subject} {!open && <span className="snippet"> — {body}</span>}
            </span>
            <span className="stamp">
              <span className="rowFlags">
                {starred && <span aria-label="Starred">★</span>}
                {hasFiles && clip}
              </span>
              <time>
                {id < 10
                  ? '14:' + String(58 - id * 5).padStart(2, '0')
                  : id < 20
                    ? 'Yesterday'
                    : 'Dec ' + (35 - id) + ', 4:02 PM'}
              </time>
            </span>
          </button>
          {actions}
        </div>
      )}
      {open && (
        <div className="reader">
          <header>
            <div>
              {focused && <strong>{subject} · </strong>}
              {sender} <span className="muted">to me</span>
            </div>
            {hasFiles && (
              <button
                aria-expanded={attached}
                onClick={() => {
                  fileOffset.current = 0;
                  setAttached(!attached);
                }}
              >
                {clip} 12 attachments{' '}
                <span aria-hidden="true">{attached ? '⌃' : '⌄'}</span>
              </button>
            )}
            {mode === 'focus' && (
              <button ref={action} onClick={focus}>
                {focused ? 'Exit focus' : 'Enter focus'}{' '}
                <span aria-hidden="true">{focused ? '↙' : '↗'}</span>
              </button>
            )}
            {focused && actions}
          </header>
          <div className="viewport">
            <div
              className="scroll"
              role="region"
              aria-label={subject}
              tabIndex={0}
              ref={pane}
              onScroll={(e) => {
                if (!classic) offset.current = e.currentTarget.scrollTop;
              }}
            >
              <div>
                {attached && (
                  <div
                    role="group"
                    aria-label="Attached files"
                    className="files"
                  >
                    {files.slice(0, classic || all ? 12 : 3).map((name, i) => (
                      <a
                        key={name}
                        download={name + '.txt'}
                        href={
                          'data:text/plain;charset=utf-8,' +
                          encodeURIComponent(
                            name + '\n' + chapters[i % chapters.length][1],
                          )
                        }
                        title={name + '.txt'}
                      >
                        <span>{name}</span>.txt
                      </a>
                    ))}
                    {!classic && (
                      <button aria-expanded={all} onClick={() => setAll(!all)}>
                        {all ? 'Show fewer' : 'Show 9 more'}
                      </button>
                    )}
                  </div>
                )}
                <article>
                  {long && (
                    <div className="edition">
                      STUDIO JOURNAL / {id === 1 ? 'DECEMBER' : 'ARCHIVE'}
                    </div>
                  )}
                  {long && <h1>{subject}</h1>}
                  <p>{body}</p>
                  {long &&
                    chapters.map(([title, copy], i) => (
                      <section key={title}>
                        <h3>
                          <span className="muted">
                            {String(i + 1).padStart(2, '0')}
                          </span>
                          {title}
                        </h3>
                        <p>{copy}</p>
                      </section>
                    ))}
                  {long && <p className="muted">End of issue · {sender}</p>}
                </article>
              </div>
            </div>
            <i className="fade top" />
            <i className="fade bottom" />
          </div>
          <footer>
            {draft ? (
              <>
                <textarea
                  ref={draftField}
                  autoFocus
                  aria-label={draft + ' draft'}
                  placeholder={draft + ' · local draft only'}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                />
                <button onClick={() => setDraft('')}>Close draft</button>
              </>
            ) : (
              <>
                <button onClick={() => setDraft('Reply')}>↩ Reply</button>
                <button onClick={() => setDraft('Forward')}>↪ Forward</button>
              </>
            )}
          </footer>
        </div>
      )}
    </li>
  );
}

export function ReaderLab({
  integrated = false,
  initial = 'adaptive',
  scheme = 'duck2',
  theme = 'light',
}: {
  integrated?: boolean;
  initial?: Mode;
  scheme?: Scheme;
  theme?: ThemeMode;
}) {
  const [folder, setFolder] = useState('Inbox');
  const [mode, setMode] = useState<Mode>(initial);
  const [palette, setPalette] = useState(scheme);
  const [tone, setTone] = useState(theme);
  useLayoutEffect(() => {
    setPalette(scheme);
  }, [scheme]);
  useLayoutEffect(() => {
    setTone(theme);
  }, [theme]);
  const [active, setActive] = useState<number | null>(null);
  const list = useRef<HTMLOListElement>(null);
  const saved = useRef(0);
  const design = getTheme(palette, tone);
  const c = design.colors;
  const vars = schemeCssFor(palette, tone);
  const keepLightSurface = tone === 'dark' && !THEME_SCHEMES[palette].darkVars;
  const style = {
    ...vars,
    '--paper': keepLightSurface
      ? c.surface
      : vars['--card-background'] || c.surface,
    '--ink': keepLightSurface
      ? c.text.primary
      : vars['--text-color'] || c.text.primary,
    '--page': keepLightSurface
      ? c.background
      : vars['--background-color'] || c.background,
    '--line': keepLightSurface ? c.border : vars['--border-color'] || c.border,
    '--accent': vars['--duck-orange'] || c.primary,
  } as CSSProperties;
  useLayoutEffect(() => {
    if (list.current)
      list.current.scrollTop = active === null ? saved.current : 0;
  }, [active]);
  return (
    <ThemeProvider theme={design}>
      <Workspace style={style}>
        {integrated && active === null && (
          <InboxFolders current={folder} select={setFolder} />
        )}
        <Shell
          style={style}
          data-scheme={palette}
          data-theme={tone}
          data-mode={mode}
          data-focus={active !== null}
          onKeyDown={(e) => {
            if (e.key === 'Escape' && active !== null) setActive(null);
          }}
        >
          {active === null && (
            <div className="toolbar">
              <strong>
                {folder}{' '}
                <span className="muted">
                  {folder === 'Inbox' ? messages.length : 0}
                </span>
              </strong>
              <div className="modes">
                {(Object.keys(modes) as Mode[]).map((m) => (
                  <button
                    key={m}
                    aria-pressed={m === mode}
                    onClick={() => setMode(m)}
                  >
                    {modes[m]}
                  </button>
                ))}
              </div>
              <div className="palette">
                <select
                  aria-label="Color scheme"
                  value={palette}
                  onChange={(e) => setPalette(e.target.value as Scheme)}
                >
                  {THEME_SCHEME_IDS.map((s) => (
                    <option key={s} value={s}>
                      {THEME_SCHEMES[s].label}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => setTone(tone === 'light' ? 'dark' : 'light')}
                >
                  {tone === 'light' ? 'Dark' : 'Light'}
                </button>
              </div>
            </div>
          )}
          {folder !== 'Inbox' && <p role="status">This folder is empty.</p>}
          <ol key={folder} ref={list} aria-label={folder}>
            {folder === 'Inbox' &&
              messages.map((_, id) => (
                <Message
                  key={id}
                  id={id}
                  mode={mode}
                  hidden={active !== null && active !== id}
                  focused={active === id}
                  focus={() => {
                    if (active === null)
                      saved.current = list.current!.scrollTop;
                    setActive(active === null ? id : null);
                  }}
                />
              ))}
          </ol>
        </Shell>
      </Workspace>
    </ThemeProvider>
  );
}
