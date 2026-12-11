import {
  addressBookChoices,
  appendRecipient,
  replaceActiveRecipient,
  suggestRecipients,
} from './recipientSuggest';

const contacts = [
  { id: 'ada', displayName: 'Ada Lovelace', emails: ['ada@mail.test'] },
  { id: 'al', displayName: 'Alan Turing', emails: ['alan@mail.test'] },
];

describe('recipient suggest', () => {
  it('matches from the first character and skips an address already in the field', () => {
    expect(suggestRecipients(contacts, 'a')).toEqual([
      { contactId: 'ada', displayName: 'Ada Lovelace', email: 'ada@mail.test' },
      { contactId: 'al', displayName: 'Alan Turing', email: 'alan@mail.test' },
    ]);
    expect(suggestRecipients(contacts, 'ada@mail.test, a')).toEqual([
      { contactId: 'al', displayName: 'Alan Turing', email: 'alan@mail.test' },
    ]);
    expect(suggestRecipients(contacts, '')).toEqual([]);
  });

  it('replaces the active token when a suggestion is chosen', () => {
    expect(replaceActiveRecipient('ada@mail.test, al', 'alan@mail.test')).toBe(
      'ada@mail.test, alan@mail.test',
    );
    expect(replaceActiveRecipient('Ada Lovelace <ada@mail.test>, al', 'alan@mail.test')).toBe(
      'Ada Lovelace <ada@mail.test>, alan@mail.test',
    );
    expect(replaceActiveRecipient('"Lovelace, Ada" <ada@mail.test>, b', 'bea@mail.test')).toBe(
      '"Lovelace, Ada" <ada@mail.test>, bea@mail.test',
    );
    expect(replaceActiveRecipient('"Lovelace,', 'ada@mail.test')).toBe('ada@mail.test');
  });

  it('appends an address and keeps the names already in the field', () => {
    expect(appendRecipient('Ada Lovelace <ada@mail.test>, Bo', 'bea@mail.test')).toBe(
      'Ada Lovelace <ada@mail.test>, bea@mail.test',
    );
    expect(appendRecipient('"Lovelace, Ada" <ada@mail.test>', 'ada@mail.test')).toBe(
      '"Lovelace, Ada" <ada@mail.test>',
    );
  });

  it('lists address book rows that are not already in the field', () => {
    expect(addressBookChoices(contacts, 'ada@mail.test')).toEqual([
      { contactId: 'al', displayName: 'Alan Turing', email: 'alan@mail.test' },
    ]);
  });
});
