import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import OrganizerEventCard from './OrganizerEventCard';
import { Link, useNavigate } from 'react-router-dom';
import OrgNav from './OrgNav';
import DeleteModal from '../CreateEvent/DeleteModal';
import ManageEventModal from './ManageEventModal';

const OrganizerHomePage = () => {
  const [activeTab, setActiveTab] = useState('upcoming');
  const [myEvents, setMyEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [isManageModalOpen, setIsManageModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (currentUser) {
      axios.get(`http://localhost:3001/events?organizerId=${currentUser.id}`)
        .then(res => setMyEvents(Array.isArray(res.data) ? res.data : []))
        .catch(err => console.error("Failed to fetch events:", err))
        .finally(() => setLoading(false));
    }
  }, [currentUser]);

  const { upcomingEvents, pastEvents } = useMemo(() => {
    const now = new Date();
    const upcoming = myEvents.filter(event => new Date(`${event.startDate}T${event.startTime}:00`) >= now);
    const past = myEvents.filter(event => new Date(`${event.startDate}T${event.startTime}:00`) < now);
    return { upcomingEvents: upcoming, pastEvents: past };
  }, [myEvents]);

  const openManageModal = (event) => {
    setSelectedEvent(event);
    setIsManageModalOpen(true);
  };

  const handleEdit = () => {
    setIsManageModalOpen(false);
    navigate(`/organizer/event/${selectedEvent.id}/edit`, { state: { mode: 'edit', event: selectedEvent } });
  };
  
  const handleDeleteConfirm = () => {
    setIsManageModalOpen(false); 
    setIsDeleteModalOpen(true); 
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`http://localhost:3001/events/${selectedEvent.id}`);
      setMyEvents(prev => prev.filter(event => event.id !== selectedEvent.id));
    } catch (error) {
      console.error("Failed to delete event:", error);
    } finally {
      setIsDeleteModalOpen(false);
      setSelectedEvent(null);
    }
  };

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



  return (
    <>
    <div className="bg-[##1f0736] min-h-screen">
    <div className="absolute top-0 left-0 w-full z-20">
        <OrgNav />
    </div>

      <main className="relative z-10 max-w-5xl mx-auto py-24 px-4">
        <div className="flex items-center gap-2 p-1 bg-slate-200 rounded-lg w-fit mb-8">
          <button onClick={() => setActiveTab('upcoming')} className={`px-4 py-1.5 rounded-md text-sm font-semibold ${activeTab === 'upcoming' ? 'bg-white text-slate-800 shadow' : 'text-slate-600'}`}>Upcoming</button>
          <button onClick={() => setActiveTab('past')} className={`px-4 py-1.5 rounded-md text-sm font-semibold ${activeTab === 'past' ? 'bg-white text-slate-800 shadow' : 'text-slate-600'}`}>Past</button>
        </div>
        <div className='space-y-6 flex flex-col'>
        {loading ? <p>Loading events...</p> : 
        (activeTab === 'upcoming' ? 
          upcomingEvents.map(event => <OrganizerEventCard key={event.id} event={event} onManageClick={openManageModal} />)
          : pastEvents.map(event => <OrganizerEventCard key={event.id} event={event} isPast={true} />)
          )}
          </div>
      </main>
    </div>
     <ManageEventModal 
        open={isManageModalOpen}
        onClose={() => setIsManageModalOpen(false)}
        onEdit={handleEdit}
        onDelete={handleDeleteConfirm}
        event={selectedEvent}
      />
      <DeleteModal
        open={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Confirm Deletion"
        message="Are you sure? This action is permanent and cannot be undone."
      />
      </>
  );
};

export default OrganizerHomePage;