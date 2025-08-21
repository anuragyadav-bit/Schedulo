import React from 'react';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, 
         addDays, isSameMonth, isSameDay, isToday } from 'date-fns';

const CalendarGrid = ({ 
  events, 
  selectedDate, 
  currentMonth, 
  onDateSelect, 
  onEventClick, 
  onMonthChange 
}) => {
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const getEventsForDate = (date) => {
    return events.filter(event => 
      isSameDay(new Date(event.startDate), date)
    ).slice(0, 3); // Show max 3 events per day
  };

  const renderCalendarDays = () => {
    const days = [];
    let day = startDate;

    while (day <= endDate) {
      days.push(day);
      day = addDays(day, 1);
    }

    return days.map((day, index) => {
      const dayEvents = getEventsForDate(day);
      const isCurrentMonth = isSameMonth(day, monthStart);
      const isSelected = isSameDay(day, selectedDate);
      const isTodayDate = isToday(day);

      return (
        <div
          key={index}
          className={`calendar-day ${!isCurrentMonth ? 'other-month' : ''} 
                     ${isSelected ? 'selected' : ''} 
                     ${isTodayDate ? 'today' : ''}`}
          onClick={() => onDateSelect(day)}
        >
          <div className="day-number">
            {format(day, 'd')}
          </div>
          <div className="day-events">
            {dayEvents.map((event, eventIndex) => (
              <div
                key={event._id}
                className={`event-dot priority-${event.priority}`}
                style={{ backgroundColor: event.color }}
                onClick={(e) => {
                  e.stopPropagation();
                  onEventClick(event);
                }}
                title={`${event.title} (${event.startTime} - ${event.endTime})`}
              >
                <span className="event-title">{event.title}</span>
              </div>
            ))}
            {events.filter(event => isSameDay(new Date(event.startDate), day)).length > 3 && (
              <div className="more-events">
                +{events.filter(event => isSameDay(new Date(event.startDate), day)).length - 3} more
              </div>
            )}
          </div>
        </div>
      );
    });
  };

  const navigateMonth = (direction) => {
    const newDate = new Date(currentMonth);
    newDate.setMonth(newDate.getMonth() + direction);
    onMonthChange(newDate);
  };

  return (
    <div className="calendar-grid">
      <div className="calendar-header">
        <button 
          className="nav-btn"
          onClick={() => navigateMonth(-1)}
        >
          ←
        </button>
        <h2 className="month-year">
          {format(currentMonth, 'MMMM yyyy')}
        </h2>
        <button 
          className="nav-btn"
          onClick={() => navigateMonth(1)}
        >
          →
        </button>
      </div>

      <div className="calendar-weekdays">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="weekday">
            {day}
          </div>
        ))}
      </div>

      <div className="calendar-days">
        {renderCalendarDays()}
      </div>

      <style jsx>{`
        .calendar-grid {
          height: 100%;
          display: flex;
          flex-direction: column;
        }

        .calendar-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 20px;
          padding-bottom: 15px;
          border-bottom: 1px solid #eee;
        }

        .nav-btn {
          background: none;
          border: 1px solid #ddd;
          border-radius: 6px;
          width: 40px;
          height: 40px;
          cursor: pointer;
          font-size: 18px;
          font-weight: bold;
          color: #666;
          transition: all 0.2s ease;
        }

        .nav-btn:hover {
          background: #f8f9fa;
          border-color: #007bff;
          color: #007bff;
        }

        .month-year {
          margin: 0;
          font-size: 24px;
          font-weight: 600;
          color: #333;
        }

        .calendar-weekdays {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 1px;
          margin-bottom: 10px;
        }

        .weekday {
          padding: 12px 8px;
          text-align: center;
          font-weight: 600;
          font-size: 14px;
          color: #666;
          background: #f8f9fa;
          border-radius: 4px;
        }

        .calendar-days {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 1px;
          flex: 1;
          background: #e9ecef;
          border-radius: 8px;
          overflow: hidden;
        }

        .calendar-day {
          background: white;
          min-height: 100px;
          padding: 8px;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          flex-direction: column;
          position: relative;
        }

        .calendar-day:hover {
          background: #f8f9fa;
        }

        .calendar-day.other-month {
          background: #f8f9fa;
          color: #adb5bd;
        }

        .calendar-day.other-month:hover {
          background: #e9ecef;
        }

        .calendar-day.selected {
          background: #e3f2fd;
          border: 2px solid #007bff;
        }

        .calendar-day.today {
          background: #fff3cd;
          border: 2px solid #ffc107;
        }

        .calendar-day.today.selected {
          background: #e3f2fd;
          border: 2px solid #007bff;
        }

        .day-number {
          font-weight: 600;
          font-size: 14px;
          margin-bottom: 4px;
        }

        .day-events {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .event-dot {
          padding: 2px 6px;
          border-radius: 3px;
          font-size: 10px;
          font-weight: 500;
          color: white;
          cursor: pointer;
          transition: all 0.2s ease;
          text-overflow: ellipsis;
          overflow: hidden;
          white-space: nowrap;
        }

        .event-dot:hover {
          transform: translateY(-1px);
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
        }

        .event-title {
          display: block;
          text-overflow: ellipsis;
          overflow: hidden;
          white-space: nowrap;
        }

        .more-events {
          font-size: 9px;
          color: #666;
          font-weight: 500;
          margin-top: 2px;
        }

        .priority-high {
          border-left: 3px solid #dc3545;
        }

        .priority-medium {
          border-left: 3px solid #ffc107;
        }

        .priority-low {
          border-left: 3px solid #28a745;
        }

        @media (max-width: 768px) {
          .calendar-days {
            min-height: 400px;
          }

          .calendar-day {
            min-height: 60px;
            padding: 4px;
          }

          .day-number {
            font-size: 12px;
          }

          .event-dot {
            font-size: 8px;
            padding: 1px 4px;
          }

          .more-events {
            font-size: 8px;
          }

          .month-year {
            font-size: 20px;
          }

          .nav-btn {
            width: 35px;
            height: 35px;
            font-size: 16px;
          }
        }

        @media (max-width: 480px) {
          .weekday {
            padding: 8px 4px;
            font-size: 12px;
          }

          .calendar-day {
            min-height: 50px;
            padding: 2px;
          }

          .event-dot {
            height: 6px;
            font-size: 0;
            border-radius: 50%;
            width: 6px;
            min-width: 6px;
          }

          .event-title {
            display: none;
          }

          .more-events {
            display: none;
          }
        }
      `}</style>
    </div>
  );
};

export default CalendarGrid;