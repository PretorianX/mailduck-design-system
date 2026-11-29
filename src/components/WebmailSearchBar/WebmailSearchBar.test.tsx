import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { WebmailSearchBar } from './WebmailSearchBar';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

describe('WebmailSearchBar', () => {
  it('updates search value', () => {
    const onChange = jest.fn();
    renderWithTheme(
      <WebmailSearchBar value="" onChange={onChange} />,
    );
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'hello' } });
    expect(onChange).toHaveBeenCalledWith('hello');
  });

  it('toggles body search', () => {
    const onSearchIncludeBodyChange = jest.fn();
    renderWithTheme(
      <WebmailSearchBar
        value=""
        onChange={() => {}}
        searchIncludeBody={false}
        onSearchIncludeBodyChange={onSearchIncludeBodyChange}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: /Search message text/i }));
    expect(onSearchIncludeBodyChange).toHaveBeenCalledWith(true);
  });
});
