import { Link } from 'react-router-dom';
import { MapPin, Users } from 'lucide-react';
import placeholder from '../../assets/thumbnail.jpg';

const safeImageSrc = (img) => {
  if (!img) return placeholder;
  const s = String(img);
  if (s.startsWith('data:') || s.startsWith('http')) return s;
  return placeholder;
};

const OrganizerEventCard = ({ event, isPast = false, onManageClick }) => {
  const isCancelled = event.status === 'CANCELLED';
  const CardContent = (
    <div className="bg-white/5 border border-white/10 rounded-xl p-4 flex items-center gap-4 transition hover:border-white/20 hover:shadow-lg hover:shadow-purple-500/20">
      <img src={safeImageSrc(event.imageData)} alt={event.eventName} className="w-20 h-20 rounded-lg object-cover ring-1 ring-white/10" />
      <div className="flex-grow">
        <p className="text-sm text-gray-300">
          {event.startDate}/{new Date(`${event.startDate}T${event.startTime}`).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </p>
        <h3 className="text-lg font-bold text-white">{event.eventName}</h3>
        <div className="flex items-center gap-2 text-sm text-gray-300 mt-1">
          <MapPin size={14} /> <span>{event.location}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-300">
          <Users size={14} /> <span>{event.ticketsSold || 0} guests</span>
        </div>
        {isCancelled && (
          <span className="inline-block mt-1 px-2 py-0.5 text-xs font-semibold rounded border border-amber-400/40 bg-amber-500/15 text-amber-200">
            Cancelled
          </span>
        )}
      </div>
      <div className="self-stretch border-l-2 border-dashed border-white/20" />
      {isPast ? (
        <Link to={`/organizer/event/${event.id}/analytics`} className="ml-auto">
          <span className="px-3 py-2 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-[#4f25b0] transition inline-block">View Analytics &rarr;</span>
        </Link>
      ) : (
        !isCancelled && (
          <button
            onClick={() => onManageClick(event)}
            className="ml-auto px-3 py-2 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-[#4f25b0] transition"
          >
            Manage Event &rarr;
          </button>
        )
      )}
    </div>
  );

  return CardContent;
};

export default OrganizerEventCard;