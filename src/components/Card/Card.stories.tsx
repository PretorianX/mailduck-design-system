import type { Meta, StoryObj } from '@storybook/react';
import styled from 'styled-components';
import { Card } from './Card';

const CardShowcase = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(220px, 1fr));
  gap: ${({ theme }) => theme.spacing.lg};
  max-width: 720px;
`;

const CardTitle = styled.h3`
  margin: 0 0 ${({ theme }) => theme.spacing.sm};
  font-size: ${({ theme }) => theme.typography.fontSize.md};
`;

const CardCopy = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.text.secondary};
  line-height: ${({ theme }) => theme.typography.lineHeight.normal};
`;

const meta: Meta<typeof Card> = {
  title: 'Components/Card',
  component: Card,
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'elevated'],
    },
    padding: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
  args: {
    children: 'Card content goes here. This is a MailDuck design system card.',
  },
};

export default meta;
type Story = StoryObj<typeof Card>;

export const Default: Story = {
  args: {
    variant: 'default',
  },
};

export const Elevated: Story = {
  args: {
    variant: 'elevated',
  },
};

export const SmallPadding: Story = {
  args: {
    padding: 'sm',
  },
};

export const LargePadding: Story = {
  args: {
    padding: 'lg',
    children:
      'This card has large padding, giving the content more breathing room.',
  },
};

export const ApricotSlateSurfaces: Story = {
  render: () => (
    <CardShowcase>
      <Card>
        <CardTitle>Delivery health</CardTitle>
        <CardCopy>Warm surface, subtle border, and quiet elevation for dense admin views.</CardCopy>
      </Card>
      <Card variant="elevated">
        <CardTitle>Inbox activity</CardTitle>
        <CardCopy>Elevated cards are reserved for the surfaces that need clear priority.</CardCopy>
      </Card>
    </CardShowcase>
  ),
};
