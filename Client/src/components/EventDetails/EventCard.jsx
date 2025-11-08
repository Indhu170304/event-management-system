// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import ConfirmationNumberOutlinedIcon from '@mui/icons-material/ConfirmationNumberOutlined';
import { Link } from 'react-router-dom'; 
import { getTicketStatus } from '../../utils/formatters';
import placeholder from '../../assets/thumbnail.jpg';

const EventCard = ({ event }) => {

  const isVirtual = event.location.startsWith('http');
  const ticketStatus = getTicketStatus(event);
  const imgSrc = (() => {
    const s = String(event.imageData || '');
    if (s.startsWith('data:') || s.startsWith('http')) return s;
    return placeholder;
  })();
  return (
    <Link to={`/event/${event.id}`} className='block mb-6'>
      <motion.div
        className="bg-white/10 rounded-lg shadow-md overflow-hidden flex hover:shadow-[#8b5cf6]/30 transition-shadow duration-300"
        whileHover={{ scale: 1.02 }}
        transition={{ type: "spring", stiffness: 400, damping: 20 }}
      >
        <div className="p-5 flex flex-col flex-grow">
          <p className="text-sm text-blue-400 font-medium">{event.startTime} IST</p>
          <h3 className="text-2xl font-bold my-1 text-white">{event.eventName}</h3>
          <p className="text-sm text-gray-200 mb-3">By {event.organizer}</p>
          
          <div className="flex items-center text-white text-sm mb-1">
            <LocationOnOutlinedIcon fontSize="small" className="mr-2" />
            {
              isVirtual? (
                <>
                  <span>This is a virtual event.</span>
                </>
              ):(
                  <span>{event.location}</span>
              )
            }
            
          </div>
          
          <div className="flex justify-between items-center text-gray-200 text-sm mt-auto pt-4 border-t border-white/10">
            <div className="flex items-center">
              <ConfirmationNumberOutlinedIcon fontSize="small" className="mr-2" />
              <span>{event.ticketPrice > 0 ? `₹ ${event.ticketPrice}` : 'Free'}</span>
            </div>
            
            <div className="flex items-center gap-2">
              <span className={`h-2.5 w-2.5 rounded-full ${ticketStatus.color}`}></span>
              <span className="font-semibold text-xs">{ticketStatus.text}</span>
            </div>
          </div>
          
          <span className="text-sm text-blue-400 font-semibold mt-2">
            view details &gt;
          </span>
        </div>
        <div className="w-52 h-full flex-shrink-0">
          <img
            src={imgSrc}
            alt={event.eventName}
            className="w-full h-full object-cover"
          />
        </div>
      </motion.div>
    </Link>
  );
};

export default EventCard;
