import { useMemo, useState } from 'react';
import styled from 'styled-components';
import { media } from '../../tokens/breakpoints';
import { BrandIcon } from '../Header';
import { CalendarIcon, ContactsIcon, MailIcon } from '../Icons';
import { CalendarAgendaList } from '../CalendarAgendaList';
import { CalendarSidebar } from '../CalendarSidebar';
import type { CalendarSidebarItem } from '../CalendarSidebar';
import { CalendarToolbar } from '../CalendarToolbar';
import type { CalendarViewId } from '../CalendarToolbar';
import { EmptyState } from '../EmptyState';
import { NavRail } from '../NavRail';
import type { NavRailItem } from '../NavRail';
import { WebmailLayout } from '../WebmailLayout';
import { WebmailProfileMenu } from '../WebmailProfileMenu';
import { WebmailSearchBar } from '../WebmailSearchBar';
import { addDays, formatWeekLabel } from './calendarWeek';
import { FIXTURE_CALENDARS, FIXTURE_EVENTS, FIXTURE_WEEK_START } from './WebmailCalendar.fixtures';
import { WeekGrid } from './WeekGrid';

export interface WebmailCalendarProps {
  /** When true, the grid shows the empty state regardless of calendars. */
  empty?: boolean;
  /** Initially selected view. `week` renders the grid and `agenda` the schedule list; day/month are placeholders. */
  initialView?: CalendarViewId;
  /** When false, omit the built-in NavRail (app shell provides module navigation). Default true. */
  showNavRail?: boolean;
  /** Active module id when `showNavRail` is true. Defaults to `calendar`. */
  activeModuleId?: string;
  /** Called when a NavRail item is selected. */
  onModuleSelect?: (id: string) => void;
}

const VIEW_NAMES: Record<CalendarViewId, string> = {
  day: 'Day',
  week: 'Week',
  month: 'Month',
  agenda: 'Agenda',
};

const NAV_ITEMS: NavRailItem[] = [
  { id: 'mail', label: 'Mail', icon: <MailIcon size={20} /> },
  { id: 'calendar', label: 'Calendar', icon: <CalendarIcon size={20} /> },
  { id: 'contacts', label: 'Contacts', icon: <ContactsIcon size={20} /> },
];

const PROFILES = [
  { id: 'personal', name: 'Personal', signedIn: true },
  { id: 'work', name: 'Work', signedIn: false },
];

const Frame = styled.div`
  display: flex;
  height: 100dvh;
  background: ${({ theme }) => theme.colors.background};
`;

const RailSlot = styled.div`
  flex: 0 0 auto;
  height: 100%;

  ${media.mobile} {
    display: none;
  }
`;

const Main = styled.div`
  flex: 1 1 auto;
  min-width: 0;
`;

const HeaderRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md};
  width: 100%;
  min-width: 0;
`;

const LogoRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  flex-shrink: 0;
`;

const HeaderSearchRegion = styled.div`
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  justify-content: center;
`;

const MobileTitle = styled.span`
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ theme }) => theme.colors.text.primary};
`;

const GridScroll = styled.div`
  overflow-x: auto;
`;

/**
 * Composed webmail calendar shell for Storybook demos (week grid and agenda list; day/month are placeholders).
 * NavRail + WebmailLayout with CalendarSidebar, CalendarToolbar and a fixture-driven week grid.
 */
export function WebmailCalendar({
  empty = false,
  initialView = 'week',
  showNavRail = true,
  activeModuleId = 'calendar',
  onModuleSelect,
}: WebmailCalendarProps) {
  const [view, setView] = useState<CalendarViewId>(initialView);
  const [weekStart, setWeekStart] = useState(FIXTURE_WEEK_START);
  const [calendars, setCalendars] = useState<CalendarSidebarItem[]>(FIXTURE_CALENDARS);
  const [search, setSearch] = useState('');

  const weekEnd = useMemo(() => addDays(weekStart, 7), [weekStart]);

  const visibleEvents = useMemo(() => {
    if (empty) return [];
    const query = search.trim().toLowerCase();
    return FIXTURE_EVENTS.flatMap((event) => {
      const calendar = calendars.find((item) => item.id === event.calendarId);
      if (!calendar || calendar.hidden) return [];
      const start = new Date(event.start);
      if (start < weekStart || start >= weekEnd) return [];
      if (query && !event.title.toLowerCase().includes(query)) return [];
      return [{ ...event, color: calendar.color }];
    });
  }, [calendars, empty, search, weekEnd, weekStart]);

  const toggleCalendar = (id: string) =>
    setCalendars((prev) =>
      prev.map((calendar) =>
        calendar.id === id ? { ...calendar, hidden: !calendar.hidden } : calendar,
      ),
    );

  let body;
  if (view === 'day' || view === 'month') {
    body = (
      <EmptyState
        icon={<CalendarIcon size={32} />}
        title={`${VIEW_NAMES[view]} view is not part of the P0 shell`}
        description="Switch back to Week to see the grid."
      />
    );
  } else if (visibleEvents.length === 0) {
    body = (
      <EmptyState
        icon={<CalendarIcon size={32} />}
        title="No events this week"
        description="Events from visible calendars will show up here."
      />
    );
  } else if (view === 'agenda') {
    body = <CalendarAgendaList events={visibleEvents} />;
  } else {
    body = (
      <GridScroll>
        <WeekGrid weekStart={weekStart} events={visibleEvents} />
      </GridScroll>
    );
  }

  return (
    <Frame>
      {showNavRail ? (
        <RailSlot>
          <NavRail
            items={NAV_ITEMS}
            activeId={activeModuleId}
            onSelect={(id) => onModuleSelect?.(id)}
            logo={<BrandIcon src="/favicon-32x32.png" alt="" style={{ width: 32, height: 32 }} />}
          />
        </RailSlot>
      ) : null}
      <Main>
        <WebmailLayout
          header={
            <HeaderRow>
              <LogoRow>
                <span>Duckmail</span>
              </LogoRow>
              <HeaderSearchRegion>
                <WebmailSearchBar
                  value={search}
                  onChange={setSearch}
                  inputProps={{ placeholder: 'Search events', 'aria-label': 'Search calendar' }}
                />
              </HeaderSearchRegion>
              <WebmailProfileMenu
                activeProfileName="Personal"
                activeProfileId="personal"
                profiles={PROFILES}
              />
            </HeaderRow>
          }
          sidebar={
            <CalendarSidebar
              calendars={calendars}
              onToggleCalendar={toggleCalendar}
              onCreateEvent={() => undefined}
              onCreateCalendar={() => undefined}
            />
          }
          mobileTopbar={
            <>
              <MobileTitle>Calendar</MobileTitle>
              <WebmailProfileMenu
                activeProfileName="Personal"
                activeProfileId="personal"
                profiles={PROFILES}
              />
            </>
          }
        >
          <CalendarToolbar
            label={formatWeekLabel(weekStart)}
            view={view}
            onViewChange={setView}
            onPrev={() => setWeekStart((current) => addDays(current, -7))}
            onNext={() => setWeekStart((current) => addDays(current, 7))}
            onToday={() => setWeekStart(FIXTURE_WEEK_START)}
          />
          {body}
        </WebmailLayout>
      </Main>
    </Frame>
  );
}
