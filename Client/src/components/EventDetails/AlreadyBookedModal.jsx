import React from 'react';
 
const AlreadyBookedModal = ({ open, onViewTickets, onContinue, onClose }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl p-8 w-full max-w-sm relative text-center text-slate-800">
        <button onClick={onClose} className="absolute top-2 right-4 text-3xl font-bold text-gray-700 hover:text-black">&times;</button>
        <h2 className="text-2xl font-bold text-red-600 mb-4">You already booked this event!</h2>
        <p className="text-gray-600 mb-6">Would you like to view your tickets or continue to payment?</p>
        <div className="flex gap-4 justify-center">
          <button onClick={onViewTickets} className="bg-accent text-white font-bold py-2 px-4 rounded-lg hover:bg-opacity-90">View Tickets</button>
          <button onClick={onContinue} className="bg-purple-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-opacity-90">Continue</button>
        </div>
      </div>
    </div>
  );
};
 
export default AlreadyBookedModal;