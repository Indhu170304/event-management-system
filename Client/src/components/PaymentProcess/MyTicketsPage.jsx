import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import TicketModal from './TicketModal.jsx'; 
import TicketCard from './TicketCard.jsx'; 
import NavBar from '../EventExplore/NavBar.jsx';
import { api } from '../../utils/api';
import ConfirmCancelModal from './ConfirmCancelModal.jsx';

const MyTicketsPage = () => {
  
  const [upcomingTickets, setUpcomingTickets] = useState([]);
  const [pastTickets, setPastTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const { currentUser } = useAuth();
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [cancellingTicketId, setCancellingTicketId] = useState(null);
  const [cancelError, setCancelError] = useState('');
  const [ticketToCancel, setTicketToCancel] = useState(null);
  const [cancelledTickets, setCancelledTickets] = useState([]);
 

  useEffect(() => {
    if (currentUser) {
      const fetchMyTicketsAndEvents = async () => {
        setLoading(true);
            try {
                const ticketsResponse = await api.get(`/users/${currentUser.id}/tickets`);
                const userTickets = Array.isArray(ticketsResponse.data) ? ticketsResponse.data : [];

                const now = new Date();
                const isEventCancelled = (t) => t.event && t.event.status === 'CANCELLED';
                const eventEnd = (t) => new Date(`${t.event.endDate}T${t.event.endTime}`);

                const upcoming = userTickets.filter(t => t.status === 'Confirmed' && !isEventCancelled(t) && eventEnd(t) >= now);
                const past = userTickets.filter(t => t.status === 'Confirmed' && !isEventCancelled(t) && eventEnd(t) < now);
                const cancelled = userTickets.filter(t => t.status === 'Cancelled' || isEventCancelled(t));

                setUpcomingTickets(upcoming);
                setPastTickets(past);
                setCancelledTickets(cancelled);
            }
     catch (e) {
          console.error("Failed to fetch tickets:", e);
        } finally {
          setLoading(false);
        }
      };
      fetchMyTicketsAndEvents();
    } else {
      setLoading(false);
      setUpcomingTickets([]);
      setPastTickets([]);
      setCancelledTickets([]);
    }
  }, [currentUser]);
  
  const handleInitialCancel = (ticket) => {
    setSelectedTicket(null);
    setTicketToCancel(ticket);
  }
  
  const handleConfirmCancel = async () => {
    if(!ticketToCancel) return;
    setCancellingTicketId(ticketToCancel.id);
    setCancelError('');
    try {
      const res = await api.patch(`/users/${currentUser.id}/tickets/${ticketToCancel.id}/cancel`);
      const updatedTicket = res.data;
      
      setUpcomingTickets(prev => prev.filter(t => t.id !== ticketToCancel.id));
      setPastTickets(prev => prev.filter(t => t.id !== ticketToCancel.id));
      setCancelledTickets(prev => [...prev, updatedTicket]);
    } catch (e) {
      console.error("Cancellation error:", e);
    } finally {
      setCancellingTicketId(null);
      setTicketToCancel(null);
    }
  }
 

  const renderContent = () => {
    if (loading) {
      return <p className="text-center text-gray-400">Loading your tickets...</p>;
    }
    if (!currentUser) {
      return <p className="text-center text-gray-400">Please log in to see your tickets.</p>;
    }
    if (upcomingTickets.length === 0 && pastTickets.length === 0 && cancelledTickets.length === 0) {
      return <p className="text-center text-gray-400">You have no tickets.</p>;
    }
    return (
      <div className="space-y-12">
        {/* Upcoming Tickets */}
        {upcomingTickets.length > 0 && (
          <section>
            <h2 className="text-2xl font-bold text-white mb-6">Upcoming</h2>
            <div className="space-y-6">
              {upcomingTickets.map(ticket => (
                <div key={ticket.id} className="relative">
                  <TicketCard ticket={ticket} onClick={() => setSelectedTicket(ticket)} />
                </div>
              ))}
            </div>
          </section>
        )}
        {/* Past Tickets */}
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

        { cancelledTickets.length > 0 && (
          <section>
            <h2 className='text-2xl font-bold text-white mb-6'>Cancelled</h2>
            <div className='space-y-6'>
              {cancelledTickets.map(ticket => (
                <TicketCard key={ticket.id} ticket={ticket} isCancelled={true} />
              ))}
            </div>
          </section>
        )}
      </div>
    );
  };
 
  // Main render
  return (
    <>
      <main className="max-w-4xl mx-auto pt-28 pb-12 px-4">
        {/* NavBar */}
        <div className="absolute top-0 left-0 w-full z-20">
          <NavBar />
        </div>
        <h1 className="text-4xl font-bold text-white mb-8">My Tickets</h1>
        {renderContent()}
      </main>
      {/* Ticket Modal */}
      {selectedTicket && (
        <TicketModal
          ticket={selectedTicket}
          event={selectedTicket.event}
          onClose={() => setSelectedTicket(null)}
          onInitialCancel={handleInitialCancel}
          isPast={(() => {
            if (!selectedTicket.event) return false;
            const eventDate = new Date(`${selectedTicket.event.startDate}T${selectedTicket.event.startTime}`);
            const now = new Date();
            return eventDate < now;
          })()}
        />
      )}

      <ConfirmCancelModal
        open={!!ticketToCancel}
        onClose={() => setTicketToCancel(null)}
        onConfirm={handleConfirmCancel}
        title="Confirm Cancellation"
        message={`Are you sure you want to cancel your ticket for "${ticketToCancel?.event.eventName}"? This action cannot be undone.`}
        error = {cancelError}
        isLoading={!!cancellingTicketId}
      />
    </>
  );
};
 
export default MyTicketsPage;