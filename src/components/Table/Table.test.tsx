import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { Table } from './Table';

interface Row {
  id: string;
  name: string;
  count: number;
}

const columns = [
  { key: 'name', header: 'Name', sortable: true },
  { key: 'count', header: 'Count', align: 'right' as const, sortable: true },
];

const data: Row[] = [
  { id: '1', name: 'Inbox', count: 12 },
  { id: '2', name: 'Sent', count: 4 },
];

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

describe('Table', () => {
  it('renders a semantic table with headers and cells', () => {
    renderWithTheme(
      <Table columns={columns} data={data} rowKey={(row) => row.id} />,
    );
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Name' })).toBeInTheDocument();
    expect(screen.getByText('Inbox')).toBeInTheDocument();
    expect(screen.getByText('12')).toBeInTheDocument();
  });

  it('sets aria-sort on sortable headers and reports sort changes', () => {
    const onSortChange = jest.fn();
    renderWithTheme(
      <Table
        columns={columns}
        data={data}
        rowKey={(row) => row.id}
        sortKey="name"
        sortDirection="ascending"
        onSortChange={onSortChange}
      />,
    );
    expect(screen.getByRole('columnheader', { name: 'Name' })).toHaveAttribute(
      'aria-sort',
      'ascending',
    );
    expect(screen.getByRole('columnheader', { name: 'Count' })).toHaveAttribute(
      'aria-sort',
      'none',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Name' }));
    expect(onSortChange).toHaveBeenCalledWith('name', 'descending');
  });

  it('activates a row with click, Enter and Space', () => {
    const onRowActivate = jest.fn();
    renderWithTheme(
      <Table
        columns={columns}
        data={data}
        rowKey={(row) => row.id}
        onRowActivate={onRowActivate}
      />,
    );
    const row = screen.getByText('Inbox').closest('tr')!;
    fireEvent.click(row);
    fireEvent.keyDown(row, { key: 'Enter' });
    fireEvent.keyDown(row, { key: ' ' });
    expect(onRowActivate).toHaveBeenCalledTimes(3);
    expect(onRowActivate).toHaveBeenCalledWith(data[0], 0);
  });

  it('shows a loading state', () => {
    renderWithTheme(
      <Table
        columns={columns}
        data={[] as Row[]}
        rowKey={(row) => row.id}
        loading
      />,
    );
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('shows an empty state', () => {
    renderWithTheme(
      <Table
        columns={columns}
        data={[] as Row[]}
        rowKey={(row) => row.id}
        empty="No rows"
      />,
    );
    expect(screen.getByText('No rows')).toBeInTheDocument();
  });

  it('uses custom cell renderers', () => {
    renderWithTheme(
      <Table
        columns={[
          {
            key: 'name',
            header: 'Name',
            render: (row: Row) => <strong>{row.name}</strong>,
          },
        ]}
        data={data}
        rowKey={(row) => row.id}
      />,
    );
    expect(screen.getByText('Inbox').tagName).toBe('STRONG');
  });

  it('does not activate a row from a nested button with an SVG icon', () => {
    const onRowActivate = jest.fn();
    const onAction = jest.fn();
    renderWithTheme(
      <Table
        columns={[
          {
            key: 'name',
            header: 'Name',
            render: (row: Row) => (
              <button type="button" onClick={onAction}>
                <svg data-testid={`icon-${row.id}`} width="12" height="12">
                  <path d="M0 0h12v12H0z" />
                </svg>
                Open {row.name}
              </button>
            ),
          },
        ]}
        data={data}
        rowKey={(row) => row.id}
        onRowActivate={onRowActivate}
      />,
    );

    fireEvent.click(screen.getByTestId('icon-1'));
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(onRowActivate).not.toHaveBeenCalled();

    const button = screen.getByRole('button', { name: 'Open Inbox' });
    fireEvent.keyDown(button, { key: 'Enter' });
    fireEvent.keyDown(button, { key: ' ' });
    expect(onRowActivate).not.toHaveBeenCalled();
  });

  it('does not activate a row from a nested link', () => {
    const onRowActivate = jest.fn();
    renderWithTheme(
      <Table
        columns={[
          {
            key: 'name',
            header: 'Name',
            render: (row: Row) => <a href={`#${row.id}`}>{row.name}</a>,
          },
        ]}
        data={data}
        rowKey={(row) => row.id}
        onRowActivate={onRowActivate}
      />,
    );

    const link = screen.getByRole('link', { name: 'Inbox' });
    fireEvent.click(link);
    fireEvent.keyDown(link, { key: 'Enter' });
    expect(onRowActivate).not.toHaveBeenCalled();
  });

  it('does not activate a row from a nested label', () => {
    const onRowActivate = jest.fn();
    renderWithTheme(
      <Table
        columns={[
          {
            key: 'name',
            header: 'Name',
            render: (row: Row) => (
              <label>
                <input type="checkbox" />
                Select {row.name}
              </label>
            ),
          },
        ]}
        data={data}
        rowKey={(row) => row.id}
        onRowActivate={onRowActivate}
      />,
    );

    fireEvent.click(screen.getByText('Select Inbox'));
    expect(onRowActivate).not.toHaveBeenCalled();
  });

  it('makes the sticky header wrapper a vertical scroll container', () => {
    renderWithTheme(
      <Table
        columns={columns}
        data={data}
        rowKey={(row) => row.id}
        stickyHeader
      />,
    );
    const wrapper = screen.getByRole('table').parentElement!;
    expect(wrapper).toHaveStyleRule('overflow', 'auto');
    expect(wrapper).toHaveStyleRule('max-height', '70vh');
  });

  it('uses the maxHeight prop for a sticky header', () => {
    renderWithTheme(
      <Table
        columns={columns}
        data={data}
        rowKey={(row) => row.id}
        stickyHeader
        maxHeight="320px"
      />,
    );
    expect(screen.getByRole('table').parentElement).toHaveStyleRule(
      'max-height',
      '320px',
    );
  });

  it('does not activate a row from a nested text input', () => {
    const onRowActivate = jest.fn();
    renderWithTheme(
      <Table
        columns={[
          {
            key: 'name',
            header: 'Name',
            render: (row: Row) => (
              <input aria-label={`Name ${row.id}`} defaultValue={row.name} />
            ),
          },
        ]}
        data={data}
        rowKey={(row) => row.id}
        onRowActivate={onRowActivate}
      />,
    );

    const input = screen.getByLabelText('Name 1');
    fireEvent.click(input);
    fireEvent.keyDown(input, { key: 'Enter' });
    fireEvent.keyDown(input, { key: ' ' });
    expect(onRowActivate).not.toHaveBeenCalled();
  });
});
