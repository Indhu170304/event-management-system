import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Users } from 'lucide-react';
import placeholder from '../../assets/thumbnail.jpg';

const safeImageSrc = (img) => {
  if (!img) return placeholder;
  const s = String(img);
  if (s.startsWith('data:') || s.startsWith('http')) return s;
  return placeholder; // avoid blob: or invalid paths
};

const OrganizerEventCard = ({ event, isPast = false, onManageClick }) => {
  const isCancelled = event.status === 'CANCELLED';
  const CardContent = (
    <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 p-4 flex items-center gap-4">
      <img src={safeImageSrc(event.imageData)} alt={event.eventName} className="w-20 h-20 rounded-md object-cover" />
      <div className="flex-grow">
        <p className="text-sm text-gray-500">{new Date(`${event.startDate}T${event.startTime}`).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
        <h3 className="text-lg font-bold text-slate-800">{event.eventName}</h3>
        <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
          <MapPin size={14} /> <span>{event.location}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Users size={14} /> <span>{event.ticketsSold || 0} guests</span>
        </div>
        {isCancelled && <span className="inline-block mt-1 px-2 py-0.5 text-xs font-semibold bg-amber-200 text-amber-800 rounded">Cancelled</span>}
      </div>
      {!isPast && !isCancelled && (
        <Link
           className="ml-auto text-sm font-semibold text-slate-700 hover:text-accent hover:border-b border-accent">
         <button onClick={() => onManageClick(event)}>Manage Event &rarr;</button> 
        </Link>
      )}
    </div>
  );

  return isPast ? (
    <Link to={`/organizer/event/${event.id}/analytics`}>{CardContent}</Link>
  ) : (
    CardContent
  );
};

export default OrganizerEventCard;