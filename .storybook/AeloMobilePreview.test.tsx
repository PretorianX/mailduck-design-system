import { act, fireEvent, render, screen } from '@testing-library/react';
import { Preview } from './AeloMobilePreview';

jest.mock('./aelo-mobile.css', () => ({}));

it.each([true, false])(
  'opens sample mail locally and returns to the list (ios=%s)',
  (ios) => {
    render(<Preview ios={ios} initial="signIn" />);
    const submit = screen.getByRole('button', { name: 'Sign in' });
    fireEvent.click(submit);
    expect(screen.getByRole('alert')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'demo@example.test' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'sample' },
    });
    fireEvent.click(submit);
    fireEvent.click(screen.getByText('A weekend by the sea'));
    expect(screen.getByText(/train at nine/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Inbox/ }));
    expect(screen.getByRole('heading', { name: 'Inbox' })).toBeInTheDocument();
  },
);

const click = (name: string) =>
  fireEvent.click(screen.getByRole('button', { name }));
const fill = (name: string, value: string) =>
  fireEvent.change(screen.getByLabelText(name), { target: { value } });
beforeAll(() => {
  Object.defineProperties(HTMLDialogElement.prototype, {
    showModal: {
      configurable: true,
      value: function (this: HTMLDialogElement) {
        this.open = true;
      },
    },
    close: {
      configurable: true,
      value: function (this: HTMLDialogElement) {
        this.open = false;
      },
    },
  });
});
it('saves and resumes a draft including copies and an attachment name', () => {
  render(<Preview ios initial="compose" />);
  fill('To', 'demo@example.test');
  click('Cc / Bcc');
  fill('Cc', 'copy@example.test');
  fill('Subject', 'Design review');
  fill('Message', 'Hello');
  fireEvent.change(document.querySelector('input[type=file]')!, {
    target: { files: [new File(['sample'], 'notes.txt')] },
  });
  click('Save draft');
  click('Folders');
  fireEvent.click(screen.getByText('Drafts'));
  fireEvent.click(screen.getByRole('button', { name: /Design review/ }));
  expect(screen.getByLabelText('Cc')).toHaveValue('copy@example.test');
  expect(screen.getByText(/notes.txt/)).toBeInTheDocument();
  click('Send');
  click('Folders');
  fireEvent.click(screen.getByText('Sent'));
  fireEvent.click(screen.getByRole('button', { name: /Design review/ }));
  expect(screen.getByText('Hello')).toBeInTheDocument();
});
it('searches a folder and pre-fills replies and forwards', () => {
  render(<Preview ios={false} initial="search" />);
  fill('Search mail', 'marta');
  expect(screen.queryByText('Final sketches')).not.toBeInTheDocument();
  fireEvent.click(screen.getByText('A weekend by the sea'));
  click('Reply');
  expect(screen.getByLabelText('To')).toHaveValue('marta.silva@example.com');
  expect(screen.getByLabelText('Subject')).toHaveValue(
    'Re: A weekend by the sea',
  );
  click('Discard draft');
  click('Forward');
  expect(screen.getByLabelText('To')).toHaveValue('');
  expect(
    (screen.getByLabelText('Message') as HTMLTextAreaElement).value,
  ).toContain('Forwarded message');
});
it('moves mail to trash and restores it', () => {
  render(<Preview ios initial="actions" />);
  click('Move to trash');
  expect(screen.queryByText('A weekend by the sea')).not.toBeInTheDocument();
  click('Folders');
  fireEvent.click(screen.getByText('Trash'));
  fireEvent.click(screen.getByText('A weekend by the sea'));
  click('Message actions');
  click('Restore to inbox');
  click('Folders');
  fireEvent.click(screen.getByText('Inbox'));
  expect(screen.getByText('A weekend by the sea')).toBeInTheDocument();
});

it('selects multiple recipients by keyboard and address book without duplicates', () => {
  render(<Preview ios initial="compose" />);
  fill('To', 'Alex');
  expect(screen.getAllByRole('option')).toHaveLength(2);
  fireEvent.keyDown(screen.getByLabelText('To'), { key: 'ArrowDown' });
  fireEvent.keyDown(screen.getByLabelText('To'), { key: 'Enter' });
  expect(
    screen.getByLabelText('Remove alex.rivera@example.com'),
  ).toBeInTheDocument();
  click('Choose contacts for To');
  fireEvent.click(screen.getByRole('checkbox', { name: /Marta Silva/ }));
  fireEvent.click(screen.getByRole('checkbox', { name: /Nina Patel/ }));
  click('Done (3)');
  click('Remove nina.patel@example.com');
  fill('To', 'MARTA.SILVA@example.com; test@example.org;');
  expect(
    screen.getAllByRole('button', { name: 'Remove marta.silva@example.com' }),
  ).toHaveLength(1);
  click('Send');
  expect(screen.getByRole('status')).toHaveTextContent('Sent in preview');
});
it('shares a new contact between compose and calendar and keeps edits across tabs', () => {
  render(<Preview ios={false} initial="compose" />);
  fill('Subject', 'Open draft');
  click('Contacts');
  click('New contact');
  fill('Name', 'Uma Fox');
  fill('Email', 'uma@example.test');
  click('Save');
  click('Mail');
  expect(screen.getByLabelText('Subject')).toHaveValue('Open draft');
  fill('To', 'uma');
  fireEvent.click(screen.getByRole('option', { name: /Uma Fox/ }));
  click('Calendar');
  click('New event');
  fill('Title', 'Team lunch');
  fill('Guests', 'fox');
  fireEvent.click(screen.getByRole('option', { name: /Uma Fox/ }));
  click('Choose contacts for Guests');
  fireEvent.click(screen.getByRole('checkbox', { name: /Alex Chen/ }));
  click('Done (2)');
  click('Save');
  fireEvent.click(screen.getByRole('button', { name: /Team lunch/ }));
  expect(
    screen.getByRole('button', { name: 'Remove uma@example.test' }),
  ).toBeInTheDocument();
  expect(
    screen.getByLabelText('Remove alex.chen@example.com'),
  ).toBeInTheDocument();
  click('Mail');
  expect(
    screen.getByRole('button', { name: 'Remove uma@example.test' }),
  ).toBeInTheDocument();
});
it('compiles a filter and excludes it when disabled', () => {
  render(<Preview ios initial="filter" />);
  fill('Filter name', 'Travel');
  fill('Value 1', 'airline');
  fill('Folder', 'Trips');
  click('Save');
  expect(screen.getByText(/fileinto.*Trips/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole('switch', { name: 'Enable Travel' }));
  expect(screen.queryByText(/fileinto.*Trips/)).not.toBeInTheDocument();
});
it.each(['free', 'paid'] as const)('limits the post-login ad on %s', (plan) => {
  jest.useFakeTimers();
  try {
    render(<Preview ios initial="signIn" plan={plan} />);
    expect(screen.queryByLabelText('Sponsored preview')).toBeNull();
    fill('Email', 'demo@example.test');
    fill('Password', 'sample');
    click('Sign in');
    expect(!!screen.queryByLabelText('Sponsored preview')).toBe(
      plan === 'free',
    );
    act(() => {
      jest.advanceTimersByTime(5000);
    });
    expect(screen.queryByLabelText('Sponsored preview')).toBeNull();
  } finally {
    jest.useRealTimers();
  }
});

it('allows multiple Cc and Bcc contacts and blocks invalid addresses', () => {
  render(<Preview ios initial="compose" />);
  fill('To', 'bad');
  click('Send');
  expect(screen.getByRole('alert')).toBeInTheDocument();
  fill('To', 'one@example.org, two@example.org');
  for (const label of ['Cc', 'Bcc']) {
    click('Choose contacts for ' + label);
    fireEvent.click(screen.getByRole('checkbox', { name: /Marta Silva/ }));
    fireEvent.click(screen.getByRole('checkbox', { name: /Nina Patel/ }));
    click('Done (2)');
  }
  click('Send');
  expect(screen.getByRole('status')).toHaveTextContent('Sent in preview');
});
it('dismisses the free Android ad without blocking the inbox', () => {
  render(<Preview ios={false} initial="free" />);
  expect(screen.getByText(/AdMob mock/)).toBeInTheDocument();
  click('Dismiss ad');
  expect(screen.queryByLabelText('Sponsored preview')).toBeNull();
  expect(screen.getByRole('heading', { name: 'Inbox' })).toBeInTheDocument();
});
