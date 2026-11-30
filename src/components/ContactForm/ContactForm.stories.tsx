import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import styled from 'styled-components';
import { ContactForm } from './ContactForm';
import { ContactFormModal } from './ContactFormModal';
import type { ContactFormValue } from './ContactForm';

const Frame = styled.div`
  max-width: 560px;
  padding: ${({ theme }) => theme.spacing.xl};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
`;

const emptyValue: ContactFormValue = {
  displayName: '',
  organization: '',
  emails: [{ value: '', type: 'work' }],
  phones: [{ value: '', type: 'mobile' }],
  notes: '',
};

const editValue: ContactFormValue = {
  displayName: 'Maya Chen',
  organization: 'Atelier Studio',
  emails: [
    { value: 'maya@atelier.studio', type: 'work', preferred: true },
    { value: 'maya.personal@example.com', type: 'home' },
  ],
  phones: [{ value: '+1 415 555 0199', type: 'mobile' }],
  notes: 'Prefers morning meetings.',
};

const meta: Meta<typeof ContactForm> = {
  title: 'Components/ContactForm',
  component: ContactForm,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Controlled create/edit contact form. Presentational — CardDAV wiring lives in the app.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof ContactForm>;

function StatefulForm({ initial }: { initial: ContactFormValue }) {
  const [value, setValue] = useState(initial);
  return (
    <Frame>
      <ContactForm
        value={value}
        onChange={setValue}
        onSubmit={() => undefined}
        onCancel={() => undefined}
      />
    </Frame>
  );
}

export const Create: Story = {
  render: () => <StatefulForm initial={emptyValue} />,
};

export const Edit: Story = {
  render: () => <StatefulForm initial={editValue} />,
};

export const CreateModal: Story = {
  render: function CreateModalStory() {
    const [open, setOpen] = useState(true);
    const [value, setValue] = useState(emptyValue);
    return (
      <ContactFormModal
        open={open}
        title="Create contact"
        value={value}
        onChange={setValue}
        onSubmit={() => setOpen(false)}
        onCancel={() => setOpen(false)}
      />
    );
  },
};
