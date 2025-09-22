import React from 'react';
import { formatDate, formatTime } from '../../utils/formatters';

const TicketCard = ({ ticket, onClick, isPast = false }) => {
  return (
    <button
      onClick={onClick}
      // If the event is in the past, we apply a lower opacity
      className={`w-full text-left bg-white/5 rounded-xl flex overflow-hidden border border-white/10 transition-shadow duration-300 ${isPast ? 'opacity-60' : 'hover:shadow-purple-500/30'}`}
      disabled={isPast} // Optionally disable clicks for past events
    >
      <div className="w-1/4 md:w-1/5">
        <img src={ticket.event.imageData} alt="Event Poster" className="h-full w-full object-cover" />
      </div>
      <div className="w-1/2 md:w-3/5 p-4 text-white flex flex-col justify-center">
        <h3 className="font-bold text-lg md:text-xl">{ticket.event.eventName}</h3>
        <p className="text-sm text-gray-300 mt-1">
          {formatDate(ticket.event.startDate)}, {ticket.event.startTime} - {ticket.event.endTime}
        </p>
        <p className="text-sm text-gray-300">{ticket.event.location}</p>
      </div>
      <div className="w-1/4 md:w-1/5 p-4 flex flex-col items-center justify-center border-l-2 border-dashed border-white/20 relative">
        <div className="absolute -left-3.5 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-[#1f0736]"></div>
        <img
          src={`https://api.qrserver.com/v1/create-qr-code/?size=80x80&data=${ticket.id}&bgcolor=26004d&color=ffffff&qzone=1`}
          alt="QR Code"
          className="rounded-md"
        />
        <p className="text-xs text-gray-300 mt-2">ID: {ticket.id}</p>
      </div>
    </button>
  );
};

export default TicketCard;