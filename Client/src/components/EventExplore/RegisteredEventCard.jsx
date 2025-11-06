import ConfirmationNumberOutlinedIcon from '@mui/icons-material/ConfirmationNumberOutlined';
import { Link } from 'react-router-dom';
import { formatDate2 } from '../../utils/formatters';

const RegisteredEventCard = ({ event }) => {
  const eventDate = new Date(`${event.endDate}T${event.endTime}`);
  const formattedDate = formatDate2(eventDate);

  return (
    <div className="flex items-center space-x-4 p-3 rounded-lg bg-white/10">
      <img
        src={event.imageData}
        alt={event.eventName || event.title || 'Event'}
        className="w-20 h-20 object-cover rounded-md"
      />
      <div className="flex-grow">
        <h3 className="font-semibold text-white">{event.eventName || event.title}</h3>
        <p className="text-sm text-gray-300">{formattedDate}</p>

        <Link to={`/event/${event.id}`} className="text-sm text-blue-400 hover:underline flex items-center">
          View Event <ConfirmationNumberOutlinedIcon fontSize="small" className="ml-1" />
        </Link>
      </div>
    </div>
  );
};

export default RegisteredEventCard;