import React, { useState, useEffect } from 'react';
import { useEvents } from '../context/EventContext';
import EventModal from '../components/EventModal';
import CalendarGrid from '../components/CalendarGrid';
import EventSidebar from '../components/EventSidebar';
import { toast } from 'react-toastify';

const Calendar = () => {
  const { 
    events, 
    selectedDate, 
    setSelectedDate, 
    getEvents, 
    createEvent, 
    updateEvent, 
    deleteEvent,
    loading 
  } = useEvents();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  useEffect(() => {
    getEvents();
  }, []);

  const handleDateSelect = (date) => {
    setSelectedDate(date);
  };

  const handleCreateEvent = () => {
    setEditingEvent(null);
    setIsModalOpen(true);
  };

  const handleEditEvent = (event) => {
    setEditingEvent(event);
    setIsModalOpen(true);
  };

  const handleDeleteEvent = async (eventId) => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      const result = await deleteEvent(eventId);
      if (result.success) {
        toast.success('Event deleted successfully!');
      } else {
        toast.error(result.error || 'Failed to delete event');
      }
    }
  };

  const handleSaveEvent = async (eventData) => {
    let result;
    
    if (editingEvent) {
      result = await updateEvent(editingEvent._id, eventData);
      if (result.success) {
        toast.success('Event updated successfully!');
      }
    } else {
      result = await createEvent(eventData);
      if (result.success) {
        toast.success('Event created successfully!');
      }
    }

    if (result.success) {
      setIsModalOpen(false);
      setEditingEvent(null);
    } else {
      toast.error(result.error || 'Failed to save event');
    }
  };

  const handleMonthChange = (date) => {
    setCurrentMonth(date);
    // Optionally fetch events for the new month
    const month = date.getMonth() + 1;
    const year = date.getFullYear();
    getEvents(month, year);
  };

  if (loading && events.length === 0) {
    return (
      <div className="calendar-loading">
        <div className="spinner"></div>
        <p>Loading your calendar...</p>
      </div>
    );
  }

  return (
    <div className="calendar-page">
      <div className="calendar-header">
        <h1>My Calendar</h1>
        <button 
          className="btn btn-primary"
          onClick={handleCreateEvent}
        >
          + New Event
        </button>
      </div>

      <div className="calendar-container">
        <div className="calendar-main">
          <CalendarGrid
            events={events}
            selectedDate={selectedDate}
            currentMonth={currentMonth}
            onDateSelect={handleDateSelect}
            onEventClick={handleEditEvent}
            onMonthChange={handleMonthChange}
          />
        </div>

        <div className="calendar-sidebar">
          <EventSidebar
            selectedDate={selectedDate}
            events={events}
            onEventClick={handleEditEvent}
            onEventDelete={handleDeleteEvent}
            onCreateEvent={handleCreateEvent}
          />
        </div>
      </div>

      {isModalOpen && (
        <EventModal
          isOpen={isModalOpen}
          event={editingEvent}
          selectedDate={selectedDate}
          onClose={() => {
            setIsModalOpen(false);
            setEditingEvent(null);
          }}
          onSave={handleSaveEvent}
        />
      )}

      <style jsx>{`
        .calendar-page {
          padding: 20px 0;
        }

        .calendar-loading {
          text-align: center;
          padding: 60px 20px;
        }

        .calendar-loading p {
          margin-top: 20px;
          color: #666;
        }

        .calendar-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
        }

        .calendar-header h1 {
          color: #333;
          margin: 0;
          font-size: 28px;
          font-weight: 600;
        }

        .calendar-container {
          display: grid;
          grid-template-columns: 1fr 320px;
          gap: 20px;
          height: calc(100vh - 200px);
          min-height: 600px;
        }

        .calendar-main {
          background: white;
          border-radius: 12px;
          padding: 20px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
          overflow: hidden;
        }

        .calendar-sidebar {
          background: white;
          border-radius: 12px;
          padding: 20px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
          height: fit-content;
        }

        @media (max-width: 1024px) {
          .calendar-container {
            grid-template-columns: 1fr;
            height: auto;
          }

          .calendar-sidebar {
            height: auto;
          }
        }

        @media (max-width: 768px) {
          .calendar-header {
            flex-direction: column;
            gap: 15px;
            align-items: stretch;
          }

          .calendar-header h1 {
            text-align: center;
            font-size: 24px;
          }
        }
      `}</style>
    </div>
  );
};

export default Calendar;