import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { CalendarToolbar } from './CalendarToolbar';
import type { CalendarViewId } from './CalendarToolbar';

const meta: Meta<typeof CalendarToolbar> = {
  title: 'Components/CalendarToolbar',
  component: CalendarToolbar,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Controlled calendar toolbar: Today / previous / next navigation, period label and a Day / Week / Month / Agenda view toggle group.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof CalendarToolbar>;

function ToolbarDemo() {
  const [view, setView] = useState<CalendarViewId>('week');
  return (
    <CalendarToolbar
      label="Nov 24 – 30, 2026"
      view={view}
      onViewChange={setView}
      onPrev={() => undefined}
      onNext={() => undefined}
      onToday={() => undefined}
    />
  );
}

export const Default: Story = {
  render: () => <ToolbarDemo />,
};
