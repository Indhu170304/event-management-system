import React from 'react';

const NextEventCard = ({ event, onClick }) => {
  if (!event) return (
    <div className="text-sm text-gray-400">No upcoming events scheduled.</div>
  );
  return (
    <button onClick={onClick} className="mt-4 w-full text-left flex items-center gap-4 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition group">
      <div className="h-14 w-14 rounded-xl overflow-hidden bg-white/10 flex items-center justify-center text-lg font-semibold">
        {event.imageData ? (<img src={event.imageData} alt={event.eventName} className="object-cover h-full w-full" />) : (event.eventName?.charAt(0) || 'E')}
      </div>
      <div className="flex-1">
        <p className="font-semibold group-hover:text-accent text-sm md:text-base">{event.eventName}</p>
        <p className="text-xs text-gray-300 mt-1">{event.dateText}</p>
        <p className="text-xs text-gray-400 mt-1">{event.location}</p>
      </div>
      <span className="text-white/30 group-hover:text-accent">›</span>
    </button>
  );
};

export default NextEventCard;
