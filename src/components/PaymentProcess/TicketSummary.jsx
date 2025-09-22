import React from 'react';
import { formatTime, formatDate } from '../../utils/formatters';

const TicketSummary = ({ event }) => {

  const start = formatTime(event.startTime);
  return (
    <div className="relative bg-white/5 rounded-xl border border-white/10 shadow-sm w-full mx-auto overflow-hidden">
      <div className="absolute left-1/2 top-0 bottom-0 border-white/30 transform -translate-x-1/2"></div>
      <div className="relative pt-[85%] bg-gray-700">
        <img src={event.imageData} alt="Event Poster" className="absolute inset-0 w-90 h-80 object-cover" />
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-6 h-12 bg-[#1f0736] rounded-r-full -ml-3 border-y border-r border-white/20"></div>
        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-6 h-12 bg-[#1f0736] rounded-l-full -mr-3 border-y border-l border-white/20"></div>
      </div>
      <div className="p-4 text-white text-center">
        <h3 className="font-bold text-lg mb-2 truncate">{event.eventName}</h3>
        <p className="text-gray-300 text-sm mb-4 truncate">{event.location}</p>
        <div className="flex justify-between items-center text-sm font-medium mb-4">
          <div className="text-left">
            <p className="text-gray-400">Date</p>
            <p>{formatDate(event.startDate)}</p>
          </div>
          <div className="text-right">
            <p className="text-gray-400">Time</p>
            <p>{event.startTime}</p>
          </div>
        </div>
        <div className="border-t border-white/20 pt-4 flex justify-between items-center font-bold text-lg">
          <span>Price</span>
          <span>{event.ticketPrice > 0 ? `₹${event.ticketPrice}` : 'Free'}</span>
        </div>
      </div>
    </div>
  );
};

export default TicketSummary;