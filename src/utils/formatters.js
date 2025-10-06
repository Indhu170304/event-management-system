export const groupEventsByDate = (events) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const grouped = {};
  const sortedEvents = [...events].sort((a, b) => new Date(a.date) - new Date(b.date));

  sortedEvents.forEach(event => {
    const eventDate = new Date(event.date);
    eventDate.setHours(0, 0, 0, 0);
    
    let dayKey;

    if (eventDate.getTime() === today.getTime()) {
      dayKey = `Today, ${new Date(event.date).toLocaleDateString('en-US', { weekday: 'long' })}`;
    } else {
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


export const formatDate2 = (dateString)=>{ 
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};


export const getTicketStatus = (event) => {

    if (!event) {
    return { text: 'Checking...', color: 'bg-gray-500', isSoldOut: true };
  }
  
  if (event.capacityType !== 'limited' || !event.capacityValue) {
    return { text: 'Available', color: 'bg-green-500', isSoldOut: false };
  }

  const ticketsSold = event.ticketsSold || 0;
  const capacity = event.capacityValue;
  if (ticketsSold >= capacity) {
    return { text: 'Sold Out', color: 'bg-red-500', isSoldOut: true };
  }
  const percentageSold = (ticketsSold / capacity) * 100;
  if (percentageSold > 50) {
    return { text: 'Booking Fast', color: 'bg-amber-500', isSoldOut: false };
  }
  return { text: 'Available', color: 'bg-green-500', isSoldOut: false };
};