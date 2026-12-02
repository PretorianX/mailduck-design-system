import { useEffect, useMemo, useState } from 'react';
import styled from 'styled-components';
import { breakpoints, media } from '../../tokens/breakpoints';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { BrandIcon } from '../Header';
import { Button } from '../Button';
import { CalendarIcon, ContactsIcon, FilterIcon, MailIcon } from '../Icons';
import { CalendarAgendaList } from '../CalendarAgendaList';
import { CalendarSidebar } from '../CalendarSidebar';
import type { CalendarSidebarItem } from '../CalendarSidebar';
import { CalendarToolbar } from '../CalendarToolbar';
import type { CalendarViewId } from '../CalendarToolbar';
import { EmptyState } from '../EmptyState';
import { MobileMenu } from '../MobileMenu';
import { ModuleBottomNav } from '../ModuleBottomNav';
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
  /**
   * Initially selected view.
   * Desktop default is week; on compact viewports the shell prefers agenda
   * (and remaps week → agenda so the 7-column grid is never panned sideways).
   */
  initialView?: CalendarViewId;
  /** When false, omit built-in module chrome (app shell provides it). Default true. */
  showNavRail?: boolean;
  /** Active module id. Defaults to `calendar`. */
  activeModuleId?: string;
  /** Called when a module nav item is selected. */
  onModuleSelect?: (id: string) => void;
  /** Opens create-event UI (Storybook / app host). */
  onCreateEvent?: () => void;
}

const VIEW_NAMES: Record<CalendarViewId, string> = {
  day: 'Day',
  week: 'Week',
  month: 'Month',
  agenda: 'Agenda',
};

const MOBILE_VIEWS: Array<{ id: CalendarViewId; label: string }> = [
  { id: 'agenda', label: 'Agenda' },
  { id: 'day', label: 'Day' },
  { id: 'month', label: 'Month' },
];

const DESKTOP_VIEWS: Array<{ id: CalendarViewId; label: string }> = [
  { id: 'day', label: 'Day' },
  { id: 'week', label: 'Week' },
  { id: 'month', label: 'Month' },
  { id: 'agenda', label: 'Agenda' },
];

const NAV_ITEMS: NavRailItem[] = [
  { id: 'mail', label: 'Mail', icon: <MailIcon size={20} /> },
  { id: 'calendar', label: 'Calendar', icon: <CalendarIcon size={20} /> },
  { id: 'contacts', label: 'Contacts', icon: <ContactsIcon size={20} /> },
  { id: 'filters', label: 'Filters', icon: <FilterIcon size={20} /> },
];

const PROFILES = [
  { id: 'personal', name: 'Personal', signedIn: true },
  { id: 'work', name: 'Work', signedIn: false },
];

const Frame = styled.div`
  display: flex;
  flex-direction: row;
  height: 100dvh;
  max-height: 100dvh;
  overflow: hidden;
  background: ${({ theme }) => theme.colors.background};

  ${media.mobile} {
    flex-direction: column;
  }
`;

const RailSlot = styled.div`
  flex: 0 0 auto;
  height: 100%;

  ${media.mobile} {
    display: none;
  }
`;

const Main = styled.div`
  flex: 1 1 0;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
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

const MobileTopRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  width: 100%;
  min-width: 0;
`;

const MobileSearch = styled.div`
  flex: 1 1 auto;
  min-width: 0;
`;

const GridScroll = styled.div`
  overflow-x: auto;

  ${media.mobile} {
    /* Week grid is not used on mobile; keep this inert if ever rendered. */
    overflow-x: hidden;
  }
`;

/**
 * Composed webmail calendar shell.
 * Desktop: NavRail + week grid. Compact: agenda-first, calendars drawer, bottom module nav, search in topbar.
 */
export function WebmailCalendar({
  empty = false,
  initialView = 'week',
  showNavRail = true,
  activeModuleId = 'calendar',
  onModuleSelect,
  onCreateEvent,
}: WebmailCalendarProps) {
  const isMobile = useMediaQuery(`(max-width: ${breakpoints.lg})`);
  const [view, setView] = useState<CalendarViewId>(initialView);
  const [weekStart, setWeekStart] = useState(FIXTURE_WEEK_START);
  const [calendars, setCalendars] = useState<CalendarSidebarItem[]>(FIXTURE_CALENDARS);
  const [search, setSearch] = useState('');
  const [calendarsOpen, setCalendarsOpen] = useState(false);

  useEffect(() => {
    if (isMobile && view === 'week') {
      setView('agenda');
    }
  }, [isMobile, view]);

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

  const effectiveView: CalendarViewId = isMobile && view === 'week' ? 'agenda' : view;
  const useAgendaBody = effectiveView === 'agenda' || (isMobile && effectiveView === 'week');

  let body;
  if (effectiveView === 'day' || effectiveView === 'month') {
    body = (
      <EmptyState
        icon={<CalendarIcon size={32} />}
        title={`${VIEW_NAMES[effectiveView]} view is not part of the P0 shell`}
        description={
          isMobile
            ? 'Switch back to Agenda for your schedule.'
            : 'Switch back to Week to see the grid.'
        }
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
  } else if (useAgendaBody) {
    body = <CalendarAgendaList events={visibleEvents} />;
  } else {
    body = (
      <GridScroll>
        <WeekGrid weekStart={weekStart} events={visibleEvents} />
      </GridScroll>
    );
  }

  const sidebar = (
    <CalendarSidebar
      calendars={calendars}
      onToggleCalendar={toggleCalendar}
      onCreateEvent={onCreateEvent ?? (() => undefined)}
      onCreateCalendar={() => undefined}
    />
  );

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
          sidebar={sidebar}
          mobileTopbar={
            isMobile ? (
              <MobileTopRow>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  aria-haspopup="dialog"
                  aria-expanded={calendarsOpen}
                  onClick={() => setCalendarsOpen(true)}
                >
                  Calendars
                </Button>
                <MobileSearch>
                  <WebmailSearchBar
                    value={search}
                    onChange={setSearch}
                    inputProps={{ placeholder: 'Search', 'aria-label': 'Search calendar' }}
                  />
                </MobileSearch>
                <WebmailProfileMenu
                  activeProfileName="Personal"
                  activeProfileId="personal"
                  profiles={PROFILES}
                />
              </MobileTopRow>
            ) : undefined
          }
        >
          <CalendarToolbar
            label={formatWeekLabel(weekStart)}
            view={effectiveView}
            views={isMobile ? MOBILE_VIEWS : DESKTOP_VIEWS}
            onViewChange={setView}
            onPrev={() => setWeekStart((current) => addDays(current, -7))}
            onNext={() => setWeekStart((current) => addDays(current, 7))}
            onToday={() => setWeekStart(FIXTURE_WEEK_START)}
          />
          {body}
        </WebmailLayout>
      </Main>
      {showNavRail && isMobile ? (
        <ModuleBottomNav
          items={NAV_ITEMS}
          activeId={activeModuleId}
          onSelect={(id) => onModuleSelect?.(id)}
        />
      ) : null}
      <MobileMenu
        open={calendarsOpen}
        onClose={() => setCalendarsOpen(false)}
        title="Calendars"
      >
        {sidebar}
      </MobileMenu>
    </Frame>
  );
}
