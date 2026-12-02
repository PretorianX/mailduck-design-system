import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { SievePipelineBar } from './SievePipelineBar';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

describe('SievePipelineBar', () => {
  it('renders delivery pipeline stages with active status badges', () => {
    renderWithTheme(
      <SievePipelineBar
        activeSection="filters"
        activeFilterCount={4}
        totalFilterCount={5}
        vacationEnabled={false}
        vacationBeforeFilters={false}
        forwardingEnabled
        forwardingBeforeFilters
        forwardingKeepCopy
      />,
    );

    expect(
      screen.getByRole('navigation', { name: 'Mail delivery pipeline' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Forwarding')).toBeInTheDocument();
    expect(screen.getByText('Filter rules')).toBeInTheDocument();
    expect(screen.getByText('4 of 5 active')).toBeInTheDocument();
    expect(screen.getByText('Auto-reply')).toBeInTheDocument();
  });

  it('invokes onSelectSection when a stage button is clicked', () => {
    const onSelectSection = jest.fn();
    renderWithTheme(
      <SievePipelineBar
        activeSection="filters"
        activeFilterCount={2}
        totalFilterCount={2}
        vacationEnabled
        forwardingEnabled={false}
        onSelectSection={onSelectSection}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /Auto-reply/i }));
    expect(onSelectSection).toHaveBeenCalledWith('vacation');
  });
});
