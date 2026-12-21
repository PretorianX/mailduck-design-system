import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { Pagination } from './Pagination';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

describe('Pagination', () => {
  it('shows a range summary when total is known', () => {
    renderWithTheme(
      <Pagination
        page={1}
        pageSize={25}
        total={164}
        onPageChange={jest.fn()}
      />,
    );
    expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeInTheDocument();
    expect(screen.getByText('1–25 of 164')).toBeInTheDocument();
    expect(screen.getByText('1')).toHaveAttribute('aria-current', 'page');
  });

  it('shows a page label when total is unknown', () => {
    renderWithTheme(
      <Pagination page={2} pageSize={25} hasMore onPageChange={jest.fn()} />,
    );
    expect(screen.getByText('Page 2')).toBeInTheDocument();
  });

  it('moves to the next and previous page', () => {
    const onPageChange = jest.fn();
    renderWithTheme(
      <Pagination
        page={2}
        pageSize={25}
        total={164}
        onPageChange={onPageChange}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
    expect(onPageChange).toHaveBeenCalledWith(3);
    fireEvent.click(screen.getByRole('button', { name: 'Previous page' }));
    expect(onPageChange).toHaveBeenCalledWith(1);
  });

  it('changes page size', () => {
    const onPageSizeChange = jest.fn();
    renderWithTheme(
      <Pagination
        page={1}
        pageSize={25}
        total={164}
        pageSizeOptions={[25, 50]}
        onPageChange={jest.fn()}
        onPageSizeChange={onPageSizeChange}
      />,
    );
    fireEvent.change(screen.getByLabelText('Rows per page'), {
      target: { value: '50' },
    });
    expect(onPageSizeChange).toHaveBeenCalledWith(50);
  });

  it('disables next when there is no more data', () => {
    renderWithTheme(
      <Pagination
        page={3}
        pageSize={25}
        hasMore={false}
        onPageChange={jest.fn()}
      />,
    );
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
  });

  it('clamps an out-of-range page and page size', () => {
    const onPageChange = jest.fn();
    renderWithTheme(
      <Pagination
        page={5}
        pageSize={10}
        total={12}
        onPageChange={onPageChange}
      />,
    );
    expect(screen.getByText('11–12 of 12')).toBeInTheDocument();
    expect(screen.getByText('2')).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Previous page' }));
    expect(onPageChange).toHaveBeenCalledWith(1);
  });

  it('treats a page size below 1 as 1', () => {
    renderWithTheme(
      <Pagination
        page={1}
        pageSize={0}
        total={3}
        onPageChange={jest.fn()}
      />,
    );
    expect(screen.getByText('1–1 of 3')).toBeInTheDocument();
  });
});
