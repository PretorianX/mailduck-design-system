import { InputHTMLAttributes } from 'react';
import styled, { css } from 'styled-components';
import { adaptiveColor } from '../../theme/helpers';

export interface WebmailSearchBarProps {
  /** Search field value (controlled). */
  value: string;
  onChange: (value: string) => void;
  /** When true, “search message body” mode is active (matches duckwebmail toggle). */
  searchIncludeBody?: boolean;
  onSearchIncludeBodyChange?: (next: boolean) => void;
  /** When true, starred-only filter is on. */
  showStarredOnly?: boolean;
  onShowStarredOnlyChange?: (next: boolean) => void;
  inputProps?: Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'>;
}

const Row = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
  flex: 1 1 auto;
  min-width: 0;
  max-width: 520px;
`;

const SearchWrap = styled.div`
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: center;
`;

const SearchInput = styled.input`
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  border-radius: ${({ theme }) => theme.borderRadius.full};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text.primary};
  outline: none;
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
`;

const ToggleBtn = styled.button<{ $active?: boolean }>`
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  border-radius: ${({ theme }) => theme.borderRadius.full};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme, $active }) =>
    $active
      ? adaptiveColor(theme, theme.colors.primaryLight, 'rgba(246, 217, 194, 0.22)')
      : theme.colors.surface};
  color: ${({ theme, $active }) =>
    $active ? theme.colors.primaryDark : theme.colors.text.secondary};
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};

  ${({ $active, theme }) =>
    $active &&
    css`
      border-color: ${theme.colors.primary};
    `}
`;

export function WebmailSearchBar({
  value,
  onChange,
  searchIncludeBody = false,
  onSearchIncludeBodyChange,
  showStarredOnly = false,
  onShowStarredOnlyChange,
  inputProps,
}: WebmailSearchBarProps) {
  const {
    placeholder = 'Search mail…',
    'aria-label': ariaLabel = 'Search',
    ...restInput
  } = inputProps ?? {};

  return (
    <Row>
      <SearchWrap>
        <SearchInput
          type="search"
          enterKeyHint="search"
          placeholder={placeholder}
          aria-label={ariaLabel}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          {...restInput}
        />
      </SearchWrap>
      {onSearchIncludeBodyChange ? (
        <ToggleBtn
          type="button"
          $active={searchIncludeBody}
          aria-pressed={searchIncludeBody}
          aria-label={
            searchIncludeBody
              ? 'Searching message text (click to disable)'
              : 'Search message text'
          }
          title={
            searchIncludeBody
              ? 'Searching message text (click to disable)'
              : 'Search message text'
          }
          onClick={() => onSearchIncludeBodyChange(!searchIncludeBody)}
        >
          Aa
        </ToggleBtn>
      ) : null}
      {onShowStarredOnlyChange ? (
        <ToggleBtn
          type="button"
          $active={showStarredOnly}
          aria-pressed={showStarredOnly}
          aria-label={showStarredOnly ? 'Show all messages' : 'Show important only'}
          title={showStarredOnly ? 'Show all messages' : 'Show important only'}
          onClick={() => onShowStarredOnlyChange(!showStarredOnly)}
        >
          ★
        </ToggleBtn>
      ) : null}
    </Row>
  );
}
