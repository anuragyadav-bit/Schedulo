import React, { useEffect, useState } from 'react';
import { useEvents } from '../context/EventContext';
import { useAuth } from '../context/AuthContext';
import { format, isToday, isTomorrow, isThisWeek } from 'date-fns';
import { toast } from 'react-toastify';

const Dashboard = () => {
  const { user } = useAuth();
  const { events, getEvents, loading } = useEvents();
  const [stats, setStats] = useState({
    today: 0,
    tomorrow: 0,
    thisWeek: 0,
    total: 0
  });

  useEffect(() => {
    getEvents();
  }, []);

  useEffect(() => {
    if (events.length > 0) {
      const now = new Date();
      const todayEvents = events.filter(event => isToday(new Date(event.startDate)));
      const tomorrowEvents = events.filter(event => isTomorrow(new Date(event.startDate)));
      const thisWeekEvents = events.filter(event => isThisWeek(new Date(event.startDate)));
      
      setStats({
        today: todayEvents.length,
        tomorrow: tomorrowEvents.length,
        thisWeek: thisWeekEvents.length,
        total: events.length
      });
    }
  }, [events]);

  const getTodayEvents = () => {
    return events.filter(event => isToday(new Date(event.startDate)));
  };

  const getUpcomingEvents = () => {
    const now = new Date();
    return events
      .filter(event => new Date(event.startDate) > now)
      .sort((a, b) => new Date(a.startDate) - new Date(b.startDate))
      .slice(0, 5);
  };

  const getCategoryStats = () => {
    const categories = {};
    events.forEach(event => {
      categories[event.category] = (categories[event.category] || 0) + 1;
    });
    return categories;
  };

  const getPriorityStats = () => {
    const priorities = { high: 0, medium: 0, low: 0 };
    events.forEach(event => {
      priorities[event.priority] = (priorities[event.priority] || 0) + 1;
    });
    return priorities;
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="spinner"></div>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  const todayEvents = getTodayEvents();
  const upcomingEvents = getUpcomingEvents();
  const categoryStats = getCategoryStats();
  const priorityStats = getPriorityStats();

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Welcome back, {user?.name}! 👋</h1>
        <p>Here's what's happening with your events</p>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📅</div>
          <div className="stat-content">
            <h3>{stats.today}</h3>
            <p>Events Today</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">🔜</div>
          <div className="stat-content">
            <h3>{stats.tomorrow}</h3>
            <p>Events Tomorrow</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-content">
            <h3>{stats.thisWeek}</h3>
            <p>This Week</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">📈</div>
          <div className="stat-content">
            <h3>{stats.total}</h3>
            <p>Total Events</p>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        {/* Today's Events */}
        <div className="dashboard-section">
          <h2>Today's Events</h2>
          <div className="events-list">
            {todayEvents.length > 0 ? (
              todayEvents.map(event => (
                <div key={event._id} className="event-card today">
                  <div className="event-time">
                    {event.startTime} - {event.endTime}
                  </div>
                  <div className="event-details">
                    <h4>{event.title}</h4>
                    {event.description && <p>{event.description}</p>}
                    <div className="event-meta">
                      <span className={`priority priority-${event.priority}`}>
                        {event.priority}
                      </span>
                      <span className="category">{event.category}</span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="no-events">
                <p>No events scheduled for today</p>
              </div>
            )}
          </div>
        </div>

        {/* Upcoming Events */}
        <div className="dashboard-section">
          <h2>Upcoming Events</h2>
          <div className="events-list">
            {upcomingEvents.length > 0 ? (
              upcomingEvents.map(event => (
                <div key={event._id} className="event-card upcoming">
                  <div className="event-date">
                    {format(new Date(event.startDate), 'MMM dd, yyyy')}
                  </div>
                  <div className="event-details">
                    <h4>{event.title}</h4>
                    <div className="event-time">
                      {event.startTime} - {event.endTime}
                    </div>
                    <div className="event-meta">
                      <span className={`priority priority-${event.priority}`}>
                        {event.priority}
                      </span>
                      <span className="category">{event.category}</span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="no-events">
                <p>No upcoming events</p>
              </div>
            )}
          </div>
        </div>

        {/* Statistics */}
        <div className="dashboard-section">
          <h2>Event Statistics</h2>
          <div className="stats-charts">
            <div className="chart-section">
              <h3>By Category</h3>
              <div className="chart-bars">
                {Object.entries(categoryStats).map(([category, count]) => (
                  <div key={category} className="chart-bar">
                    <span className="bar-label">{category}</span>
                    <div className="bar-container">
                      <div 
                        className="bar-fill" 
                        style={{width: `${(count / stats.total) * 100}%`}}
                      ></div>
                    </div>
                    <span className="bar-value">{count}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="chart-section">
              <h3>By Priority</h3>
              <div className="chart-bars">
                {Object.entries(priorityStats).map(([priority, count]) => (
                  <div key={priority} className="chart-bar">
                    <span className="bar-label">{priority}</span>
                    <div className="bar-container">
                      <div 
                        className={`bar-fill priority-${priority}`}
                        style={{width: `${stats.total > 0 ? (count / stats.total) * 100 : 0}%`}}
                      ></div>
                    </div>
                    <span className="bar-value">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .dashboard {
          padding: 20px 0;
        }

        .dashboard-header {
          margin-bottom: 30px;
        }

        .dashboard-header h1 {
          color: #333;
          margin-bottom: 5px;
          font-size: 28px;
          font-weight: 600;
        }

        .dashboard-header p {
          color: #666;
          font-size: 16px;
          margin: 0;
        }

        .dashboard-loading {
          text-align: center;
          padding: 60px 20px;
        }

        .dashboard-loading p {
          margin-top: 20px;
          color: #666;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 20px;
          margin-bottom: 40px;
        }

        .stat-card {
          background: white;
          border-radius: 12px;
          padding: 24px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
          display: flex;
          align-items: center;
          gap: 16px;
          transition: transform 0.2s ease;
        }

        .stat-card:hover {
          transform: translateY(-2px);
        }

        .stat-icon {
          font-size: 32px;
          width: 60px;
          height: 60px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #f8f9fa;
          border-radius: 12px;
        }

        .stat-content h3 {
          font-size: 24px;
          font-weight: 700;
          color: #333;
          margin: 0 0 4px 0;
        }

        .stat-content p {
          font-size: 14px;
          color: #666;
          margin: 0;
        }

        .dashboard-content {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 30px;
        }

        .dashboard-section {
          background: white;
          border-radius: 12px;
          padding: 24px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }

        .dashboard-section h2 {
          margin: 0 0 20px 0;
          color: #333;
          font-size: 20px;
          font-weight: 600;
        }

        .dashboard-section:last-child {
          grid-column: 1 / -1;
        }

        .events-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .event-card {
          padding: 16px;
          border-radius: 8px;
          border-left: 4px solid #007bff;
          background: #f8f9fa;
          transition: all 0.2s ease;
        }

        .event-card:hover {
          background: #e9ecef;
          transform: translateX(4px);
        }

        .event-card.today {
          border-left-color: #28a745;
          background: #f8fff9;
        }

        .event-card.upcoming {
          border-left-color: #ffc107;
          background: #fffef8;
        }

        .event-time, .event-date {
          font-size: 12px;
          color: #666;
          font-weight: 500;
          margin-bottom: 8px;
        }

        .event-details h4 {
          margin: 0 0 8px 0;
          color: #333;
          font-size: 16px;
          font-weight: 600;
        }

        .event-details p {
          margin: 0 0 8px 0;
          color: #666;
          font-size: 14px;
        }

        .event-meta {
          display: flex;
          gap: 8px;
          align-items: center;
        }

        .priority {
          padding: 2px 8px;
          border-radius: 12px;
          font-size: 10px;
          font-weight: 600;
          text-transform: uppercase;
        }

        .priority-high {
          background: #fee;
          color: #dc3545;
        }

        .priority-medium {
          background: #fff3cd;
          color: #856404;
        }

        .priority-low {
          background: #d4edda;
          color: #155724;
        }

        .category {
          padding: 2px 8px;
          background: #e9ecef;
          color: #495057;
          border-radius: 12px;
          font-size: 10px;
          font-weight: 500;
          text-transform: capitalize;
        }

        .no-events {
          text-align: center;
          padding: 40px 20px;
          color: #666;
        }

        .stats-charts {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 30px;
        }

        .chart-section h3 {
          margin: 0 0 15px 0;
          color: #333;
          font-size: 16px;
          font-weight: 600;
        }

        .chart-bars {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .chart-bar {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .bar-label {
          min-width: 60px;
          font-size: 12px;
          color: #666;
          text-transform: capitalize;
        }

        .bar-container {
          flex: 1;
          height: 20px;
          background: #f1f3f5;
          border-radius: 10px;
          overflow: hidden;
        }

        .bar-fill {
          height: 100%;
          background: #007bff;
          transition: width 0.3s ease;
          border-radius: 10px;
        }

        .bar-fill.priority-high {
          background: #dc3545;
        }

        .bar-fill.priority-medium {
          background: #ffc107;
        }

        .bar-fill.priority-low {
          background: #28a745;
        }

        .bar-value {
          min-width: 20px;
          font-size: 12px;
          color: #333;
          font-weight: 600;
        }

        @media (max-width: 1024px) {
          .dashboard-content {
            grid-template-columns: 1fr;
          }
          
          .stats-charts {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 768px) {
          .stats-grid {
            grid-template-columns: 1fr 1fr;
          }
        }

        @media (max-width: 480px) {
          .stats-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default Dashboard;