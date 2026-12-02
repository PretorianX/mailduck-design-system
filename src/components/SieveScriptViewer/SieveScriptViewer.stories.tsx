import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  FIXTURE_FORWARD_CONFIG,
  FIXTURE_SIEVE_FILTERS,
  FIXTURE_VACATION_CONFIG,
} from '../WebmailFilters/WebmailFilters.fixtures';
import { compileSievePreview } from '../WebmailFilters/sieveUtils';
import { SieveScriptViewer } from './SieveScriptViewer';

const compiled = compileSievePreview({
  filters: FIXTURE_SIEVE_FILTERS,
  vacation: { ...FIXTURE_VACATION_CONFIG, enabled: true },
  forwarding: FIXTURE_FORWARD_CONFIG,
});

const meta: Meta<typeof SieveScriptViewer> = {
  title: 'Sieve Rules/SieveScriptViewer',
  component: SieveScriptViewer,
  parameters: {
    docs: {
      description: {
        component:
          'Line-numbered RFC 5228 Sieve viewer displaying required server capabilities, JMAP SieveScript/validate status, and copy-to-clipboard.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof SieveScriptViewer>;

export const Default: Story = {
  args: {
    script: compiled.script,
    extensions: compiled.extensions,
    validationStatus: 'valid',
    onValidate: () => undefined,
  },
};

export const ValidationError: Story = {
  args: {
    script: 'require ["fileinto"];\nif header :unknown "Subject" "test" {\n  fileinto "Inbox";\n}',
    extensions: ['fileinto'],
    validationStatus: 'invalid',
    validationError: 'SieveScript/validate error on line 2: unknown match-type ":unknown".',
    onValidate: () => undefined,
  },
};
