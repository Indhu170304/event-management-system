import { motion } from 'framer-motion';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import ConfirmationNumberOutlinedIcon from '@mui/icons-material/ConfirmationNumberOutlined';
import { formatTime } from '../utils/formatters';
import { Link } from 'react-router-dom'; 

const EventCard = ({ event }) => {
  const startTime = formatTime(event.date);

  return (
    <Link to={`/event/${event.id}`} className='block mb-6 '>
      <motion.div
        className="bg-white/10 rounded-lg shadow-md overflow-hidden flex hover:shadow-[#8b5cf6]/30 transition-shadow duration-300"
        whileHover={{ scale: 1.02, boxShadow: "0px 10px 20px rgba(65, 1, 160, 0.95)" }}
        transition={{ type: "spring", stiffness: 400, damping: 20 }}
      >
        <div className="p-5 flex-grow">
          <p className="text-sm text-blue-600 font-medium">{event.startTime} IST</p>
          <h3 className="text-2xl font-bold my-1 text-white">{event.title}</h3>
          <p className="text-sm text-gray-200 mb-3">By {event.organizer}</p>
          <div className="flex items-center text-white text-sm mb-1">
            <LocationOnOutlinedIcon fontSize="small" className="mr-2" />
            <span>{event.location}</span>
          </div>
          <div className="flex items-center text-gray-200 text-sm mb-4">
            <ConfirmationNumberOutlinedIcon fontSize="small" className="mr-2" />
            <span>{event.price > 0 ? `₹ ${event.price}` : 'Free'}</span>
          </div>
          {/* This link is now part of the larger clickable area */}
          <span className="text-sm text-blue-600 font-semibold">
            view details &gt;
          </span>
        </div>
        <div className="w-52 h-56 flex-shrink-0">
          <img
            src={event.imageUrl}
            alt={event.title}
            className="w-full h-full object-cover"
          />
        </div>
      </motion.div>
    </Link>
  );
};

export default EventCard;