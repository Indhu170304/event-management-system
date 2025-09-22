
// import RegisteredEventCard from './RegisteredEventCard';

// const UserUpcomingEvents = ({ events }) => {
//   const registeredUpcoming = events.filter(
//     (event) => event.isRegistered && new Date(event.date) >= new Date()
//   );

//   return (
//     <div className="p-4 rounded-lg bg-white/20 shadow-sm">
//       <h2 className="text-2xl font-semibold mb-4 text-white">Upcoming</h2>
//       <div className="space-y-4">
//         {registeredUpcoming.map((event) => (
//           <RegisteredEventCard key={event.id} event={event} />
//         ))}
//       </div>
//     </div>
//   );
// };

// export default UserUpcomingEvents;
import React from 'react';
import RegisteredEventCard from './RegisteredEventCard';

const UserUpcomingEvents = ({ events }) => {
  // Get the current date and time
  const now = new Date();

  // Filter for events that are both registered AND have a start date in the future
  const registeredUpcoming = events.filter(event => {
    if (!event.isRegistered) {
      return false; // Immediately exclude if not registered
    }
    // Create a proper Date object from the event's date string
    const eventDate = new Date(`${event.startDate}T${event.startTime}`);
    

    // This log helps you debug. You can see the comparison for each event.
    // console.log(`Event: "${event.title}", Date: ${eventDate}, Is Upcoming: ${eventDate >= now}`);
    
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