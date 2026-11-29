import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { FolderOperationModal } from './FolderOperationModal';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

describe('FolderOperationModal', () => {
  it('renders create mode fields', () => {
    renderWithTheme(
      <FolderOperationModal
        open
        mode="create"
        folderName=""
        parentId=""
        parentOptions={[{ id: 'inbox', label: 'Inbox' }]}
        onFolderNameChange={() => {}}
        onParentIdChange={() => {}}
        onClose={() => {}}
        onSubmit={() => {}}
      />,
    );
    expect(screen.getByRole('heading', { name: 'New folder' })).toBeInTheDocument();
    expect(screen.getByLabelText('Parent')).toBeInTheDocument();
    expect(screen.getByLabelText('Name')).toBeInTheDocument();
  });

  it('triggers submit in delete mode', () => {
    const onSubmit = jest.fn();
    renderWithTheme(
      <FolderOperationModal
        open
        mode="delete"
        folderName=""
        parentId=""
        targetFolderName="Finance"
        onFolderNameChange={() => {}}
        onParentIdChange={() => {}}
        onClose={() => {}}
        onSubmit={onSubmit}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});
