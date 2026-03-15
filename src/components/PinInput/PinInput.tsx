import { useRef, KeyboardEvent, ClipboardEvent } from 'react';
import styled, { css } from 'styled-components';
import { adaptiveColor } from '../../theme/helpers';

export type PinInputVariant = 'default' | 'error';

export interface PinInputProps {
  length: number;
  value: string;
  onChange: (value: string) => void;
  variant?: PinInputVariant;
  label?: string;
  helperText?: string;
  separator?: number;
}

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const Label = styled.label`
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  color: ${({ theme }) => theme.colors.text.primary};
`;

const PinRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
`;

const Dash = styled.span`
  color: ${({ theme }) => theme.colors.text.disabled};
  font-size: 20px;
  padding: 0 2px;
  user-select: none;
`;

const Digit = styled.input<{ $variant: PinInputVariant; $filled: boolean }>`
  width: 48px;
  height: 56px;
  text-align: center;
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  font-size: 24px;
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  color: ${({ theme }) => theme.colors.text.primary};
  background: transparent;
  border: 1px solid;
  border-radius: ${({ theme }) => theme.borderRadius.md};
  outline: none;
  caret-color: ${({ theme }) => theme.colors.primary};
  transition: all 0.2s ease;

  &::placeholder {
    color: ${({ theme }) => theme.colors.text.disabled};
    font-weight: ${({ theme }) => theme.typography.fontWeight.regular};
    font-size: 20px;
  }

  ${({ $variant, $filled, theme }) =>
    $variant === 'error'
      ? css`
          border-color: ${theme.colors.error};
          box-shadow: 0 0 0 3px ${theme.colors.error}12;
        `
      : $filled
        ? css`
            border-color: ${theme.colors.primary};
            box-shadow: 0 0 0 3px ${theme.colors.primary}12;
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

const HelperText = styled.span<{ $variant: PinInputVariant }>`
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme, $variant }) =>
    $variant === 'error' ? theme.colors.error : theme.colors.text.secondary};
`;

export function PinInput({
  length,
  value,
  onChange,
  variant = 'default',
  label,
  helperText,
  separator,
}: PinInputProps) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  const chars = value.split('');
  const digits = Array.from({ length }, (_, i) => chars[i] ?? '');

  function handleKeyDown(index: number, e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Backspace' && !digits[index]?.trim() && index > 0) {
      refs.current[index - 1]?.focus();
    }
    if (e.key === 'ArrowLeft' && index > 0) {
      refs.current[index - 1]?.focus();
    }
    if (e.key === 'ArrowRight' && index < length - 1) {
      refs.current[index + 1]?.focus();
    }
  }

  function handleChange(index: number, char: string) {
    if (char.length > 1) return;
    const next = [...digits];
    next[index] = char;
    onChange(next.join(''));
    if (char && index < length - 1) {
      refs.current[index + 1]?.focus();
    }
  }

  function handlePaste(e: ClipboardEvent<HTMLInputElement>) {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length);
    onChange(pasted);
    const focusIdx = Math.min(pasted.length, length - 1);
    refs.current[focusIdx]?.focus();
  }

  return (
    <Wrapper>
      {label && <Label>{label}</Label>}
      <PinRow>
        {digits.map((d, i) => {
          const showSep = separator && i === separator - 1 && i < length - 1;
          return (
            <span key={i} style={{ display: 'contents' }}>
              <Digit
                ref={(el) => { refs.current[i] = el; }}
                $variant={variant}
                $filled={!!d.trim()}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={d.trim()}
                placeholder="0"
                aria-label={`Digit ${i + 1}`}
                onChange={(e) => handleChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                onPaste={handlePaste}
              />
              {showSep && <Dash aria-hidden="true">–</Dash>}
            </span>
          );
        })}
      </PinRow>
      {helperText && (
        <HelperText $variant={variant}>{helperText}</HelperText>
      )}
    </Wrapper>
  );
}
