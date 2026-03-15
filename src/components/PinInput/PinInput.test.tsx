import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { PinInput } from './PinInput';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

describe('PinInput', () => {
  it('renders the correct number of digit inputs', () => {
    renderWithTheme(<PinInput length={4} value="" onChange={() => {}} />);
    const inputs = screen.getAllByRole('textbox');
    expect(inputs).toHaveLength(4);
  });

  it('renders label when provided', () => {
    renderWithTheme(
      <PinInput length={4} value="" onChange={() => {}} label="Secure code" />,
    );
    expect(screen.getByText('Secure code')).toBeInTheDocument();
  });

  it('renders helper text', () => {
    renderWithTheme(
      <PinInput
        length={4}
        value=""
        onChange={() => {}}
        helperText="This is a hint text to help user."
      />,
    );
    expect(screen.getByText('This is a hint text to help user.')).toBeInTheDocument();
  });

  it('displays provided value in digit boxes', () => {
    renderWithTheme(<PinInput length={4} value="3066" onChange={() => {}} />);
    const inputs = screen.getAllByRole('textbox');
    expect(inputs[0]).toHaveValue('3');
    expect(inputs[1]).toHaveValue('0');
    expect(inputs[2]).toHaveValue('6');
    expect(inputs[3]).toHaveValue('6');
  });

  it('calls onChange when a digit is entered', () => {
    const handleChange = jest.fn();
    renderWithTheme(<PinInput length={4} value="" onChange={handleChange} />);
    const inputs = screen.getAllByRole('textbox');
    fireEvent.change(inputs[0], { target: { value: '5' } });
    expect(handleChange).toHaveBeenCalledWith('5');
  });

  it('renders separator when specified', () => {
    renderWithTheme(
      <PinInput length={7} value="" onChange={() => {}} separator={3} />,
    );
    expect(screen.getByText('–')).toBeInTheDocument();
  });
});
