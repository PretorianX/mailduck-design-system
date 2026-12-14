import { ReactNode, useEffect, useRef, useState } from 'react';
import styled, { css } from 'styled-components';

export interface WebmailAccountChipProps {
  email: string;
  onClick?: () => void;
}

export interface WebmailHeaderEndProps {
  accountEmail?: string;
  onAccountEmail?: () => void;
  trailing?: ReactNode;
}

export interface WebmailModuleHeaderProps extends WebmailHeaderEndProps {
  brand: ReactNode;
  search: ReactNode;
}

const chipStyles = css`
  box-sizing: border-box;
  max-width: 220px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surface};
  border-radius: ${({ theme }) => theme.borderRadius.full};
  padding: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.sm}`};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  color: ${({ theme }) => theme.colors.text.secondary};
  line-height: 1.4;
`;

const Chip = styled.span`
  ${chipStyles}
`;

const ChipButton = styled.button`
  ${chipStyles}
  cursor: pointer;

  &:focus-visible {
    outline: 3px solid ${({ theme }) => theme.colors.primaryLight};
    outline-offset: 2px;
  }
`;

const HeaderRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md};
  width: 100%;
  min-width: 0;
`;

const LogoRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  flex-shrink: 0;
`;

const SearchRegion = styled.div`
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  justify-content: center;
`;

const End = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  flex-shrink: 0;
  margin-left: auto;
  min-width: 0;
`;

export function WebmailAccountChip({ email, onClick }: WebmailAccountChipProps) {
  const [copied, setCopied] = useState(false);
  const copiedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setCopied(false);
    return () => {
      if (copiedTimer.current !== null) {
        clearTimeout(copiedTimer.current);
        copiedTimer.current = null;
      }
    };
  }, [email]);

  if (onClick) {
    return (
      <ChipButton
        type="button"
        data-testid="webmail-account-email"
        title={email}
        onClick={() => {
          onClick();
          setCopied(true);
          if (copiedTimer.current !== null) clearTimeout(copiedTimer.current);
          copiedTimer.current = setTimeout(() => setCopied(false), 2000);
        }}
      >
        {copied ? 'Copied' : email}
      </ChipButton>
    );
  }
  return (
    <Chip data-testid="webmail-account-email" title={email}>
      {email}
    </Chip>
  );
}

export function WebmailHeaderEnd({
  accountEmail,
  onAccountEmail,
  trailing,
}: WebmailHeaderEndProps) {
  const email = accountEmail?.trim();
  if (!email && !trailing) return null;
  return (
    <End>
      {email ? <WebmailAccountChip email={email} onClick={onAccountEmail} /> : null}
      {trailing}
    </End>
  );
}

/** One header row for mail, calendar, contacts, and filters. */
export function WebmailModuleHeader({
  brand,
  search,
  accountEmail,
  onAccountEmail,
  trailing,
}: WebmailModuleHeaderProps) {
  return (
    <HeaderRow>
      <LogoRow>{brand}</LogoRow>
      <SearchRegion>{search}</SearchRegion>
      <WebmailHeaderEnd
        accountEmail={accountEmail}
        onAccountEmail={onAccountEmail}
        trailing={trailing}
      />
    </HeaderRow>
  );
}
