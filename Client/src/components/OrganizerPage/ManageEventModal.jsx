import React, { useRef, useEffect } from 'react';
import { Edit, Trash2 } from 'lucide-react';

const ManageEventModal = ({ open, onClose, onEdit, onDelete, onCancel, event }) => {
  const modalRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (modalRef.current && !modalRef.current.contains(event.target)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div 
        ref={modalRef}
        className="w-full max-w-md bg-white rounded-2xl p-6 shadow-2xl"
      >
        <div className="flex items-center gap-4 mb-6">
          <img src={event.imageData} alt={event.eventName} className="w-16 h-16 rounded-lg object-cover" />
          <div>
            <p className="text-sm text-gray-500">Manage Event</p>
            <h3 className="text-xl font-bold text-slate-800">{event.eventName}</h3>
          </div>
        </div>

        <div className="space-y-3">
          <button 
            onClick={onEdit}
            className="w-full flex items-center gap-3 p-3 text-left text-slate-700 font-semibold rounded-lg hover:bg-slate-100 transition-colors"
          >
            <Edit size={20} />
            <span>Edit Event Details</span>
          </button>
          {onCancel && (
            <button 
              onClick={onCancel}
              className="w-full flex items-center gap-3 p-3 text-left text-amber-600 font-semibold rounded-lg hover:bg-amber-50 transition-colors"
            >
              <span className="w-5 h-5 flex items-center justify-center border border-amber-600 rounded-sm text-xs font-bold">!</span>
              <span>Cancel Event</span>
            </button>
          )}
          <button 
            onClick={onDelete}
            className="w-full flex items-center gap-3 p-3 text-left text-red-600 font-semibold rounded-lg hover:bg-red-50 transition-colors"
          >
            <Trash2 size={20} />
            <span>Delete Event</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ManageEventModal;