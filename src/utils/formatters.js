// export const groupEventsByDate = (events) => {
//   const today = new Date();

//   const grouped = {};

//   const sortedEvents = [...events].sort((a, b) => new Date(a.date) - new Date(b.date));

//   sortedEvents.forEach(event => {
//     const eventDate = new Date(event.date);
//     let dayKey;

//     if (eventDate.toDateString() === today.toDateString()) {
//       dayKey = `Today, ${eventDate.toLocaleDateString('en-US', { weekday: 'long' })}`;
//     } else {
//       const options = { month: 'short', day: 'numeric', weekday: 'long' };
//       const parts = new Intl.DateTimeFormat('en-US', options).formatToParts(eventDate);
//       const month = parts.find(p => p.type === 'month').value;
//       const day = parts.find(p => p.type === 'day').value;
//       const weekday = parts.find(p => p.type === 'weekday').value;
//       dayKey = `${month} ${day}, ${weekday}`;
//     }

//     if (!grouped[dayKey]) {
//       grouped[dayKey] = [];
//     }
//     grouped[dayKey].push(event);
//   });

//   return grouped;
// };

// export const formatTime = (dateString) => {
//   return new Date(dateString).toLocaleTimeString('en-US', {
//     hour: 'numeric',
//     minute: '2-digit',
//     // hour12: true
//   }); 
// };


export const groupEventsByDate = (events) => {
  const today = new Date();
  // Set time to the beginning of the day for accurate date comparisons
  today.setHours(0, 0, 0, 0);

  const grouped = {};

  // Sort all events chronologically (past, present, future)
  const sortedEvents = [...events].sort((a, b) => new Date(a.date) - new Date(b.date));

  sortedEvents.forEach(event => {
    const eventDate = new Date(event.date);
    // Also set the event date's time to the beginning of the day
    eventDate.setHours(0, 0, 0, 0);
    
    let dayKey;

    if (eventDate.getTime() === today.getTime()) {
      dayKey = `Today, ${new Date(event.date).toLocaleDateString('en-US', { weekday: 'long' })}`;
    } else {
      // This format works for both past and future dates
      const options = { month: 'short', day: 'numeric', weekday: 'long' };
      dayKey = new Date(event.date).toLocaleDateString('en-US', options);
    }

    if (!grouped[dayKey]) {
      grouped[dayKey] = [];
    }
    grouped[dayKey].push(event);
  });

  return grouped;
};

export const formatTime = (dateString) => {
  return new Date(dateString).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata'
  });
};


export const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString([],
     { weekday: 'short', 
       day: 'numeric',
       month: 'short' 
     });
};