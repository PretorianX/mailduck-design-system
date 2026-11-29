import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import {
  WebmailSettingsShell,
  WebmailSettingsField,
  WebmailSettingsLabel,
  WebmailSettingsSelect,
  WebmailSettingsHint,
  WebmailSettingsGrid,
} from './WebmailSettingsShell';
import { WebmailProfileMenu } from '../WebmailProfileMenu';

const meta: Meta<typeof WebmailSettingsShell> = {
  title: 'Layouts/WebmailSettingsShell',
  component: WebmailSettingsShell,
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<typeof WebmailSettingsShell>;

function SettingsDemo() {
  const [theme, setTheme] = useState('system');
  const [lang, setLang] = useState('en');
  return (
    <WebmailSettingsShell
      title="Settings"
      onBack={() => {}}
      trailing={
        <WebmailProfileMenu
          activeProfileName="Work"
          activeProfileId="p1"
          profiles={[
            { id: 'p1', name: 'Work', signedIn: true },
            { id: 'p2', name: 'Personal', signedIn: false },
          ]}
        />
      }
    >
      <WebmailSettingsGrid>
        <WebmailSettingsField>
          <WebmailSettingsLabel htmlFor="demo-theme">Theme</WebmailSettingsLabel>
          <WebmailSettingsSelect
            id="demo-theme"
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
          >
            <option value="system">System</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </WebmailSettingsSelect>
          <WebmailSettingsHint>System follows your device appearance setting.</WebmailSettingsHint>
        </WebmailSettingsField>
        <WebmailSettingsField>
          <WebmailSettingsLabel htmlFor="demo-lang">Language</WebmailSettingsLabel>
          <WebmailSettingsSelect
            id="demo-lang"
            value={lang}
            onChange={(e) => setLang(e.target.value)}
          >
            <option value="en">English</option>
            <option value="es">Español</option>
          </WebmailSettingsSelect>
        </WebmailSettingsField>
      </WebmailSettingsGrid>
    </WebmailSettingsShell>
  );
}

export const Default: Story = {
  render: () => <SettingsDemo />,
};
