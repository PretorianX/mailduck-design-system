import type { Meta, StoryObj } from '@storybook/react-vite';
import { WebmailCalendar } from './WebmailCalendar';

const meta: Meta<typeof WebmailCalendar> = {
  title: 'Layouts/WebmailCalendar',
  component: WebmailCalendar,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Composed webmail calendar shell (P0): NavRail with the calendar module active, CalendarSidebar with visibility toggles, CalendarToolbar and a fixture-driven week grid. Presentational only — no CalDAV.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof WebmailCalendar>;

export const DesktopWeek: Story = {
  name: 'DesktopWeek',
  render: () => <WebmailCalendar initialView="week" />,
};

export const Agenda: Story = {
  name: 'Agenda',
  render: () => <WebmailCalendar initialView="agenda" />,
};

export const Empty: Story = {
  name: 'Empty',
  render: () => <WebmailCalendar empty />,
};

export const Mobile: Story = {
  name: 'Mobile',
  parameters: {
    layout: 'fullscreen',
    viewport: {
      defaultViewport: 'mobile390',
      viewports: {
        mobile390: {
          name: 'Mobile 390×844',
          styles: { width: '390px', height: '844px' },
          type: 'mobile',
        },
      },
    },
    chromatic: { viewports: [390] },
  },
  render: () => <WebmailCalendar initialView="agenda" />,
};
