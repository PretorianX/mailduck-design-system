import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { Tabs } from './Tabs';

const tabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'mail', label: 'Mail', count: 8 },
  { id: 'logs', label: 'Logs' },
];

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

describe('Tabs', () => {
  it('renders a tablist with the selected tab', () => {
    renderWithTheme(
      <Tabs aria-label="Sections" tabs={tabs} value="mail" onChange={jest.fn()} />,
    );
    expect(screen.getByRole('tablist', { name: 'Sections' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Mail/ })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.getByText('8')).toBeInTheDocument();
  });

  it('changes tab on click', () => {
    const onChange = jest.fn();
    renderWithTheme(
      <Tabs aria-label="Sections" tabs={tabs} value="overview" onChange={onChange} />,
    );
    fireEvent.click(screen.getByRole('tab', { name: 'Logs' }));
    expect(onChange).toHaveBeenCalledWith('logs');
  });

  it('moves with ArrowRight, Home and End', () => {
    const onChange = jest.fn();
    renderWithTheme(
      <Tabs aria-label="Sections" tabs={tabs} value="overview" onChange={onChange} />,
    );
    const list = screen.getByRole('tablist');
    fireEvent.keyDown(list, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenCalledWith('mail');
    fireEvent.keyDown(list, { key: 'End' });
    expect(onChange).toHaveBeenCalledWith('logs');
    fireEvent.keyDown(list, { key: 'Home' });
    expect(onChange).toHaveBeenCalledWith('overview');
  });

  it('moves focus with arrows and wraps around', () => {
    const onChange = jest.fn();
    const { rerender } = renderWithTheme(
      <Tabs aria-label="Sections" tabs={tabs} value="overview" onChange={onChange} />,
    );
    const overview = screen.getByRole('tab', { name: 'Overview' });
    overview.focus();
    fireEvent.keyDown(screen.getByRole('tablist'), { key: 'ArrowRight' });
    expect(onChange).toHaveBeenCalledWith('mail');
    rerender(
      <ThemeProvider theme={lightTheme}>
        <Tabs aria-label="Sections" tabs={tabs} value="mail" onChange={onChange} />
      </ThemeProvider>,
    );
    expect(screen.getByRole('tab', { name: /Mail/ })).toHaveFocus();

    fireEvent.keyDown(screen.getByRole('tablist'), { key: 'ArrowRight' });
    rerender(
      <ThemeProvider theme={lightTheme}>
        <Tabs aria-label="Sections" tabs={tabs} value="logs" onChange={onChange} />
      </ThemeProvider>,
    );
    fireEvent.keyDown(screen.getByRole('tablist'), { key: 'ArrowRight' });
    expect(onChange).toHaveBeenCalledWith('overview');
    rerender(
      <ThemeProvider theme={lightTheme}>
        <Tabs
          aria-label="Sections"
          tabs={tabs}
          value="overview"
          onChange={onChange}
        />
      </ThemeProvider>,
    );
    expect(screen.getByRole('tab', { name: 'Overview' })).toHaveFocus();
  });

  it('skips disabled tabs and keeps a tab stop when selection is invalid', () => {
    const items = [
      { id: 'overview', label: 'Overview' },
      { id: 'mail', label: 'Mail', disabled: true },
      { id: 'logs', label: 'Logs' },
    ];
    const onChange = jest.fn();
    renderWithTheme(
      <Tabs aria-label="Sections" tabs={items} value="missing" onChange={onChange} />,
    );
    expect(screen.getByRole('tab', { name: 'Overview' })).toHaveAttribute(
      'tabindex',
      '0',
    );
    expect(screen.getByRole('tab', { name: 'Logs' })).toHaveAttribute(
      'tabindex',
      '-1',
    );

    fireEvent.keyDown(screen.getByRole('tablist'), { key: 'ArrowRight' });
    expect(onChange).toHaveBeenCalledWith('logs');
    expect(screen.getByRole('tab', { name: 'Logs' })).toHaveFocus();
  });

  it('falls back to the first enabled tab when the selected tab is disabled', () => {
    const items = [
      { id: 'overview', label: 'Overview', disabled: true },
      { id: 'mail', label: 'Mail' },
      { id: 'logs', label: 'Logs' },
    ];
    renderWithTheme(
      <Tabs aria-label="Sections" tabs={items} value="overview" onChange={jest.fn()} />,
    );
    expect(screen.getByRole('tab', { name: 'Mail' })).toHaveAttribute(
      'tabindex',
      '0',
    );
    expect(screen.getByRole('tab', { name: 'Overview' })).toHaveAttribute(
      'tabindex',
      '-1',
    );
  });

  it('sets stable ids and aria-controls for panels', () => {
    renderWithTheme(
      <Tabs
        id="admin-tabs"
        aria-label="Sections"
        tabs={[
          { id: 'overview', label: 'Overview', panelId: 'panel-overview' },
          { id: 'mail', label: 'Mail', panelId: 'panel-mail' },
        ]}
        value="overview"
        onChange={jest.fn()}
      />,
    );
    expect(screen.getByRole('tab', { name: 'Overview' })).toHaveAttribute(
      'id',
      'admin-tabs-overview',
    );
    expect(screen.getByRole('tab', { name: 'Overview' })).toHaveAttribute(
      'aria-controls',
      'panel-overview',
    );
  });
});
