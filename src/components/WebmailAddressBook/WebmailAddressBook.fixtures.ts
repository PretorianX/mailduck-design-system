import type { AddressBookSidebarItem } from '../AddressBookSidebar';
import type { ContactRef } from './contactTypes';

export const DEFAULT_BOOK_ID = 'personal';

export const FIXTURE_BOOKS: AddressBookSidebarItem[] = [
  { id: 'personal', name: 'Personal', kind: 'personal', isDefault: true, writable: true },
  { id: 'team', name: 'Design team', kind: 'shared', writable: true },
  { id: 'birthdays', name: 'Birthdays', kind: 'subscription', writable: false },
  { id: 'directory', name: 'Company directory', kind: 'global', writable: false },
];

export const FIXTURE_CONTACTS: ContactRef[] = [
  {
    id: 'c1',
    bookId: 'personal',
    kind: 'individual',
    displayName: 'Maya Chen',
    organization: 'Atelier Studio',
    emails: [{ value: 'maya@atelier.studio', type: 'Work', preferred: true }],
    phones: [{ value: '+1 415 555 0134', type: 'Mobile' }],
  },
  {
    id: 'c2',
    bookId: 'personal',
    kind: 'individual',
    displayName: 'Noah Patel',
    emails: [
      { value: 'noah.patel@gmail.com', type: 'Home', preferred: true },
      { value: 'noah@cabin.example', type: 'Other' },
    ],
  },
  {
    id: 'c3',
    bookId: 'personal',
    kind: 'individual',
    displayName: 'Lena Ortiz',
    emails: [{ value: 'lena@ortiz.family', type: 'Home', preferred: true }],
    phones: [{ value: '+1 206 555 0178', type: 'Home' }],
  },
  {
    id: 'c4',
    bookId: 'personal',
    kind: 'org',
    displayName: 'City Library',
    emails: [{ value: 'holds@citylibrary.gov', type: 'Work', preferred: true }],
  },
  {
    id: 'c5',
    bookId: 'personal',
    kind: 'group',
    displayName: 'Family',
    memberCount: 4,
  },
  {
    id: 'c6',
    bookId: 'team',
    kind: 'individual',
    displayName: 'Priya Nair',
    organization: 'Design team',
    emails: [{ value: 'priya@designteam.io', type: 'Work', preferred: true }],
  },
  {
    id: 'c7',
    bookId: 'team',
    kind: 'individual',
    displayName: 'Chris Alvarez',
    organization: 'Design team',
    emails: [{ value: 'chris.alvarez@proton.me', type: 'Work', preferred: true }],
  },
  {
    id: 'c8',
    bookId: 'directory',
    kind: 'individual',
    displayName: 'Ivan Petrov',
    organization: 'Engineering',
    emails: [{ value: 'ivan.petrov@company.example', type: 'Work', preferred: true }],
    phones: [{ value: '+1 650 555 0101', type: 'Desk' }],
  },
  {
    id: 'c9',
    bookId: 'directory',
    kind: 'individual',
    displayName: 'Sofia Rossi',
    organization: 'People Operations',
    emails: [{ value: 'sofia.rossi@company.example', type: 'Work', preferred: true }],
  },
];
