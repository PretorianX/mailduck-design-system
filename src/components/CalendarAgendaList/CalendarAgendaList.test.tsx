import { fireEvent, render, screen, within } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { getTheme } from '../../theme/getTheme';
import { lightTheme } from '../../theme/theme';
import { CalendarAgendaList } from './CalendarAgendaList';
import type { CalendarAgendaItem, CalendarAgendaListProps } from './CalendarAgendaList';

const EVENTS: CalendarAgendaItem[] = [
  {
    id: 'b',
    calendarId: 'work',
    title: 'Design review',
    start: '2026-11-24T13:00:00',
    end: '2026-11-24T14:30:00',
    color: '#123456',
  },
  {
    id: 'a2',
    calendarId: 'work',
    title: 'Standup',
    start: '2026-11-23T11:00:00',
    end: '2026-11-23T11:15:00',
    color: '#123456',
    location: 'Room 4',
  },
  {
    id: 'a1',
    calendarId: 'home',
    title: 'Holiday',
    start: '2026-11-23T00:00:00',
    end: '2026-11-24T00:00:00',
    allDay: true,
    color: '#654321',
  },
];

function renderList(props: Partial<CalendarAgendaListProps> = {}) {
  return render(
    <ThemeProvider theme={lightTheme}>
      <CalendarAgendaList events={EVENTS} {...props} />
    </ThemeProvider>,
  );
}

describe('CalendarAgendaList', () => {
  it('groups events under day headings in chronological order', () => {
    renderList();
    const headings = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent);
    expect(headings).toEqual(['Mon, Nov 23', 'Tue, Nov 24']);

    const monday = screen.getByRole('list', { name: 'Mon, Nov 23' });
    const titles = within(monday)
      .getAllByRole('listitem')
      .map((item) => item.textContent);
    expect(titles[0]).toContain('Holiday');
    expect(titles[1]).toContain('Standup');
  });

  it('shows time ranges, all-day label and location', () => {
    renderList();
    expect(screen.getByText('All day')).toBeInTheDocument();
    expect(screen.getByText('11:00 – 11:15')).toBeInTheDocument();
    expect(screen.getByText('Room 4')).toBeInTheDocument();
    expect(screen.getByText('13:00 – 14:30')).toBeInTheDocument();
  });

  it('is labelled as an agenda region', () => {
    renderList();
    expect(screen.getByRole('region', { name: 'Agenda' })).toBeInTheDocument();
  });

  it('renders plain rows without buttons when no select handler is given', () => {
    renderList();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('calls onSelectEvent with the event id', () => {
    const onSelectEvent = jest.fn();
    renderList({ onSelectEvent });
    fireEvent.click(screen.getByRole('button', { name: /Design review/ }));
    expect(onSelectEvent).toHaveBeenCalledWith('b');
  });

  it('renders nothing but the region when there are no events', () => {
    renderList({ events: [] });
    expect(screen.getByRole('region', { name: 'Agenda' })).toBeEmptyDOMElement();
  });

  it('groups and sorts offset timestamps by the zoned calendar day', () => {
    renderList({
      timeZone: 'America/New_York',
      events: [
        {
          id: 'late',
          calendarId: 'work',
          title: 'Late ping',
          start: '2026-11-23T20:00:00-05:00',
          end: '2026-11-23T20:30:00-05:00',
          color: '#123456',
        },
        {
          id: 'tokyo',
          calendarId: 'work',
          title: 'Tokyo morning',
          start: '2026-11-24T01:00:00+09:00',
          end: '2026-11-24T01:30:00+09:00',
          color: '#123456',
        },
      ],
    });

    const headings = screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent);
    expect(headings).toEqual(['Mon, Nov 23']);
    const monday = screen.getByRole('list', { name: 'Mon, Nov 23' });
    const titles = within(monday)
      .getAllByRole('listitem')
      .map((item) => item.textContent);
    expect(titles[0]).toContain('Tokyo morning');
    expect(titles[1]).toContain('Late ping');
  });

  it('uses surfaceHover for row hover in duck dark theme', () => {
    const duckDark = getTheme('duck', 'dark');
    render(
      <ThemeProvider theme={duckDark}>
        <CalendarAgendaList events={EVENTS} onSelectEvent={jest.fn()} />
      </ThemeProvider>,
    );
    const row = screen.getByRole('button', { name: /Design review/ });
    expect(row).toHaveStyleRule('background', duckDark.colors.surfaceHover, { modifier: ':hover' });
    expect(row).not.toHaveStyleRule('background', duckDark.colors.gray[100], { modifier: ':hover' });
  });
});
