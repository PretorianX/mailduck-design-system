import styled from 'styled-components';
import { Avatar } from '../Avatar';
import { ContactsIcon } from '../Icons';

export interface ContactListItemProps {
  id: string;
  displayName: string;
  /** Secondary line: primary email, organization or source book. */
  secondary?: string;
  photoUrl?: string;
  selected?: boolean;
  /** Renders a distribution-list marker instead of an avatar. */
  isGroup?: boolean;
  onSelect?: (id: string) => void;
}

const Row = styled.button<{ $selected: boolean }>`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md};
  width: 100%;
  box-sizing: border-box;
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.lg}`};
  border: 0;
  border-left: 3px solid
    ${({ theme, $selected }) => ($selected ? theme.colors.primary : 'transparent')};
  background: ${({ theme, $selected }) =>
    $selected ? theme.colors.primaryLight : 'transparent'};
  color: ${({ theme }) => theme.colors.text.primary};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  text-align: left;
  cursor: pointer;

  &:hover {
    background: ${({ theme, $selected }) =>
      $selected ? theme.colors.primaryLight : theme.colors.gray[100]};
  }

  &:focus-visible {
    outline: 3px solid ${({ theme }) => theme.colors.primaryLight};
    outline-offset: -3px;
  }
`;

const GroupMarker = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.accentLight};
  color: ${({ theme }) => theme.colors.accentDark};
`;

const Text = styled.span`
  display: flex;
  flex-direction: column;
  min-width: 0;
`;

const Name = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const Secondary = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.text.secondary};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export function ContactListItem({
  id,
  displayName,
  secondary,
  photoUrl,
  selected = false,
  isGroup = false,
  onSelect,
}: ContactListItemProps) {
  return (
    <Row
      type="button"
      role="option"
      aria-selected={selected}
      $selected={selected}
      onClick={() => onSelect?.(id)}
    >
      {isGroup ? (
        <GroupMarker role="img" aria-label="Distribution list">
          <ContactsIcon size={18} />
        </GroupMarker>
      ) : (
        <span aria-hidden="true">
          <Avatar name={displayName} src={photoUrl} />
        </span>
      )}
      <Text>
        <Name>{displayName}</Name>
        {secondary ? <Secondary>{secondary}</Secondary> : null}
      </Text>
    </Row>
  );
}
