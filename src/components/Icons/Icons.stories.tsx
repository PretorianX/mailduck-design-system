import type { Meta, StoryObj } from '@storybook/react';
import { useMemo, useState } from 'react';
import styled from 'styled-components';
import { iconRegistry, IconName, PaperclipIcon, StarFilledIcon } from './Icons';

const meta: Meta = {
  title: 'Components/Icons',
  parameters: {
    docs: {
      description: {
        component:
          'Reusable SVG icon set for the MailDuck design system. Icons inherit `currentColor` and accept an optional `size` (default 20px) and `title` for accessible labelling.',
      },
    },
  },
};

export default meta;
type Story = StoryObj;

const Page = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.lg};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  color: ${({ theme }) => theme.colors.text.primary};
`;

const Toolbar = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.md};
  align-items: center;
`;

const SearchBox = styled.input`
  box-sizing: border-box;
  flex: 1 1 220px;
  min-width: 0;
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text.primary};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-family: inherit;

  &:focus {
    outline: 3px solid ${({ theme }) => theme.colors.primaryLight};
    outline-offset: 1px;
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

const SizeControl = styled.label`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.text.secondary};

  input {
    width: 120px;
  }
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(132px, 1fr));
  gap: ${({ theme }) => theme.spacing.sm};
`;

const Tile = styled.button`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.spacing.sm};
  padding: ${({ theme }) => theme.spacing.md};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  color: ${({ theme }) => theme.colors.text.primary};
  font-family: inherit;
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  cursor: pointer;
  transition:
    transform ${({ theme }) => theme.transitions.fast},
    border-color ${({ theme }) => theme.transitions.fast};

  &:hover {
    border-color: ${({ theme }) => theme.colors.primary};
    transform: translateY(-1px);
  }

  &:focus-visible {
    outline: 3px solid ${({ theme }) => theme.colors.primaryLight};
    outline-offset: 2px;
  }
`;

const TileLabel = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.text.secondary};
  text-align: center;
  word-break: break-word;
`;

const Empty = styled.p`
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  margin: 0;
`;

function copyToClipboard(text: string) {
  if (typeof navigator !== 'undefined' && navigator.clipboard) {
    void navigator.clipboard.writeText(text);
  }
}

export const Gallery: Story = {
  render: function IconGallery() {
    const [query, setQuery] = useState('');
    const [size, setSize] = useState(28);

    const entries = useMemo(() => {
      const allEntries = Object.entries(iconRegistry) as Array<
        [IconName, (typeof iconRegistry)[IconName]]
      >;
      const lower = query.trim().toLowerCase();
      if (!lower) return allEntries;
      return allEntries.filter(([name]) => name.toLowerCase().includes(lower));
    }, [query]);

    return (
      <Page>
        <Toolbar>
          <SearchBox
            placeholder="Filter icons (e.g. star, mail, chevron)"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Filter icons"
          />
          <SizeControl>
            Size {size}px
            <input
              type="range"
              min={16}
              max={56}
              step={2}
              value={size}
              onChange={(event) => setSize(Number(event.target.value))}
            />
          </SizeControl>
        </Toolbar>

        {entries.length === 0 ? (
          <Empty>No icons match &ldquo;{query}&rdquo;.</Empty>
        ) : (
          <Grid>
            {entries.map(([name, IconComponent]) => (
              <Tile
                key={name}
                type="button"
                onClick={() => copyToClipboard(`${name}Icon`)}
                aria-label={`${name} — click to copy import name`}
              >
                <IconComponent size={size} title={name} />
                <TileLabel>{name}</TileLabel>
              </Tile>
            ))}
          </Grid>
        )}
      </Page>
    );
  },
};

export const Sizes: Story = {
  render: function IconSizes() {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        {[16, 20, 24, 32, 40, 56].map((size) => (
          <div
            key={size}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <PaperclipIcon size={size} />
            <small>{size}px</small>
          </div>
        ))}
      </div>
    );
  },
};

export const Colors: Story = {
  render: function IconColors() {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        <StarFilledIcon size={32} color="#F59E0B" />
        <StarFilledIcon size={32} color="#EF4444" />
        <StarFilledIcon size={32} color="#10B981" />
        <StarFilledIcon size={32} color="#3B82F6" />
        <StarFilledIcon size={32} />
      </div>
    );
  },
};

export const AeloMail: Story = {
  render: () => (
    <table>
      <thead>
        <tr>
          <th>Feature</th>
          {[16, 20, 24, 32].map((size) => (
            <th key={size}>{size}px</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {(['InstantMail', 'ShortAddress', 'EnvelopeLock'] as const).map(
          (name) => {
            const Icon = iconRegistry[name];
            return (
              <tr key={name}>
                <th scope="row">{name}</th>
                {[16, 20, 24, 32].map((size) => (
                  <td key={size}>
                    <Icon size={size} />
                  </td>
                ))}
              </tr>
            );
          },
        )}
      </tbody>
    </table>
  ),
};
