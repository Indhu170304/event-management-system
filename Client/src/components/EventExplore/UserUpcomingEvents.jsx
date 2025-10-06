import React from 'react';
import RegisteredEventCard from './RegisteredEventCard';

const UserUpcomingEvents = ({ events }) => {

  const now = new Date();


  const registeredUpcoming = events.filter(event => {
    if (!event.isRegistered) {
      return false; 
    }
    const eventDate = new Date(`${event.startDate}T${event.startTime}`);   
    return eventDate >= now;
  });

  return (
    <div className="p-4 rounded-lg bg-white/20 shadow-sm">
      <h2 className="text-2xl font-semibold mb-4 text-white">My Upcoming Events</h2>
      <div className="space-y-4">
        {registeredUpcoming.length > 0 ? (
          registeredUpcoming.map((event) => (
            <RegisteredEventCard key={event.id} event={event} />
          ))
        ) : (
          <p className="text-center text-gray-300 italic">No upcoming registered events.</p>
        )}
      </div>
    </div>
  );
};

export default UserUpcomingEvents;