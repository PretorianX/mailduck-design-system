import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { WebmailSearchBar } from './WebmailSearchBar';

const meta: Meta<typeof WebmailSearchBar> = {
  title: 'Components/WebmailSearchBar',
  component: WebmailSearchBar,
};

export default meta;
type Story = StoryObj<typeof WebmailSearchBar>;

function StatefulSearchBar() {
  const [value, setValue] = useState('');
  const [body, setBody] = useState(false);
  const [starred, setStarred] = useState(false);
  return (
    <div style={{ maxWidth: 560, padding: 16 }}>
      <WebmailSearchBar
        value={value}
        onChange={setValue}
        searchIncludeBody={body}
        onSearchIncludeBodyChange={setBody}
        showStarredOnly={starred}
        onShowStarredOnlyChange={setStarred}
      />
    </div>
  );
}

export const Default: Story = {
  render: () => <StatefulSearchBar />,
};
