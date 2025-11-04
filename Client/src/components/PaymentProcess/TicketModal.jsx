import React from 'react';
 
const TicketModal = ({ ticket, event, onClose, onInitialCancel, isPast }) => {
  const isCancelled = event?.status === 'CANCELLED';
  const isVirtual = event.location.startsWith('http');
 
  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-sm relative text-center">
        <button onClick={onClose} className="absolute top-4 right-4 text-2xl font-bold text-gray-400 hover:text-black">&times;</button>
        <div className="flex items-center p-4 bg-white rounded-lg">
          <img src={event.imageData} alt="Event Poster" className="w-24 h-24 object-cover rounded-lg mr-4" />
          <div className="text-left">
            <p className="text-xs text-gray-500">{event.organizer}</p>
            <h3 className="text-lg font-bold text-ink">{event.eventName.toUpperCase()}</h3>
            <p className="text-sm text-gray-600">{event.startDate}, {event.startTime}</p>
            <p className="text-sm text-gray-600">{event.location}</p>
          </div>
        </div>
       {isVirtual? 
            (
              <>
              <p className="font-semibold text-accent mb-2">This is a virtual event.</p>
              <a href={event.location} target="_blank" rel="noopener noreferrer" className="inline-block bg-accent hover:bg-accent/80 text-white font-bold py-2 px-4 rounded-lg transition-colors text-sm">
                    Join Event
              </a>
              </>
            ) :(<div className="flex justify-center my-6">
          <img src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${ticket.id}`} alt="Ticket QR Code" />
        </div>)}
        <p className="text-ink font-medium text-lg mb-4">ID: {ticket.id}</p>
        <p className="text-ink font-bold text-3xl">{event.ticketPrice > 0 ? `₹${event.ticketPrice}` : 'Free'}</p>
        {!isPast && 
          (
            <button
              onClick={() => onInitialCancel(ticket)}
              className="mt-4 w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
            >
              Cancel Ticket
            </button>
          )
          
        }
        {isCancelled && (
          <div className="mt-6 w-full rounded-lg border border-amber-400/50 bg-amber-100 text-amber-800 text-sm font-semibold py-2 px-3">
            This event has been cancelled.
          </div>
        )}
      </div>
      
    </div>
  );
};
 
export default TicketModal;