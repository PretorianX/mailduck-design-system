import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { ComposeEmailModal } from './ComposeEmailModal';

const meta: Meta<typeof ComposeEmailModal> = {
  title: 'Components/ComposeEmailModal',
  component: ComposeEmailModal,
  parameters: {
    layout: 'fullscreen',
  },
};

export default meta;
type Story = StoryObj<typeof ComposeEmailModal>;

const contacts = [
  { id: 'ada', displayName: 'Ada Lovelace', emails: ['ada@mail.test'] },
  { id: 'bea', displayName: 'Bea Stone', emails: ['bea@mail.test'] },
];

const defaultArgs = {
  open: true,
  fromEmail: 'dre@gmailtest.com',
  fromName: 'Ada Lovelace',
  fromAccountLabel: 'Personal',
  contacts,
  fontFamilyLabel: 'Font',
  fontSizeLabel: 'Size',
  signatureLabel: 'Work',
};

function useComposeState(initial: Partial<{
  to: string;
  cc: string;
  bcc: string;
  subject: string;
  message: string;
  showCc: boolean;
  showBcc: boolean;
}> = {}) {
  const [state, setState] = useState({
    to: '',
    cc: '',
    bcc: '',
    subject: '',
    message: '',
    showCc: false,
    showBcc: false,
    ...initial,
  });
  const set =
    <K extends keyof typeof state>(key: K) =>
    (value: (typeof state)[K]) =>
      setState((prev) => ({ ...prev, [key]: value }));
  return { state, set };
}

export const Default: Story = {
  render: function ComposeStory() {
    const { state, set } = useComposeState();
    return (
      <ComposeEmailModal
        {...defaultArgs}
        to={state.to}
        cc={state.cc}
        bcc={state.bcc}
        subject={state.subject}
        message={state.message}
        showCc={state.showCc}
        showBcc={state.showBcc}
        onChangeTo={set('to')}
        onChangeCc={set('cc')}
        onChangeBcc={set('bcc')}
        onChangeSubject={set('subject')}
        onChangeMessage={set('message')}
        onToggleCc={() => set('showCc')(!state.showCc)}
        onToggleBcc={() => set('showBcc')(!state.showBcc)}
        draggable
        onAttach={() => undefined}
        onSelectFont={() => undefined}
        onSelectFontSize={() => undefined}
        onSelectSignature={() => undefined}
        onUndo={() => undefined}
        onMore={() => undefined}
        onSaveDraft={() => undefined}
        onSchedule={() => undefined}
        onSend={() => undefined}
        onCancel={() => undefined}
      />
    );
  },
};

export const WithCcAndBcc: Story = {
  render: function ComposeWithCcStory() {
    const { state, set } = useComposeState({
      to: 'alice@mailduck.io',
      cc: 'bob@mailduck.io',
      bcc: 'audit@mailduck.io',
      subject: 'Quarterly review handoff',
      message: 'Hi team, attaching the deck and notes for tomorrow.',
      showCc: true,
      showBcc: true,
    });
    return (
      <ComposeEmailModal
        {...defaultArgs}
        to={state.to}
        cc={state.cc}
        bcc={state.bcc}
        subject={state.subject}
        message={state.message}
        showCc={state.showCc}
        showBcc={state.showBcc}
        attachments={[
          { id: 'q4', name: 'Q4-deck.pdf', size: '1.4 MB' },
          { id: 'csv', name: 'metrics.csv', size: '12 KB' },
        ]}
        draggable
        onChangeTo={set('to')}
        onChangeCc={set('cc')}
        onChangeBcc={set('bcc')}
        onChangeSubject={set('subject')}
        onChangeMessage={set('message')}
        onToggleCc={() => set('showCc')(!state.showCc)}
        onToggleBcc={() => set('showBcc')(!state.showBcc)}
        onAttach={() => undefined}
        onSelectFont={() => undefined}
        onSelectFontSize={() => undefined}
        onSelectSignature={() => undefined}
        onUndo={() => undefined}
        onMore={() => undefined}
        onSaveDraft={() => undefined}
        onSchedule={() => undefined}
        onSend={() => undefined}
        onCancel={() => undefined}
      />
    );
  },
};

export const WithError: Story = {
  args: {
    ...defaultArgs,
    to: 'invalid email',
    error: 'Recipient address is invalid. Please check before sending.',
    onSend: () => undefined,
    onCancel: () => undefined,
  },
};

export const Sending: Story = {
  args: {
    ...defaultArgs,
    to: 'alice@mailduck.io',
    subject: 'Quarterly review',
    message: 'Sending the report now…',
    busy: true,
    onSend: () => undefined,
    onCancel: () => undefined,
  },
};

export const MobileView: Story = {
  parameters: {
    viewport: { defaultViewport: 'mobile1' },
  },
  render: function ComposeMobileStory() {
    const { state, set } = useComposeState({ to: 'alice@mailduck.io' });
    return (
      <ComposeEmailModal
        {...defaultArgs}
        to={state.to}
        cc={state.cc}
        bcc={state.bcc}
        subject={state.subject}
        message={state.message}
        showCc={state.showCc}
        showBcc={state.showBcc}
        onChangeTo={set('to')}
        onChangeCc={set('cc')}
        onChangeBcc={set('bcc')}
        onChangeSubject={set('subject')}
        onChangeMessage={set('message')}
        onToggleCc={() => set('showCc')(!state.showCc)}
        onToggleBcc={() => set('showBcc')(!state.showBcc)}
        onAttach={() => undefined}
        onSelectFont={() => undefined}
        onSelectFontSize={() => undefined}
        onSelectSignature={() => undefined}
        onUndo={() => undefined}
        onMore={() => undefined}
        onSaveDraft={() => undefined}
        onSchedule={() => undefined}
        onSend={() => undefined}
        onCancel={() => undefined}
      />
    );
  },
};
