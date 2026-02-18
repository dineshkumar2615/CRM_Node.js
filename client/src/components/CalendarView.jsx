import React from 'react';
import { Calendar, dateFnsLocalizer } from 'react-big-calendar';
import format from 'date-fns/format';
import parse from 'date-fns/parse';
import startOfWeek from 'date-fns/startOfWeek';
import getDay from 'date-fns/getDay';
import enUS from 'date-fns/locale/en-US';
import 'react-big-calendar/lib/css/react-big-calendar.css';

const locales = {
    'en-US': enUS,
};

const localizer = dateFnsLocalizer({
    format,
    parse,
    startOfWeek,
    getDay,
    locales,
});

const CalendarView = ({ bookings }) => {
    const events = bookings.map(booking => ({
        id: booking._id,
        title: `${booking.purpose} (${booking.resource?.name || 'N/A'})`,
        start: new Date(booking.startTime),
        end: new Date(booking.endTime),
        status: booking.status,
        resource: booking.resource
    }));

    const eventStyleGetter = (event) => {
        let backgroundColor = '#3b82f6'; // blue-500 default
        if (event.status === 'Approved') backgroundColor = '#10b981'; // emerald-500
        if (event.status === 'Rejected') backgroundColor = '#f43f5e'; // rose-500
        if (['Pending Faculty', 'Pending HOD', 'Pending Admin'].includes(event.status)) backgroundColor = '#f59e0b'; // amber-500

        return {
            style: {
                backgroundColor,
                borderRadius: '6px',
                color: 'white',
                border: 'none',
                display: 'block',
                fontSize: '0.7rem',
                padding: '2px 4px'
            }
        };
    };

    return (
        <div className="calendar-container h-[600px] bg-slate-900/40 p-4 rounded-2xl border border-slate-700/50 backdrop-blur-md shadow-inner">
            <Calendar
                localizer={localizer}
                events={events}
                startAccessor="start"
                endAccessor="end"
                style={{ height: '100%' }}
                eventPropGetter={eventStyleGetter}
                views={['month', 'week', 'day']}
                popup
                className="custom-calendar"
            />
        </div>
    );
};

export default CalendarView;
