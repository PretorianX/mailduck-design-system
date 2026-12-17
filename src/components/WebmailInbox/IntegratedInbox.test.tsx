import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IntegratedInbox } from './ReaderLab.stories';

jest.mock(
  'storybook/preview-api',
  () => ({ useGlobals: () => [{ scheme: 'pure-email' }] }),
  { virtual: true },
);
jest.mock(
  'storybook/test',
  () => ({
    expect,
    within: jest.requireActual('@testing-library/react').within,
  }),
  { virtual: true },
);

it('runs the integrated inbox Storybook interaction and creates a child folder', async () => {
  const original = window.matchMedia;
  window.matchMedia = (query) => ({ ...original(query), matches: true });
  try {
    const user = userEvent.setup();
    const story = IntegratedInbox as unknown as {
      render: () => React.ReactElement;
      play: (context: unknown) => Promise<void>;
    };
    const { container } = render(story.render());
    await story.play({ canvasElement: container, userEvent: user });
    await user.click(screen.getByLabelText('More actions for Inbox'));
    await user.click(screen.getByText('New subfolder'));
    await user.type(screen.getByLabelText('Folder name'), 'Team{Enter}');
    expect(screen.getByText('Team').closest('[role=treeitem]')).toHaveAttribute(
      'aria-level',
      '2',
    );
    await user.click(screen.getByLabelText('Collapse Inbox'));
    expect(screen.queryByText('Team')).toBeNull();
  } finally {
    window.matchMedia = original;
  }
}, 30000);
