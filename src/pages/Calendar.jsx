import React, { useState, useEffect, useContext, useCallback, useMemo } from 'react';
import { AppContext } from '../context/AppContext.jsx';
import { Calendar, dayjsLocalizer } from 'react-big-calendar';
import dayjs from 'dayjs';
import 'react-big-calendar/lib/css/react-big-calendar.css';

// Styling override to match our glassmorphism theme
const calendarStyles = `
  .rbc-calendar {
    background: rgba(255, 255, 255, 0.05);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 16px;
    padding: 20px;
    color: var(--text-color);
  }
  .rbc-toolbar button {
    color: var(--text-color) !important;
    border: 1px solid rgba(255, 255, 255, 0.2) !important;
    background: rgba(255, 255, 255, 0.1) !important;
  }
  .rbc-toolbar button:active, .rbc-toolbar button.rbc-active {
    background: var(--primary-color) !important;
    color: white !important;
    box-shadow: none !important;
  }
  .rbc-off-range-bg {
    background: rgba(0, 0, 0, 0.1) !important;
  }
  .rbc-today {
    background: rgba(var(--primary-rgb), 0.1) !important;
  }
  .rbc-header {
    border-bottom: 2px solid rgba(255, 255, 255, 0.1) !important;
    padding: 10px 0 !important;
    font-weight: 700 !important;
  }
  .rbc-month-view, .rbc-time-view, .rbc-agenda-view {
    border: 1px solid rgba(255, 255, 255, 0.1) !important;
  }
  .rbc-day-bg + .rbc-day-bg, .rbc-month-row + .rbc-month-row, .rbc-time-content > * + * > *, .rbc-time-header-content {
    border-left: 1px solid rgba(255, 255, 255, 0.1) !important;
    border-top: 1px solid rgba(255, 255, 255, 0.1) !important;
  }
  .rbc-event {
    border-radius: 6px !important;
    padding: 2px 5px !important;
    font-size: 0.85rem !important;
    border: none !important;
  }
`;

const localizer = dayjsLocalizer(dayjs);

const isBright = (color) => {
  if (!color || color.charAt(0) !== '#') return false;
  const rgb = parseInt(color.substring(1), 16);
  const r = (rgb >> 16) & 0xff;
  const g = (rgb >> 8) & 0xff;
  const b = (rgb >> 0) & 0xff;
  return (299 * r + 587 * g + 114 * b) / 1000 > 130;
};

const getMessages = (lang) => {
  if (lang === 'fr') {
    return {
      allDay: 'Toute la journée',
      previous: 'Précédent',
      next: 'Suivant',
      today: "Aujourd'hui",
      month: 'Mois',
      week: 'Semaine',
      day: 'Jour',
      agenda: 'Agenda',
      date: 'Date',
      time: 'Heure',
      event: 'Événement',
      noEventsInRange: 'Il n\'y a pas d\'événements dans cette plage.',
      noCalendarsConnected: 'Aucun calendrier connecté. Allez dans les paramètres pour ajouter des intégrations.'
    };
  }
  return {
    allDay: 'All Day',
    previous: 'Previous',
    next: 'Next',
    today: 'Today',
    month: 'Month',
    week: 'Week',
    day: 'Day',
    agenda: 'Agenda',
    date: 'Date',
    time: 'Time',
    event: 'Event',
    noEventsInRange: 'There are no events in this range.',
    noCalendarsConnected: 'No calendars connected. Go to settings to add integrations.'
  };
};

export default function CalendarPage() {
  const { state } = useContext(AppContext);
  const [events, setEvents] = useState([]);
  const [calendars, setCalendars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState(localStorage.getItem('calendar_last_view') || 'week');
  const [date, setDate] = useState(new Date());

  const messages = useMemo(() => getMessages(state.user?.language || 'en'), [state.user?.language]);

  const fetchEvents = useCallback(async (start, end) => {
    try {
      setLoading(true);
      const [eventsRes, calendarsRes] = await Promise.all([
        state.httpClient.get('/api/v1/calendar/event', {
          from: start.toISOString(),
          to: end.toISOString(),
          shared: true
        }),
        state.httpClient.get('/api/v1/calendar')
      ]);

      const formattedEvents = eventsRes.map(event => {
        const calendar = calendarsRes.find(c => c.id === event.calendar_id);
        const color = calendar ? calendar.color : 'var(--primary-color)';
        return {
          id: event.id,
          title: event.name,
          start: new Date(event.start),
          end: new Date(event.end),
          allDay: event.full_day,
          color: color,
          textColor: isBright(color) ? '#000000' : '#ffffff'
        };
      });

      setEvents(formattedEvents);
      setCalendars(calendarsRes);
    } catch (e) {
      console.error('Failed to fetch calendar events', e);
    } finally {
      setLoading(false);
    }
  }, [state.httpClient]);

  useEffect(() => {
    let from, to;
    if (view === 'month') {
      from = dayjs(date).startOf('month').subtract(7, 'day').toDate();
      to = dayjs(date).endOf('month').add(7, 'day').toDate();
    } else if (view === 'week') {
      from = dayjs(date).startOf('week').subtract(1, 'day').toDate();
      to = dayjs(date).endOf('week').add(1, 'day').toDate();
    } else {
      from = dayjs(date).startOf('day').subtract(1, 'day').toDate();
      to = dayjs(date).endOf('day').add(1, 'day').toDate();
    }
    fetchEvents(from, to);
  }, [date, view, fetchEvents]);

  const onRangeChange = (range) => {
    let from, to;
    if (Array.isArray(range)) {
      from = dayjs(range[0]).toDate();
      to = dayjs(range[range.length - 1]).add(1, 'day').toDate();
    } else {
      from = dayjs(range.start).toDate();
      to = dayjs(range.end).toDate();
    }
    fetchEvents(from, to);
  };

  const eventPropGetter = (event) => ({
    style: {
      backgroundColor: event.color,
      color: event.textColor,
      border: 'none'
    }
  });

  const onView = (newView) => {
    setView(newView);
    localStorage.setItem('calendar_last_view', newView);
  };

  const onNavigate = (newDate) => {
    setDate(newDate);
  };

  return (
    <>
      <style>{calendarStyles}</style>
      <header className="page-header">
        <h1>Calendar</h1>
      </header>
      <div className="page-body">
        {calendars.length === 0 && !loading && (
          <div className="alert alert-warning mb-4">
            {messages.noCalendarsConnected}
          </div>
        )}
        <div className="card glass-card" style={{ height: 'calc(100vh - 200px)' }}>
          <Calendar
            localizer={localizer}
            events={events}
            view={view}
            date={date}
            onView={onView}
            onNavigate={onNavigate}
            onRangeChange={onRangeChange}
            eventPropGetter={eventPropGetter}
            style={{ height: '100%' }}
            popup
            scrollToTime={dayjs().subtract(2, 'hour').toDate()}
            messages={messages}
            culture={state.user?.language || 'en'}
          />
        </div>
      </div>
    </>
  );
}
