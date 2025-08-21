import React from 'react';
import { format, isSameDay, isToday, isTomorrow } from 'date-fns';

const EventSidebar = ({ selectedDate, events, onEventClick, onEventDelete, onCreateEvent }) => {
  const getEventsForDate = (date) => {
    return events
      .filter(event => isSameDay(new Date(event.startDate), date))
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  };

  const getDateLabel = (date) => {
    if (isToday(date)) return 'Today';
    if (isTomorrow(date)) return 'Tomorrow';
    return format(date, 'EEEE, MMMM d');
  };

  const selectedDateEvents = getEventsForDate(selectedDate);

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return '#dc3545';
      case 'medium': return '#ffc107';
      case 'low': return '#28a745';
      default: return '#6c757d';
    }
  };

  const formatEventTime = (startTime, endTime) => {
    return `${startTime} - ${endTime}`;
  };

  return (
    <div className="event-sidebar">
      <div className="sidebar-header">
        <h3>{getDateLabel(selectedDate)}</h3>
        <p className="date-full">{format(selectedDate, 'yyyy-MM-dd')}</p>
      </div>

      <button 
        className="btn btn-primary btn-create"
        onClick={onCreateEvent}
      >
        + Add Event
      </button>

      <div className="events-section">
        <h4>Events ({selectedDateEvents.length})</h4>
        
        {selectedDateEvents.length > 0 ? (
          <div className="events-list">
            {selectedDateEvents.map(event => (
              <div key={event._id} className="event-item">
                <div 
                  className="event-color-bar"
                  style={{ backgroundColor: event.color }}
                />
                
                <div className="event-content" onClick={() => onEventClick(event)}>
                  <div className="event-header">
                    <h5 className="event-title">{event.title}</h5>
                    <div className="event-actions">
                      <button
                        className="action-btn edit-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          onEventClick(event);
                        }}
                        title="Edit event"
                      >
                        ✏️
                      </button>
                      <button
                        className="action-btn delete-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          onEventDelete(event._id);
                        }}
                        title="Delete event"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>

                  <div className="event-time">
                    {formatEventTime(event.startTime, event.endTime)}
                  </div>

                  {event.description && (
                    <div className="event-description">
                      {event.description}
                    </div>
                  )}

                  {event.location && (
                    <div className="event-location">
                      📍 {event.location}
                    </div>
                  )}

                  <div className="event-meta">
                    <span 
                      className="priority-badge"
                      style={{ 
                        backgroundColor: getPriorityColor(event.priority),
                        color: 'white'
                      }}
                    >
                      {event.priority}
                    </span>
                    <span className="category-badge">
                      {event.category}
                    </span>
                    {event.reminder && (
                      <span className="reminder-badge" title="Reminder enabled">
                        🔔
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="no-events">
            <div className="no-events-icon">📅</div>
            <p>No events scheduled</p>
            <p className="no-events-subtitle">
              Click "Add Event" to create your first event for this day
            </p>
          </div>
        )}
      </div>

      <style jsx>{`
        .event-sidebar {
          height: 100%;
          display: flex;
          flex-direction: column;
        }

        .sidebar-header {
          margin-bottom: 20px;
          padding-bottom: 15px;
          border-bottom: 1px solid #eee;
        }

        .sidebar-header h3 {
          margin: 0 0 5px 0;
          font-size: 20px;
          font-weight: 600;
          color: #333;
        }

        .date-full {
          margin: 0;
          font-size: 14px;
          color: #666;
        }

        .btn-create {
          width: 100%;
          margin-bottom: 20px;
          padding: 12px;
          font-weight: 500;
          border-radius: 8px;
          transition: all 0.2s ease;
        }

        .btn-create:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 8px rgba(0, 123, 255, 0.3);
        }

        .events-section {
          flex: 1;
          overflow: hidden;
          display: flex;
          flex-direction: column;
        }

        .events-section h4 {
          margin: 0 0 15px 0;
          font-size: 16px;
          font-weight: 600;
          color: #333;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .events-list {
          flex: 1;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .event-item {
          display: flex;
          background: #f8f9fa;
          border-radius: 8px;
          overflow: hidden;
          transition: all 0.2s ease;
          cursor: pointer;
        }

        .event-item:hover {
          background: #e9ecef;
          transform: translateY(-1px);
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        .event-color-bar {
          width: 4px;
          min-width: 4px;
        }

        .event-content {
          flex: 1;
          padding: 12px;
        }

        .event-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 8px;
        }

        .event-title {
          margin: 0;
          font-size: 14px;
          font-weight: 600;
          color: #333;
          flex: 1;
          line-height: 1.4;
        }

        .event-actions {
          display: flex;
          gap: 4px;
          opacity: 0;
          transition: opacity 0.2s ease;
        }

        .event-item:hover .event-actions {
          opacity: 1;
        }

        .action-btn {
          background: none;
          border: none;
          cursor: pointer;
          padding: 4px;
          border-radius: 4px;
          font-size: 12px;
          transition: background 0.2s ease;
        }

        .action-btn:hover {
          background: rgba(0, 0, 0, 0.1);
        }

        .event-time {
          font-size: 12px;
          color: #007bff;
          font-weight: 500;
          margin-bottom: 6px;
        }

        .event-description {
          font-size: 12px;
          color: #666;
          margin-bottom: 8px;
          line-height: 1.4;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .event-location {
          font-size: 11px;
          color: #666;
          margin-bottom: 8px;
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .event-meta {
          display: flex;
          gap: 6px;
          align-items: center;
          flex-wrap: wrap;
        }

        .priority-badge,
        .category-badge {
          padding: 2px 6px;
          border-radius: 10px;
          font-size: 9px;
          font-weight: 600;
          text-transform: uppercase;
        }

        .priority-badge {
          color: white;
        }

        .category-badge {
          background: #e9ecef;
          color: #495057;
          text-transform: capitalize;
        }

        .reminder-badge {
          font-size: 10px;
        }

        .no-events {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 40px 20px;
          color: #666;
        }

        .no-events-icon {
          font-size: 48px;
          margin-bottom: 16px;
          opacity: 0.5;
        }

        .no-events p {
          margin: 0 0 8px 0;
          font-size: 16px;
          font-weight: 500;
        }

        .no-events-subtitle {
          font-size: 12px !important;
          color: #999 !important;
          line-height: 1.4;
        }

        @media (max-width: 1024px) {
          .event-sidebar {
            margin-top: 20px;
          }
        }

        @media (max-width: 480px) {
          .sidebar-header h3 {
            font-size: 18px;
          }

          .event-title {
            font-size: 13px;
          }

          .event-time {
            font-size: 11px;
          }

          .event-description {
            font-size: 11px;
          }

          .no-events {
            padding: 30px 15px;
          }

          .no-events-icon {
            font-size: 36px;
          }
        }
      `}</style>
    </div>
  );
};

export default EventSidebar;