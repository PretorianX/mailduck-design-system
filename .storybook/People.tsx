import { createContext, useContext, useId, useState } from 'react';
import { ContactsIcon, CloseIcon, PlusIcon } from '../src/components/Icons';
import { isValidEmailAddress } from '../src/components/WebmailFilters/sieveUtils';

export type Person = { name: string; email: string };
export const people = [
  'Alex Chen',
  'Alex Rivera',
  'Marta Silva',
  'Nina Patel',
  'Studio North',
  'Sam Bell',
].map((name) => ({
  name,
  email: name.toLowerCase().replace(' ', '.') + '@example.com',
}));
export const Directory = createContext(people);
const matches = (p: Person, q: string) =>
  (p.name + ' ' + p.email).toLowerCase().includes(q.trim().toLowerCase());
export function emails(raw: string) {
  return [
    ...new Set(
      raw
        .split(/[;,\n]/)
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean),
    ),
  ];
}
export function valid(raw: string) {
  return emails(raw).every(isValidEmailAddress);
}
export function Recipients({
  label,
  value,
  change,
}: {
  label: string;
  value: string;
  change: (value: string) => void;
}) {
  const contacts = useContext(Directory);
  const id = useId();
  const [book, setBook] = useState(false);
  const [focused, focus] = useState(false);
  const [index, highlight] = useState(0);
  const [lookup, search] = useState('');
  const sep = Math.max(value.lastIndexOf(','), value.lastIndexOf(';'));
  const chosen = emails(value.slice(0, sep + 1));
  const query = value.slice(sep + 1).trimStart();
  const options = contacts.filter(
    (p) => matches(p, query) && !chosen.includes(p.email),
  );
  const show = focused && !!query && options.length > 0 && !book;
  const active = Math.min(index, options.length - 1);
  function update(items: string[], tail = '') {
    change(
      (items.length ? emails(items.join(',')).join(', ') + ', ' : '') + tail,
    );
    highlight(0);
  }
  function pick(email: string) {
    update([...chosen, email]);
  }
  function commit() {
    if (query && isValidEmailAddress(query.trim())) update([...chosen, query]);
  }
  return (
    <div className="recipients">
      <div className="who">
        <label htmlFor={id}>{label}</label>
        <button
          type="button"
          aria-label={'Choose contacts for ' + label}
          aria-expanded={book}
          onClick={() => {
            if (!book && query && !isValidEmailAddress(query)) {
              search(query);
              update(chosen);
            } else {
              commit();
              search('');
            }
            setBook(!book);
          }}
        >
          <ContactsIcon />
        </button>
      </div>
      <div className="tokens">
        {chosen.map((email) => (
          <button
            className="chip"
            type="button"
            key={email}
            aria-label={'Remove ' + email}
            onClick={() =>
              update(
                chosen.filter((e) => e !== email),
                query,
              )
            }
          >
            {contacts.find((p) => p.email === email)?.name ?? email}
            <CloseIcon size={14} />
          </button>
        ))}
        <input
          id={id}
          role="combobox"
          autoComplete="off"
          autoCapitalize="none"
          inputMode="email"
          aria-autocomplete="list"
          aria-expanded={show}
          aria-controls={id + '-options'}
          aria-activedescendant={show ? id + '-' + active : undefined}
          placeholder={chosen.length ? 'Add another' : 'Name or email'}
          value={query}
          onFocus={() => focus(true)}
          onBlur={() => focus(false)}
          onChange={(e) => {
            const parts = e.target.value.split(/[;,\n]/);
            const tail = parts.pop() ?? '';
            update([...chosen, ...parts], tail);
            focus(true);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              focus(false);
              setBook(false);
            }
            if (show && ['ArrowDown', 'ArrowUp'].includes(e.key)) {
              e.preventDefault();
              highlight(
                (active + (e.key === 'ArrowDown' ? 1 : -1) + options.length) %
                  options.length,
              );
            }
            if (e.key === 'Enter') {
              e.preventDefault();
              if (show) pick(options[active].email);
              else commit();
            }
            if (e.key === 'Backspace' && !query && chosen.length)
              update(chosen.slice(0, -1));
          }}
        />
      </div>
      <div
        id={id + '-options'}
        role="listbox"
        aria-label={label + ' suggestions'}
        hidden={!show}
      >
        {show &&
          options.map((p, i) => (
            <button
              role="option"
              type="button"
              aria-selected={i === active}
              id={id + '-' + i}
              key={p.email}
              onPointerDown={(e) => e.preventDefault()}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => pick(p.email)}
            >
              {p.name}
              <small>{p.email}</small>
            </button>
          ))}
      </div>
      {book && (
        <div className="picker">
          <input
            type="search"
            onKeyDown={(e) => {
              if (e.key === 'Enter') e.preventDefault();
            }}
            aria-label="Find contacts"
            placeholder="Find contacts"
            value={lookup}
            onChange={(e) => search(e.target.value)}
          />
          {contacts
            .filter((p) => matches(p, lookup))
            .map((p) => (
              <label key={p.email}>
                <input
                  type="checkbox"
                  checked={chosen.includes(p.email)}
                  onChange={(e) =>
                    update(
                      e.target.checked
                        ? [...chosen, p.email]
                        : chosen.filter((a) => a !== p.email),
                      query,
                    )
                  }
                />
                <span>
                  {p.name}
                  <small>{p.email}</small>
                </span>
              </label>
            ))}
          {!contacts.some((p) => matches(p, lookup)) && (
            <p>No matching contacts</p>
          )}
          <button
            type="button"
            className="orange"
            onClick={() => setBook(false)}
          >
            Done ({chosen.length})
          </button>
        </div>
      )}
    </div>
  );
}
export function AddressBook({
  save,
  create,
}: {
  save: (p: Person[]) => void;
  create: boolean;
}) {
  const contacts = useContext(Directory);
  const [q, search] = useState('');
  const [editing, edit] = useState<number | null>(create ? -1 : null);
  const [error, setError] = useState('');
  if (editing !== null) {
    const p = contacts[editing];
    return (
      <form
        className="module"
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          const person = {
            name: String(data.get('name')).trim(),
            email: String(data.get('email')).trim().toLowerCase(),
          };
          if (!person.name || !isValidEmailAddress(person.email))
            return setError('Enter a name and valid email.');
          if (
            contacts.some((c, i) => i !== editing && c.email === person.email)
          )
            return setError('This email is already in your contacts.');
          save(
            (p
              ? contacts.map((c, i) => (i === editing ? person : c))
              : [...contacts, person]
            ).sort((a, b) => a.name.localeCompare(b.name)),
          );
          edit(null);
          search('');
          setError('');
        }}
      >
        <header className="bar">
          <button
            type="button"
            onClick={() => {
              edit(null);
              setError('');
            }}
          >
            Cancel
          </button>
          <h2>{p ? 'Edit contact' : 'New contact'}</h2>
          <button className="orange">Save</button>
        </header>
        <label>
          Name
          <input required name="name" defaultValue={p?.name} />
        </label>
        <label>
          Email
          <input required name="email" type="email" defaultValue={p?.email} />
        </label>
        {error && <p role="alert">{error}</p>}
        {p && (
          <button
            className="remove"
            type="button"
            onClick={() => {
              save(contacts.filter((c) => c !== p));
              edit(null);
              setError('');
            }}
          >
            Delete contact
          </button>
        )}
      </form>
    );
  }
  return (
    <section className="module">
      <header className="bar">
        <h1>Contacts</h1>
        <button
          className="orange"
          aria-label="New contact"
          onClick={() => edit(-1)}
        >
          <PlusIcon />
          Add
        </button>
      </header>
      <input
        type="search"
        aria-label="Search contacts"
        value={q}
        placeholder="Search by name or email"
        onChange={(e) => search(e.target.value)}
      />
      {contacts.map(
        (p, i) =>
          matches(p, q) && (
            <button className="entry" key={p.email} onClick={() => edit(i)}>
              <span className="avatar">{p.name[0]}</span>
              <span>
                {p.name}
                <small>{p.email}</small>
              </span>
            </button>
          ),
      )}
      {!contacts.some((p) => matches(p, q)) && <p>No matching contacts</p>}
    </section>
  );
}
