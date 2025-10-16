import React from 'react';
import RegisteredEventCard from './RegisteredEventCard';

const UserUpcomingEvents = ({ tickets }) => {

  const now = new Date();


  const registeredUpcoming = tickets.filter(ticket => {
    if (ticket.status !== 'Confirmed') {
      return false; 
    }
    if(ticket.event.status !== 'Active') {
      return false;
    }
    const eventDate = new Date(`${ticket.event.startDate}T${ticket.event.startTime}`);   
    return eventDate >= now;
  });

  const uniqueEvents = new Map();
  registeredUpcoming.forEach(ticket => {
    if (!uniqueEvents.has(ticket.event.id)) {
      uniqueEvents.set(ticket.event.id, ticket);
    }
  });

  const registeredUpcomingUnique = Array.from(uniqueEvents.values());

  return (
    <div className="p-4 rounded-lg bg-white/20 shadow-sm">
      <h2 className="text-2xl font-semibold mb-4 text-white">My Upcoming Events</h2>
      <div className="space-y-4">
        {registeredUpcomingUnique.length > 0 ? (
          registeredUpcomingUnique.map((ticket) => (
            <RegisteredEventCard key={ticket.id} event={ticket.event} />
          ))
        ) : (
          <p className="text-center text-gray-300 italic">No upcoming registered events.</p>
        )}
      </div>
    </div>
  );
};

export default UserUpcomingEvents;