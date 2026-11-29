import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import styled from 'styled-components';
import { MailMessageList, MailMessageListItem } from './MailMessageList';

const Frame = styled.div`
  max-width: 760px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  overflow: hidden;
  min-height: 280px;
`;

const inbox: MailMessageListItem[] = [
  {
    id: '1',
    sender: 'Alice Johnson',
    subject: 'Quarterly report is ready',
    preview: 'Please review the charts before Monday.',
    dateLabel: 'Mar 14',
    unread: true,
    starred: true,
    hasAttachments: true,
  },
  {
    id: '2',
    sender: 'Bob Smith',
    subject: 'Standup notes',
    preview: 'Action items from this morning.',
    dateLabel: 'Mar 14',
  },
  {
    id: '3',
    sender: 'Spacemail Team',
    subject: 'Welcome to MailDuck',
    preview: 'Set your password and personalize your account.',
    dateLabel: 'Mar 13',
    unread: true,
  },
  {
    id: '4',
    sender: 'Carol Lee',
    subject: 'Design review tomorrow',
    preview: 'Can we move the sync to 3pm?',
    dateLabel: 'Mar 12',
    hasAttachments: true,
  },
  {
    id: '5',
    sender: 'Dave Patel',
    subject: 'Invoice #4421',
    preview: 'Attached is the March invoice.',
    dateLabel: 'Mar 11',
  },
];

const meta: Meta<typeof MailMessageList> = {
  title: 'Components/MailMessageList',
  component: MailMessageList,
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof MailMessageList>;

export const DefaultDenseInbox: Story = {
  render: function DefaultDenseInboxStory() {
    const [expandedMessageId, setExpandedMessageId] = useState<string | null>(null);
    const [starredIds, setStarredIds] = useState<Set<string>>(new Set(['1']));

    const messages = inbox.map((message) => ({
      ...message,
      starred: starredIds.has(message.id),
      body:
        message.id === '1'
          ? 'Hi! Please find the Q4 report attached. Let me know if you have questions before Monday.'
          : undefined,
    }));

    return (
      <Frame>
        <MailMessageList
          messages={messages}
          expandedMessageId={expandedMessageId}
          onToggleExpanded={(id) =>
            setExpandedMessageId((current) => (current === id ? null : id))
          }
          onToggleStar={(id) =>
            setStarredIds((current) => {
              const next = new Set(current);
              if (next.has(id)) next.delete(id);
              else next.add(id);
              return next;
            })
          }
        />
      </Frame>
    );
  },
};

export const Empty: Story = {
  render: () => (
    <Frame>
      <MailMessageList
        messages={[]}
        emptyTitle="No messages"
        emptyDescription="Your inbox is empty."
      />
    </Frame>
  ),
};

export const Loading: Story = {
  render: () => (
    <Frame>
      <MailMessageList messages={[]} loading />
    </Frame>
  ),
};

export const WithExpanded: Story = {
  render: function WithExpandedStory() {
    return (
      <Frame>
        <MailMessageList
          messages={inbox.map((message) => ({
            ...message,
            body: 'Expanded accordion body attached to the list row.',
            senderEmail: 'sender@mailduck.io',
            receivedDateLabel: '3/14/2026, 9:32 AM',
            recipient: 'Personal',
          }))}
          expandedMessageId="2"
        />
      </Frame>
    );
  },
};

export const LoadMore: Story = {
  render: function LoadMoreStory() {
    const [count, setCount] = useState(3);
    return (
      <Frame>
        <MailMessageList
          messages={inbox.slice(0, count)}
          hasMore={count < inbox.length}
          onLoadMore={() => setCount((value) => Math.min(inbox.length, value + 2))}
        />
      </Frame>
    );
  },
};
