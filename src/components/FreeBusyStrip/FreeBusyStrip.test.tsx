import { render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { FreeBusyStrip } from './FreeBusyStrip';
import type { FreeBusyStripProps } from './FreeBusyStrip';

function renderStrip(props: Partial<FreeBusyStripProps> = {}) {
  return render(
    <ThemeProvider theme={lightTheme}>
      <FreeBusyStrip
        windowStart="2026-11-30T10:00:00"
        windowEnd="2026-11-30T12:00:00"
        segments={[]}
        {...props}
      />
    </ThemeProvider>,
  );
}

describe('FreeBusyStrip', () => {
  it('renders an empty strip when there are no segments', () => {
    renderStrip();
    expect(screen.getByRole('img', { name: 'Availability' })).toBeInTheDocument();
    expect(screen.getByText('No conflicts in this range')).toBeInTheDocument();
  });

  it('renders a segment for each busy block with accessible status', () => {
    renderStrip({
      segments: [
        {
          start: '2026-11-30T10:30:00',
          end: '2026-11-30T11:00:00',
          status: 'busy',
        },
        {
          start: '2026-11-30T11:15:00',
          end: '2026-11-30T11:45:00',
          status: 'tentative',
        },
      ],
    });

    expect(screen.getByLabelText('Busy')).toBeInTheDocument();
    expect(screen.getByLabelText('Tentative')).toBeInTheDocument();
    expect(screen.queryByText('No conflicts in this range')).not.toBeInTheDocument();
  });
});
