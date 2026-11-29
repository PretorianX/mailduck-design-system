import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { AttachmentActionsSheet } from './AttachmentActionsSheet';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

describe('AttachmentActionsSheet', () => {
  it('renders attachment metadata', () => {
    renderWithTheme(
      <AttachmentActionsSheet
        open
        name="invoice.pdf"
        sizeLabel="42 KB"
        contentType="application/pdf"
        onClose={() => {}}
      />,
    );
    expect(screen.getByText('invoice.pdf')).toBeInTheDocument();
    expect(screen.getByText('42 KB - application/pdf')).toBeInTheDocument();
  });

  it('runs download callback', () => {
    const onDownload = jest.fn();
    renderWithTheme(
      <AttachmentActionsSheet
        open
        name="invoice.pdf"
        sizeLabel="42 KB"
        contentType="application/pdf"
        onClose={() => {}}
        onDownload={onDownload}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Download' }));
    expect(onDownload).toHaveBeenCalledTimes(1);
  });
});
