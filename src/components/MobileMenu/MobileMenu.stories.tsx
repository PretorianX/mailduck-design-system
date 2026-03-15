import type { Meta, StoryObj } from '@storybook/react';
import { MobileMenu } from './MobileMenu';

const meta: Meta<typeof MobileMenu> = {
  title: 'Components/MobileMenu',
  component: MobileMenu,
  argTypes: {
    open: { control: 'boolean' },
  },
  args: {
    open: true,
    title: 'Menu',
    onClose: () => {},
  },
};

export default meta;
type Story = StoryObj<typeof MobileMenu>;

const itemStyle: React.CSSProperties = {
  padding: '12px 0',
  borderBottom: '1px solid currentColor',
  opacity: 1,
};

const separatorStyle: React.CSSProperties = {
  borderBottom: '1px solid rgba(128,128,128,0.15)',
};

export const Default: Story = {
  args: {
    children: (
      <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        <li style={{ ...itemStyle, ...separatorStyle }}>Move to folder</li>
        <li style={{ ...itemStyle, ...separatorStyle }}>Mark as read</li>
        <li style={{ ...itemStyle, ...separatorStyle }}>Archive</li>
        <li style={{ padding: '12px 0' }}>Delete</li>
      </ul>
    ),
  },
};

export const ScrollableContent: Story = {
  args: {
    title: 'Select Label',
    children: (
      <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {Array.from({ length: 20 }, (_, i) => (
          <li key={i} style={{ padding: '12px 0', ...separatorStyle }}>
            Label {i + 1}
          </li>
        ))}
      </ul>
    ),
  },
};
