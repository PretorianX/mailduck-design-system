import { Recipients, emails, valid } from './People';
import { useState, useRef, useEffect } from 'react';
import { iconRegistry as icons, type IconName } from '../src/components/Icons';
const messages = [
  [
    'Marta Silva',
    '10:42',
    'A weekend by the sea',
    'I found a quiet place just above the beach. The terrace faces east, so we can watch the sunrise over breakfast.',
    'There’s a train at nine on Saturday. Shall I book us two seats?',
  ],
  [
    'Alex Chen',
    '09:15',
    'Final sketches',
    'The new wing is ready. I’ve included the small versions so we can check how they look on a phone.',
    'I like the extra space between the feathers.',
  ],
  [
    'Studio North',
    'Yesterday',
    'Your prints are ready',
    'Your order is ready for collection at the studio.',
    'We’re open from 10 to 6 on weekdays.',
  ],
  [
    'Nina Patel',
    'Yesterday',
    'Dinner on Friday',
    'I booked the table for seven. Let me know if you’d like to meet a little earlier.',
    'See you soon!',
  ],
  [
    'AeloMail',
    'Monday',
    'Welcome to AeloMail',
    'Your new mailbox is ready. This is where your conversations will land.',
    'Thanks for joining us.',
  ],
];
export type MailState =
  | 'inbox'
  | 'reader'
  | 'compose'
  | 'reply'
  | 'forward'
  | 'actions'
  | 'search'
  | 'folders'
  | 'drafts';
type Box = 'Inbox' | 'Sent' | 'Drafts' | 'Trash';
type Folder = Box | 'Starred';
type Letter = {
  id: number;
  sender: string;
  email: string;
  time: string;
  subject: string;
  body: string;
  box: Box;
  star: boolean;
  unread: boolean;
  to: string;
  cc: string;
  bcc: string;
  files: string[];
};
const me = 'you@aelo.email';
const blank: Letter = {
  id: 0,
  sender: 'Me',
  email: me,
  time: 'Now',
  subject: '',
  body: '',
  box: 'Drafts',
  star: false,
  unread: false,
  to: '',
  cc: '',
  bcc: '',
  files: [],
};
const seed: Letter[] = messages.map(
  ([sender, time, subject, first, last], id) => ({
    ...blank,
    id,
    sender,
    email: sender.toLowerCase().replace(' ', '.') + '@example.com',
    time,
    subject,
    body: first + '\n\n' + last,
    box: 'Inbox',
    unread: id < 2,
    star: id === 1,
    to: me,
  }),
);
const folders: Record<Folder, IconName> = {
  Inbox: 'Inbox',
  Starred: 'Star',
  Drafts: 'Draft',
  Sent: 'Send',
  Trash: 'Trash',
};
function Action({
  icon,
  label,
  run,
  text = false,
}: {
  icon: IconName;
  label: string;
  run: () => void;
  text?: boolean;
}) {
  const Glyph = icons[icon];
  return (
    <button
      type="button"
      className={'act ' + (text ? 'withText' : '')}
      aria-label={label}
      onClick={run}
    >
      <Glyph size={22} />
      {text && label}
    </button>
  );
}
function makeDraft(
  mode: 'reply' | 'forward' | 'compose',
  letter: Letter,
  id: number,
): Letter {
  const reply = mode === 'reply';
  return {
    ...blank,
    id,
    to: reply ? (letter.sender === 'Me' ? letter.to : letter.email) : '',
    subject:
      mode === 'compose'
        ? ''
        : (reply ? 'Re: ' : 'Fwd: ') +
          letter.subject.replace(/^(re|fwd):\s*/i, ''),
    body:
      mode === 'forward'
        ? '\n\nForwarded message from ' + letter.sender + '\n' + letter.body
        : '',
    files: mode === 'forward' ? letter.files : [],
  };
}
export function MailFlow({ initial }: { initial: MailState }) {
  const [folder, setFolder] = useState<Folder>(
    initial === 'drafts' ? 'Drafts' : 'Inbox',
  );
  const [sheet, setSheet] = useState<'actions' | 'folders' | null>(
    initial === 'actions' || initial === 'folders' ? initial : null,
  );
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (sheet) dialog.current?.showModal?.();
    else dialog.current?.close?.();
  }, [sheet]);
  const reading = ['reader', 'actions', 'reply', 'forward'].includes(initial);
  const [letters, setLetters] = useState<Letter[]>(() => [
    ...seed.map((m) => (m.id === 0 && reading ? { ...m, unread: false } : m)),
    {
      ...blank,
      id: 5,
      time: '11:08',
      subject: 'Weekend plans',
      body: 'Saturday works for me.',
      to: seed[0].email,
    },
  ]);
  const [opened, open] = useState<number | null>(reading ? 0 : null);
  const current = letters.find((m) => m.id === opened);
  const [search, setSearch] = useState(initial === 'search');
  const [query, setQuery] = useState('');
  const [expanded, expand] = useState(false);
  const [status, notify] = useState('');
  const next = useRef(7);
  const [draft, edit] = useState<Letter | null>(() =>
    initial === 'compose' || initial === 'reply' || initial === 'forward'
      ? makeDraft(initial, seed[0], 6)
      : null,
  );
  const [invalid, setInvalid] = useState(false);
  const [copies, showCopies] = useState(false);
  const upload = useRef<HTMLInputElement>(null);
  const patch = (id: number, changes: Partial<Letter>) =>
    setLetters((list) =>
      list.map((m) => (m.id === id ? { ...m, ...changes } : m)),
    );
  const inFolder = (m: Letter, f: Folder) =>
    f === 'Starred' ? m.star && m.box !== 'Trash' : m.box === f;
  const list = letters.filter(
    (m) =>
      inFolder(m, folder) &&
      [m.sender, m.email, m.to, m.subject, m.body]
        .join(' ')
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  function write(mode: 'reply' | 'forward' | 'compose') {
    setSheet(null);
    notify('');
    showCopies(false);
    edit(makeDraft(mode, current ?? seed[0], next.current++));
  }
  function finish(box: Box | null) {
    if (!draft) return;
    setInvalid(false);
    const cleaned = {
      ...draft,
      to: emails(draft.to).join(', '),
      cc: emails(draft.cc).join(', '),
      bcc: emails(draft.bcc).join(', '),
    };
    setLetters((old) => {
      const rest = old.filter((m) => m.id !== draft.id);
      return box ? [{ ...cleaned, box, time: 'Now' }, ...rest] : rest;
    });
    notify(
      box === 'Drafts'
        ? 'Draft saved'
        : box === 'Sent'
          ? 'Sent in preview'
          : 'Draft discarded',
    );
    edit(null);
  }
  function changeFolder(f: Folder) {
    setFolder(f);
    setSheet(null);
    setQuery('');
    setSearch(false);
    open(null);
    notify('');
  }
  const star = (m: Letter) => (
    <Action
      icon={m.star ? 'StarFilled' : 'Star'}
      label={m.star ? 'Remove star' : 'Star message'}
      run={() => patch(m.id, { star: !m.star })}
    />
  );
  if (draft)
    return (
      <form
        className="stack editor"
        onSubmit={(e) => {
          e.preventDefault();
          if (
            !emails(draft.to).length ||
            ![draft.to, draft.cc, draft.bcc].every(valid)
          ) {
            setInvalid(true);
            showCopies(true);
            return;
          }
          finish('Sent');
        }}
      >
        <header className="bar">
          <Action
            icon="Close"
            label="Save and close"
            run={() => finish('Drafts')}
          />
          <h2>
            {draft.subject.startsWith('Re: ')
              ? 'Reply'
              : draft.subject.startsWith('Fwd: ')
                ? 'Forward'
                : 'New message'}
          </h2>
          <button type="submit" className="orange">
            <icons.Send />
            Send
          </button>
        </header>
        <Recipients
          label="To"
          value={draft.to}
          change={(to) => edit({ ...draft, to })}
        />
        <button
          className="copyToggle"
          type="button"
          aria-expanded={copies}
          onClick={() => showCopies(!copies)}
        >
          Cc / Bcc
        </button>
        {copies &&
          (['cc', 'bcc'] as const).map((k) => (
            <Recipients
              key={k}
              label={k === 'cc' ? 'Cc' : 'Bcc'}
              value={draft[k]}
              change={(v) => edit({ ...draft, [k]: v })}
            />
          ))}
        {invalid && (
          <p role="alert">Add a recipient and check all email addresses.</p>
        )}
        <div className="address">
          <label>
            Subject
            <input
              value={draft.subject}
              onChange={(e) => edit({ ...draft, subject: e.target.value })}
            />
          </label>
        </div>
        <textarea
          aria-label="Message"
          placeholder="Write a message…"
          value={draft.body}
          onChange={(e) => edit({ ...draft, body: e.target.value })}
        />
        {draft.files.map((f, i) => (
          <button
            type="button"
            className="file"
            key={i}
            aria-label={'Remove ' + f}
            onClick={() =>
              edit({ ...draft, files: draft.files.filter((_, j) => i !== j) })
            }
          >
            {f} ×
          </button>
        ))}
        <footer className="bar">
          <input
            hidden
            ref={upload}
            type="file"
            multiple
            onChange={(e) => {
              edit({
                ...draft,
                files: [
                  ...draft.files,
                  ...Array.from(e.target.files ?? [], (f) => f.name),
                ],
              });
              e.target.value = '';
            }}
          />
          <Action
            icon="Paperclip"
            label="Attach files"
            run={() => upload.current?.click()}
          />
          <Action
            icon="Draft"
            label="Save draft"
            text
            run={() => finish('Drafts')}
          />
          <Action icon="Trash" label="Discard draft" run={() => finish(null)} />
        </footer>
      </form>
    );
  return (
    <section className="stack mailFlow">
      {status && (
        <div role="status">
          {status}
          <Action icon="Close" label="Dismiss" run={() => notify('')} />
        </div>
      )}
      {current ? (
        <article>
          <header className="bar">
            <Action
              icon="ChevronLeft"
              text
              label={folder}
              run={() => open(null)}
            />
            {star(current)}
            <Action
              icon="MoreHorizontal"
              label="Message actions"
              run={() => setSheet('actions')}
            />
          </header>
          <h1>{current.subject || '(No subject)'}</h1>
          <div className="byline">
            <span className="avatar">{current.sender[0]}</span>
            <div>
              <strong>{current.sender}</strong>
              <br />
              <button
                className="details"
                aria-expanded={expanded}
                onClick={() => expand(!expanded)}
              >
                To {current.to === me ? 'me' : current.to}{' '}
                {expanded ? '⌃' : '⌄'}
              </button>
            </div>
            <small>{current.time}</small>
          </div>
          {expanded && (
            <p>
              From: {current.email}
              <br />
              To: {current.to}
              {current.cc && (
                <>
                  <br />
                  Cc: {current.cc}
                </>
              )}
              {current.bcc && (
                <>
                  <br />
                  Bcc: {current.bcc}
                </>
              )}
            </p>
          )}
          {current.body.split('\n\n').map((p, i) => (
            <p key={i} style={{ whiteSpace: 'pre-wrap' }}>
              {p}
            </p>
          ))}
          {current.files.map((f, i) => (
            <span key={i} className="file">
              {f}
            </span>
          ))}
          <footer className="bar">
            <Action
              icon="Reply"
              label="Reply"
              text
              run={() => write('reply')}
            />
            <Action
              icon="Forward"
              label="Forward"
              text
              run={() => write('forward')}
            />
          </footer>
        </article>
      ) : (
        <>
          {search ? (
            <header className="bar">
              <input
                autoFocus
                type="search"
                aria-label="Search mail"
                placeholder={'Search ' + folder}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <Action
                icon="Close"
                label="Close search"
                run={() => {
                  setQuery('');
                  setSearch(false);
                }}
              />
            </header>
          ) : (
            <header className="bar">
              <Action
                icon="Menu"
                label="Folders"
                run={() => setSheet('folders')}
              />
              <h1>{folder}</h1>
              <Action
                icon="Search"
                label="Search mail"
                run={() => setSearch(true)}
              />
            </header>
          )}
          {!list.length && (
            <p className="noMail">
              {query ? 'No matching messages' : 'This folder is empty.'}
            </p>
          )}
          {list.map((m) => (
            <div className="row" key={m.id}>
              <button
                className="message"
                onClick={() => {
                  notify('');
                  if (m.box === 'Drafts') {
                    edit(m);
                    showCopies(!!(m.cc || m.bcc));
                    return;
                  }
                  expand(false);
                  open(m.id);
                  patch(m.id, { unread: false });
                }}
              >
                <span className="avatar" aria-hidden>
                  {(m.sender === 'Me' ? m.to : m.sender)[0]?.toUpperCase() ||
                    '…'}
                </span>
                <span className="summary">
                  <span className="sender">
                    <strong>
                      {m.sender === 'Me' ? m.to || 'Draft' : m.sender}
                    </strong>
                    <small>{m.time}</small>
                  </span>
                  <span
                    className="subject"
                    style={{ fontWeight: m.unread ? 650 : 500 }}
                  >
                    {m.unread && <i aria-label="Unread" />}
                    {m.subject || '(No subject)'}
                  </span>
                  <span className="excerpt">
                    {m.files.length > 0 && <icons.Paperclip size={14} />}
                    {m.body}
                  </span>
                </span>
              </button>
              {star(m)}
            </div>
          ))}
          <button className="orange compose" onClick={() => write('compose')}>
            <icons.Pencil />
            Compose
          </button>
        </>
      )}
      <dialog
        ref={dialog}
        aria-label={sheet === 'folders' ? 'Folders' : 'Message actions'}
        onCancel={() => setSheet(null)}
        onClick={(e) => {
          if (e.target === dialog.current) setSheet(null);
        }}
      >
        <div className="sheet">
          <header className="bar">
            <strong>
              {sheet === 'folders' ? 'Folders' : 'Message actions'}
            </strong>
            <Action label="Close" icon="Close" run={() => setSheet(null)} />
          </header>
          {sheet === 'folders'
            ? (Object.keys(folders) as Folder[]).map((f) => (
                <button
                  key={f}
                  aria-current={folder === f}
                  onClick={() => changeFolder(f)}
                >
                  {(() => {
                    const Glyph = icons[folders[f]];
                    return <Glyph />;
                  })()}
                  {f}
                  <small>{letters.filter((m) => inFolder(m, f)).length}</small>
                </button>
              ))
            : sheet === 'actions' &&
              current && (
                <>
                  <Action
                    icon="Reply"
                    text
                    label="Reply"
                    run={() => write('reply')}
                  />
                  <Action
                    icon="Forward"
                    text
                    label="Forward"
                    run={() => write('forward')}
                  />
                  <Action
                    icon={current.star ? 'StarFilled' : 'Star'}
                    text
                    label={current.star ? 'Remove star' : 'Star message'}
                    run={() => {
                      patch(current.id, { star: !current.star });
                      setSheet(null);
                    }}
                  />
                  <Action
                    icon="MailUnread"
                    text
                    label="Mark unread"
                    run={() => {
                      patch(current.id, { unread: true });
                      setSheet(null);
                      open(null);
                    }}
                  />
                  <Action
                    icon={current.box === 'Trash' ? 'Inbox' : 'Trash'}
                    text
                    label={
                      current.box === 'Trash'
                        ? 'Restore to inbox'
                        : 'Move to trash'
                    }
                    run={() => {
                      const restore = current.box === 'Trash';
                      patch(current.id, { box: restore ? 'Inbox' : 'Trash' });
                      open(null);
                      setSheet(null);
                      notify(restore ? 'Restored to inbox' : 'Moved to trash');
                    }}
                  />
                </>
              )}
        </div>
      </dialog>
    </section>
  );
}
