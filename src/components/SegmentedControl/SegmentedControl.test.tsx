import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { SegmentedControl } from './SegmentedControl';

const options = [
  { value: 'all', label: 'All', count: 12 },
  { value: 'open', label: 'Open', count: 3 },
  { value: 'closed', label: 'Closed' },
];

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

describe('SegmentedControl', () => {
  it('renders a radiogroup with the selected option', () => {
    renderWithTheme(
      <SegmentedControl
        aria-label="Status"
        options={options}
        value="open"
        onChange={jest.fn()}
      />,
    );
    expect(screen.getByRole('radiogroup', { name: 'Status' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /Open/ })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('changes value on click', () => {
    const onChange = jest.fn();
    renderWithTheme(
      <SegmentedControl
        aria-label="Status"
        options={options}
        value="all"
        onChange={onChange}
      />,
    );
    fireEvent.click(screen.getByRole('radio', { name: /Closed/ }));
    expect(onChange).toHaveBeenCalledWith('closed');
  });

  it('moves selection with arrow keys', () => {
    const onChange = jest.fn();
    renderWithTheme(
      <SegmentedControl
        aria-label="Status"
        options={options}
        value="all"
        onChange={onChange}
      />,
    );
    fireEvent.keyDown(screen.getByRole('radiogroup'), { key: 'ArrowRight' });
    expect(onChange).toHaveBeenCalledWith('open');
  });

  it('moves focus with arrows and wraps around', () => {
    const onChange = jest.fn();
    const { rerender } = renderWithTheme(
      <SegmentedControl
        aria-label="Status"
        options={options}
        value="all"
        onChange={onChange}
      />,
    );
    screen.getByRole('radio', { name: /All/ }).focus();
    fireEvent.keyDown(screen.getByRole('radiogroup'), { key: 'ArrowRight' });
    expect(onChange).toHaveBeenCalledWith('open');
    rerender(
      <ThemeProvider theme={lightTheme}>
        <SegmentedControl
          aria-label="Status"
          options={options}
          value="open"
          onChange={onChange}
        />
      </ThemeProvider>,
    );
    expect(screen.getByRole('radio', { name: /Open/ })).toHaveFocus();

    fireEvent.keyDown(screen.getByRole('radiogroup'), { key: 'ArrowLeft' });
    expect(onChange).toHaveBeenCalledWith('all');
    rerender(
      <ThemeProvider theme={lightTheme}>
        <SegmentedControl
          aria-label="Status"
          options={options}
          value="all"
          onChange={onChange}
        />
      </ThemeProvider>,
    );
    fireEvent.keyDown(screen.getByRole('radiogroup'), { key: 'ArrowLeft' });
    expect(onChange).toHaveBeenCalledWith('closed');
    rerender(
      <ThemeProvider theme={lightTheme}>
        <SegmentedControl
          aria-label="Status"
          options={options}
          value="closed"
          onChange={onChange}
        />
      </ThemeProvider>,
    );
    expect(screen.getByRole('radio', { name: 'Closed' })).toHaveFocus();
  });

  it('skips disabled options and keeps a tab stop when selection is invalid', () => {
    const items = [
      { value: 'all', label: 'All' },
      { value: 'open', label: 'Open', disabled: true },
      { value: 'closed', label: 'Closed' },
    ];
    const onChange = jest.fn();
    renderWithTheme(
      <SegmentedControl
        aria-label="Status"
        options={items}
        value="missing"
        onChange={onChange}
      />,
    );
    expect(screen.getByRole('radio', { name: 'All' })).toHaveAttribute(
      'tabindex',
      '0',
    );
    fireEvent.keyDown(screen.getByRole('radiogroup'), { key: 'ArrowRight' });
    expect(onChange).toHaveBeenCalledWith('closed');
    expect(screen.getByRole('radio', { name: 'Closed' })).toHaveFocus();
  });

  it('falls back to the first enabled option when the selected option is disabled', () => {
    renderWithTheme(
      <SegmentedControl
        aria-label="Status"
        options={[
          { value: 'all', label: 'All', disabled: true },
          { value: 'open', label: 'Open' },
        ]}
        value="all"
        onChange={jest.fn()}
      />,
    );
    expect(screen.getByRole('radio', { name: 'Open' })).toHaveAttribute(
      'tabindex',
      '0',
    );
  });
});
