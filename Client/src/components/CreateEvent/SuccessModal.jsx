import { CheckCircleIcon } from 'lucide-react';
import React from 'react';


const SuccessModal = ({ open, onClose, title = 'Event created!', message = 'Your event has been saved successfully.' }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-sm bg-white/10 border border-white/20 rounded-2xl p-5 text-center backdrop-blur-md shadow-lg">
        <div className="mx-auto mb-3 h-10 w-10 rounded-full bg-green-500/20 flex items-center justify-center ring-1 ring-green-400/30"><CheckCircleIcon className="h-6 w-6 text-green-400" /></div>
        <h4 className="text-white font-semibold">{title}</h4>
        <p className="text-white/70 text-sm mt-1">{message}</p>
        <button onClick={onClose} className="mt-4 w-full bg-accent text-white font-semibold py-2 rounded-lg hover:bg-[#900433] focus:outline-none focus:ring-2 focus:ring-accent/60 focus:ring-offset-2 focus:ring-offset-[#26004d]">OK</button>
      </div>
    </div>
  );
};

export default SuccessModal;
