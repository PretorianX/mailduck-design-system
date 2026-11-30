import type { Meta, StoryObj } from '@storybook/react-vite';
import styled from 'styled-components';
import { FreeBusyStrip } from './FreeBusyStrip';

const Frame = styled.div`
  max-width: 480px;
  padding: ${({ theme }) => theme.spacing.xl};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
`;

const meta: Meta<typeof FreeBusyStrip> = {
  title: 'Components/FreeBusyStrip',
  component: FreeBusyStrip,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Compact free/busy timeline for an event window. Presentational — pass fixture segments from the app.',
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
    windowStart: '2026-11-30T10:00:00',
    windowEnd: '2026-11-30T12:00:00',
    segments: [],
  },
};

export default meta;
type Story = StoryObj<typeof FreeBusyStrip>;

export const Empty: Story = {};

export const WithConflicts: Story = {
  args: {
    segments: [
      {
        start: '2026-11-30T10:30:00',
        end: '2026-11-30T11:00:00',
        status: 'busy',
      },
      {
        start: '2026-11-30T11:15:00',
        end: '2026-11-30T11:45:00',
        status: 'tentative',
      },
    ],
  },
};
