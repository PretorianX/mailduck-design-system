import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { ContactForm } from './ContactForm';
import type { ContactFormProps, ContactFormValue } from './ContactForm';

const emptyValue: ContactFormValue = {
  displayName: '',
  organization: '',
  emails: [{ value: '', type: 'work' }],
  phones: [{ value: '', type: 'mobile' }],
  notes: '',
};

function renderForm(props: Partial<ContactFormProps> = {}) {
  const onChange = props.onChange ?? jest.fn();
  const onSubmit = props.onSubmit ?? jest.fn();
  const onCancel = props.onCancel ?? jest.fn();
  render(
    <ThemeProvider theme={lightTheme}>
      <ContactForm
        value={emptyValue}
        onChange={onChange}
        onSubmit={onSubmit}
        onCancel={onCancel}
        {...props}
      />
    </ThemeProvider>,
  );
  return { onChange, onSubmit, onCancel };
}

describe('ContactForm', () => {
  it('emits onChange when display name changes', () => {
    const { onChange } = renderForm();
    fireEvent.change(screen.getByLabelText('Display name'), {
      target: { value: 'Maya Chen' },
    });
    expect(onChange).toHaveBeenCalledWith({
      ...emptyValue,
      displayName: 'Maya Chen',
    });
  });

  it('calls onSubmit and onCancel', () => {
    const { onSubmit, onCancel } = renderForm({
      value: { ...emptyValue, displayName: 'Maya Chen' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('adds an email row', () => {
    const { onChange } = renderForm();
    fireEvent.click(screen.getByRole('button', { name: 'Add email' }));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({
        emails: [
          { value: '', type: 'work' },
          { value: '', type: 'work' },
        ],
      }),
    );
  });

  it('updates an email value', () => {
    const { onChange } = renderForm({
      value: {
        ...emptyValue,
        emails: [{ value: '', type: 'work', preferred: true }],
      },
    });
    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'maya@atelier.studio' },
    });
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({
        emails: [expect.objectContaining({ value: 'maya@atelier.studio' })],
      }),
    );
  });
});
