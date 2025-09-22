import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Bell, Box } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import NotificationPopup from './Notification';
import Avatar from '../ProfilePage/Avatar';


const NavBar = () => {
  const { currentUser } = useAuth();
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [pendingFeedback, setPendingFeedback] = useState([]);

  useEffect(() => {
    if (currentUser) {
      const fetchPendingFeedback = async () => {
        try {
          // --- NEW ROBUST FETCH LOGIC ---
          // 1. Fetch tickets and feedback for the user in parallel
          const [ticketsRes, feedbackRes] = await Promise.all([
            axios.get(`http://localhost:3001/tickets?userId=${currentUser.id}`),
            axios.get(`http://localhost:3001/feedback?userId=${currentUser.id}`)
          ]);

          const userTickets = Array.isArray(ticketsRes.data) ? ticketsRes.data : [];
          if (userTickets.length === 0) {
            setPendingFeedback([]);
            return; // Exit early if the user has no tickets
          }

          const submittedFeedbackEventIds = new Set((Array.isArray(feedbackRes.data) ? feedbackRes.data : []).map(fb => fb.eventId));

          // 2. Get unique event IDs from the tickets and fetch only those events
          const eventIds = [...new Set(userTickets.map(ticket => ticket.eventId))];
          const eventsRes = await axios.get(`http://localhost:3001/events`, { params: { id: eventIds } });
          const eventsMap = new Map((Array.isArray(eventsRes.data) ? eventsRes.data : []).map(event => [event.id, event]));

          // 3. Manually combine the tickets with their event data
          const combinedTickets = userTickets
            .map(ticket => ({ ...ticket, event: eventsMap.get(ticket.eventId) }))
            .filter(ticket => ticket.event); // Filter out any tickets with no matching event

          // --- ROBUST DATE LOGIC ---
          const now = new Date();
          const pending = combinedTickets.filter(ticket => {
            const [year, month, day] = ticket.event.startDate.split('-').map(Number);
            const [hours, minutes] = ticket.event.startTime.split(':').map(Number);
            const eventDate = new Date(year, month - 1, day, hours, minutes);
            
            return eventDate <= now && !submittedFeedbackEventIds.has(ticket.event.id);
          });
          
          setPendingFeedback(pending.map(t => t.event));

        } catch (error) {
          console.error("Failed to fetch notifications:", error);
          setPendingFeedback([]); // Ensure it's empty on error
        }
      };
      fetchPendingFeedback();
    } else {
      setPendingFeedback([]); // Clear notifications on logout
    }
  }, [currentUser]);

  return (
    <header className="fixed top-0 left-0 right-0 z-30 px-4 sm:px-6 lg:px-8 pt-4">
      <div className="max-w-6xl mx-auto">
        <div className="relative h-14 flex items-center justify-between px-4 sm:px-6 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 shadow-sm">
          <div className="flex items-center gap-6">
            <Link to="/explore" className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-xl bg-white/10 ring-1 ring-white/10 flex items-center justify-center">
                <Box className="h-5 w-5 text-white" />
              </div>
              <span className="hidden sm:block text-sm font-semibold text-white">WeHopp</span>
            </Link>
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
              <Link to='/explore' className="text-white/80 hover:text-white transition-colors">Events</Link>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <Link to="/tickets" className="hidden sm:inline-flex items-center rounded-xl px-3 py-1.5 text-sm font-semibold text-white bg-accent hover:bg-[#900433] ring-1 ring-accent/40 transition-colors">
              My Tickets
            </Link>
            
            <div className="relative">
              <button 
                onClick={() => setIsPopupOpen(prev => !prev)} 
                className="text-white/70 p-2 rounded-xl hover:bg-white/10 hover:text-white transition-colors"
              >
                <Bell className="h-5 w-5" />
                {pendingFeedback.length > 0 && (
                  <span className="absolute top-1 right-1 block h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-gray-800"></span>
                )}
              </button>
              
              {isPopupOpen && (
                <NotificationPopup 
                  pendingFeedback={pendingFeedback} 
                  onClose={() => setIsPopupOpen(false)} 
                />
              )}
            </div>

            {currentUser && (
              <Link to="/profile">
                <Avatar name={currentUser.username} />
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default NavBar;