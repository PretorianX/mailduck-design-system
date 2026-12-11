import { ChangeEvent, KeyboardEvent, MouseEvent, useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { adaptiveColor } from '../../theme/helpers';
import { media } from '../../tokens/breakpoints';
import {
  ChevronDownIcon,
  CloseIcon,
  MoreHorizontalIcon,
  PaperclipIcon,
  RefreshIcon,
} from '../Icons';
import { ComposeRecipientField } from './ComposeRecipientField';
import type { ComposeContact } from './recipientSuggest';
import { useComposeDrag } from './useComposeDrag';

export interface ComposeAttachment {
  id: string;
  name: string;
  size?: string;
  onRemove?: () => void;
}

export interface ComposeEmailModalProps {
  open: boolean;
  /** Sender address shown in the From field. */
  fromEmail: string;
  /** Display name shown above the From address. Blank hides it. */
  fromName?: string;
  /** When set, the From address can be edited. */
  onChangeFrom?: (value: string) => void;
  /** Right-aligned account label, e.g. "Personal". */
  fromAccountLabel?: string;
  /** Address book used by To, Cc, and Bcc. The first typed letter opens suggestions. */
  contacts?: ComposeContact[];
  to?: string;
  cc?: string;
  bcc?: string;
  subject?: string;
  message?: string;
  showCc?: boolean;
  showBcc?: boolean;
  /** Display label of the current font selection. Click `onSelectFont` opens consumer's menu. */
  fontFamilyLabel?: string;
  fontSizeLabel?: string;
  /** Label of the signature control in the format toolbar, next to font size. */
  signatureLabel?: string;
  /** Large screens set this so the title bar can drag the dialog. */
  draggable?: boolean;
  attachments?: ComposeAttachment[];
  /** When true the form is non-interactive while a send is in flight. */
  busy?: boolean;
  /** Inline error notice shown above the body. */
  error?: string | null;
  /** Optional secondary action revealed when consumer wants a "Send later" split. */
  hasSendMenu?: boolean;
  onChangeTo?: (value: string) => void;
  onChangeCc?: (value: string) => void;
  onChangeBcc?: (value: string) => void;
  onChangeSubject?: (value: string) => void;
  onChangeMessage?: (value: string) => void;
  onToggleCc?: () => void;
  onToggleBcc?: () => void;
  onSelectFont?: () => void;
  onSelectFontSize?: () => void;
  onSelectSignature?: () => void;
  onUndo?: () => void;
  onMore?: () => void;
  onAttach?: () => void;
  onSend?: () => void;
  onOpenSendMenu?: () => void;
  onSaveDraft?: () => void;
  onSchedule?: () => void;
  onCancel: () => void;
}

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: ${({ theme }) => theme.zIndex.modal};
  display: flex;
  align-items: flex-end;
  justify-content: center;
  background: ${({ theme }) =>
    adaptiveColor(theme, 'rgba(39,33,30,0.32)', 'rgba(0,0,0,0.5)')};
  backdrop-filter: blur(6px);

  ${media.desktop} {
    align-items: center;
    padding: ${({ theme }) => theme.spacing.lg};
  }
`;

const Container = styled.div`
  box-sizing: border-box;
  width: 100%;
  max-height: calc(100dvh - 24px);
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text.primary};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => `${theme.borderRadius['2xl']} ${theme.borderRadius['2xl']} 0 0`};
  box-shadow: ${({ theme }) => theme.shadows.xl};
  display: flex;
  flex-direction: column;

  ${media.desktop} {
    width: min(680px, 92vw);
    max-height: 86vh;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.borderRadius['2xl']};
  }
`;

const Header = styled.div<{ $draggable?: boolean; $dragging?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: ${({ $draggable, $dragging }) => ($dragging ? 'grabbing' : $draggable ? 'grab' : 'default')};
  touch-action: ${({ $draggable }) => ($draggable ? 'none' : 'auto')};
  padding: ${({ theme }) => `${theme.spacing.md} ${theme.spacing.lg}`};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

const Title = styled.h2`
  margin: 0;
  font-size: ${({ theme }) => theme.typography.fontSize.lg};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  color: ${({ theme }) => theme.colors.text.primary};
`;

const CloseButton = styled.button`
  border: none;
  background: transparent;
  width: 32px;
  height: 32px;
  border-radius: ${({ theme }) => theme.borderRadius.full};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => theme.colors.text.secondary};
  cursor: pointer;
  transition: background ${({ theme }) => theme.transitions.fast};

  &:hover {
    background: ${({ theme }) =>
      adaptiveColor(theme, 'rgba(0,0,0,0.06)', 'rgba(255,255,255,0.08)')};
  }

  &:focus-visible {
    outline: 3px solid ${({ theme }) => theme.colors.primaryLight};
    outline-offset: 2px;
  }
`;

const Body = styled.form`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.md};
  padding: ${({ theme }) => theme.spacing.lg};
  overflow-y: auto;
  flex: 1 1 auto;
  min-height: 0;
`;

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const FieldHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.sm};
`;

const Label = styled.label`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const FromName = styled.div`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  color: ${({ theme }) => theme.colors.text.primary};
`;

const AccountTag = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  color: ${({ theme }) => theme.colors.primaryDark};
`;

const RecipientToggleGroup = styled.div`
  display: inline-flex;
  gap: ${({ theme }) => theme.spacing.xs};
`;

const RecipientPill = styled.button<{ $active: boolean }>`
  border: 1px solid
    ${({ theme, $active }) => ($active ? theme.colors.primary : theme.colors.border)};
  background: ${({ theme, $active }) =>
    $active ? theme.colors.primaryLight : 'transparent'};
  color: ${({ theme, $active }) =>
    $active ? theme.colors.primaryDark : theme.colors.text.secondary};
  padding: 2px ${({ theme }) => theme.spacing.sm};
  border-radius: ${({ theme }) => theme.borderRadius.full};
  font-family: inherit;
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  letter-spacing: 0.04em;
  cursor: pointer;
  transition: background ${({ theme }) => theme.transitions.fast},
    color ${({ theme }) => theme.transitions.fast},
    border-color ${({ theme }) => theme.transitions.fast};

  &:hover {
    background: ${({ theme, $active }) =>
      $active
        ? theme.colors.primaryLight
        : adaptiveColor(theme, theme.colors.gray[100], 'rgba(255,255,255,0.06)')};
  }

  &:focus-visible {
    outline: 3px solid ${({ theme }) => theme.colors.primaryLight};
    outline-offset: 2px;
  }
`;

const TextInput = styled.input`
  box-sizing: border-box;
  width: 100%;
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text.primary};
  font-family: inherit;
  font-size: ${({ theme }) => theme.typography.fontSize.md};
  transition: border-color ${({ theme }) => theme.transitions.fast},
    box-shadow ${({ theme }) => theme.transitions.fast};

  &::placeholder {
    color: ${({ theme }) => theme.colors.text.disabled};
  }

  &:disabled {
    background: ${({ theme }) =>
      adaptiveColor(theme, theme.colors.gray[100], 'rgba(255,255,255,0.04)')};
    color: ${({ theme }) => theme.colors.text.secondary};
  }

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
    box-shadow: 0 0 0 3px ${({ theme }) => theme.colors.primaryLight};
  }
`;

const ErrorText = styled.div`
  border-radius: ${({ theme }) => theme.borderRadius.md};
  border: 1px solid ${({ theme }) => theme.colors.errorBorder};
  background: ${({ theme }) => theme.colors.errorLight};
  color: ${({ theme }) => theme.colors.error};
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
`;

const Editor = styled.div`
  display: flex;
  flex-direction: column;
  border-radius: ${({ theme }) => theme.borderRadius.md};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surface};
  overflow: hidden;
  transition: border-color ${({ theme }) => theme.transitions.fast},
    box-shadow ${({ theme }) => theme.transitions.fast};

  &:focus-within {
    border-color: ${({ theme }) => theme.colors.primary};
    box-shadow: 0 0 0 3px ${({ theme }) => theme.colors.primaryLight};
  }
`;

const Toolbar = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
  padding: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.sm}`};
  background: ${({ theme }) =>
    adaptiveColor(theme, theme.colors.primaryLight, 'rgba(255,255,255,0.04)')};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  flex-wrap: wrap;
`;

const ToolbarSpacer = styled.div`
  flex: 1 1 auto;
`;

const ToolbarSelect = styled.button`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
  padding: ${({ theme }) => `4px ${theme.spacing.sm}`};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text.primary};
  font-family: inherit;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  cursor: pointer;

  &:hover:not(:disabled) {
    background: ${({ theme }) =>
      adaptiveColor(theme, theme.colors.gray[100], 'rgba(255,255,255,0.06)')};
  }

  &:focus-visible {
    outline: 3px solid ${({ theme }) => theme.colors.primaryLight};
    outline-offset: 2px;
  }
`;

const ToolbarIconButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: ${({ theme }) => theme.borderRadius.md};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text.primary};
  cursor: pointer;
  transition: background ${({ theme }) => theme.transitions.fast};

  &:hover:not(:disabled) {
    background: ${({ theme }) =>
      adaptiveColor(theme, theme.colors.gray[100], 'rgba(255,255,255,0.06)')};
  }

  &:focus-visible {
    outline: 3px solid ${({ theme }) => theme.colors.primaryLight};
    outline-offset: 2px;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const MessageArea = styled.textarea`
  border: none;
  resize: vertical;
  min-height: 200px;
  padding: ${({ theme }) => theme.spacing.md};
  font-family: inherit;
  font-size: ${({ theme }) => theme.typography.fontSize.md};
  color: ${({ theme }) => theme.colors.text.primary};
  background: transparent;
  outline: none;
  line-height: ${({ theme }) => theme.typography.lineHeight.relaxed};

  &::placeholder {
    color: ${({ theme }) => theme.colors.text.disabled};
  }
`;

const AttachmentsList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.xs};
`;

const AttachmentChip = styled.li`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) =>
    adaptiveColor(theme, theme.colors.gray[100], 'rgba(255,255,255,0.04)')};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  padding: ${({ theme }) => `4px ${theme.spacing.sm}`};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
`;

const AttachmentRemove = styled.button`
  border: none;
  background: transparent;
  color: ${({ theme }) => theme.colors.text.secondary};
  cursor: pointer;
  width: 18px;
  height: 18px;
  border-radius: ${({ theme }) => theme.borderRadius.full};
  display: inline-flex;
  align-items: center;
  justify-content: center;

  &:hover {
    background: ${({ theme }) =>
      adaptiveColor(theme, 'rgba(0,0,0,0.06)', 'rgba(255,255,255,0.08)')};
    color: ${({ theme }) => theme.colors.text.primary};
  }
`;

const Footer = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  padding: ${({ theme }) => `${theme.spacing.md} ${theme.spacing.lg}`};
  padding-bottom: calc(${({ theme }) => theme.spacing.md} + env(safe-area-inset-bottom, 0px));
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surface};
`;

const FooterSpacer = styled.div`
  flex: 1 1 auto;
`;

const SecondaryButton = styled.button`
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text.primary};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  font-family: inherit;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  cursor: pointer;
  transition: background ${({ theme }) => theme.transitions.fast};

  &:hover:not(:disabled) {
    background: ${({ theme }) =>
      adaptiveColor(theme, theme.colors.gray[100], 'rgba(255,255,255,0.06)')};
  }

  &:focus-visible {
    outline: 3px solid ${({ theme }) => theme.colors.primaryLight};
    outline-offset: 2px;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const FooterIconButton = styled(SecondaryButton)`
  padding: 0;
  width: 38px;
  height: 38px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
`;

const SendMenu = styled.div`
  position: absolute;
  right: 0;
  bottom: calc(100% + 6px);
  min-width: 180px;
  display: flex;
  flex-direction: column;
  padding: ${({ theme }) => theme.spacing.xs};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  box-shadow: ${({ theme }) => theme.shadows.md};
`;

const SendMenuItem = styled.button`
  border: 0;
  background: transparent;
  text-align: left;
  font: inherit;
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ theme }) => theme.colors.text.primary};
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.sm}`};
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  cursor: pointer;

  &:hover:not(:disabled) {
    background: ${({ theme }) =>
      adaptiveColor(theme, theme.colors.gray[100], 'rgba(255,255,255,0.06)')};
  }
`;

const SendGroup = styled.div`
  display: inline-flex;
  align-items: stretch;
  border-radius: ${({ theme }) => theme.borderRadius.md};
  position: relative;
  overflow: visible;
  box-shadow: ${({ theme }) => theme.shadows.sm};
`;

const SendButton = styled.button<{ $hasMenu: boolean }>`
  border: none;
  background: ${({ theme }) => theme.colors.primary};
  color: ${({ theme }) => theme.colors.onPrimary};
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.lg}`};
  font-family: inherit;
  font-size: ${({ theme }) => theme.typography.fontSize.md};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  cursor: pointer;
  transition: filter ${({ theme }) => theme.transitions.fast};
  border-top-right-radius: ${({ theme, $hasMenu }) => ($hasMenu ? '0' : theme.borderRadius.md)};
  border-bottom-right-radius: ${({ theme, $hasMenu }) => ($hasMenu ? '0' : theme.borderRadius.md)};
  border-top-left-radius: ${({ theme }) => theme.borderRadius.md};
  border-bottom-left-radius: ${({ theme }) => theme.borderRadius.md};

  &:hover:not(:disabled) {
    filter: brightness(0.96);
  }

  &:focus-visible {
    outline: 3px solid ${({ theme }) => theme.colors.primaryLight};
    outline-offset: 2px;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const SendMenuButton = styled.button`
  border: none;
  border-left: 1px solid rgba(255, 255, 255, 0.2);
  background: ${({ theme }) => theme.colors.primary};
  color: ${({ theme }) => theme.colors.onPrimary};
  padding: 0 ${({ theme }) => theme.spacing.sm};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border-top-right-radius: ${({ theme }) => theme.borderRadius.md};
  border-bottom-right-radius: ${({ theme }) => theme.borderRadius.md};

  &:hover:not(:disabled) {
    filter: brightness(0.96);
  }

  &:focus-visible {
    outline: 3px solid ${({ theme }) => theme.colors.primaryLight};
    outline-offset: 2px;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

function noop() {
  /* no-op */
}

export function ComposeEmailModal({
  open,
  fromEmail,
  fromName,
  onChangeFrom,
  fromAccountLabel,
  contacts,
  to = '',
  cc = '',
  bcc = '',
  subject = '',
  message = '',
  showCc = false,
  showBcc = false,
  fontFamilyLabel = 'Font',
  fontSizeLabel = 'Size',
  signatureLabel,
  draggable = false,
  attachments,
  busy = false,
  error = null,
  hasSendMenu = false,
  onChangeTo,
  onChangeCc,
  onChangeBcc,
  onChangeSubject,
  onChangeMessage,
  onToggleCc,
  onToggleBcc,
  onSelectFont,
  onSelectFontSize,
  onSelectSignature,
  onUndo,
  onMore,
  onAttach,
  onSend,
  onOpenSendMenu,
  onSaveDraft,
  onSchedule,
  onCancel,
}: ComposeEmailModalProps) {
  const drag = useComposeDrag(draggable && open);
  const sendMenuRef = useRef<HTMLDivElement>(null);
  const [sendMenuOpen, setSendMenuOpen] = useState(false);
  const ownsSendMenu = Boolean(onSaveDraft || onSchedule);
  const showSendMenu = hasSendMenu || ownsSendMenu;

  useEffect(() => {
    if (!open) return;
    const handleKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape' || busy || event.defaultPrevented) return;
      if (sendMenuOpen) {
        event.preventDefault();
        setSendMenuOpen(false);
        return;
      }
      onCancel();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open, busy, onCancel, sendMenuOpen]);

  useEffect(() => {
    if (!sendMenuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      const root = sendMenuRef.current;
      if (!root || root.contains(event.target as Node)) return;
      setSendMenuOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [sendMenuOpen]);

  if (!open) return null;

  const handleOverlayMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    if (busy) return;
    if (event.target === event.currentTarget) onCancel();
  };

  const stop = (handler?: () => void) => (event: MouseEvent | KeyboardEvent) => {
    event.stopPropagation();
    handler?.();
  };

  const onMessageChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    onChangeMessage?.(event.target.value);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!busy) onSend?.();
  };

  return (
    <Overlay onMouseDown={handleOverlayMouseDown} role="presentation">
      <Container
        ref={drag.panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Compose email"
        style={drag.panelStyle}
      >
        <Header $draggable={draggable} $dragging={drag.dragging} {...drag.headerProps}>
          <Title>New email</Title>
          <CloseButton type="button" aria-label="Close" onClick={() => onCancel()} disabled={busy}>
            <CloseIcon size={18} />
          </CloseButton>
        </Header>

        <Body onSubmit={handleSubmit}>
          {error ? <ErrorText role="alert">{error}</ErrorText> : null}

          <Field>
            <FieldHeader>
              <Label htmlFor="compose-from">From</Label>
              {fromAccountLabel ? <AccountTag>{fromAccountLabel}</AccountTag> : null}
            </FieldHeader>
            {fromName?.trim() ? <FromName>{fromName.trim()}</FromName> : null}
            <TextInput
              id="compose-from"
              type="email"
              value={fromEmail}
              readOnly={!onChangeFrom}
              aria-readonly={onChangeFrom ? undefined : true}
              onChange={(event) => onChangeFrom?.(event.target.value)}
              disabled={busy}
            />
          </Field>

          <ComposeRecipientField
            id="compose-to"
            label="To"
            value={to}
            placeholder="recipient@example.com"
            disabled={busy}
            contacts={contacts}
            onChange={onChangeTo}
            headerExtra={
              <RecipientToggleGroup>
                <RecipientPill
                  type="button"
                  aria-pressed={showCc}
                  $active={showCc}
                  onClick={() => onToggleCc?.()}
                  disabled={busy || !onToggleCc}
                >
                  CC
                </RecipientPill>
                <RecipientPill
                  type="button"
                  aria-pressed={showBcc}
                  $active={showBcc}
                  onClick={() => onToggleBcc?.()}
                  disabled={busy || !onToggleBcc}
                >
                  BCC
                </RecipientPill>
              </RecipientToggleGroup>
            }
          />

          {showCc ? (
            <ComposeRecipientField
              id="compose-cc"
              label="CC"
              value={cc}
              placeholder="cc@example.com"
              disabled={busy}
              contacts={contacts}
              onChange={onChangeCc}
            />
          ) : null}

          {showBcc ? (
            <ComposeRecipientField
              id="compose-bcc"
              label="BCC"
              value={bcc}
              placeholder="bcc@example.com"
              disabled={busy}
              contacts={contacts}
              onChange={onChangeBcc}
            />
          ) : null}

          <Field>
            <Label htmlFor="compose-subject">Subject</Label>
            <TextInput
              id="compose-subject"
              type="text"
              value={subject}
              placeholder="Subject"
              onChange={(event) => onChangeSubject?.(event.target.value)}
              disabled={busy}
            />
          </Field>

          <Field>
            <Label htmlFor="compose-message">Message</Label>
            <Editor>
              <Toolbar role="toolbar" aria-label="Formatting toolbar">
                <ToolbarSelect
                  type="button"
                  onClick={stop(onSelectFont)}
                  disabled={busy || !onSelectFont}
                  aria-label={`Font family. Current: ${fontFamilyLabel}`}
                >
                  {fontFamilyLabel}
                  <ChevronDownIcon size={14} />
                </ToolbarSelect>
                <ToolbarSelect
                  type="button"
                  onClick={stop(onSelectFontSize)}
                  disabled={busy || !onSelectFontSize}
                  aria-label={`Font size. Current: ${fontSizeLabel}`}
                >
                  {fontSizeLabel}
                  <ChevronDownIcon size={14} />
                </ToolbarSelect>
                {signatureLabel ? (
                  <ToolbarSelect
                    type="button"
                    onClick={stop(onSelectSignature)}
                    disabled={busy || !onSelectSignature}
                    aria-label={`Signature. Current: ${signatureLabel}`}
                  >
                    {signatureLabel}
                    <ChevronDownIcon size={14} />
                  </ToolbarSelect>
                ) : null}
                <ToolbarSpacer />
                <ToolbarIconButton
                  type="button"
                  onClick={stop(onUndo)}
                  disabled={busy || !onUndo}
                  aria-label="Undo last change"
                >
                  <RefreshIcon size={16} />
                </ToolbarIconButton>
                <ToolbarIconButton
                  type="button"
                  onClick={stop(onMore)}
                  disabled={busy || !onMore}
                  aria-label="More formatting options"
                >
                  <MoreHorizontalIcon size={16} />
                </ToolbarIconButton>
              </Toolbar>
              <MessageArea
                id="compose-message"
                value={message}
                placeholder="Write your message… (paste / drop images inline)"
                onChange={onMessageChange}
                disabled={busy}
              />
            </Editor>
          </Field>

          {attachments && attachments.length > 0 ? (
            <Field>
              <Label>Attachments</Label>
              <AttachmentsList>
                {attachments.map((file) => (
                  <AttachmentChip key={file.id}>
                    <PaperclipIcon size={14} />
                    <span>
                      {file.name}
                      {file.size ? ` · ${file.size}` : ''}
                    </span>
                    {file.onRemove ? (
                      <AttachmentRemove
                        type="button"
                        aria-label={`Remove ${file.name}`}
                        onClick={() => file.onRemove?.()}
                      >
                        <CloseIcon size={12} />
                      </AttachmentRemove>
                    ) : null}
                  </AttachmentChip>
                ))}
              </AttachmentsList>
            </Field>
          ) : null}
        </Body>

        <Footer>
          <SecondaryButton type="button" onClick={() => onCancel()} disabled={busy}>
            Cancel
          </SecondaryButton>
          {onAttach ? (
            <FooterIconButton
              type="button"
              aria-label="Attach files"
              onClick={() => onAttach()}
              disabled={busy}
            >
              <PaperclipIcon size={18} />
            </FooterIconButton>
          ) : null}
          <FooterSpacer />
          <SendGroup ref={sendMenuRef}>
            <SendButton
              type="button"
              $hasMenu={showSendMenu}
              onClick={() => (busy ? noop() : onSend?.())}
              disabled={busy}
            >
              {busy ? 'Sending…' : 'Send'}
            </SendButton>
            {showSendMenu ? (
              <SendMenuButton
                type="button"
                aria-label="Show more send options"
                aria-expanded={ownsSendMenu ? sendMenuOpen : undefined}
                onClick={() => {
                  if (busy) return;
                  if (ownsSendMenu) setSendMenuOpen((open) => !open);
                  else onOpenSendMenu?.();
                }}
                disabled={busy || (!ownsSendMenu && !onOpenSendMenu)}
              >
                <ChevronDownIcon size={16} />
              </SendMenuButton>
            ) : null}
            {ownsSendMenu && sendMenuOpen ? (
              <SendMenu role="menu" aria-label="Send options">
                {onSaveDraft ? (
                  <SendMenuItem
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setSendMenuOpen(false);
                      onSaveDraft();
                    }}
                    disabled={busy}
                  >
                    Save as draft
                  </SendMenuItem>
                ) : null}
                {onSchedule ? (
                  <SendMenuItem
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setSendMenuOpen(false);
                      onSchedule();
                    }}
                    disabled={busy}
                  >
                    Schedule delivery
                  </SendMenuItem>
                ) : null}
              </SendMenu>
            ) : null}
          </SendGroup>
        </Footer>
      </Container>
    </Overlay>
  );
}
