import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { FIXTURE_SIEVE_FILTERS, FIXTURE_SIEVE_FOLDERS, FIXTURE_SIEVE_LABELS } from '../WebmailFilters/WebmailFilters.fixtures';
import { SieveFilterRow } from './SieveFilterRow';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

describe('SieveFilterRow', () => {
  it('renders priority index, human-readable If -> Then summary, and action chips', () => {
    renderWithTheme(
      <SieveFilterRow
        rule={FIXTURE_SIEVE_FILTERS[1]}
        priority={2}
        totalCount={5}
        folders={FIXTURE_SIEVE_FOLDERS}
        labels={FIXTURE_SIEVE_LABELS}
        onToggleEnabled={jest.fn()}
        onEdit={jest.fn()}
        onDelete={jest.fn()}
      />,
    );

    expect(screen.getByText('#2')).toBeInTheDocument();
    expect(screen.getByText('Stripe & cloud provider invoices')).toBeInTheDocument();
    expect(screen.getByText(/From contains "stripe\.com"/i)).toBeInTheDocument();
    expect(screen.getByText('Move to Billing & Invoices')).toBeInTheDocument();
    expect(screen.getByText('Stop processing')).toBeInTheDocument();
  });

  it('invokes toggle, reorder, edit, duplicate, and delete callbacks immediately', () => {
    const onToggleEnabled = jest.fn();
    const onMoveUp = jest.fn();
    const onMoveDown = jest.fn();
    const onEdit = jest.fn();
    const onDuplicate = jest.fn();
    const onDelete = jest.fn();

    renderWithTheme(
      <SieveFilterRow
        rule={FIXTURE_SIEVE_FILTERS[1]}
        priority={2}
        totalCount={3}
        folders={FIXTURE_SIEVE_FOLDERS}
        labels={FIXTURE_SIEVE_LABELS}
        onToggleEnabled={onToggleEnabled}
        onMoveUp={onMoveUp}
        onMoveDown={onMoveDown}
        onEdit={onEdit}
        onDuplicate={onDuplicate}
        onDelete={onDelete}
      />,
    );

    fireEvent.click(
      screen.getByRole('switch', {
        name: /Enable filter Stripe & cloud provider invoices/i,
      }),
    );
    expect(onToggleEnabled).toHaveBeenCalledWith('rule-billing', false);

    fireEvent.click(screen.getByRole('button', { name: /Move .* up/i }));
    expect(onMoveUp).toHaveBeenCalledWith('rule-billing');

    fireEvent.click(screen.getByRole('button', { name: /Move .* down/i }));
    expect(onMoveDown).toHaveBeenCalledWith('rule-billing');

    fireEvent.click(screen.getByRole('button', { name: /Edit filter/i }));
    expect(onEdit).toHaveBeenCalledWith('rule-billing');

    fireEvent.click(screen.getByRole('button', { name: /Duplicate filter/i }));
    expect(onDuplicate).toHaveBeenCalledWith('rule-billing');

    fireEvent.click(screen.getByRole('button', { name: /Delete filter/i }));
    expect(onDelete).toHaveBeenCalledWith('rule-billing');
  });

  it('labels read-only rules clearly with View Sieve action instead of Edit', () => {
    const onEdit = jest.fn();
    renderWithTheme(
      <SieveFilterRow
        rule={FIXTURE_SIEVE_FILTERS[4]}
        priority={5}
        totalCount={5}
        onToggleEnabled={jest.fn()}
        onEdit={onEdit}
        onDelete={jest.fn()}
      />,
    );

    expect(screen.getByText('Read-only Sieve')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /View Sieve for/i }));
    expect(onEdit).toHaveBeenCalledWith('rule-custom-sieve');
  });
});
