import { ReactNode } from 'react';
import styled from 'styled-components';
import { adaptiveColor } from '../../theme/helpers';

export interface FooterLink {
  label: string;
  href: string;
}

export interface FooterLinkGroupData {
  title: string;
  links: FooterLink[];
}

export interface FooterProps {
  copyright: string;
  logo?: ReactNode;
  groups?: FooterLinkGroupData[];
  social?: ReactNode;
  bottom?: ReactNode;
}

export interface FooterLinkGroupProps {
  title: string;
  links: FooterLink[];
}

const StyledFooter = styled.footer`
  padding: ${({ theme }) =>
    `${theme.spacing.xl} ${theme.spacing.lg} ${theme.spacing.lg}`};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text.primary};
  border-top: 1px solid
    ${({ theme }) =>
      adaptiveColor(theme, 'rgba(0,0,0,0.06)', 'rgba(255,255,255,0.06)')};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
`;

const TopRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.xl};
  margin-bottom: ${({ theme }) => theme.spacing.xl};
`;

const BrandColumn = styled.div`
  flex: 1;
  min-width: 180px;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.md};
`;

const LogoSlot = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  font-size: ${({ theme }) => theme.typography.fontSize.lg};
`;

const SocialSlot = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
`;

const GroupsRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.xl};
`;

const GroupColumn = styled.div`
  min-width: 140px;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.xs};
`;

const GroupTitle = styled.h4`
  margin: 0 0 ${({ theme }) => theme.spacing.xs};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ theme }) => theme.colors.text.secondary};
  text-transform: uppercase;
  letter-spacing: 0.04em;
`;

const GroupLink = styled.a`
  color: ${({ theme }) => theme.colors.text.secondary};
  text-decoration: none;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  padding: 2px 0;
  transition: color 0.15s ease;

  &:hover {
    color: ${({ theme }) => theme.colors.primary};
  }
`;

const Divider = styled.hr`
  border: none;
  height: 1px;
  background: ${({ theme }) =>
    adaptiveColor(theme, 'rgba(0,0,0,0.06)', 'rgba(255,255,255,0.06)')};
  margin: 0 0 ${({ theme }) => theme.spacing.md};
`;

const BottomRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.md};
`;

const Copyright = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const BottomSlot = styled.div`
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.text.secondary};
`;

export function FooterLinkGroup({ title, links }: FooterLinkGroupProps) {
  return (
    <GroupColumn>
      <GroupTitle>{title}</GroupTitle>
      {links.map((link) => (
        <GroupLink key={link.label} href={link.href}>
          {link.label}
        </GroupLink>
      ))}
    </GroupColumn>
  );
}

export function Footer({
  copyright,
  logo,
  groups,
  social,
  bottom,
}: FooterProps) {
  const hasTop = logo || (groups && groups.length > 0) || social;

  return (
    <StyledFooter>
      {hasTop && (
        <>
          <TopRow>
            {(logo || social) && (
              <BrandColumn>
                {logo && <LogoSlot>{logo}</LogoSlot>}
                {social && <SocialSlot>{social}</SocialSlot>}
              </BrandColumn>
            )}
            {groups && groups.length > 0 && (
              <GroupsRow>
                {groups.map((group) => (
                  <FooterLinkGroup
                    key={group.title}
                    title={group.title}
                    links={group.links}
                  />
                ))}
              </GroupsRow>
            )}
          </TopRow>
          <Divider />
        </>
      )}
      <BottomRow>
        <Copyright>{copyright}</Copyright>
        {bottom && <BottomSlot>{bottom}</BottomSlot>}
      </BottomRow>
    </StyledFooter>
  );
}
