'use client';

import { useCallback, useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import type { EventInput, EventClickArg } from '@fullcalendar/core';
import type { CalendarViewEvent, CalendarBusinessHour } from '@/types/calendar.types';
import type { Booking } from '@/types/booking.types';

interface Props {
  events: CalendarViewEvent[];
  businessHours: CalendarBusinessHour[];
  onBookingClick: (booking: Booking, serviceName: string) => void;
}

interface Tooltip {
  title: string;
  x: number;
  y: number;
}

export default function CalendarView({ events, businessHours, onBookingClick }: Props) {
  const [tooltip, setTooltip] = useState<Tooltip | null>(null);

  const handleEventClick = useCallback(
    (info: EventClickArg) => {
      const props = info.event.extendedProps as CalendarViewEvent['extendedProps'];
      if (props.type === 'booking' && props.booking) {
        onBookingClick(props.booking, props.serviceName ?? 'Appointment');
      }
    },
    [onBookingClick]
  );

  const handleMouseEnter = useCallback((info: { el: HTMLElement; event: { title: string } }) => {
    const rect = info.el.getBoundingClientRect();
    setTooltip({
      title: info.event.title,
      x: rect.right + 10,
      y: rect.top + rect.height / 2,
    });
  }, []);

  const handleMouseLeave = useCallback(() => {
    setTooltip(null);
  }, []);

  return (
    <div className="fc-findmehere">
      <style>{`
        .fc-findmehere .fc-button {
          background-color: #1A1A2E !important;
          border-color: #1A1A2E !important;
          border-radius: 10px !important;
          font-size: 13px !important;
          padding: 6px 12px !important;
          text-transform: capitalize !important;
          box-shadow: none !important;
        }
        .fc-findmehere .fc-button:hover {
          background-color: #FF0064 !important;
          border-color: #FF0064 !important;
        }
        .fc-findmehere .fc-button-active,
        .fc-findmehere .fc-button:active {
          background-color: #FF0064 !important;
          border-color: #FF0064 !important;
        }
        .fc-findmehere .fc-button-group {
          gap: 2px;
        }
        .fc-findmehere .fc-toolbar-title {
          font-size: 18px !important;
          font-weight: 600 !important;
          color: #1A1A2E !important;
        }
        .fc-findmehere .fc-col-header-cell {
          font-size: 12px;
          font-weight: 600;
          color: #1A1A2E;
          padding: 8px 0;
        }
        .fc-findmehere .fc-timegrid-slot-label {
          font-size: 11px;
          color: rgba(26,26,46,0.4);
        }
        .fc-findmehere .fc-event {
          border-radius: 8px !important;
          font-size: 10px !important;
          padding: 2px 4px !important;
          cursor: pointer !important;
        }
        .fc-findmehere .fc-non-business {
          background: rgba(26,26,46,0.025) !important;
        }
        .fc-findmehere td, .fc-findmehere th {
          border-color: rgba(26,26,46,0.06) !important;
        }
        .fc-findmehere .fc-scrollgrid {
          border-radius: 16px;
          overflow: hidden;
        }
        .fc-findmehere .fc-now-indicator-line {
          border-color: #FF0064 !important;
        }
        .fc-findmehere .fc-now-indicator-arrow {
          border-top-color: #FF0064 !important;
        }
      `}</style>

      <FullCalendar
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        headerToolbar={{
          left: 'prev,next today',
          center: 'title',
          right: 'dayGridMonth,timeGridWeek,timeGridDay',
        }}
        events={events as EventInput[]}
        businessHours={businessHours.length > 0 ? businessHours : undefined}
        eventClick={handleEventClick}
        eventMouseEnter={handleMouseEnter}
        eventMouseLeave={handleMouseLeave}
        height="auto"
        allDaySlot={false}
        nowIndicator
        slotMinTime="06:00:00"
        slotMaxTime="22:00:00"
        eventInteractive
        dayMaxEvents={3}
        weekNumbers={false}
        firstDay={1}
      />

      {tooltip && (
        <div
          className="fixed z-50 pointer-events-none"
          style={{ left: tooltip.x, top: tooltip.y, transform: 'translateY(-50%)' }}
        >
          <div className="bg-[#1A1A2E] text-white text-[12px] font-medium px-3 py-1.5 rounded-xl whitespace-nowrap shadow-lg border border-white/10">
            {tooltip.title}
          </div>
        </div>
      )}
    </div>
  );
}
