import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import Avatar from './Avatar';
import FeedbackList from './FeedbackList';
import TicketModal from '../PaymentProcess/TicketModal';
import FeedbackModal from './FeedbackModal';
import NavBar from '../EventExplore/NavBar';
import { useLocation } from 'react-router-dom';

const ProfilePage = () => {
  const [upcomingTickets, setUpcomingTickets] = useState([]);
  const [pastTickets, setPastTickets] = useState([]);
  const [feedbackData, setFeedbackData] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('upcoming');
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [selectedEventForFeedback, setSelectedEventForFeedback] = useState(null);
  const { currentUser, logout } = useAuth();
  const [tickets, setTickets] = useState([]);
  const location = useLocation();

  useEffect(() => {
    if (currentUser) {
      const fetchData = async () => {
        setLoading(true);
        try {
          // STEP 1: Fetch only the tickets for the current user.
          const ticketsRes = await axios.get(`http://localhost:3001/tickets?userId=${currentUser.id}`);
          const userTickets = Array.isArray(ticketsRes.data) ? ticketsRes.data : [];

          // If the user has no tickets, we can stop early.
          if (userTickets.length === 0) {
            setUpcomingTickets([]);
            setPastTickets([]);
            setLoading(false);
            return;
          }

          // STEP 2: Get a list of all unique event IDs from the tickets.
          const eventIds = [...new Set(userTickets.map(ticket => ticket.eventId))];
          
          // STEP 3: Fetch all the event details for those IDs in a single API call.
          const eventsRes = await axios.get(`http://localhost:3001/events`, {
            params: { id: eventIds }
          });
          const eventsData = Array.isArray(eventsRes.data) ? eventsRes.data : [];
          const eventsMap = new Map(eventsData.map(event => [event.id, event]));

          // STEP 4: Manually merge the tickets with their corresponding event data.
          const combinedTickets = userTickets.map(ticket => ({
            ...ticket,
            event: eventsMap.get(ticket.eventId) // Attach the event object
          })).filter(ticket => ticket.event); // Only keep tickets that have a matching event

          // STEP 5: Group the final, combined tickets into upcoming and past.
          const now = new Date();
          const upcoming = [];
          const past = [];
          combinedTickets.forEach(ticket => {
            const eventDate = new Date(`${ticket.event.startDate}T${ticket.event.startTime}:00`);
            const processedTicket = { ...ticket, eventId: ticket.event.id, eventName: ticket.event.eventName, eventDate };
            if (eventDate > now) {
              upcoming.push(processedTicket);
            } else {
              past.push(processedTicket);
            }
          });
          
          setUpcomingTickets(upcoming);
          setPastTickets(past);

          // Fetch feedback (this part can remain the same)
          const feedbackRes = await axios.get(`http://localhost:3001/feedback?userId=${currentUser.id}`);
          const feedbackMap = (Array.isArray(feedbackRes.data) ? feedbackRes.data : [])
            .reduce((acc, fb) => { acc[fb.eventId] = fb; return acc; }, {});
          setFeedbackData(feedbackMap);

        } catch (error) {
          console.error("Failed to fetch profile data:", error);
        } finally {
          setLoading(false);
        }
      };
      fetchData();
    } else {
        setLoading(false);
    }
  }, [currentUser]);
  
  const handleFeedbackSubmit = async (feedback) => {
    try {
      const newFeedback = { userId: currentUser.id, eventId: selectedEventForFeedback.eventId, rating: feedback.rating, comments: feedback.comments };
      const response = await axios.post('http://localhost:3001/feedback', newFeedback);
      setFeedbackData(prev => ({ ...prev, [selectedEventForFeedback.eventId]: response.data }));
    } catch (error) { console.error("Failed to submit feedback:", error); }
    setSelectedEventForFeedback(null);
  };

  if (loading) return <div className="pt-28 text-center text-white">Loading Profile...</div>;
  if (!currentUser) return <div className="pt-28 text-center text-white">Please log in to view your profile.</div>;
  
  const attendedCount = new Set(pastTickets.map(t => t.eventId)).size;

  return (
    <>
      <div className="absolute top-0 left-0 w-full z-20">
        <NavBar />
      </div>
      <main className="max-w-4xl mx-auto pt-28 pb-12 px-4 text-white">
        <div className="flex flex-col sm:flex-row items-center gap-8 mb-8">
          <Avatar name={currentUser.username} size="large" />
          <div className="text-center sm:text-left">
            <h1 className="text-3xl font-bold">{currentUser.username}</h1>
            <p className="text-gray-400">{currentUser.email}</p>
            <div className="flex justify-center sm:justify-start gap-6 mt-4 text-center">
              <div><p className="font-bold text-xl">{upcomingTickets.length}</p><p className="text-gray-400 text-sm">Upcoming</p></div>
              <div><p className="font-bold text-xl">{attendedCount}</p><p className="text-gray-400 text-sm">Attended</p></div>
            </div>
            <div className="flex gap-4 mt-4 justify-center sm:justify-start">
              <button className="px-4 py-2 bg-white/20 rounded-lg text-sm">Edit Profile</button>
              <button onClick={logout} className="px-4 py-2 bg-red-600 rounded-lg text-sm">Logout</button>
            </div>
          </div>
        </div>

        <div className="w-full max-w-md mx-auto p-1.5 bg-white/10 rounded-full flex items-center relative mb-8">
          <div className="absolute top-1.5 left-1.5 h-[calc(100%-12px)] bg-purple-600 rounded-full transition-transform duration-300" style={{ width: '50%', transform: activeTab === 'upcoming' ? 'translateX(0)' : 'translateX(100%)' }}></div>
          <button onClick={() => setActiveTab('upcoming')} className={`w-1/2 py-2 text-sm font-semibold rounded-full relative z-10 ${activeTab === 'upcoming' ? 'text-white' : 'text-gray-300'}`}>Upcoming</button>
          <button onClick={() => setActiveTab('past')} className={`w-1/2 py-2 text-sm font-semibold rounded-full relative z-10 ${activeTab === 'past' ? 'text-white' : 'text-gray-300'}`}>Past Events</button>
        </div>
      
        <div>
          {activeTab === 'upcoming' && <FeedbackList items={upcomingTickets} onTicketClick={setSelectedTicket} allowFeedback={false} feedbackData={feedbackData} onGiveFeedback={setSelectedEventForFeedback} />}
          {activeTab === 'past' && <FeedbackList items={pastTickets} onTicketClick={setSelectedTicket} allowFeedback={true} feedbackData={feedbackData} onGiveFeedback={setSelectedEventForFeedback} />}
        </div>
      </main>

      {selectedTicket && <TicketModal ticket={selectedTicket} event={selectedTicket.event} onClose={() => setSelectedTicket(null)} />}
      {selectedEventForFeedback && <FeedbackModal onClose={() => setSelectedEventForFeedback(null)} onSubmit={handleFeedbackSubmit} />}
    </>
  );
};

export default ProfilePage;