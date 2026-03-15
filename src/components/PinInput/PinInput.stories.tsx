import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { PinInput } from './PinInput';

const meta: Meta<typeof PinInput> = {
  title: 'Components/PinInput',
  component: PinInput,
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 400 }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof PinInput>;

function PinDemo(props: Partial<React.ComponentProps<typeof PinInput>>) {
  const [value, setValue] = useState(props.value ?? '');
  return (
    <PinInput
      length={4}
      helperText="This is a hint text to help user."
      {...props}
      value={value}
      onChange={setValue}
    />
  );
}

export const Default: Story = {
  render: () => <PinDemo label="Secure code" />,
};

export const Filled: Story = {
  render: () => <PinDemo label="Secure code" value="3066" />,
};

export const WithSeparator: Story = {
  render: () => (
    <PinDemo label="Secure code" length={7} separator={3} />
  ),
};

export const FilledWithSeparator: Story = {
  render: () => (
    <PinDemo label="Secure code" length={7} separator={3} value="3066624" />
  ),
};

export const Error: Story = {
  render: () => (
    <PinDemo
      label="Secure code"
      variant="error"
      value="3066"
      helperText="Invalid code. Please try again."
    />
  ),
};
