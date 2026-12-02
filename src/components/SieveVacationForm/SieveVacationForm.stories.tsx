import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { FIXTURE_VACATION_CONFIG } from '../WebmailFilters/WebmailFilters.fixtures';
import { SieveVacationForm } from './SieveVacationForm';

const meta: Meta<typeof SieveVacationForm> = {
  title: 'Sieve Rules/SieveVacationForm',
  component: SieveVacationForm,
  parameters: {
    docs: {
      description: {
        component:
          'Controlled Out-of-Office / Vacation responder form (RFC 5230 / JMAP VacationResponse) with loop-safe interval days, date window, active hours, and weekday schedule constraints.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof SieveVacationForm>;

export const Default: Story = {
  render: function DefaultVacationStory() {
    const [value, setValue] = useState({
      ...FIXTURE_VACATION_CONFIG,
      enabled: true,
    });
    const [saved, setSaved] = useState('');
    return (
      <SieveVacationForm
        value={value}
        savedMessage={saved}
        onChange={(next) => {
          setSaved('');
          setValue(next);
        }}
        onSave={() => setSaved('Auto-reply settings saved.')}
      />
    );
  },
};

export const AfterHoursResponder: Story = {
  render: function AfterHoursStory() {
    const [value, setValue] = useState({
      ...FIXTURE_VACATION_CONFIG,
      enabled: true,
      scheduleEnabled: false,
      hoursEnabled: true,
      weekdaysEnabled: true,
      weekdays: ['sat', 'sun'] as typeof FIXTURE_VACATION_CONFIG.weekdays,
    });
    return (
      <SieveVacationForm
        value={value}
        onChange={setValue}
        onSave={() => undefined}
      />
    );
  },
};
