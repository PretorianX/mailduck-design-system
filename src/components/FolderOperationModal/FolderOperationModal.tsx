import styled from 'styled-components';
import { media } from '../../tokens/breakpoints';
import { adaptiveColor } from '../../theme/helpers';

export type FolderOperationMode = 'create' | 'rename' | 'delete';

export interface FolderOperationOption {
  id: string;
  label: string;
}

export interface FolderOperationModalProps {
  open: boolean;
  mode: FolderOperationMode;
  targetFolderName?: string;
  folderName: string;
  parentId: string;
  parentOptions?: FolderOperationOption[];
  busy?: boolean;
  error?: string | null;
  onFolderNameChange: (value: string) => void;
  onParentIdChange: (value: string) => void;
  onClose: () => void;
  onSubmit: () => void;
}

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: ${({ theme }) => theme.zIndex.modal};
  display: flex;
  align-items: flex-end;
  background: ${({ theme }) => adaptiveColor(theme, 'rgba(39,33,30,0.22)', 'rgba(0,0,0,0.46)')};

  ${media.desktop} {
    align-items: center;
    justify-content: center;
    padding: ${({ theme }) => theme.spacing.lg};
  }
`;

const Modal = styled.div`
  width: 100%;
  background: ${({ theme }) => theme.colors.surface};
  border-radius: ${({ theme }) => `${theme.borderRadius.xl} ${theme.borderRadius.xl} 0 0`};
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  box-shadow: ${({ theme }) => theme.shadows.lg};
  padding: ${({ theme }) => theme.spacing.md};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.md};

  ${media.desktop} {
    width: min(520px, 92vw);
    border-radius: ${({ theme }) => theme.borderRadius.xl};
    border: 1px solid ${({ theme }) => theme.colors.border};
    padding: ${({ theme }) => theme.spacing.lg};
  }
`;

const Title = styled.h3`
  margin: 0;
  font-size: ${({ theme }) => theme.typography.fontSize.lg};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  color: ${({ theme }) => theme.colors.text.primary};
`;

const ErrorText = styled.div`
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  border: 1px solid ${({ theme }) => theme.colors.errorBorder};
  background: ${({ theme }) => theme.colors.errorLight};
  color: ${({ theme }) => theme.colors.error};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
`;

const Field = styled.label`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const Label = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const Input = styled.input`
  box-sizing: border-box;
  width: 100%;
  border-radius: ${({ theme }) => theme.borderRadius.md};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.background};
  color: ${({ theme }) => theme.colors.text.primary};
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  font-size: ${({ theme }) => theme.typography.fontSize.md};
`;

const Select = styled.select`
  box-sizing: border-box;
  width: 100%;
  border-radius: ${({ theme }) => theme.borderRadius.md};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.background};
  color: ${({ theme }) => theme.colors.text.primary};
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  font-size: ${({ theme }) => theme.typography.fontSize.md};
`;

const ConfirmText = styled.p`
  margin: 0;
  font-size: ${({ theme }) => theme.typography.fontSize.md};
  color: ${({ theme }) => theme.colors.text.primary};
`;

const Actions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: ${({ theme }) => theme.spacing.sm};
`;

const Button = styled.button<{ $danger?: boolean; $primary?: boolean }>`
  border-radius: ${({ theme }) => theme.borderRadius.md};
  border: 1px solid
    ${({ theme, $primary, $danger }) =>
      $primary ? theme.colors.primary : $danger ? theme.colors.errorBorder : theme.colors.border};
  background: ${({ theme, $primary, $danger }) =>
    $primary ? theme.colors.primary : $danger ? theme.colors.errorLight : theme.colors.surface};
  color: ${({ theme, $primary, $danger }) =>
    $primary ? theme.colors.onPrimary : $danger ? theme.colors.error : theme.colors.text.primary};
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  cursor: pointer;
`;

function getTitle(mode: FolderOperationMode) {
  if (mode === 'create') return 'New folder';
  if (mode === 'rename') return 'Rename folder';
  return 'Delete folder';
}

export function FolderOperationModal({
  open,
  mode,
  targetFolderName,
  folderName,
  parentId,
  parentOptions = [],
  busy = false,
  error = null,
  onFolderNameChange,
  onParentIdChange,
  onClose,
  onSubmit,
}: FolderOperationModalProps) {
  if (!open) return null;
  const title = getTitle(mode);

  return (
    <Overlay
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onMouseDown={(event) => {
        if (busy) return;
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <Modal role="document">
        <Title>{title}</Title>

        {error ? <ErrorText role="alert">{error}</ErrorText> : null}

        {mode === 'delete' ? (
          <ConfirmText>
            Delete <strong>{targetFolderName || 'this folder'}</strong>? This can&apos;t be undone.
          </ConfirmText>
        ) : (
          <>
            {mode === 'create' ? (
              <Field>
                <Label>Parent</Label>
                <Select
                  value={parentId}
                  onChange={(event) => onParentIdChange(event.target.value)}
                  disabled={busy}
                >
                  <option value="">(Root)</option>
                  {parentOptions.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </Field>
            ) : null}
            <Field>
              <Label>Name</Label>
              <Input
                type="text"
                value={folderName}
                onChange={(event) => onFolderNameChange(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') onSubmit();
                }}
                disabled={busy}
                autoFocus
              />
            </Field>
          </>
        )}

        <Actions>
          <Button type="button" onClick={onClose} disabled={busy}>Cancel</Button>
          {mode === 'delete' ? (
            <Button type="button" $danger onClick={onSubmit} disabled={busy}>
              {busy ? 'Deleting…' : 'Delete'}
            </Button>
          ) : (
            <Button type="button" $primary onClick={onSubmit} disabled={busy}>
              {mode === 'create' ? (busy ? 'Creating…' : 'Create') : busy ? 'Saving…' : 'Save'}
            </Button>
          )}
        </Actions>
      </Modal>
    </Overlay>
  );
}
