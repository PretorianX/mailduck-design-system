import type { Meta, StoryObj } from '@storybook/react-vite';
import styled from 'styled-components';
import { ContactListItem } from './ContactListItem';

const Frame = styled.div`
  width: 340px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
`;

const meta: Meta<typeof ContactListItem> = {
  title: 'Components/ContactListItem',
  component: ContactListItem,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Contact row for address book lists: avatar (or group marker), display name and a secondary line. Exposes `option` / `aria-selected` semantics; wrap rows in a `listbox`.',
      },
    },
  },
  decorators: [
    (Story) => (
      <Frame role="listbox" aria-label="Contacts">
        <Story />
      </Frame>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof ContactListItem>;

export const Default: Story = {
  args: { id: 'c1', displayName: 'Maya Chen', secondary: 'maya@atelier.studio' },
};

export const Selected: Story = {
  args: { id: 'c1', displayName: 'Maya Chen', secondary: 'maya@atelier.studio', selected: true },
};

export const WithSourceBook: Story = {
  args: { id: 'c2', displayName: 'Noah Patel', secondary: 'noah.patel@gmail.com · Personal' },
};

export const DistributionList: Story = {
  args: { id: 'g1', displayName: 'Family', secondary: '4 members', isGroup: true },
};
