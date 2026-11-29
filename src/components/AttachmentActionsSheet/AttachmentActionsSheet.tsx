import styled from 'styled-components';
import { media } from '../../tokens/breakpoints';
import { adaptiveColor } from '../../theme/helpers';

export interface AttachmentActionsSheetProps {
  open: boolean;
  name: string;
  sizeLabel: string;
  contentType: string;
  inlineImage?: boolean;
  onClose: () => void;
  onPreview?: () => void;
  onDownload?: () => void;
}

const COPY = {
  dialogLabel: 'Attachment actions',
  title: 'Attachment',
  inlineImage: 'Inline image',
  preview: 'Preview',
  download: 'Download',
} as const;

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

const Sheet = styled.div`
  width: 100%;
  background: ${({ theme }) => theme.colors.surface};
  border-radius: ${({ theme }) => `${theme.borderRadius.xl} ${theme.borderRadius.xl} 0 0`};
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  box-shadow: ${({ theme }) => theme.shadows.lg};
  padding: ${({ theme }) => theme.spacing.md};

  ${media.desktop} {
    width: min(460px, 92vw);
    border-radius: ${({ theme }) => theme.borderRadius.xl};
    border: 1px solid ${({ theme }) => theme.colors.border};
    padding: ${({ theme }) => theme.spacing.lg};
  }
`;

const Meta = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: ${({ theme }) => theme.spacing.md};
`;

const Title = styled.h3`
  margin: 0 0 ${({ theme }) => theme.spacing.xs} 0;
  font-size: ${({ theme }) => theme.typography.fontSize.md};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  color: ${({ theme }) => theme.colors.text.primary};
`;

const Name = styled.div`
  font-size: ${({ theme }) => theme.typography.fontSize.md};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  color: ${({ theme }) => theme.colors.text.primary};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const Sub = styled.div`
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const Action = styled.button`
  box-sizing: border-box;
  border: none;
  background: transparent;
  width: 100%;
  text-align: left;
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  padding: ${({ theme }) => `${theme.spacing.md} ${theme.spacing.md}`};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  font-size: ${({ theme }) => theme.typography.fontSize.md};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ theme }) => theme.colors.text.primary};
  cursor: pointer;

  &:hover {
    background: ${({ theme }) =>
      adaptiveColor(theme, 'rgba(0,0,0,0.04)', 'rgba(255,255,255,0.06)')};
  }
`;

function runAction(fn: (() => void) | undefined, onClose: () => void) {
  fn?.();
  onClose();
}

export function AttachmentActionsSheet({
  open,
  name,
  sizeLabel,
  contentType,
  inlineImage = false,
  onClose,
  onPreview,
  onDownload,
}: AttachmentActionsSheetProps) {
  if (!open) return null;

  return (
    <Overlay
      role="dialog"
      aria-modal="true"
      aria-label={COPY.dialogLabel}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <Sheet role="document">
        <Title>{COPY.title}</Title>
        <Meta>
          <Name title={name}>{name}</Name>
          <Sub>
            {sizeLabel} - {contentType}
            {inlineImage ? ` - ${COPY.inlineImage}` : ''}
          </Sub>
        </Meta>
        <Action type="button" onClick={() => runAction(onPreview, onClose)}>{COPY.preview}</Action>
        <Action type="button" onClick={() => runAction(onDownload, onClose)}>{COPY.download}</Action>
      </Sheet>
    </Overlay>
  );
}
