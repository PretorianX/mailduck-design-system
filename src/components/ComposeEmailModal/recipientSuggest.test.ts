import { addressBookChoices, replaceActiveRecipient, suggestRecipients } from './recipientSuggest';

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
  });

  it('lists address book rows that are not already in the field', () => {
    expect(addressBookChoices(contacts, 'ada@mail.test')).toEqual([
      { contactId: 'al', displayName: 'Alan Turing', email: 'alan@mail.test' },
    ]);
  });
});
