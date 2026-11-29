import type { Meta, StoryObj } from '@storybook/react-vite';
import { WebmailAddressBook } from './WebmailAddressBook';

const meta: Meta<typeof WebmailAddressBook> = {
  title: 'Layouts/WebmailAddressBook',
  component: WebmailAddressBook,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Composed webmail address book shell (P0/P1): NavRail with the contacts module active, AddressBookSidebar, a contact list and a master/detail pane with ContactDetails and a read-only banner for non-writable books. Presentational only — no CardDAV.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof WebmailAddressBook>;

export const Desktop: Story = {
  name: 'Desktop',
  render: () => <WebmailAddressBook />,
};

export const AllContacts: Story = {
  name: 'AllContacts',
  render: () => <WebmailAddressBook initialBookId="all" />,
};

export const ReadOnlyBook: Story = {
  name: 'ReadOnlyBook',
  render: () => <WebmailAddressBook initialBookId="directory" />,
};

export const Empty: Story = {
  name: 'Empty',
  render: () => <WebmailAddressBook empty />,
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
  render: () => <WebmailAddressBook />,
};
