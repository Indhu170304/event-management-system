import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import TicketModal from './TicketModal.jsx'; 
import { formatDate, formatTime } from '../../utils/formatters';
import TicketCard from './TicketCard.jsx'; 
import NavBar from '../EventExplore/NavBar.jsx';

const MyTicketsPage = () => {
  const [upcomingTickets, setUpcomingTickets] = useState([]);
  const [pastTickets, setPastTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const { currentUser } = useAuth();
  const [selectedTicket, setSelectedTicket] = useState(null);

  useEffect(() => {
    if (currentUser) {
      const fetchMyTicketsAndEvents = async () => {
        setLoading(true);
        try {
         
          const ticketsResponse = await axios.get(`http://localhost:3001/tickets?userId=${currentUser.id}`);
          const userTickets = Array.isArray(ticketsResponse.data) ? ticketsResponse.data : [];

          if (userTickets.length > 0) {
            
            const eventIds = [...new Set(userTickets.map(ticket => ticket.eventId))];
            
            
            const eventsResponse = await axios.get(`http://localhost:3001/events`, {
              params: { id: eventIds }
            });
            const eventsData = Array.isArray(eventsResponse.data) ? eventsResponse.data : [];
            
          
            const eventsMap = new Map(eventsData.map(event => [event.id, event]));

            
            const combinedTickets = userTickets.map(ticket => ({
              ...ticket,
              event: eventsMap.get(ticket.eventId)
            })).filter(ticket => ticket.event); 

           
            const now = new Date();
            const upcoming = [];
            const past = [];
            combinedTickets.forEach(ticket => {
              const eventDate = new Date(`${ticket.event.startDate}T${ticket.event.startTime}`);
              if (eventDate >= now) {
                upcoming.push(ticket);
              } else {
                past.push(ticket);
              }
            });
            
            setUpcomingTickets(upcoming);
            setPastTickets(past);
          } else {
            
            setUpcomingTickets([]);
            setPastTickets([]);
          }

        } catch (error) {
          console.error("Failed to fetch tickets:", error);
        } finally {
          setLoading(false);
        }
      };
      fetchMyTicketsAndEvents();
    } else {
      setLoading(false);
      setUpcomingTickets([]);
      setPastTickets([]);
    }
  }, [currentUser]);

  const renderContent = () => {
    if (loading) {
      return <p className="text-center text-gray-400">Loading your tickets...</p>;
    }
    if (!currentUser) {
      return <p className="text-center text-gray-400">Please log in to see your tickets.</p>;
    }
    if (upcomingTickets.length === 0 && pastTickets.length === 0) {
      return <p className="text-center text-gray-400">You have no booked tickets.</p>;
    }
    return (
      <div className="space-y-12">
        {upcomingTickets.length > 0 && (
          <section>
            <h2 className="text-2xl font-bold text-white mb-6">Upcoming</h2>
            <div className="space-y-6">
              {upcomingTickets.map(ticket => (
                <TicketCard key={ticket.id} ticket={ticket} onClick={() => setSelectedTicket(ticket)} />
              ))}
            </div>
          </section>
        )}
        {pastTickets.length > 0 && (
          <section>
            <h2 className="text-2xl font-bold text-white mb-6">Past Events</h2>
            <div className="space-y-6">
              {pastTickets.map(ticket => (
                <TicketCard key={ticket.id} ticket={ticket} isPast={true} onClick={() => setSelectedTicket(ticket)} />
              ))}
            </div>
          </section>
        )}
      </div>
    );
  };

  return (
    <>
      <main className="max-w-4xl mx-auto pt-28 pb-12 px-4">
      <div className="absolute top-0 left-0 w-full z-20">
        <NavBar />
      </div>
        <h1 className="text-4xl font-bold text-white mb-8">My Tickets</h1>
        {renderContent()}
      </main>
      {selectedTicket && (
        <TicketModal
          ticket={selectedTicket}
          event={selectedTicket.event}
          onClose={() => setSelectedTicket(null)}
        />
      )}
    </>
  );
};

export default MyTicketsPage;