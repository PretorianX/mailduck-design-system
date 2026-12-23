import { ReactNode, useEffect, useMemo, useRef, useState } from 'react';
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
import { WebmailHeaderEnd, WebmailModuleHeader } from '../WebmailModuleHeader';
import { WebmailSidebarStack } from '../WebmailSidebarStack';
import {
  DEFAULT_WORKING_HOURS,
  type CalendarEventRef,
  type CalendarWorkingHours,
} from './calendarTypes';
import { HOUR_ROW_HEIGHT } from './calendarNow';
import { getEventParts } from './calendarTimezone';
import {
  addDays,
  addMonths,
  buildMonthGridDays,
  formatDayLabel,
  formatMonthLabel,
  formatWeekLabel,
  gridDayKey,
  sameLocalDay,
  startOfWeekMonday,
  ymdKey,
} from './calendarWeek';
import { FIXTURE_CALENDARS, FIXTURE_EVENTS, FIXTURE_WEEK_START } from './WebmailCalendar.fixtures';
import { DayGrid } from './DayGrid';
import { MonthGrid } from './MonthGrid';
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
  /** Calendars to display in the sidebar (defaults to Storybook fixtures). */
  calendars?: CalendarSidebarItem[];
  /** Events to display in calendar views (defaults to Storybook fixtures). */
  events?: CalendarEventRef[];
  /** Initial anchor date for Today / navigation. Defaults to fixture week in demo mode, or today when `events` is passed. */
  initialAnchorDate?: Date;
  /** Brand title rendered in the top bar. Defaults to "Duckmail". */
  brandTitle?: string;
  /** Optional trailing header slot (e.g. host ProfileMenu). Defaults to fixture profile menu. */
  headerTrailing?: ReactNode;
  /** Signed-in address shown before the profile control. Omit to hide the chip. */
  accountEmail?: string;
  /** Called when the account chip is activated. */
  onAccountEmail?: () => void;
  /** Host block pinned under the sidebar, such as an ad slot. */
  sidebarExtra?: ReactNode;
  /** When false, omit built-in module chrome (app shell provides it). Default true. */
  showNavRail?: boolean;
  /** Active module id. Defaults to `calendar`. */
  activeModuleId?: string;
  /** Called when a module nav item is selected. */
  onModuleSelect?: (id: string) => void;
  /** Called when calendar visibility checkbox is toggled. */
  onToggleCalendar?: (id: string) => void;
  /** Opens create-event UI (Storybook / app host). */
  onCreateEvent?: () => void;
  /** Opens create-calendar UI (Storybook / app host). */
  onCreateCalendar?: () => void;
  /** Called when an event block or agenda row is clicked. */
  onSelectEvent?: (event: CalendarEventRef) => void;
  /** Primary IANA time zone for grid labels and event placement. */
  timeZone?: string;
  /** Extra IANA time zones shown as gutter columns. */
  additionalTimeZones?: string[];
  /** Working-hours shading. Defaults to weekdays 09:00–18:00. */
  workingHours?: CalendarWorkingHours;
}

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
  flex: 1 1 0;
  min-height: 0;
  height: 100%;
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

const CalendarBody = styled.div`
  height: 100%;
  display: flex;
  flex-direction: column;
  min-height: 0;
`;

const ToolbarSlot = styled.div`
  flex-shrink: 0;
`;

const GridScroll = styled.div`
  flex: 1 1 0;
  min-height: 0;
  overflow: auto;
`;

/**
 * Composed webmail calendar shell.
 * Desktop: NavRail + Day/Week/Month/Agenda views. Compact: agenda-first, calendars drawer, bottom module nav, search in topbar.
 */
export function WebmailCalendar({
  empty = false,
  initialView = 'week',
  calendars,
  events,
  initialAnchorDate,
  brandTitle = 'Duckmail',
  headerTrailing,
  accountEmail,
  onAccountEmail,
  sidebarExtra,
  showNavRail = true,
  activeModuleId = 'calendar',
  onModuleSelect,
  onToggleCalendar,
  onCreateEvent,
  onCreateCalendar,
  onSelectEvent,
  timeZone,
  additionalTimeZones,
  workingHours = DEFAULT_WORKING_HOURS,
}: WebmailCalendarProps) {
  const gridScrollRef = useRef<HTMLDivElement>(null);
  const isMobile = useMediaQuery(`(max-width: ${breakpoints.lg})`);
  const resolvedAnchor = useMemo(
    () => initialAnchorDate ?? (events === undefined ? FIXTURE_WEEK_START : new Date()),
    [events, initialAnchorDate],
  );

  const [view, setView] = useState<CalendarViewId>(initialView);
  const [anchorDate, setAnchorDate] = useState<Date>(resolvedAnchor);
  const [internalCalendars, setInternalCalendars] =
    useState<CalendarSidebarItem[]>(FIXTURE_CALENDARS);
  const [search, setSearch] = useState('');
  const [calendarsOpen, setCalendarsOpen] = useState(false);

  const resolvedCalendars = calendars ?? internalCalendars;
  const resolvedEvents = useMemo(
    () => (empty ? [] : (events ?? FIXTURE_EVENTS)),
    [empty, events],
  );

  useEffect(() => {
    if (isMobile && view === 'week') {
      setView('agenda');
    }
  }, [isMobile, view]);

  const effectiveView: CalendarViewId = isMobile && view === 'week' ? 'agenda' : view;
  const weekStart = useMemo(() => startOfWeekMonday(anchorDate), [anchorDate]);
  const weekEnd = useMemo(() => addDays(weekStart, 7), [weekStart]);

  const monthRange = useMemo(() => {
    const grid = buildMonthGridDays(anchorDate);
    const start = grid[0];
    const end = addDays(grid[grid.length - 1], 1);
    return { start, end };
  }, [anchorDate]);

  const visibleEvents = useMemo(() => {
    if (empty) return [];
    const query = search.trim().toLowerCase();
    return resolvedEvents.flatMap((event) => {
      const calendar = resolvedCalendars.find((item) => item.id === event.calendarId);
      if (!calendar || calendar.hidden) return [];

      if (effectiveView === 'day') {
        if (!sameLocalDay(event.start, anchorDate, timeZone)) return [];
      } else {
        const eventParts = getEventParts(event.start, timeZone);
        const eventDay = ymdKey(eventParts.year, eventParts.month, eventParts.day);
        if (effectiveView === 'month') {
          if (eventDay < gridDayKey(monthRange.start) || eventDay >= gridDayKey(monthRange.end)) {
            return [];
          }
        } else if (eventDay < gridDayKey(weekStart) || eventDay >= gridDayKey(weekEnd)) {
          return [];
        }
      }

      if (query) {
        const haystack =
          `${event.title} ${event.location ?? ''} ${event.description ?? ''}`.toLowerCase();
        if (!haystack.includes(query)) return [];
      }
      return [{ ...event, color: calendar.color }];
    });
  }, [
    anchorDate,
    effectiveView,
    empty,
    monthRange.end,
    monthRange.start,
    resolvedCalendars,
    resolvedEvents,
    search,
    weekEnd,
    timeZone,
    weekStart,
  ]);

  const hasGridEvents = visibleEvents.length > 0;

  useEffect(() => {
    if (effectiveView !== 'week' && effectiveView !== 'day') return;
    const el = gridScrollRef.current;
    if (!el || typeof el.scrollTo !== 'function') return;
    const startHour = workingHours?.enabled ? workingHours.startHour : 8;
    el.scrollTo({ top: Math.max(0, (startHour - 1) * HOUR_ROW_HEIGHT) });
  }, [effectiveView, workingHours, hasGridEvents]);

  const toggleCalendar = (id: string) => {
    if (calendars !== undefined) {
      onToggleCalendar?.(id);
      return;
    }
    setInternalCalendars((prev) =>
      prev.map((calendar) =>
        calendar.id === id ? { ...calendar, hidden: !calendar.hidden } : calendar,
      ),
    );
    onToggleCalendar?.(id);
  };

  const handleSelectEventId = (id: string) => {
    const found = resolvedEvents.find((event) => event.id === id);
    if (found) onSelectEvent?.(found);
  };

  const toolbarLabel = useMemo(() => {
    if (effectiveView === 'day') return formatDayLabel(anchorDate);
    if (effectiveView === 'month') return formatMonthLabel(anchorDate);
    return formatWeekLabel(weekStart);
  }, [anchorDate, effectiveView, weekStart]);

  const stepPeriod = (dir: -1 | 1) => {
    setAnchorDate((current) => {
      if (effectiveView === 'day') return addDays(current, dir);
      if (effectiveView === 'month') return addMonths(current, dir);
      return addDays(current, dir * 7);
    });
  };

  const resolvedTrailing = headerTrailing ?? (
    <WebmailProfileMenu
      activeProfileName="Personal"
      activeProfileId="personal"
      profiles={PROFILES}
    />
  );

  let body;
  if (effectiveView === 'month') {
    body = (
      <MonthGrid
        anchorDate={anchorDate}
        events={visibleEvents}
        onSelectEvent={onSelectEvent ? handleSelectEventId : undefined}
        timeZone={timeZone}
      />
    );
  } else if (visibleEvents.length === 0) {
    body = (
      <EmptyState
        icon={<CalendarIcon size={32} />}
        title={effectiveView === 'day' ? 'No events this day' : 'No events this week'}
        description="Events from visible calendars will show up here."
      />
    );
  } else if (effectiveView === 'day') {
    body = (
      <DayGrid
        date={anchorDate}
        events={visibleEvents}
        onSelectEvent={onSelectEvent ? handleSelectEventId : undefined}
        timeZone={timeZone}
        additionalTimeZones={additionalTimeZones}
        workingHours={workingHours}
      />
    );
  } else if (effectiveView === 'agenda' || isMobile) {
    body = (
      <CalendarAgendaList
        events={visibleEvents}
        onSelectEvent={onSelectEvent ? handleSelectEventId : undefined}
        timeZone={timeZone}
      />
    );
  } else {
    body = (
      <WeekGrid
        weekStart={weekStart}
        events={visibleEvents}
        onSelectEvent={onSelectEvent ? handleSelectEventId : undefined}
        timeZone={timeZone}
        additionalTimeZones={additionalTimeZones}
        workingHours={workingHours}
      />
    );
  }

  const sidebar = (
    <CalendarSidebar
      calendars={resolvedCalendars}
      onToggleCalendar={toggleCalendar}
      onCreateEvent={onCreateEvent ?? (() => undefined)}
      onCreateCalendar={onCreateCalendar ?? (() => undefined)}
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
            <WebmailModuleHeader
              brand={<span>{brandTitle}</span>}
              search={
                <WebmailSearchBar
                  value={search}
                  onChange={setSearch}
                  inputProps={{ placeholder: 'Search events', 'aria-label': 'Search calendar' }}
                />
              }
              accountEmail={accountEmail}
              onAccountEmail={onAccountEmail}
              trailing={resolvedTrailing}
            />
          }
          sidebar={<WebmailSidebarStack extra={sidebarExtra}>{sidebar}</WebmailSidebarStack>}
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
                <WebmailHeaderEnd
                  accountEmail={accountEmail}
                  onAccountEmail={onAccountEmail}
                  trailing={resolvedTrailing}
                />
              </MobileTopRow>
            ) : undefined
          }
        >
          <CalendarBody>
            <ToolbarSlot>
              <CalendarToolbar
                label={toolbarLabel}
                view={effectiveView}
                views={isMobile ? MOBILE_VIEWS : DESKTOP_VIEWS}
                onViewChange={setView}
                onPrev={() => stepPeriod(-1)}
                onNext={() => stepPeriod(1)}
                onToday={() => setAnchorDate(resolvedAnchor)}
              />
            </ToolbarSlot>
            <GridScroll ref={gridScrollRef}>{body}</GridScroll>
          </CalendarBody>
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
