import type { Meta, StoryObj } from '@storybook/react-vite';
import styled from 'styled-components';
import { ContactDetails } from './ContactDetails';

const Frame = styled.div`
  max-width: 480px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
`;

const meta: Meta<typeof ContactDetails> = {
  title: 'Components/ContactDetails',
  component: ContactDetails,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Read-only contact visualization. Write message, Edit, Delete and the mobile back control render only when their callbacks are provided; omit Edit/Delete for read-only books.',
      },
    },
  },
  decorators: [
    (Story) => (
      <Frame>
        <Story />
      </Frame>
    ),
  ],
  args: {
    displayName: 'Maya Chen',
    organization: 'Atelier Studio',
    bookName: 'Personal',
    emails: [
      { value: 'maya@atelier.studio', type: 'Work', preferred: true },
      { value: 'maya@home.example', type: 'Home' },
    ],
    phones: [{ value: '+1 415 555 0134', type: 'Mobile' }],
  },
};

export default meta;
type Story = StoryObj<typeof ContactDetails>;

export const Default: Story = {};

export const WithActions: Story = {
  args: {
    onCompose: () => undefined,
    onEdit: () => undefined,
    onDelete: () => undefined,
  },
};

export const ReadOnly: Story = {
  args: { bookName: 'Company directory', onCompose: () => undefined },
};

export const DistributionList: Story = {
  args: {
    displayName: 'Family',
    kind: 'group',
    memberCount: 4,
    organization: undefined,
    emails: undefined,
    phones: undefined,
  },
};
