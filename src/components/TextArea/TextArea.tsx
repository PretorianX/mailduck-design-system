import { TextareaHTMLAttributes, forwardRef } from 'react';
import styled, { css } from 'styled-components';
import { adaptiveColor } from '../../theme/helpers';

export type TextAreaVariant = 'default' | 'error';

export interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  variant?: TextAreaVariant;
  label?: string;
  helperText?: string;
}

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
`;

const Label = styled.label`
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  color: ${({ theme }) => theme.colors.text.primary};
`;

const StyledTextArea = styled.textarea<{ $variant: TextAreaVariant }>`
  width: 100%;
  min-height: 104px;
  padding: 10px 14px;
  border: 1px solid;
  border-radius: ${({ theme }) => theme.borderRadius.md};
  outline: none;
  resize: vertical;
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  font-size: ${({ theme }) => theme.typography.fontSize.md};
  color: ${({ theme }) => theme.colors.text.primary};
  background: transparent;
  line-height: ${({ theme }) => theme.typography.lineHeight.normal};
  transition: all 0.2s ease;
  box-sizing: border-box;

  &::placeholder {
    color: ${({ theme }) => theme.colors.text.disabled};
  }

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  ${({ $variant, theme }) =>
    $variant === 'error'
      ? css`
          border-color: ${theme.colors.error};
          box-shadow: 0 0 0 3px ${theme.colors.error}12;
        `
      : css`
          border-color: ${adaptiveColor(
            theme,
            'rgba(0, 0, 0, 0.12)',
            'rgba(255, 255, 255, 0.12)',
          )};

          &:hover {
            border-color: ${adaptiveColor(
              theme,
              'rgba(0, 0, 0, 0.25)',
              'rgba(255, 255, 255, 0.25)',
            )};
          }

          &:focus {
            border-color: ${theme.colors.primary};
            box-shadow: 0 0 0 3px ${theme.colors.primary}18;
          }
        `}
`;

const HelperText = styled.span<{ $variant: TextAreaVariant }>`
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme, $variant }) =>
    $variant === 'error' ? theme.colors.error : theme.colors.text.secondary};
`;

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
  ({ variant = 'default', label, helperText, id, ...props }, ref) => {
    return (
      <Wrapper>
        {label && <Label htmlFor={id}>{label}</Label>}
        <StyledTextArea ref={ref} id={id} $variant={variant} {...props} />
        {helperText && (
          <HelperText $variant={variant}>{helperText}</HelperText>
        )}
      </Wrapper>
    );
  },
);

TextArea.displayName = 'TextArea';
