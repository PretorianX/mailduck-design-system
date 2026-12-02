import { forwardRef, ReactNode, useId } from 'react';
import styled, { css } from 'styled-components';
import { adaptiveColor } from '../../theme/helpers';

export type SwitchSize = 'sm' | 'md';

export interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  size?: SwitchSize;
  label?: ReactNode;
  description?: ReactNode;
  'aria-label'?: string;
  id?: string;
}

const Wrapper = styled.div<{ $disabled: boolean }>`
  display: inline-flex;
  align-items: flex-start;
  gap: ${({ theme }) => theme.spacing.sm};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  opacity: ${({ $disabled }) => ($disabled ? 0.55 : 1)};
`;

const trackSizeStyles = {
  sm: css`
    width: 34px;
    height: 20px;
  `,
  md: css`
    width: 42px;
    height: 24px;
  `,
};

const Track = styled.button<{ $checked: boolean; $size: SwitchSize }>`
  flex: 0 0 auto;
  position: relative;
  border-radius: ${({ theme }) => theme.borderRadius.full};
  border: 1px solid
    ${({ theme, $checked }) =>
      $checked ? theme.colors.primaryDark : theme.colors.border};
  background: ${({ theme, $checked }) =>
    $checked
      ? theme.colors.primary
      : adaptiveColor(theme, theme.colors.gray[300], 'rgba(255, 255, 255, 0.16)')};
  padding: 2px;
  cursor: pointer;
  transition: background ${({ theme }) => theme.transitions.fast},
    border-color ${({ theme }) => theme.transitions.fast};

  &:disabled {
    cursor: not-allowed;
  }

  &:focus-visible {
    outline: 3px solid ${({ theme }) => theme.colors.primaryLight};
    outline-offset: 2px;
  }

  ${({ $size }) => trackSizeStyles[$size]}
`;

const Thumb = styled.span<{ $checked: boolean; $size: SwitchSize }>`
  display: block;
  border-radius: ${({ theme }) => theme.borderRadius.full};
  background: #ffffff;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.22);
  transition: transform ${({ theme }) => theme.transitions.fast};
  ${({ $size, $checked }) =>
    $size === 'sm'
      ? css`
          width: 14px;
          height: 14px;
          transform: translateX(${$checked ? '14px' : '0px'});
        `
      : css`
          width: 18px;
          height: 18px;
          transform: translateX(${$checked ? '18px' : '0px'});
        `}
`;

const TextGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
`;

const LabelText = styled.label<{ $disabled: boolean }>`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ theme }) => theme.colors.text.primary};
  line-height: ${({ theme }) => theme.typography.lineHeight.normal};
  cursor: ${({ $disabled }) => ($disabled ? 'not-allowed' : 'pointer')};
`;

const DescriptionText = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.text.secondary};
  line-height: ${({ theme }) => theme.typography.lineHeight.relaxed};
`;

export const Switch = forwardRef<HTMLButtonElement, SwitchProps>(function Switch(
  {
    checked,
    onChange,
    disabled = false,
    size = 'md',
    label,
    description,
    'aria-label': ariaLabel,
    id: providedId,
  },
  ref,
) {
  const autoId = useId();
  const id = providedId ?? autoId;
  const descId = description ? `${id}-desc` : undefined;

  const button = (
    <Track
      ref={ref}
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label ? undefined : ariaLabel}
      aria-describedby={descId}
      disabled={disabled}
      $checked={checked}
      $size={size}
      onClick={() => {
        if (!disabled) onChange(!checked);
      }}
    >
      <Thumb $checked={checked} $size={size} />
    </Track>
  );

  if (!label && !description) {
    return button;
  }

  return (
    <Wrapper $disabled={disabled}>
      {button}
      <TextGroup>
        {label ? (
          <LabelText htmlFor={id} $disabled={disabled}>
            {label}
          </LabelText>
        ) : null}
        {description ? <DescriptionText id={descId}>{description}</DescriptionText> : null}
      </TextGroup>
    </Wrapper>
  );
});
