import { motion } from 'framer-motion';
import ConfirmationNumberOutlinedIcon from '@mui/icons-material/ConfirmationNumberOutlined';
import { Link } from 'react-router-dom';

const RegisteredEventCard = ({ event }) => {
  const eventDate = new Date(`${event.startDate}T${event.startTime}`);
  const formattedDate = new Date(eventDate).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

  return (
    <motion.div
      className="flex items-center space-x-4 p-3 rounded-lg bg-white/10"
      whileHover={{ scale: 1.02, boxShadow: "0px 10px 20px rgba(89, 41, 162, 0.95)" }}
      transition={{ type: "spring", stiffness: 400, damping: 20 }}
    >
      <img
        src={event.imageUrl}
        alt={event.title}
        className="w-20 h-20 object-cover rounded-md"
      />
      <div className="flex-grow">
        <h3 className="font-semibold text-white">{event.title}</h3>
        <p className="text-sm text-gray-300">{formattedDate}</p>
        {/* It's better to link to the My Tickets page here */}
        <Link to="/tickets" className="text-sm text-blue-400 hover:underline flex items-center">
          View Ticket <ConfirmationNumberOutlinedIcon fontSize="small" className="ml-1" />
        </Link>
      </div>
    </motion.div>
  );
};

export default RegisteredEventCard;