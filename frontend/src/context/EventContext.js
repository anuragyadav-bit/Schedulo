import React, { createContext, useContext, useReducer } from 'react';
import axios from 'axios';

const EventContext = createContext();

// Action types
const EVENT_ACTIONS = {
  SET_EVENTS: 'SET_EVENTS',
  ADD_EVENT: 'ADD_EVENT',
  UPDATE_EVENT: 'UPDATE_EVENT',
  DELETE_EVENT: 'DELETE_EVENT',
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  CLEAR_ERROR: 'CLEAR_ERROR',
  SET_SELECTED_DATE: 'SET_SELECTED_DATE'
};

// Initial state
const initialState = {
  events: [],
  loading: false,
  error: null,
  selectedDate: new Date()
};

// Reducer
const eventReducer = (state, action) => {
  switch (action.type) {
    case EVENT_ACTIONS.SET_EVENTS:
      return {
        ...state,
        events: action.payload,
        loading: false,
        error: null
      };
    case EVENT_ACTIONS.ADD_EVENT:
      return {
        ...state,
        events: [...state.events, action.payload],
        loading: false,
        error: null
      };
    case EVENT_ACTIONS.UPDATE_EVENT:
      return {
        ...state,
        events: state.events.map(event =>
          event._id === action.payload._id ? action.payload : event
        ),
        loading: false,
        error: null
      };
    case EVENT_ACTIONS.DELETE_EVENT:
      return {
        ...state,
        events: state.events.filter(event => event._id !== action.payload),
        loading: false,
        error: null
      };
    case EVENT_ACTIONS.SET_LOADING:
      return {
        ...state,
        loading: action.payload
      };
    case EVENT_ACTIONS.SET_ERROR:
      return {
        ...state,
        error: action.payload,
        loading: false
      };
    case EVENT_ACTIONS.CLEAR_ERROR:
      return {
        ...state,
        error: null
      };
    case EVENT_ACTIONS.SET_SELECTED_DATE:
      return {
        ...state,
        selectedDate: action.payload
      };
    default:
      return state;
  }
};

// Event Provider Component
export const EventProvider = ({ children }) => {
  const [state, dispatch] = useReducer(eventReducer, initialState);

  // Get all events
  const getEvents = async (month = null, year = null) => {
    try {
      dispatch({ type: EVENT_ACTIONS.SET_LOADING, payload: true });
      dispatch({ type: EVENT_ACTIONS.CLEAR_ERROR });

      const params = {};
      if (month && year) {
        params.month = month;
        params.year = year;
      }

      const response = await axios.get('/api/events', { params });
      dispatch({
        type: EVENT_ACTIONS.SET_EVENTS,
        payload: response.data
      });

      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to fetch events';
      dispatch({
        type: EVENT_ACTIONS.SET_ERROR,
        payload: message
      });
      return { success: false, error: message };
    }
  };

  // Create event
  const createEvent = async (eventData) => {
    try {
      dispatch({ type: EVENT_ACTIONS.SET_LOADING, payload: true });
      dispatch({ type: EVENT_ACTIONS.CLEAR_ERROR });

      const response = await axios.post('/api/events', eventData);
      dispatch({
        type: EVENT_ACTIONS.ADD_EVENT,
        payload: response.data
      });

      return { success: true, event: response.data };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to create event';
      dispatch({
        type: EVENT_ACTIONS.SET_ERROR,
        payload: message
      });
      return { success: false, error: message };
    }
  };

  // Update event
  const updateEvent = async (eventId, eventData) => {
    try {
      dispatch({ type: EVENT_ACTIONS.SET_LOADING, payload: true });
      dispatch({ type: EVENT_ACTIONS.CLEAR_ERROR });

      const response = await axios.put(`/api/events/${eventId}`, eventData);
      dispatch({
        type: EVENT_ACTIONS.UPDATE_EVENT,
        payload: response.data
      });

      return { success: true, event: response.data };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update event';
      dispatch({
        type: EVENT_ACTIONS.SET_ERROR,
        payload: message
      });
      return { success: false, error: message };
    }
  };

  // Delete event
  const deleteEvent = async (eventId) => {
    try {
      dispatch({ type: EVENT_ACTIONS.SET_LOADING, payload: true });
      dispatch({ type: EVENT_ACTIONS.CLEAR_ERROR });

      await axios.delete(`/api/events/${eventId}`);
      dispatch({
        type: EVENT_ACTIONS.DELETE_EVENT,
        payload: eventId
      });

      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to delete event';
      dispatch({
        type: EVENT_ACTIONS.SET_ERROR,
        payload: message
      });
      return { success: false, error: message };
    }
  };

  // Set selected date
  const setSelectedDate = (date) => {
    dispatch({
      type: EVENT_ACTIONS.SET_SELECTED_DATE,
      payload: date
    });
  };

  // Clear error
  const clearError = () => {
    dispatch({ type: EVENT_ACTIONS.CLEAR_ERROR });
  };

  // Get events for a specific date
  const getEventsForDate = (date) => {
    const dateString = date.toDateString();
    return state.events.filter(event => {
      const eventDate = new Date(event.startDate).toDateString();
      return eventDate === dateString;
    });
  };

  // Get upcoming events
  const getUpcomingEvents = (limit = 5) => {
    const now = new Date();
    return state.events
      .filter(event => new Date(event.startDate) >= now)
      .sort((a, b) => new Date(a.startDate) - new Date(b.startDate))
      .slice(0, limit);
  };

  const value = {
    ...state,
    getEvents,
    createEvent,
    updateEvent,
    deleteEvent,
    setSelectedDate,
    clearError,
    getEventsForDate,
    getUpcomingEvents
  };

  return (
    <EventContext.Provider value={value}>
      {children}
    </EventContext.Provider>
  );
};

// Custom hook to use event context
export const useEvents = () => {
  const context = useContext(EventContext);
  if (!context) {
    throw new Error('useEvents must be used within an EventProvider');
  }
  return context;
};