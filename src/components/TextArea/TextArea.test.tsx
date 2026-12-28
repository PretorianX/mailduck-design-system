import { createRef } from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { TextArea } from './TextArea';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

describe('TextArea', () => {
  it('renders with placeholder', () => {
    renderWithTheme(<TextArea placeholder="Enter description..." />);
    expect(screen.getByPlaceholderText('Enter description...')).toBeInTheDocument();
  });

  it('renders label when provided', () => {
    renderWithTheme(<TextArea label="Description" id="desc" />);
    expect(screen.getByLabelText('Description')).toBeInTheDocument();
  });

  it('renders helper text', () => {
    renderWithTheme(<TextArea helperText="This is a hint text to help user." />);
    expect(screen.getByText('This is a hint text to help user.')).toBeInTheDocument();
  });

  it('renders error helper text', () => {
    renderWithTheme(
      <TextArea variant="error" helperText="This is an error message." />,
    );
    expect(screen.getByText('This is an error message.')).toBeInTheDocument();
  });

  it('handles change events', () => {
    const onChange = jest.fn();
    renderWithTheme(<TextArea onChange={onChange} placeholder="Type" />);
    fireEvent.change(screen.getByPlaceholderText('Type'), {
      target: { value: 'hello' },
    });
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('uses warm border and surface styling', () => {
    renderWithTheme(<TextArea placeholder="Type" />);

    expect(screen.getByPlaceholderText('Type')).toHaveStyleRule(
      'border-color',
      lightTheme.colors.border,
    );
    expect(screen.getByPlaceholderText('Type')).toHaveStyleRule(
      'background',
      lightTheme.colors.surface,
    );
  });

  it('forwards a ref to the native textarea', () => {
    const ref = createRef<HTMLTextAreaElement>();
    renderWithTheme(<TextArea ref={ref} placeholder="Type" />);
    expect(ref.current).toBe(screen.getByPlaceholderText('Type'));
  });
});
