import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import {
  FIXTURE_SIEVE_FILTERS,
  FIXTURE_SIEVE_FOLDERS,
  FIXTURE_SIEVE_LABELS,
} from '../WebmailFilters/WebmailFilters.fixtures';
import { createEmptyFilterRule } from '../WebmailFilters/sieveUtils';
import { SieveFilterForm } from './SieveFilterForm';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

describe('SieveFilterForm', () => {
  it('validates missing fields before submitting a new rule', () => {
    const onSubmit = jest.fn();
    renderWithTheme(
      <SieveFilterForm
        value={createEmptyFilterRule('new')}
        folders={FIXTURE_SIEVE_FOLDERS}
        labels={FIXTURE_SIEVE_LABELS}
        onChange={jest.fn()}
        onSubmit={onSubmit}
        onCancel={jest.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /Save filter/i }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText(/Enter a filter name/i)).toBeInTheDocument();
  });

  it('hides condition rows when matchMode is set to all_messages', () => {
    const rule = {
      ...FIXTURE_SIEVE_FILTERS[1],
      matchMode: 'all_messages' as const,
    };
    renderWithTheme(
      <SieveFilterForm
        value={rule}
        folders={FIXTURE_SIEVE_FOLDERS}
        labels={FIXTURE_SIEVE_LABELS}
        onChange={jest.fn()}
        onSubmit={jest.fn()}
        onCancel={jest.fn()}
      />,
    );

    expect(
      screen.queryByRole('button', { name: /Add condition/i }),
    ).not.toBeInTheDocument();
  });

  it('renders conflict warning alert when terminal discard is combined with move_to', () => {
    const conflicting = {
      ...FIXTURE_SIEVE_FILTERS[1],
      actions: [
        { id: 'a1', type: 'discard' as const },
        { id: 'a2', type: 'move_to' as const, folder: 'Billing' },
      ],
    };
    renderWithTheme(
      <SieveFilterForm
        value={conflicting}
        folders={FIXTURE_SIEVE_FOLDERS}
        labels={FIXTURE_SIEVE_LABELS}
        onChange={jest.fn()}
        onSubmit={jest.fn()}
        onCancel={jest.fn()}
      />,
    );

    expect(screen.getByRole('alert')).toHaveTextContent(/Discard is combined/i);
  });

  it('renders ReadOnlyBanner and readable Sieve source when rule.readOnly is true', () => {
    renderWithTheme(
      <SieveFilterForm
        value={FIXTURE_SIEVE_FILTERS[4]}
        folders={FIXTURE_SIEVE_FOLDERS}
        labels={FIXTURE_SIEVE_LABELS}
        onChange={jest.fn()}
        onSubmit={jest.fn()}
        onCancel={jest.fn()}
      />,
    );

    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.getByText(/envelope :detail :is "to" "dmarc"/)).toBeInTheDocument();
  });
});
