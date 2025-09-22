import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import OrganizerEventCard from './OrganizerEventCard';
import { Link } from 'react-router-dom';
import OrgNav from './OrgNav';

const OrganizerHomePage = () => {
  const [activeTab, setActiveTab] = useState('upcoming');
  const [myEvents, setMyEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const { currentUser } = useAuth();

  useEffect(() => {
    if (currentUser) {
      const fetchMyEvents = async () => {
        try {
          const { data } = await axios.get(`http://localhost:3001/events?organizerId=${currentUser.id}`);
          setMyEvents(Array.isArray(data) ? data : []);
        } catch (error) {
          console.error("Failed to fetch organizer events:", error);
        } finally {
          setLoading(false);
        }
      };
      fetchMyEvents();
    }
  }, [currentUser]);

  const { upcomingEvents, pastEvents } = useMemo(() => {
    const now = new Date();
    const upcoming = [];
    const past = [];
    myEvents.forEach(event => {
      const eventDate = new Date(`${event.startDate}T${event.startTime}:00`);
      if (eventDate >= now) {
        upcoming.push(event);
      } else {
        past.push(event);
      }
    });
    return { upcomingEvents: upcoming, pastEvents: past };
  }, [myEvents]);

  const groupEventsByDate = (events) => {
    const grouped = {};
    events.forEach(event => {
      const eventDate = new Date(event.startDate);
      const dayKey = eventDate.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
      if (!grouped[dayKey]) grouped[dayKey] = [];
      grouped[dayKey].push(event);
    });
    return grouped;
  };

  const upcomingGrouped = groupEventsByDate(upcomingEvents);
  const pastGrouped = groupEventsByDate(pastEvents);

  const renderEventList = (groupedEvents, isPast) => {
    if (Object.keys(groupedEvents).length === 0) {
      return <p className="text-center text-gray-500 mt-8">No events in this category.</p>;
    }
    return Object.keys(groupedEvents).map(dateKey => (
      <div key={dateKey} className="mb-8">
        <h2 className="text-lg font-semibold text-white mb-4">{dateKey}</h2>
        <div className="space-y-4">
          {groupedEvents[dateKey].map(event => (
            <OrganizerEventCard key={event.id} event={event} isPast={isPast} />
          ))}
        </div>
      </div>
    ));
  };

  return (
    <div className="bg-[##1f0736] min-h-screen">
    <div className="absolute top-0 left-0 w-full z-20">
        <OrgNav />
    </div>

      <main className="relative z-10 max-w-5xl mx-auto py-24 px-4">
        <div className="flex items-center gap-2 p-1 bg-slate-200 rounded-lg w-fit mb-8">
          <button onClick={() => setActiveTab('upcoming')} className={`px-4 py-1.5 rounded-md text-sm font-semibold ${activeTab === 'upcoming' ? 'bg-white text-slate-800 shadow' : 'text-slate-600'}`}>Upcoming</button>
          <button onClick={() => setActiveTab('past')} className={`px-4 py-1.5 rounded-md text-sm font-semibold ${activeTab === 'past' ? 'bg-white text-slate-800 shadow' : 'text-slate-600'}`}>Past</button>
        </div>
        {loading ? <p>Loading events...</p> : (activeTab === 'upcoming' ? renderEventList(upcomingGrouped, false) : renderEventList(pastGrouped, true))}
      </main>
    </div>
  );
};

export default OrganizerHomePage;