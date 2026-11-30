import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import styled from 'styled-components';
import { AddressBookSidebar } from './AddressBookSidebar';
import type { AddressBookSidebarItem } from './AddressBookSidebar';

const BOOKS: AddressBookSidebarItem[] = [
  { id: 'personal', name: 'Personal', kind: 'personal', isDefault: true },
  { id: 'family', name: 'Family', kind: 'personal' },
  { id: 'team', name: 'Design team', kind: 'shared' },
  { id: 'birthdays', name: 'Birthdays', kind: 'subscription' },
  { id: 'company', name: 'Company directory', kind: 'global' },
];

const Frame = styled.div`
  width: 260px;
  height: 520px;
  display: flex;
  flex-direction: column;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
`;

function SidebarDemo({ initialBookId }: { initialBookId: string }) {
  const [activeBookId, setActiveBookId] = useState(initialBookId);
  return (
    <Frame>
      <AddressBookSidebar
        books={BOOKS}
        activeBookId={activeBookId}
        onSelectBook={setActiveBookId}
        onCreateContact={() => undefined}
        onCreateBook={() => undefined}
      />
    </Frame>
  );
}

const meta: Meta<typeof AddressBookSidebar> = {
  title: 'Components/AddressBookSidebar',
  component: AddressBookSidebar,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Grouped address book list (Personal / Shared / Subscriptions / Global) with a synthetic All Contacts row and create-contact / add-book actions. Fully controlled.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof AddressBookSidebar>;

export const Default: Story = {
  render: () => <SidebarDemo initialBookId="personal" />,
};

export const AllContactsActive: Story = {
  render: () => <SidebarDemo initialBookId="all" />,
};
