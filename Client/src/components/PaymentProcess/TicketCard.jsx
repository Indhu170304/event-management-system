import React from 'react';
import { formatDate } from '../../utils/formatters';
 
const TicketCard = ({ ticket, onClick, isPast = false, isCancelled= false }) => {
  const isEventCancelled = ticket?.event?.status === 'CANCELLED';
  return (
    <div className='relative'>
    <button
      onClick={onClick}
      disabled={isCancelled}
      className={`w-full text-left bg-white/5 rounded-xl flex overflow-hidden border border-white/10 transition-shadow duration-300
        ${isPast ? 'opacity-60' : 'hover:shadow-purple-500/30'}
        ${isCancelled ? 'opacity-60 cursor-not-allowed' 
          : 'hover:shadow-lg hover:shadow-purple-500/20 hover:border-white/20'
        }`}
      aria-label={isEventCancelled ? 'Cancelled ticket' : 'Ticket'}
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
        {isCancelled && (
          <div className="mt-2">
            <span className="inline-block bg-red-900/50 text-red-400 text-xs font-bold uppercase px-2 py-1 rounded-full border border-red-500/30">
             Ticket Cancelled
            </span>
          </div>
        )}
        {isEventCancelled && (
          <span className="mt-2 w-fit inline-block px-2 py-0.5 text-xs font-semibold rounded border border-amber-400/40 bg-amber-500/15 text-amber-200">
           Event Cancelled
          </span>
        )}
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
    </div>
  );
};
 
export default TicketCard;
